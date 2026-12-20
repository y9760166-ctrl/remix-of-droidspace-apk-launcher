import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { toast } from "sonner";

import { toApkRecord, validateApk } from "./apk";
import { clearApks, deleteApk, getApk, listApks, putApk } from "./apk-store";
import { DEFAULT_SETTINGS, type ApkRecord, type DroidSettings, type LaunchRecord, type RuntimeState } from "./droidspace-types";
import { checkRuntime, launchRuntimeApp, startRuntime, stopRuntime } from "./runtime-client";

const SETTINGS_KEY = "droidspace-settings";
const HISTORY_KEY = "droidspace-history";

interface DroidSpaceContextValue {
  apps: ApkRecord[];
  appsLoaded: boolean;
  history: LaunchRecord[];
  settings: DroidSettings;
  runtime: RuntimeState;
  uploadFiles: (files: File[]) => Promise<void>;
  removeApp: (id: string) => Promise<void>;
  removeAllApps: () => Promise<void>;
  clearHistory: () => void;
  updateSettings: (settings: Partial<DroidSettings>) => void;
  resetSettings: () => void;
  checkRuntimeConnection: () => Promise<boolean>;
  startDevice: () => Promise<boolean>;
  stopDevice: () => Promise<void>;
  launchApp: (id: string) => Promise<boolean>;
}

const DroidSpaceContext = createContext<DroidSpaceContextValue | null>(null);

