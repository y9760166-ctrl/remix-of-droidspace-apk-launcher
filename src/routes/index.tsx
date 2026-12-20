import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Boxes, Database, HardDrive, LibraryBig, MousePointer2, Plus, ShieldCheck, Smartphone, Upload } from "lucide-react";

import { ApkUpload } from "@/components/apk-upload";
import { AppCard } from "@/components/app-card";
import { DeviceStatusCard } from "@/components/device-status-card";
import { formatBytes } from "@/lib/apk";
import { useDroidSpace } from "@/lib/droidspace-context";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "DroidSpace | סקירה כללית" },
      { name: "description", content: "מרחב אישי ומאובטח להעלאה ולהפעלה של אפליקציות Android בדפדפן." },
      { property: "og:title", content: "DroidSpace | סקירה כללית" },
      { property: "og:description", content: "מרחב אישי ומאובטח להעלאה ולהפעלה של אפליקציות Android בדפדפן." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  const { apps } = useDroidSpace();
  const totalSize = apps.reduce((sum, app) => sum + app.size, 0);

  return (
    <>
      <header className="enter-animation mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-primary"><span className="h-px w-7 bg-primary" />מרחב העבודה האישי שלך</div>
          <h1 className="text-3xl font-bold tracking-tight sm:text-[2.25rem]">ברוכים הבאים ל-<span dir="ltr">DroidSpace</span></h1>
          <p className="mt-2 text-sm leading-6 text-muted-foreground sm:text-base">כל אפליקציות ה-Android שלך, במקום אחד פשוט ומאובטח.</p>
        </div>
        <div className="hidden items-center gap-2 rounded-full border bg-card px-4 py-2 text-xs font-medium text-muted-foreground md:flex"><ShieldCheck className="size-4 text-success" />מקומי. פרטי. שלך.</div>
      </header>

      <section className="enter-animation enter-delay mb-7 grid grid-cols-2 gap-3 xl:grid-cols-3">
        <div className="flex items-center gap-3 rounded-2xl border bg-card/70 p-4">
          <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary"><Boxes className="size-5" /></div>
          <div className="min-w-0"><p className="text-xs text-muted-foreground">אפליקציות בספרייה</p><p className="mt-0.5 text-xl font-bold">{apps.length}</p></div>
        </div>
        <div className="flex items-center gap-3 rounded-2xl border bg-card/70 p-4">
          <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-info/10 text-info"><HardDrive className="size-5" /></div>
          <div className="min-w-0"><p className="text-xs text-muted-foreground">אחסון מקומי</p><p className="mt-0.5 truncate text-xl font-bold" dir="ltr">{formatBytes(totalSize)}</p></div>
        </div>
        <div className="col-span-2 hidden items-center gap-3 rounded-2xl border bg-card/70 p-4 xl:col-span-1 xl:flex">
          <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-success/10 text-success"><Database className="size-5" /></div>
          <div><p className="text-xs text-muted-foreground">שמירת קבצים</p><p className="mt-0.5 text-sm font-semibold">במכשיר שלך בלבד</p></div>
        </div>
      </section>

      <div className="enter-animation enter-delay grid gap-6 xl:grid-cols-[minmax(0,1.7fr)_minmax(300px,0.8fr)]">
        <ApkUpload />
        <DeviceStatusCard />
      </div>

      <section className="enter-animation enter-delay-2 mt-10">
        <div className="mb-5 flex items-end justify-between gap-4">
          <div><h2 className="text-xl font-bold">ספריית האפליקציות</h2><p className="mt-1 text-sm text-muted-foreground">כל הקבצים שהעלית, מוכנים להפעלה.</p></div>
          {apps.length > 0 && <Link to="/library" className="flex items-center gap-1.5 text-sm font-semibold text-primary hover:text-primary-glow">לספרייה המלאה<ArrowLeft className="size-4" /></Link>}
        </div>
        {apps.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{apps.slice(0, 3).map((app, index) => <AppCard key={app.id} app={app} index={index} />)}</div>
        ) : (
          <div className="rounded-3xl border border-dashed bg-card/35 px-6 py-12 text-center">
            <div className="mx-auto grid size-14 place-items-center rounded-2xl bg-secondary text-muted-foreground"><LibraryBig className="size-6" /></div>
            <h3 className="mt-4 font-semibold">הספרייה שלך עדיין ריקה</h3>
            <p className="mt-1 text-sm text-muted-foreground">העלו את קובץ ה-APK הראשון כדי להתחיל.</p>
          </div>
        )}
      </section>

      <section className="mt-10 rounded-2xl border bg-card/40 p-5 sm:p-6">
        <div className="grid gap-6 sm:grid-cols-3">
          {[{ icon: Upload, title: "מעלים", text: "בוחרים קובץ APK ושומרים מקומית" }, { icon: Smartphone, title: "מתחברים", text: "מפעילים שירות Android מקומי אמיתי" }, { icon: MousePointer2, title: "עובדים", text: "משתמשים במקלדת ובעכבר בדפדפן" }].map((step, index) => (
            <div key={step.title} className="flex items-center gap-4">
              <div className="relative grid size-11 shrink-0 place-items-center rounded-xl bg-secondary text-primary"><step.icon className="size-5" /><span className="absolute -right-1 -top-1 grid size-5 place-items-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">{index + 1}</span></div>
              <div><h3 className="text-sm font-semibold">{step.title}</h3><p className="mt-1 text-xs leading-5 text-muted-foreground">{step.text}</p></div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
