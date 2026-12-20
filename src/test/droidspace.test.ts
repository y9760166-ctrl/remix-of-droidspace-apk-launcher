import { describe, expect, it } from "vitest";

import { apkNameFromFile, formatBytes, validateApk } from "@/lib/apk";
import { DEFAULT_SETTINGS } from "@/lib/droidspace-types";

function apkFile(name: string, bytes: number[] = [0x50, 0x4b, 0x03, 0x04, 1]): File {
  return new File([new Uint8Array(bytes)], name, { type: "application/vnd.android.package-archive" });
}

describe("APK handling", () => {
  it("accepts a valid APK zip signature", async () => {
    await expect(validateApk(apkFile("spotify.apk"))).resolves.toBeNull();
  });

  it("rejects files without an APK extension", async () => {
    await expect(validateApk(apkFile("notepad.txt"))).resolves.toContain("אינו קובץ APK");
  });

  it("rejects renamed files without a zip signature", async () => {
    await expect(validateApk(apkFile("broken.apk", [1, 2, 3, 4]))).resolves.toContain("אינו חבילת APK תקינה");
  });

  it("creates a readable application name from the file name", () => {
    expect(apkNameFromFile("my-cool_app.apk")).toBe("my cool app");
  });

  it("formats storage sizes", () => {
    expect(formatBytes(5 * 1024 * 1024)).toBe("5.0 MB");
  });
});

describe("device defaults", () => {
  it("starts with a local runtime and no paid service", () => {
    expect(DEFAULT_SETTINGS.runtimeUrl).toBe("http://127.0.0.1:8787");
    expect(DEFAULT_SETTINGS.scale).toBe(100);
  });
});
