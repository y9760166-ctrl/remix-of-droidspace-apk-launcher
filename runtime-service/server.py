from __future__ import annotations

import io
import os
import re
import shutil
import subprocess
import threading
import time
from pathlib import Path

from flask import Flask, Response, jsonify, request, stream_with_context
from PIL import Image

app = Flask(__name__)
app.config["MAX_CONTENT_LENGTH"] = 200 * 1024 * 1024

ADB = os.environ.get("ADB_PATH") or shutil.which("adb") or "adb"
AAPT = os.environ.get("AAPT_PATH") or shutil.which("aapt") or "aapt"
HOST = os.environ.get("DROIDSPACE_HOST", "127.0.0.1")
PORT = int(os.environ.get("DROIDSPACE_PORT", "8787"))
TOKEN = os.environ.get("DROIDSPACE_TOKEN", "")
EMULATOR = os.environ.get("EMULATOR_PATH") or shutil.which("emulator")
AVD_NAME = os.environ.get("DROIDSPACE_AVD", "")
_emulator_process: subprocess.Popen | None = None
ALLOWED_ORIGINS = {
    item.strip()
    for item in os.environ.get("DROIDSPACE_ALLOWED_ORIGINS", "http://localhost:3000").split(",")
    if item.strip()
}

state_lock = threading.Lock()
device_serial: str | None = None
session_active = False


def run(command: list[str], timeout: int = 30) -> subprocess.CompletedProcess:
    return subprocess.run(command, capture_output=True, text=True, timeout=timeout, check=False)


def authorized() -> bool:
    # Localhost-only mode is intended for development. Any non-loopback bind requires a token.
    if HOST not in {"127.0.0.1", "localhost", "::1"} and not TOKEN:
        return False
    if not TOKEN and HOST in {"127.0.0.1", "localhost", "::1"}:
        return True
    return request.headers.get("Authorization", "") == f"Bearer {TOKEN}"


@app.before_request
def protect_api():
    if request.path == "/health":
        return None
    if request.method == "OPTIONS":
        origin = request.headers.get("Origin")
        if origin and origin not in ALLOWED_ORIGINS:
            return jsonify({"message": "Origin is not allowed"}), 403
        return None
    if not authorized():
        return jsonify({"message": "Unauthorized"}), 401
    origin = request.headers.get("Origin")
    if origin and origin not in ALLOWED_ORIGINS:
        return jsonify({"message": "Origin is not allowed"}), 403
    return None


@app.after_request
def cors(response):
    origin = request.headers.get("Origin")
    if origin and origin in ALLOWED_ORIGINS:
        response.headers["Access-Control-Allow-Origin"] = origin
        response.headers["Vary"] = "Origin"
        response.headers["Access-Control-Allow-Headers"] = "Authorization, Content-Type"
        response.headers["Access-Control-Allow-Methods"] = "GET, POST, OPTIONS"
    return response


@app.route("/api/<path:_path>", methods=["OPTIONS"])
def options(_path: str):
    return ("", 204)


@app.get("/health")
def health():
    return jsonify({"service": "droidspace-runtime", "status": "ok"})


def connected_device() -> str | None:
    result = run([ADB, "devices"], timeout=10)
    if result.returncode != 0:
        return None
    for line in result.stdout.splitlines()[1:]:
        parts = line.strip().split()
        if len(parts) >= 2 and parts[1] == "device":
            return parts[0]
    return None


@app.get("/api/device/status")
def device_status():
    global device_serial
    serial = connected_device()
    with state_lock:
        device_serial = serial
        active = session_active and serial is not None
    return jsonify({
        "status": "ready" if active else "disconnected",
        "message": "Android device connected" if serial else "No Android device is connected through ADB",
        "streamUrl": request.host_url.rstrip("/") + "/api/device/stream" if active else None,
    })


@app.post("/api/device/start")
def start_device():
    global device_serial, session_active, _emulator_process
    serial = connected_device()
    if not serial and EMULATOR and AVD_NAME:
        try:
            if _emulator_process is None or _emulator_process.poll() is not None:
                _emulator_process = subprocess.Popen(
                    [EMULATOR, "-avd", AVD_NAME, "-no-snapshot-save"],
                    stdout=subprocess.DEVNULL,
                    stderr=subprocess.DEVNULL,
                )
            deadline = time.monotonic() + 150
            while time.monotonic() < deadline:
                serial = connected_device()
                if serial:
                    boot = run([ADB, "-s", serial, "shell", "getprop", "sys.boot_completed"], timeout=10)
                    if boot.stdout.strip() == "1":
                        break
                time.sleep(2)
            else:
                serial = None
        except OSError:
            serial = None
    if not serial:
        return jsonify({
            "status": "error",
            "message": "No running Android device was found. Start an emulator or connect a device through ADB first.",
        }), 409
    with state_lock:
        device_serial = serial
        session_active = True
    return jsonify({
        "status": "ready",
        "streamUrl": request.host_url.rstrip("/") + "/api/device/stream",
        "message": "Connected to an already-running Android device. This service does not boot an emulator.",
    })


@app.post("/api/device/stop")
def stop_device():
    global session_active
    with state_lock:
        session_active = False
    return jsonify({"status": "stopped"})


def jpeg_frame(serial: str) -> bytes | None:
    result = subprocess.run(
        [ADB, "-s", serial, "exec-out", "screencap", "-p"],
        capture_output=True,
        timeout=10,
        check=False,
    )
    if result.returncode != 0 or not result.stdout:
        return None
    try:
        with Image.open(io.BytesIO(result.stdout)) as image:
            image = image.convert("RGB")
            image.thumbnail((1440, 2560))
            output = io.BytesIO()
            image.save(output, format="JPEG", quality=82)
            return output.getvalue()
    except Exception:
        return None


