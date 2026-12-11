import { cn } from "@/lib/utils";

/** Marca do Me Leva Ali (mesmo desenho do favicon). */
export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "grid size-9 shrink-0 place-items-center rounded-xl bg-gradient-brand text-primary-foreground shadow-soft",
        className,
      )}
      aria-hidden
    >
      <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M12 21s-6.5-5.6-6.5-10.5a6.5 6.5 0 1 1 13 0C18.5 15.4 12 21 12 21z" strokeLinejoin="round" />
        <circle cx="12" cy="10.5" r="2.2" fill="currentColor" stroke="none" />
      </svg>
    </span>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "flex items-center gap-2.5 font-display text-lg font-bold tracking-tight text-foreground",
        className,
      )}
    >
      <LogoMark />
      <span>
        Me Leva <span className="text-brand-deep">Ali</span>
      </span>
    </span>
  );
}
