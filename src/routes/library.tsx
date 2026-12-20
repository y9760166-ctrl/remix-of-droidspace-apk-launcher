import { createFileRoute } from "@tanstack/react-router";
import { LibraryBig } from "lucide-react";

import { ApkUpload } from "@/components/apk-upload";
import { AppCard } from "@/components/app-card";
import { PageHeader } from "@/components/page-header";
import { useDroidSpace } from "@/lib/droidspace-context";

export const Route = createFileRoute("/library")({
  head: () => ({
    meta: [
      { title: "ספריית האפליקציות | DroidSpace" },
      { name: "description", content: "ניהול קובצי APK שנשמרו מקומית בספריית DroidSpace." },
      { property: "og:title", content: "ספריית האפליקציות | DroidSpace" },
      { property: "og:description", content: "ניהול קובצי APK שנשמרו מקומית בספריית DroidSpace." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Library,
});

function Library() {
  const { apps, appsLoaded } = useDroidSpace();
  return (
    <>
      <PageHeader eyebrow="מרחב האפליקציות" title="ספריית האפליקציות" description="כל קובצי ה-APK שלך במקום אחד. בחרו אפליקציה כדי לעבור למכשיר ולהפעיל אותה." actions={<ApkUpload compact />} />
      {!appsLoaded ? <div className="rounded-3xl border bg-card p-16 text-center text-muted-foreground">טוען את הספרייה המקומית…</div> : apps.length > 0 ? (
        <div className="enter-animation grid gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">{apps.map((app, index) => <AppCard key={app.id} app={app} index={index} />)}</div>
      ) : (
        <section className="enter-animation gradient-panel rounded-3xl border px-6 py-20 text-center shadow-panel">
          <div className="mx-auto grid size-20 place-items-center rounded-3xl bg-primary/10 text-primary"><LibraryBig className="size-8" /></div>
          <h2 className="mt-6 text-2xl font-bold">כאן יופיעו האפליקציות שלך</h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">לחצו על „העלה אפליקציית APK” למעלה ובחרו קובץ. הקובץ יישמר במכשיר שלך ולא יישלח לענן.</p>
        </section>
      )}
    </>
  );
}