function readSettings(): DroidSettings {
  try {
    const stored = localStorage.getItem(SETTINGS_KEY);
    return stored ? { ...DEFAULT_SETTINGS, ...(JSON.parse(stored) as Partial<DroidSettings>) } : DEFAULT_SETTINGS;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function readHistory(): LaunchRecord[] {
  try {
    return JSON.parse(localStorage.getItem(HISTORY_KEY) ?? "[]") as LaunchRecord[];
  } catch {
    return [];
  }
}

export function DroidSpaceProvider({ children }: { children: ReactNode }) {
  const [apps, setApps] = useState<ApkRecord[]>([]);
  const [appsLoaded, setAppsLoaded] = useState(false);
  const [history, setHistory] = useState<LaunchRecord[]>([]);
  const [settings, setSettings] = useState<DroidSettings>(DEFAULT_SETTINGS);
  const [settingsLoaded, setSettingsLoaded] = useState(false);
  const [runtime, setRuntime] = useState<RuntimeState>({
    status: "disconnected",
    message: "לא מחובר לשירות Android מקומי",
    streamUrl: null,
  });

  useEffect(() => {
    listApks()
      .then(setApps)
      .catch(() => toast.error("לא ניתן לקרוא את ספריית האפליקציות המקומית."))
      .finally(() => setAppsLoaded(true));
    setSettings(readSettings());
    setSettingsLoaded(true);
    setHistory(readHistory());
  }, []);

  useEffect(() => {
    if (settingsLoaded) localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  }, [settings, settingsLoaded]);

  const uploadFiles = useCallback(async (files: File[]) => {
    let uploaded = 0;
    for (const file of files) {
      const validationError = await validateApk(file);
      if (validationError) {
        toast.error(validationError);
        continue;
      }
      const duplicate = apps.some((app) => app.fileName === file.name && app.size === file.size);
      if (duplicate) {
        toast.info(`האפליקציה ${file.name} כבר נמצאת בספרייה.`);
        continue;
      }
      try {
        const record = toApkRecord(file);
        await putApk(record);
        setApps((current) => [record, ...current]);
        uploaded += 1;
      } catch {
        toast.error(`לא ניתן לשמור את ${file.name}. בדקו את נפח האחסון הפנוי.`);
      }
    }
    if (uploaded > 0) toast.success(uploaded === 1 ? "האפליקציה נוספה לספרייה." : `${uploaded} אפליקציות נוספו לספרייה.`);
  }, [apps]);

  const removeApp = useCallback(async (id: string) => {
    try {
      await deleteApk(id);
      setApps((current) => current.filter((app) => app.id !== id));
      toast.success("האפליקציה הוסרה מהספרייה.");
    } catch {
      toast.error("לא ניתן למחוק את האפליקציה.");
    }
  }, []);

  const removeAllApps = useCallback(async () => {
    try {
      await clearApks();
      setApps([]);
      toast.success("כל האפליקציות הוסרו מהמכשיר.");
    } catch {
      toast.error("לא ניתן לנקות את הספרייה.");
    }
  }, []);

  const clearHistory = useCallback(() => {
    localStorage.removeItem(HISTORY_KEY);
    setHistory([]);
    toast.success("היסטוריית ההפעלות נוקתה.");
  }, []);

  const updateSettings = useCallback((nextSettings: Partial<DroidSettings>) => {
    setSettings((current) => ({ ...current, ...nextSettings }));
    if (nextSettings.runtimeUrl) {
      setRuntime({ status: "disconnected", message: "כתובת השירות השתנתה. יש לבדוק חיבור.", streamUrl: null });
    }
  }, []);

  const resetSettings = useCallback(() => {
    setSettings(DEFAULT_SETTINGS);
    setRuntime({ status: "disconnected", message: "ההגדרות אופסו. יש לבדוק חיבור.", streamUrl: null });
    toast.success("ההגדרות חזרו לברירת המחדל.");
  }, []);

  const checkRuntimeConnection = useCallback(async () => {
    setRuntime({ status: "checking", message: "בודק חיבור לשירות המקומי…", streamUrl: null });
    try {
      const result = await checkRuntime(settings);
      if (result.ready) {
        setRuntime({ status: "ready", message: "מכשיר Android מחובר ומוכן", streamUrl: result.streamUrl });
        toast.success("המכשיר מחובר ומוכן לשימוש.");
        return true;
      }
      setRuntime({ status: "disconnected", message: "השירות זמין, אך המכשיר אינו פעיל", streamUrl: null });
      toast.info("השירות המקומי זמין. כעת אפשר להפעיל מכשיר.");
      return false;
    } catch (error) {
      const message = error instanceof Error ? error.message : "החיבור לשירות המקומי נכשל.";
      setRuntime({ status: "error", message, streamUrl: null });
      toast.error(message);
      return false;
    }
  }, [settings]);

  const startDevice = useCallback(async () => {
    setRuntime({ status: "starting", message: "מפעיל מכשיר Android אמיתי…", streamUrl: null });
    try {
      const result = await startRuntime(settings);
      if (!result.ready) throw new Error("השירות לא אישר שהמכשיר מוכן. בדקו את יומן השירות המקומי.");
      setRuntime({ status: "ready", message: "מכשיר Android מחובר ומוכן", streamUrl: result.streamUrl });
      toast.success("המכשיר הופעל בהצלחה.");
      return true;
    } catch (error) {
      const message = error instanceof Error ? error.message : "הפעלת המכשיר נכשלה.";
      setRuntime({ status: "error", message, streamUrl: null });
      toast.error(message);
      return false;
    }
  }, [settings]);

  const stopDevice = useCallback(async () => {
    try {
      await stopRuntime(settings);
      setRuntime({ status: "disconnected", message: "המכשיר הופסק", streamUrl: null });
      toast.success("המכשיר הופסק.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "עצירת המכשיר נכשלה.");
    }
  }, [settings]);

  const launchApp = useCallback(async (id: string) => {
    const record = await getApk(id);
    if (!record) {
      toast.error("קובץ האפליקציה לא נמצא.");
      return false;
    }
    try {
      const result = await launchRuntimeApp(settings, record.id, record.file, record.fileName);
      if (!result.launched) throw new Error("השירות לא אישר שהאפליקציה הופעלה.");
      setRuntime((current) => ({ ...current, streamUrl: result.streamUrl ?? current.streamUrl }));
      const launch: LaunchRecord = { id: crypto.randomUUID(), appId: id, appName: record.name, launchedAt: Date.now() };
      setHistory((current) => {
        const next = [launch, ...current].slice(0, 30);
        localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
        return next;
      });
      toast.success(`${record.name} הופעלה במכשיר.`);
      return true;
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "הפעלת האפליקציה נכשלה.");
      return false;
    }
  }, [settings]);

  const value = useMemo<DroidSpaceContextValue>(() => ({
    apps, appsLoaded, history, settings, runtime, uploadFiles, removeApp, removeAllApps,
    clearHistory, updateSettings, resetSettings, checkRuntimeConnection, startDevice, stopDevice, launchApp,
  }), [apps, appsLoaded, history, settings, runtime, uploadFiles, removeApp, removeAllApps, clearHistory, updateSettings, resetSettings, checkRuntimeConnection, startDevice, stopDevice, launchApp]);

  return <DroidSpaceContext.Provider value={value}>{children}</DroidSpaceContext.Provider>;
}

export function useDroidSpace(): DroidSpaceContextValue {
  const context = useContext(DroidSpaceContext);
  if (!context) throw new Error("useDroidSpace must be used inside DroidSpaceProvider");
  return context;
}
