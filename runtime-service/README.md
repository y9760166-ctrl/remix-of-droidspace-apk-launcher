# DroidSpace Runtime Service

An initial ADB-backed runtime bridge for the DroidSpace web frontend.

## What this version can do

- Detect an Android device or emulator that is **already running** and visible to ADB.
- Return device status through `GET /api/device/status`.
- Mark the connected device session active through `POST /api/device/start`.
- Stream real device screenshots as an MJPEG response through `GET /api/device/stream`.
- Install an uploaded APK and launch its package through `POST /api/apps/launch`.
- Stop the stream session through `POST /api/device/stop`.

## Important limitations

This service does **not** create or boot an Android emulator. It requires a real Android device with USB debugging enabled, or an emulator that has already been started separately. ADB must list it as `device` (not `offline` or `unauthorized`).

This is a first integration milestone, not a hosted cloud Android service. It supports one connected device and basic screenshot streaming; it does not yet provide touch/keyboard forwarding, multi-user isolation, persistent app storage management, or production deployment.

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
