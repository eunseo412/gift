import { cn } from "@/lib/utils";
import type { ButtonHTMLAttributes, HTMLAttributes, ReactNode } from "react";

export function PixelCard({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("pixel-border bg-card text-card-foreground p-4", className)}
      {...props}
    />
  );
}

type PixelButtonVariant = "primary" | "secondary" | "accent" | "card" | "destructive";

interface PixelButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: PixelButtonVariant;
}

const variantStyles: Record<PixelButtonVariant, string> = {
  primary: "bg-primary text-primary-foreground",
  secondary: "bg-secondary text-secondary-foreground",
  accent: "bg-accent text-accent-foreground",
  card: "bg-card text-card-foreground",
  destructive: "bg-destructive text-destructive-foreground",
};

export function PixelButton({
  className,
  variant = "primary",
  type = "button",
  ...props
}: PixelButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        "pixel-border-sm pixel-press cursor-pointer px-4 py-2.5 text-sm font-bold select-none disabled:pointer-events-none disabled:opacity-50",
        variantStyles[variant],
        className,
      )}
      {...props}
    />
  );
}

export function PixelBadge({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 border-2 border-foreground bg-accent px-2 py-0.5 text-xs font-bold text-accent-foreground",
        className,
      )}
    >
      {children}
    </span>
  );
}

interface PixelProgressProps {
  value: number;
  max?: number;
  className?: string;
  barClassName?: string;
}

export function PixelProgress({
  value,
  max = 100,
  className,
  barClassName,
}: PixelProgressProps) {
  const pct = Math.max(0, Math.min(100, Math.round((value / max) * 100)));
  return (
    <div className={cn("h-4 w-full border-2 border-foreground bg-background", className)}>
      <div
        className={cn("h-full bg-primary transition-[width] duration-500", barClassName)}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

export function SectionTitle({
  icon,
  children,
  className,
}: {
  icon?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <h2
      className={cn(
        "flex items-center gap-2 text-base font-bold tracking-tight",
        className,
      )}
    >
      <span className="inline-block h-3 w-3 border-2 border-foreground bg-accent" />
      {icon}
      {children}
    </h2>
  );
}

export function PixelInput({
  className,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        "pixel-border-sm w-full bg-background px-3 py-2 text-sm outline-none placeholder:text-muted-foreground focus:bg-secondary",
        className,
      )}
      {...props}
    />
  );
}
