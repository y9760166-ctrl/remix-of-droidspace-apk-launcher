# DroidSpace Runtime Service

This directory is reserved for the device runtime service that connects the web interface to an Android device or emulator through ADB.

## Current status

The runtime service is not implemented yet. The website does not provide cloud Android execution until a real Android runtime and a secured service are deployed.

## Planned requirements

- A running Android device or emulator accessible through ADB.
- A backend service that authenticates clients and validates APK uploads.
- A secure connection between the web application and the runtime service.

Do not expose an unauthenticated ADB or runtime endpoint to the public internet.
