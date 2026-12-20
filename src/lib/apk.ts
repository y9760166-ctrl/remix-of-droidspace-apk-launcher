import type { ApkRecord } from "./droidspace-types";

const MAX_APK_SIZE = 2 * 1024 * 1024 * 1024;

export function apkNameFromFile(fileName: string): string {
  return fileName.replace(/\.apk$/i, "").replace(/[_-]+/g, " ").trim() || "אפליקציית Android";
}

export async function validateApk(file: File): Promise<string | null> {
  if (!file.name.toLowerCase().endsWith(".apk")) {
    return `הקובץ ${file.name} אינו קובץ APK.`;
  }
  if (file.size === 0) {
    return `הקובץ ${file.name} ריק.`;
  }
  if (file.size > MAX_APK_SIZE) {
    return `הקובץ ${file.name} חורג ממגבלת 2GB.`;
  }

  const header = await new Promise<ArrayBuffer>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as ArrayBuffer);
    reader.onerror = () => reject(reader.error);
    reader.readAsArrayBuffer(file.slice(0, 4));
  });
  const signature = new Uint8Array(header);
  const isZipArchive = signature[0] === 0x50 && signature[1] === 0x4b;
  if (!isZipArchive) {
    return `הקובץ ${file.name} אינו חבילת APK תקינה.`;
  }
  return null;
}

export function toApkRecord(file: File): ApkRecord {
  return {
    id: crypto.randomUUID(),
    name: apkNameFromFile(file.name),
    fileName: file.name,
    size: file.size,
    uploadedAt: Date.now(),
    file,
  };
}

export function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 MB";
  const units = ["B", "KB", "MB", "GB"];
  const unitIndex = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const value = bytes / 1024 ** unitIndex;
  return `${value.toFixed(unitIndex > 2 ? 2 : 1)} ${units[unitIndex] ?? "B"}`;
}

export function formatDate(timestamp: number): string {
  return new Intl.DateTimeFormat("he-IL", { day: "numeric", month: "short", year: "numeric" }).format(timestamp);
}

export function formatTime(timestamp: number): string {
  return new Intl.DateTimeFormat("he-IL", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).format(timestamp);
}