@app.get("/api/device/stream")
def stream():
    serial = connected_device()
    if not serial:
        return jsonify({"message": "Android device disconnected"}), 409

    @stream_with_context
    def frames():
        boundary = b"--frame\r\n"
        while True:
            with state_lock:
                active = session_active
            if not active:
                break
            frame = jpeg_frame(serial)
            if frame:
                yield boundary + b"Content-Type: image/jpeg\r\n" + f"Content-Length: {len(frame)}\r\n\r\n".encode() + frame + b"\r\n"
            time.sleep(0.25)

    return Response(frames(), mimetype="multipart/x-mixed-replace; boundary=frame")


@app.post("/api/device/input")
def device_input():
    """Forward a small, validated set of pointer/key actions to the active ADB device."""
    payload = request.get_json(silent=True) or {}
    action = payload.get("action")
    serial = connected_device()
    with state_lock:
        active = session_active
    if not serial or not active:
        return jsonify({"status": "error", "message": "No active Android session"}), 409

    def coordinate(value, dimension):
        if isinstance(value, bool) or not isinstance(value, (int, float)) or not 0 <= value <= 1:
            raise ValueError("Coordinates must be numbers between 0 and 1")
        return str(round(value * max(0, dimension - 1)))

    size_result = run([ADB, "-s", serial, "shell", "wm", "size"], timeout=10)
    size_match = re.search(r"(?:Physical|Override) size:\s*(\d+)x(\d+)", size_result.stdout)
    if size_result.returncode != 0 or not size_match:
        return jsonify({"status": "error", "message": "Could not determine Android screen dimensions"}), 502
    screen_width, screen_height = int(size_match.group(1)), int(size_match.group(2))

    try:
        if action == "tap":
            command = [ADB, "-s", serial, "shell", "input", "tap",
                       coordinate(payload.get("x"), screen_width), coordinate(payload.get("y"), screen_height)]
        elif action == "swipe":
            duration = payload.get("duration", 350)
            if isinstance(duration, bool) or not isinstance(duration, int) or not 80 <= duration <= 1500:
                raise ValueError("Swipe duration must be between 80 and 1500 ms")
            command = [ADB, "-s", serial, "shell", "input", "swipe",
                       coordinate(payload.get("x1"), screen_width), coordinate(payload.get("y1"), screen_height),
                       coordinate(payload.get("x2"), screen_width), coordinate(payload.get("y2"), screen_height), str(duration)]
        elif action == "key":
            key = payload.get("key")
            allowed_keys = {"BACK": "4", "HOME": "3", "ENTER": "66", "MENU": "82",
                            "DPAD_UP": "19", "DPAD_DOWN": "20", "DPAD_LEFT": "21",
                            "DPAD_RIGHT": "22", "DPAD_CENTER": "23"}
            if key not in allowed_keys:
                raise ValueError("Unsupported Android key")
            command = [ADB, "-s", serial, "shell", "input", "keyevent", allowed_keys[key]]
        else:
            raise ValueError("Unsupported input action")
    except (TypeError, ValueError) as error:
        return jsonify({"status": "error", "message": str(error)}), 400

    result = run(command, timeout=10)
    if result.returncode != 0:
        return jsonify({"status": "error", "message": result.stderr or result.stdout or "Input failed"}), 502
    return jsonify({"status": "ok"})


@app.post("/api/apps/launch")
def launch_app():
    global device_serial
    apk = request.files.get("apk")
    app_id = request.form.get("appId", "")
    if not apk or not apk.filename or not re.fullmatch(r"[A-Za-z0-9_-]{1,100}", app_id):
        return jsonify({"status": "error", "message": "A valid APK and appId are required"}), 400

    serial = connected_device()
    if not serial:
        return jsonify({"status": "error", "message": "No Android device is connected"}), 409

    temp_path = Path(os.environ.get("DROIDSPACE_UPLOAD_DIR", "/tmp")) / f"droidspace-{app_id}.apk"
    try:
        apk.save(temp_path)
        metadata = run([AAPT, "dump", "badging", str(temp_path)], timeout=30)
        match = re.search(r"^package: name='([^']+)'", metadata.stdout, re.MULTILINE)
        if metadata.returncode != 0 or not match:
            return jsonify({"status": "error", "message": "Could not read APK package name. Install Android build-tools (aapt)."}), 422
        package_name = match.group(1)
        install = run([ADB, "-s", serial, "install", "-r", str(temp_path)], timeout=180)
        if install.returncode != 0:
            return jsonify({"status": "error", "message": install.stderr or install.stdout or "APK installation failed"}), 422
        launch = run([ADB, "-s", serial, "shell", "monkey", "-p", package_name, "1"], timeout=30)
        if launch.returncode != 0:
            return jsonify({"status": "error", "message": launch.stderr or launch.stdout or "App launch failed"}), 422
        with state_lock:
            device_serial = serial
        return jsonify({
            "status": "launched",
            "streamUrl": request.host_url.rstrip("/") + "/api/device/stream",
        })
    except subprocess.TimeoutExpired:
        return jsonify({"status": "error", "message": "Android command timed out"}), 504
    finally:
        try:
            temp_path.unlink(missing_ok=True)
        except OSError:
            pass


if __name__ == "__main__":
    if HOST not in {"127.0.0.1", "localhost", "::1"} and not TOKEN:
        raise SystemExit("DROIDSPACE_TOKEN is required when binding to a non-loopback address.")
    app.run(host=HOST, port=PORT, threaded=True)
