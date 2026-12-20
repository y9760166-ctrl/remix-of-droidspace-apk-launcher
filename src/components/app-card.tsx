import { Play, Trash2, PackageOpen } from "lucide-react";
import { useNavigate } from "@tanstack/react-router";

import { Button } from "@/components/ui/button";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { formatBytes, formatDate } from "@/lib/apk";
import type { ApkRecord } from "@/lib/droidspace-types";
import { useDroidSpace } from "@/lib/droidspace-context";
import { cn } from "@/lib/utils";

export function AppCard({ app, index = 0 }: { app: ApkRecord; index?: number }) {
  const navigate = useNavigate();
  const { removeApp } = useDroidSpace();
  return (
    <article className="group relative overflow-hidden rounded-2xl border bg-card p-5 transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-panel">
      <div className="absolute -left-12 -top-12 size-28 rounded-full bg-primary/0 blur-2xl transition-colors group-hover:bg-primary/10" />
      <div className="relative flex items-start justify-between gap-3">
        <div className={cn("grid size-14 shrink-0 place-items-center rounded-2xl shadow-lg", `app-icon-${(index % 4) + 1}`)}>
          <PackageOpen className="size-6 text-primary-foreground" />
        </div>
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="ghost" size="icon-sm" className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive" aria-label={`מחק את ${app.name}`}><Trash2 /></Button>
          </AlertDialogTrigger>
          <AlertDialogContent className="rounded-2xl border bg-popover text-right" dir="rtl">
            <AlertDialogHeader className="text-right sm:text-right">
              <AlertDialogTitle>להסיר את {app.name}?</AlertDialogTitle>
              <AlertDialogDescription>קובץ ה-APK יימחק מהאחסון המקומי. לא ניתן לבטל פעולה זו.</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter className="gap-2 sm:space-x-0">
              <AlertDialogCancel className="rounded-xl">ביטול</AlertDialogCancel>
              <AlertDialogAction className="rounded-xl bg-destructive text-destructive-foreground hover:bg-destructive/90" onClick={() => void removeApp(app.id)}>מחיקת אפליקציה</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
      <h3 className="relative mt-5 truncate text-lg font-bold" title={app.name}>{app.name}</h3>
      <p className="relative mt-1 truncate text-xs text-muted-foreground" dir="ltr">{app.fileName}</p>
      <div className="relative mt-4 flex items-center gap-2 text-xs text-muted-foreground"><span>{formatBytes(app.size)}</span><span>·</span><span>נוספה ב{formatDate(app.uploadedAt)}</span></div>
      <Button className="relative mt-5 w-full rounded-xl bg-secondary font-semibold text-secondary-foreground hover:bg-accent" onClick={() => void navigate({ to: "/emulator", search: { app: app.id } })}>
        <Play className="fill-current" />הפעל אפליקציה
      </Button>
    </article>
  );
}
