"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, CalendarDays, Home, Receipt, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

/** Barra inferior tipo app para el celular (los clientes entran casi siempre desde el teléfono). */
export function PortalBottomNav({ slug, badges }: { slug: string; badges?: { home?: number } }) {
  const path = usePathname();
  const base = `/portal/${slug}`;
  const items = [
    { href: base, label: "Inicio", icon: Home, exact: true, badge: badges?.home },
    { href: `${base}/calendario`, label: "Calendario", icon: CalendarDays },
    { href: `${base}/presupuesto`, label: "Pagos", icon: Receipt },
    { href: `${base}/novedades`, label: "Novedades", icon: Sparkles },
    { href: `${base}/guia`, label: "Guía", icon: BookOpen },
  ];
  return (
    <nav
      aria-label="Secciones"
      className="no-print fixed inset-x-0 bottom-0 z-40 border-t border-line bg-bg/95 pb-[env(safe-area-inset-bottom)] backdrop-blur sm:hidden"
    >
      <ul className="grid grid-cols-5">
        {items.map(({ href, label, icon: Icon, exact, badge }) => {
          const active = exact ? path === href : path === href || path.startsWith(`${href}/`) || (href.endsWith("/calendario") && path.includes("/pieza/"));
          return (
            <li key={href}>
              <Link
                href={href}
                prefetch
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative flex h-16 flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors",
                  active ? "text-accent" : "text-muted",
                )}
              >
                <span className={cn("flex h-7 w-12 items-center justify-center rounded-full transition-colors", active && "bg-accent/15")}>
                  <Icon className="size-5" aria-hidden />
                </span>
                {label}
                {!!badge && (
                  <span className="absolute right-[22%] top-2 min-w-[18px] rounded-full bg-danger px-1 text-center text-[10px] font-bold leading-[18px] text-white">
                    {badge}
                  </span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
