import { AlertCircle, CheckCircle2, Info, type LucideIcon } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";

import { cn } from "@/lib/utils";

export const inputClass =
  "h-12 w-full rounded-xl border border-input bg-card px-4 text-base text-foreground shadow-xs transition-all placeholder:text-muted-foreground/70 hover:border-primary/40 focus-visible:border-primary focus-visible:outline-hidden focus-visible:ring-4 focus-visible:ring-primary/15 disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground";

interface FieldProps extends ComponentProps<"input"> {
  id: string;
  label: string;
  icon?: LucideIcon;
  hint?: ReactNode;
  wrapperClassName?: string;
}

/** Campo com rótulo, ícone opcional e destaque de foco. */
export function Field({ id, label, icon: Icon, hint, wrapperClassName, className, ...props }: FieldProps) {
  return (
    <div className={cn("flex min-w-0 flex-col gap-1.5", wrapperClassName)}>
      <label htmlFor={id} className="text-sm font-semibold text-foreground">
        {label}
      </label>
      <div className="group relative">
        {Icon ? (
          <Icon
            aria-hidden
            className="pointer-events-none absolute left-3.5 top-1/2 size-[18px] -translate-y-1/2 text-muted-foreground transition-colors group-focus-within:text-primary"
          />
        ) : null}
        <input id={id} className={cn(inputClass, Icon ? "pl-11" : "", className)} {...props} />
      </div>
      {hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

export type NoticeTone = "error" | "success" | "info";

const noticeStyles: Record<NoticeTone, { box: string; icon: LucideIcon }> = {
  error: { box: "border-destructive/25 bg-destructive/8 text-destructive", icon: AlertCircle },
  success: { box: "border-brand/30 bg-brand-soft text-brand-deep", icon: CheckCircle2 },
  info: { box: "border-primary/20 bg-secondary text-secondary-foreground", icon: Info },
};

/** Mensagem de erro, sucesso ou aviso. */
export function Notice({ tone, children, className }: { tone: NoticeTone; children: ReactNode; className?: string }) {
  const style = noticeStyles[tone];
  const Icon = style.icon;
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cn(
        "flex animate-rise items-start gap-2.5 rounded-xl border px-4 py-3 text-sm font-medium",
        style.box,
        className,
      )}
    >
      <Icon aria-hidden className="mt-0.5 size-4 shrink-0" />
      <span className="min-w-0">{children}</span>
    </div>
  );
}

export function SectionHeading({ eyebrow, title, description }: { eyebrow?: string; title: string; description?: string }) {
  return (
    <header className="mx-auto mb-10 max-w-2xl text-center">
      {eyebrow ? (
        <span className="mb-3 inline-flex rounded-full border border-primary/15 bg-secondary px-3 py-1 text-xs font-semibold uppercase tracking-wider text-secondary-foreground">
          {eyebrow}
        </span>
      ) : null}
      <h2 className="text-3xl font-bold text-foreground sm:text-4xl">{title}</h2>
      {description ? <p className="mt-3 text-base text-muted-foreground">{description}</p> : null}
    </header>
  );
}
