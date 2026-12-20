import { CloudUpload, FileUp, LoaderCircle, ShieldCheck } from "lucide-react";
import { useRef, useState, type DragEvent } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { useDroidSpace } from "@/lib/droidspace-context";
import { cn } from "@/lib/utils";

export function ApkUpload({ compact = false }: { compact?: boolean }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const { uploadFiles } = useDroidSpace();

  const handleFiles = async (files: File[]) => {
    if (files.length === 0) return;
    setUploading(true);
    await uploadFiles(files);
    setUploading(false);
    if (inputRef.current) inputRef.current.value = "";
  };

  const onDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);
    void handleFiles(Array.from(event.dataTransfer.files));
  };

  const input = <input ref={inputRef} type="file" accept=".apk,application/vnd.android.package-archive" multiple className="sr-only" suppressHydrationWarning aria-label="בחירת קובצי APK" onChange={(event) => void handleFiles(Array.from(event.target.files ?? []))} />;

  if (compact) {
    return <>
      {input}
      <Button className="gradient-primary shadow-primary h-11 rounded-xl px-5 font-semibold hover:opacity-90" onClick={() => inputRef.current?.click()} disabled={uploading}>
        {uploading ? <LoaderCircle className="animate-spin" /> : <FileUp />}
        העלה אפליקציית APK
      </Button>
    </>;
  }

  return (
    <section
      className={cn("gradient-panel relative overflow-hidden rounded-3xl border p-6 shadow-panel transition-all sm:p-8", dragging && "border-primary ring-3 ring-primary/20")}
      onDragOver={(event) => { event.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={onDrop}
      aria-label="אזור העלאת אפליקציות"
    >
      <div className="subtle-grid pointer-events-none absolute inset-0 opacity-20" />
      <div className="absolute -left-20 -top-24 size-56 rounded-full bg-primary/10 blur-3xl" />
      {input}
      <div className="relative flex min-h-[270px] flex-col items-center justify-center text-center">
        <div className={cn("relative mb-5 grid size-20 place-items-center rounded-3xl border border-primary/30 bg-primary/10 transition-transform duration-300", dragging && "scale-110")}>
          <div className="absolute inset-2 rounded-2xl border border-primary/15" />
          {uploading ? <LoaderCircle className="size-8 animate-spin text-primary" /> : <CloudUpload className="size-8 text-primary" strokeWidth={1.7} />}
        </div>
        <h2 className="text-xl font-bold">{dragging ? "שחררו כדי להעלות" : "האפליקציה הבאה שלך מתחילה כאן"}</h2>
        <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">גררו קובץ APK לכאן, או בחרו אחד מהמכשיר. הקובץ נשמר אצלך בלבד.</p>
        <Button size="lg" className="gradient-primary shadow-primary mt-6 h-12 rounded-xl px-7 font-semibold hover:opacity-90" onClick={() => inputRef.current?.click()} disabled={uploading}>
          <FileUp className="size-5" />
          העלה אפליקציית APK
        </Button>
        <div className="mt-5 flex items-center gap-2 text-xs text-muted-foreground"><ShieldCheck className="size-3.5 text-success" />תומך בקובצי APK עד 2GB · ללא העלאה לענן</div>
      </div>
    </section>
  );
}
