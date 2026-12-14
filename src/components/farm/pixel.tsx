import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function SectionTitle({ children }: { children: ReactNode }) {
  return (
    <h2 className="mb-2 flex items-center gap-2 text-base font-bold tracking-tight">
      {children}
    </h2>
  );
}

export function Panel({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("pixel-border bg-card p-4 text-card-foreground", className)}>{children}</div>;
}

export function Bar({ value, className }: { value: number; className?: string }) {
  return (
    <div className="h-3.5 w-full border-2 border-foreground bg-background">
      <div
        className={cn("h-full bg-primary transition-[width] duration-500", className)}
        style={{ width: `${Math.max(0, Math.min(100, value))}%` }}
      />
    </div>
  );
}
