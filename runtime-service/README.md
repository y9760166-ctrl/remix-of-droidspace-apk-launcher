# DroidSpace Runtime Service

An initial ADB-backed runtime bridge for the DroidSpace web frontend.

## What this version can do

- Detect an Android device or emulator that is **already running** and visible to ADB.
- Return device status through `GET /api/device/status`.
- Mark the connected device session active through `POST /api/device/start`.
- Stream real device screenshots as an MJPEG response through `GET /api/device/stream`.
- Install an uploaded APK and launch its package through `POST /api/apps/launch`.
- Stop the stream session through `POST /api/device/stop`.
- Forward validated tap, swipe, and navigation-key events through `POST /api/device/input`.

## Important limitations

This service can optionally start a **locally installed Android Virtual Device (AVD)** when configured, or use a real Android device/emulator already visible to ADB. It does not provision a cloud VM or create an AVD. ADB must list the device as `device` (not `offline` or `unauthorized`).

This is a first integration milestone, not a hosted cloud Android service. It supports one connected device, basic screenshot streaming, and validated touch/swipe/navigation input; it does not yet provide multi-user isolation, persistent app storage management, or production deployment.

## Requirements

- Python 3.10 or newer.
- Android SDK Platform-Tools (`adb`).
- Android SDK Build-Tools (`aapt`) to read APK package metadata.
- A running Android device/emulator accessible to ADB.

Install Python dependencies:

```powershell
py -m pip install -r requirements.txt
```

Make sure ADB sees the device:

```powershell
adb devices
```

Start the service on localhost:

```powershell
$env:DROIDSPACE_HOST = "127.0.0.1"
$env:DROIDSPACE_PORT = "8787"
$env:DROIDSPACE_ALLOWED_ORIGINS = "http://localhost:3000"
# Optional: enable automatic startup of an AVD already created in Android Studio
$env:EMULATOR_PATH = "C:\\Android\\Sdk\\emulator\\emulator.exe"
$env:DROIDSPACE_AVD = "Pixel_2_API_35"
py server.py
```

Set `DROIDSPACE_ALLOWED_ORIGINS` to the exact origin used by your frontend. Do not use a wildcard origin.

Then set the DroidSpace runtime URL in Settings to:

```
http://127.0.0.1:8787
```

## Security

- The default bind address is loopback (`127.0.0.1`), so the service is intended for local development.
- Do not expose this service, ADB, or its port directly to the public internet.
- A non-loopback bind is refused unless `DROIDSPACE_TOKEN` is configured. The current frontend does not yet send bearer tokens, so remote authenticated deployment is not integrated.
- Use a trusted local environment only. Before any public deployment, add end-to-end authentication, request/stream authorization, upload isolation, rate limits, and HTTPS.

## API response conventions

- Device status: `{"status":"ready"|"disconnected","streamUrl":string|null}`
- Start: `{"status":"ready","streamUrl":string}` when an already-running device is found.
- Stop: `{"status":"stopped"}`
- Launch: `{"status":"launched","streamUrl":string}`

The service never reports an emulator as running unless ADB detects a connected device.

## Input endpoint

`POST /api/device/input` accepts JSON actions while a session is active:

```json
{"action":"tap","x":0.5,"y":0.5}
{"action":"swipe","x1":0.5,"y1":0.8,"x2":0.5,"y2":0.2,"duration":350}
{"action":"key","key":"BACK"}
```

Coordinates are normalized from 0 to 1 and mapped to the connected device's actual screen dimensions. Supported keys: `BACK`, `HOME`, `ENTER`, `MENU`, `DPAD_UP`, `DPAD_DOWN`, `DPAD_LEFT`, `DPAD_RIGHT`, `DPAD_CENTER`. This endpoint is available to a future frontend control layer; the current website has not yet been wired to send these actions.

## Optional local emulator startup

To let the service boot an existing AVD, set `EMULATOR_PATH` to the Android Emulator executable and `DROIDSPACE_AVD` to the exact name shown by `emulator -list-avds`. The service waits up to 150 seconds for ADB and Android boot completion. This runs on the same computer as the service; it is not cloud hosting. The computer must have enough RAM/CPU and hardware virtualization configured.

## Verification status

The API code has been added to the repository, but it has not yet been tested against a physical Android device or emulator in this environment. Treat it as an integration milestone, not a verified deployment.
