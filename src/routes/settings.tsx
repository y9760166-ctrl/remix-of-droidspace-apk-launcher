import { createFileRoute } from "@tanstack/react-router";
import { CheckCircle2, Database, MonitorCog, RotateCcw, RotateCw, Server, Settings2, Trash2 } from "lucide-react";
import { useState } from "react";

import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { useDroidSpace } from "@/lib/droidspace-context";

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "הגדרות | DroidSpace" },
      { name: "description", content: "הגדרות תצוגה, מכשיר Android וחיבור לשירות המקומי של DroidSpace." },
      { property: "og:title", content: "הגדרות | DroidSpace" },
      { property: "og:description", content: "הגדרות תצוגה, מכשיר Android וחיבור לשירות המקומי של DroidSpace." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Settings,
});

function Settings() {
  const { settings, updateSettings, resetSettings, history, clearHistory, apps, removeAllApps, runtime, checkRuntimeConnection } = useDroidSpace();
  const [checking, setChecking] = useState(false);
  const check = async () => { setChecking(true); await checkRuntimeConnection(); setChecking(false); };

  return (
    <>
      <PageHeader eyebrow="התאמה אישית" title="הגדרות" description="הגדירו את מכשיר ה-Android, איכות התצוגה והחיבור לשירות המקומי." actions={<Button variant="outline" className="rounded-xl" onClick={resetSettings}><RotateCcw />איפוס הגדרות</Button>} />
      <div className="enter-animation grid gap-6 xl:grid-cols-2">
        <section className="rounded-3xl border bg-card p-6 shadow-panel sm:p-7">
          <div className="flex items-center gap-3"><div className="grid size-11 place-items-center rounded-xl bg-primary/10 text-primary"><MonitorCog className="size-5" /></div><div><h2 className="text-lg font-bold">תצוגת Android</h2><p className="text-xs text-muted-foreground">ההגדרות יישלחו לשירות בעת ההפעלה</p></div></div>
          <div className="mt-7 space-y-6">
            <div><label className="mb-2.5 block text-sm font-medium">רזולוציית מסך</label><Select value={settings.resolution} onValueChange={(resolution) => updateSettings({ resolution })}><SelectTrigger className="h-12 rounded-xl bg-secondary/45" aria-label="רזולוציית מסך"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="1080x2400">1080 × 2400 — Full HD+</SelectItem><SelectItem value="720x1600">720 × 1600 — HD+</SelectItem><SelectItem value="1440x3120">1440 × 3120 — QHD+</SelectItem></SelectContent></Select></div>
            <div><div className="mb-4 flex items-center justify-between"><label className="text-sm font-medium">קנה מידה לתצוגה</label><span className="rounded-lg bg-secondary px-2.5 py-1 text-xs font-semibold text-primary">{settings.scale}%</span></div><Slider value={[settings.scale]} min={50} max={150} step={5} onValueChange={(value) => updateSettings({ scale: value[0] ?? 100 })} aria-label="קנה מידה לתצוגה" /><div className="mt-2 flex justify-between text-[11px] text-muted-foreground"><span>150%</span><span>50%</span></div></div>
          </div>
        </section>

        <section className="rounded-3xl border bg-card p-6 shadow-panel sm:p-7">
          <div className="flex items-center gap-3"><div className="grid size-11 place-items-center rounded-xl bg-primary-glow/10 text-primary-glow"><Settings2 className="size-5" /></div><div><h2 className="text-lg font-bold">פרופיל מכשיר</h2><p className="text-xs text-muted-foreground">דגם וגרסת מערכת ההפעלה</p></div></div>
          <div className="mt-7 grid gap-5 sm:grid-cols-2">
            <div><label className="mb-2.5 block text-sm font-medium">דגם המכשיר</label><Select value={settings.deviceModel} onValueChange={(deviceModel) => updateSettings({ deviceModel })}><SelectTrigger className="h-12 rounded-xl bg-secondary/45" aria-label="דגם המכשיר"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="Pixel 8">Pixel 8</SelectItem><SelectItem value="Pixel 7">Pixel 7</SelectItem><SelectItem value="Pixel 6">Pixel 6</SelectItem><SelectItem value="Generic Phone">Generic Phone</SelectItem></SelectContent></Select></div>
            <div><label className="mb-2.5 block text-sm font-medium">גרסת Android</label><Select value={settings.androidVersion} onValueChange={(androidVersion) => updateSettings({ androidVersion })}><SelectTrigger className="h-12 rounded-xl bg-secondary/45" aria-label="גרסת Android"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="15">Android 15</SelectItem><SelectItem value="14">Android 14</SelectItem><SelectItem value="13">Android 13</SelectItem></SelectContent></Select></div>
          </div>
          <p className="mt-5 rounded-xl bg-secondary/45 p-3 text-xs leading-5 text-muted-foreground">השירות המקומי אחראי ליצור מכשיר התואם לפרופיל. בחירה כאן אינה מפעילה מכשיר מדומה.</p>
        </section>

        <section className="rounded-3xl border bg-card p-6 shadow-panel sm:p-7 xl:col-span-2">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
            <div className="flex items-center gap-3"><div className="grid size-11 place-items-center rounded-xl bg-info/10 text-info"><Server className="size-5" /></div><div><h2 className="text-lg font-bold">שירות Android מקומי</h2><p className="text-xs text-muted-foreground">חיבור ישיר בין הדפדפן לשירות שרץ במחשב שלך</p></div></div>
            <div className="flex items-center gap-2 rounded-full border bg-secondary/45 px-3 py-1.5 text-xs"><span className={runtime.status === "ready" ? "size-2 rounded-full bg-success" : "size-2 rounded-full bg-muted-foreground"} />{runtime.status === "ready" ? "מחובר" : "לא מחובר"}</div>
          </div>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="flex-1"><label htmlFor="runtime-url" className="mb-2.5 block text-sm font-medium">כתובת השירות</label><Input id="runtime-url" dir="ltr" className="h-12 rounded-xl bg-secondary/45 text-left" value={settings.runtimeUrl} onChange={(event) => updateSettings({ runtimeUrl: event.target.value })} placeholder="http://127.0.0.1:8787" /></div>
            <Button className="gradient-primary h-12 rounded-xl px-6 font-semibold" onClick={() => void check()} disabled={checking || !settings.runtimeUrl}>{checking ? <RotateCw className="animate-spin" /> : <CheckCircle2 />}בדוק חיבור</Button>
          </div>
          <div className="mt-5 rounded-2xl border border-info/20 bg-info/5 p-4">
            <h3 className="text-sm font-semibold text-info">ממשק הנדרש מהשירות המקומי</h3>
            <p className="mt-1 text-xs leading-5 text-muted-foreground">השירות צריך לאפשר CORS ולספק ממשק HTTP. בעת שימוש בכתובת HTTPS, ייתכן שגם השירות המקומי יצטרך תעודת HTTPS.</p>
            <div className="mt-3 grid gap-2 font-mono text-[11px] sm:grid-cols-2" dir="ltr">
              <code className="rounded-lg bg-background/60 p-2.5">GET /api/device/status</code><code className="rounded-lg bg-background/60 p-2.5">POST /api/device/start</code><code className="rounded-lg bg-background/60 p-2.5">POST /api/device/stop</code><code className="rounded-lg bg-background/60 p-2.5">POST /api/apps/launch</code>
            </div>
            <p className="mt-3 text-[11px] leading-5 text-muted-foreground">תגובת התחלה מוצלחת: <code dir="ltr">{"{ \"status\": \"ready\", \"streamUrl\": \"https://…\" }"}</code>. הפעלת אפליקציה מצפה ל-<code dir="ltr">{"{ \"status\": \"launched\" }"}</code>.</p>
          </div>
        </section>

        <section className="rounded-3xl border bg-card p-6 shadow-panel sm:p-7 xl:col-span-2">
          <div className="flex items-center gap-3"><div className="grid size-11 place-items-center rounded-xl bg-destructive/10 text-destructive"><Database className="size-5" /></div><div><h2 className="text-lg font-bold">נתונים והיסטוריה</h2><p className="text-xs text-muted-foreground">ניהול המידע השמור במכשיר הזה</p></div></div>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <div className="flex flex-col justify-between gap-5 rounded-2xl bg-secondary/40 p-5 sm:flex-row sm:items-center"><div><h3 className="text-sm font-semibold">היסטוריית הפעלות</h3><p className="mt-1 text-xs text-muted-foreground">{history.length} הפעלות שאושרו על ידי השירות</p></div><AlertDialog><AlertDialogTrigger asChild><Button variant="outline" className="rounded-xl" disabled={history.length === 0}><Trash2 />נקה היסטוריה</Button></AlertDialogTrigger><AlertDialogContent className="rounded-2xl bg-popover text-right" dir="rtl"><AlertDialogHeader className="text-right sm:text-right"><AlertDialogTitle>לנקות את היסטוריית ההפעלות?</AlertDialogTitle><AlertDialogDescription>האפליקציות יישארו בספרייה. רשימת ההפעלות בלבד תימחק.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter className="gap-2 sm:space-x-0"><AlertDialogCancel className="rounded-xl">ביטול</AlertDialogCancel><AlertDialogAction className="rounded-xl" onClick={clearHistory}>ניקוי היסטוריה</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog></div>
            <div className="flex flex-col justify-between gap-5 rounded-2xl bg-secondary/40 p-5 sm:flex-row sm:items-center"><div><h3 className="text-sm font-semibold">כל ספריית ה-APK</h3><p className="mt-1 text-xs text-muted-foreground">{apps.length} אפליקציות שמורות מקומית</p></div><AlertDialog><AlertDialogTrigger asChild><Button variant="outline" className="rounded-xl text-destructive hover:text-destructive" disabled={apps.length === 0}><Trash2 />מחק את הכל</Button></AlertDialogTrigger><AlertDialogContent className="rounded-2xl bg-popover text-right" dir="rtl"><AlertDialogHeader className="text-right sm:text-right"><AlertDialogTitle>למחוק את כל האפליקציות?</AlertDialogTitle><AlertDialogDescription>כל קובצי ה-APK יימחקו מהאחסון המקומי. לא ניתן לשחזר אותם.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter className="gap-2 sm:space-x-0"><AlertDialogCancel className="rounded-xl">ביטול</AlertDialogCancel><AlertDialogAction className="rounded-xl bg-destructive text-destructive-foreground hover:bg-destructive/90" onClick={() => void removeAllApps()}>מחיקת כל האפליקציות</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog></div>
          </div>
        </section>
      </div>
    </>
  );
}
