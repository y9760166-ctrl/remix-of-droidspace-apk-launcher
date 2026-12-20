import type { DroidSettings } from "./droidspace-types";

interface RuntimeResponse {
  status?: string;
  streamUrl?: string;
  message?: string;
}

function runtimeUrl(baseUrl: string, path: string): string {
  return `${baseUrl.replace(/\/$/, "")}${path}`;
}

function safeStreamUrl(value: unknown): string | null {
  if (typeof value !== "string") return null;
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:" ? url.toString() : null;
  } catch {
    return null;
  }
}

async function requestRuntime(baseUrl: string, path: string, init?: RequestInit): Promise<RuntimeResponse> {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 120_000);
  try {
    const response = await fetch(runtimeUrl(baseUrl, path), {
      ...init,
      signal: controller.signal,
      headers: { Accept: "application/json", ...init?.headers },
    });
    if (!response.ok) {
      throw new Error(`השירות המקומי החזיר שגיאה (${response.status}).`);
    }
    return (await response.json()) as RuntimeResponse;
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw new Error("החיבור לשירות Android המקומי פג. ודאו שהשירות פעיל.");
    }
    if (error instanceof TypeError) {
      throw new Error("לא ניתן להתחבר לשירות המקומי. ודאו שהוא פעיל ומאפשר CORS.");
    }
    throw error;
  } finally {
    window.clearTimeout(timeout);
  }
}

export async function checkRuntime(settings: DroidSettings) {
  const result = await requestRuntime(settings.runtimeUrl, "/api/device/status");
  return { ready: result.status === "ready", streamUrl: safeStreamUrl(result.streamUrl) };
}

export async function startRuntime(settings: DroidSettings) {
  const result = await requestRuntime(settings.runtimeUrl, "/api/device/start", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      resolution: settings.resolution,
      scale: settings.scale,
      deviceModel: settings.deviceModel,
      androidVersion: settings.androidVersion,
    }),
  });
  return { ready: result.status === "ready", streamUrl: safeStreamUrl(result.streamUrl) };
}

export async function stopRuntime(settings: DroidSettings): Promise<void> {
  await requestRuntime(settings.runtimeUrl, "/api/device/stop", { method: "POST" });
}

export async function launchRuntimeApp(settings: DroidSettings, appId: string, file: Blob, fileName: string) {
  const body = new FormData();
  body.append("appId", appId);
  body.append("apk", file, fileName);
  const result = await requestRuntime(settings.runtimeUrl, "/api/apps/launch", { method: "POST", body });
  return { launched: result.status === "launched", streamUrl: safeStreamUrl(result.streamUrl) };
}


export async function sendRuntimeInput(
  settings: DroidSettings,
  payload:
    | { action: "tap"; x: number; y: number }
    | { action: "swipe"; x1: number; y1: number; x2: number; y2: number; duration: number }
    | { action: "key"; key: string },
): Promise<void> {
  await requestRuntime(settings.runtimeUrl, "/api/device/input", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}
