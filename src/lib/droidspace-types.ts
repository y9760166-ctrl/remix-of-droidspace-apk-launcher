export interface ApkRecord {
  id: string;
  name: string;
  fileName: string;
  size: number;
  uploadedAt: number;
  file: Blob;
}

export interface LaunchRecord {
  id: string;
  appId: string;
  appName: string;
  launchedAt: number;
}

export interface DroidSettings {
  resolution: string;
  scale: number;
  deviceModel: string;
  androidVersion: string;
  runtimeUrl: string;
}

export type RuntimeStatus = "disconnected" | "checking" | "starting" | "ready" | "error";

export interface RuntimeState {
  status: RuntimeStatus;
  message: string;
  streamUrl: string | null;
}

export const DEFAULT_SETTINGS: DroidSettings = {
  resolution: "1080x2400",
  scale: 100,
  deviceModel: "Pixel 8",
  androidVersion: "14",
  runtimeUrl: "http://127.0.0.1:8787",
};
