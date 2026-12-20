import { Smartphone } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { cn } from "@/lib/utils";

export function Logo({ compact = false, className }: { compact?: boolean; className?: string }) {
  return (
    <Link to="/" className={cn("group flex items-center gap-3", className)} aria-label="DroidSpace - דף הבית">
      <span className="gradient-primary shadow-primary relative grid size-10 shrink-0 place-items-center rounded-xl transition-transform duration-300 group-hover:scale-105">
        <Smartphone className="size-5 text-primary-foreground" strokeWidth={2.2} />
        <span className="absolute -right-0.5 -top-0.5 size-2.5 rounded-full border-2 border-background bg-primary-glow" />
      </span>
      {!compact && (
        <span className="min-w-0">
          <span className="block text-xl font-bold tracking-tight text-foreground" dir="ltr">Droid<span className="text-primary">Space</span></span>
          <span className="block text-[11px] font-medium tracking-wide text-muted-foreground">ה-Android שלך. בכל דפדפן.</span>
        </span>
      )}
    </Link>
  );
}
