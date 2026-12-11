import { Link, useRouterState } from "@tanstack/react-router";
import { Home, Store, Sprout, Trophy, Truck } from "lucide-react";
import { cn } from "@/lib/utils";

const items = [
  { to: "/", label: "내 농장", icon: Home },
  { to: "/market", label: "마켓", icon: Store },
  { to: "/timeline", label: "성장", icon: Sprout },
  { to: "/rewards", label: "리워드", icon: Trophy },
  { to: "/delivery", label: "배송", icon: Truck },
] as const;

export function BottomNav() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  return (
    <nav className="fixed bottom-0 left-1/2 z-50 w-full max-w-[430px] -translate-x-1/2 border-t-[3px] border-foreground bg-card">
      <div className="grid grid-cols-5">
        {items.map(({ to, label, icon: Icon }) => {
          const active = pathname === to;
          return (
            <Link
              key={to}
              to={to}
              activeOptions={{ exact: true }}
              className={cn(
                "flex flex-col items-center gap-1 py-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] text-[11px] font-bold transition-colors",
                active
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-secondary",
              )}
            >
              <Icon className="h-5 w-5" strokeWidth={2.5} />
              {label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
