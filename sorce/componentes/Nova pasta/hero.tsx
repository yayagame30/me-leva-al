import { Link } from "@tanstack/react-router";
import { ArrowRight, Car, MessageCircle, ShieldCheck } from "lucide-react";

import { Button } from "@/components/ui/button";

const journey = [
  { title: "Saída", text: "Encontre alguém perto de você" },
  { title: "Trajeto", text: "Combine horários e valores" },
  { title: "Chegada", text: "Vá junto para o trabalho" },
] as const;

/** Ilustração de trajeto (decorativa, sem dados reais). */
function RouteIllustration() {
  return (
    <svg viewBox="0 0 400 190" className="h-auto w-full" role="img" aria-label="Ilustração de um trajeto entre casa e trabalho">
      <defs>
        <linearGradient id="trajeto" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="var(--primary)" />
          <stop offset="1" stopColor="var(--brand)" />
        </linearGradient>
      </defs>
      <rect width="400" height="190" rx="20" fill="var(--secondary)" />
      <g stroke="var(--border)" strokeWidth="1">
        <path d="M0 48h400M0 96h400M0 144h400M80 0v190M160 0v190M240 0v190M320 0v190" />
      </g>
      <g fill="var(--card)" stroke="var(--border)">
        <rect x="96" y="18" width="48" height="22" rx="6" />
        <rect x="256" y="108" width="48" height="26" rx="6" />
        <rect x="176" y="152" width="48" height="22" rx="6" />
      </g>
      <path d="M52 140C110 140 96 72 168 72s70 44 128 28 44-48 54-52" fill="none" stroke="var(--card)" strokeWidth="12" strokeLinecap="round" />
      <path
        className="animate-dash"
        d="M52 140C110 140 96 72 168 72s70 44 128 28 44-48 54-52"
        fill="none"
        stroke="url(#trajeto)"
        strokeWidth="5"
        strokeLinecap="round"
        strokeDasharray="10 6"
      />
      <circle cx="52" cy="140" r="11" fill="var(--card)" stroke="var(--primary)" strokeWidth="5" />
      <g transform="translate(350 48)">
        <path d="M0 4s-15-13-15-24a15 15 0 1 1 30 0C15-9 0 4 0 4z" fill="var(--brand)" />
        <circle cy="-20" r="5.5" fill="var(--card)" />
      </g>
    </svg>
  );
}

export function Hero() {
  return (
    <section id="inicio" className="relative overflow-hidden bg-gradient-hero pt-16">
      <div className="mx-auto grid w-full max-w-6xl items-center gap-12 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-[1.15fr_1fr] lg:gap-16 lg:py-28">
        <div className="animate-rise">
          <span className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-card/80 px-3.5 py-1.5 text-sm font-semibold text-secondary-foreground shadow-xs">
            <span className="size-2 rounded-full bg-brand" aria-hidden />
            Caronas recorrentes para o trabalho
          </span>
          <h1 className="mt-6 text-4xl font-extrabold leading-[1.08] text-foreground sm:text-5xl lg:text-6xl">
            Vá e volte do trabalho <span className="text-gradient-brand">dividindo o caminho.</span>
          </h1>
          <p className="mt-5 max-w-xl text-lg text-muted-foreground">
            Economize no trajeto compartilhando caronas. Encontre quem mora perto de você e trabalha
            na mesma região — e combinem tudo direto pelo WhatsApp.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button asChild variant="hero" size="xl">
              <Link to="/" hash="buscar">
                Encontrar carona
                <ArrowRight aria-hidden />
              </Link>
            </Button>
            <Button asChild variant="soft" size="xl">
              <Link to="/" hash="motorista">
                <Car aria-hidden />
                Oferecer carona
              </Link>
            </Button>
          </div>
          <ul className="mt-9 flex flex-wrap gap-x-6 gap-y-3 text-sm font-medium text-muted-foreground">
            <li className="flex items-center gap-2">
              <ShieldCheck aria-hidden className="size-4 text-primary" />
              CPF e e-mail nunca aparecem na busca
            </li>
            <li className="flex items-center gap-2">
              <MessageCircle aria-hidden className="size-4 text-brand-deep" />
              Conversa direta com o motorista
            </li>
          </ul>
        </div>

        <div className="relative animate-rise [animation-delay:150ms]">
          <div className="absolute -inset-6 -z-10 rounded-[2.5rem] bg-gradient-brand opacity-15 blur-3xl" aria-hidden />
          <div className="animate-float rounded-3xl border border-border/70 bg-card p-5 shadow-elevated sm:p-6">
            <RouteIllustration />
            <p className="mt-5 font-display text-lg font-bold text-foreground">Sua rotina, mais simples</p>
            <ol className="mt-4 space-y-0">
              {journey.map((step, index) => (
                <li key={step.title} className="relative flex gap-4 pb-5 last:pb-0">
                  {index < journey.length - 1 ? (
                    <span className="absolute left-[9px] top-6 h-full border-l-2 border-dashed border-border" aria-hidden />
                  ) : null}
                  <span
                    className={
                      index === journey.length - 1
                        ? "relative mt-1 size-5 shrink-0 rounded-full border-4 border-brand-soft bg-brand"
                        : "relative mt-1 size-5 shrink-0 rounded-full border-4 border-secondary bg-primary"
                    }
                    aria-hidden
                  />
                  <div className="min-w-0">
                    <p className="font-semibold text-foreground">{step.title}</p>
                    <p className="text-sm text-muted-foreground">{step.text}</p>
                  </div>
                </li>
              ))}
            </ol>
            <p className="mt-5 flex items-center gap-2 rounded-xl bg-brand-soft px-4 py-3 text-sm font-semibold text-brand-deep">
              <ShieldCheck aria-hidden className="size-4 shrink-0" />
              Compartilhe o caminho, não os dados de acesso.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
