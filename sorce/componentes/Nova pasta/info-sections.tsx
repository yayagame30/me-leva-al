import { CalendarClock, MessageCircle, PiggyBank, ShieldCheck } from "lucide-react";

import { SectionHeading } from "@/components/form";

const benefits = [
  {
    icon: PiggyBank,
    title: "Economia no dia a dia",
    text: "Divida o custo do trajeto com quem faz o mesmo caminho que você.",
    green: true,
  },
  {
    icon: CalendarClock,
    title: "Rotas recorrentes",
    text: "Planos diário, semanal ou mensal, com horários de ida e volta definidos.",
    green: false,
  },
  {
    icon: MessageCircle,
    title: "Contato direto",
    text: "Fale com o motorista pelo WhatsApp e combinem os detalhes sem intermediários.",
    green: true,
  },
  {
    icon: ShieldCheck,
    title: "Dados protegidos",
    text: "As rotas só aparecem para quem tem conta, e CPF e e-mail nunca são exibidos.",
    green: false,
  },
] as const;

const steps = [
  { title: "Cadastro", text: "Crie sua conta como cliente, motorista ou ambos." },
  { title: "Rota", text: "Motoristas cadastram uma ou várias rotas." },
  { title: "Busca", text: "Encontre trajetos compatíveis com sua rotina." },
  { title: "Conversa", text: "Converse diretamente pelo WhatsApp." },
] as const;

export function Benefits() {
  return (
    <section className="py-16 sm:py-20">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
        <SectionHeading
          eyebrow="Por que usar"
          title="Feito para a rotina de quem trabalha"
          description="Menos gasto, menos estresse e companhia no caminho."
        />
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {benefits.map((item) => (
            <li
              key={item.title}
              className="group rounded-2xl border border-border bg-card p-6 shadow-soft transition-all duration-300 hover:-translate-y-1.5 hover:border-primary/30 hover:shadow-elevated"
            >
              <span
                className={
                  item.green
                    ? "mb-5 grid size-12 place-items-center rounded-2xl bg-brand-soft text-brand-deep transition-transform duration-300 group-hover:scale-110"
                    : "mb-5 grid size-12 place-items-center rounded-2xl bg-secondary text-primary transition-transform duration-300 group-hover:scale-110"
                }
              >
                <item.icon aria-hidden className="size-6" />
              </span>
              <h3 className="text-lg font-bold text-foreground">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function HowItWorks() {
  return (
    <section id="como-funciona" className="border-y border-border bg-card py-16 sm:py-20">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
        <SectionHeading
          eyebrow="Passo a passo"
          title="Como funciona"
          description="Quatro passos para sair de casa acompanhado."
        />
        <ol className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, index) => (
            <li
              key={step.title}
              className="relative rounded-2xl border border-border bg-background p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-soft"
            >
              <span className="mb-5 grid size-11 place-items-center rounded-full bg-gradient-brand font-display text-base font-bold text-primary-foreground shadow-soft">
                {index + 1}
              </span>
              <h3 className="text-lg font-bold text-foreground">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
