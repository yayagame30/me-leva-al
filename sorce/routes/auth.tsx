import { createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  Car,
  IdCard,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  MessageCircle,
  Phone,
  Search,
  ShieldCheck,
  User,
  Users,
} from "lucide-react";
import { useEffect, useState } from "react";
import type { FormEvent } from "react";

import { Field, Notice, type NoticeTone } from "@/components/form";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { digits, maskCpf, maskPhone, translateError } from "@/lib/format";
import type { AccountType } from "@/lib/rotas";
import { getSupabase } from "@/lib/supabase";
import { cn } from "@/lib/utils";
import { validateSignup } from "@/lib/validation";

type Mode = "login" | "cadastro";

const title = "Entrar ou criar conta | Me Leva Ali";
const description = "Entre ou crie sua conta no Me Leva Ali para encontrar e oferecer caronas para o trabalho.";

export const Route = createFileRoute("/auth")({
  validateSearch: (search: Record<string, unknown>): { modo?: Mode } =>
    search["modo"] === "cadastro" ? { modo: "cadastro" } : {},
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AuthPage,
});

const highlights = [
  { icon: Search, text: "Encontre trajetos compatíveis com a sua rotina" },
  { icon: MessageCircle, text: "Combine tudo direto pelo WhatsApp" },
  { icon: ShieldCheck, text: "CPF e e-mail nunca aparecem para outras pessoas" },
] as const;

const accountTypes: { value: AccountType; label: string; text: string; icon: typeof User }[] = [
  { value: "cliente", label: "Cliente", text: "Quero encontrar caronas", icon: Search },
  { value: "motorista", label: "Motorista", text: "Quero oferecer caronas", icon: Car },
  { value: "ambos", label: "Os dois", text: "Quero fazer os dois", icon: Users },
];

function VisualPanel() {
  return (
    <aside className="relative hidden overflow-hidden bg-gradient-deep p-12 text-primary-foreground lg:flex lg:flex-col lg:justify-between">
      <div className="absolute -right-24 -top-24 size-80 rounded-full bg-brand/30 blur-3xl" aria-hidden />
      <div className="absolute -bottom-32 -left-20 size-96 rounded-full bg-primary-glow/30 blur-3xl" aria-hidden />

      <div className="relative animate-rise">
        <span className="inline-flex rounded-full border border-primary-foreground/25 bg-primary-foreground/10 px-3.5 py-1.5 text-sm font-semibold">
          Sua rotina pode ficar mais fácil
        </span>
        <h2 className="mt-6 text-4xl font-extrabold leading-tight xl:text-5xl">
          O caminho para o trabalho fica melhor acompanhado.
        </h2>
        <p className="mt-4 max-w-md text-lg text-primary-foreground/80">
          Caronas recorrentes entre pessoas que moram perto e trabalham na mesma região.
        </p>
      </div>

      <svg viewBox="0 0 420 150" className="relative my-10 w-full max-w-md" aria-hidden>
        <path
          className="animate-dash"
          d="M24 118C96 118 84 44 170 44s86 62 150 44 54-52 76-58"
          fill="none"
          stroke="currentColor"
          strokeOpacity="0.85"
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray="10 6"
        />
        <circle cx="24" cy="118" r="10" fill="none" stroke="currentColor" strokeWidth="5" />
        <g transform="translate(396 32)" fill="var(--brand)">
          <path d="M0 4s-15-13-15-24a15 15 0 1 1 30 0C15-9 0 4 0 4z" />
          <circle cy="-20" r="5" fill="currentColor" />
        </g>
      </svg>

      <ul className="relative space-y-4">
        {highlights.map((item) => (
          <li key={item.text} className="flex items-center gap-3 text-base font-medium">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary-foreground/12">
              <item.icon aria-hidden className="size-5" />
            </span>
            {item.text}
          </li>
        ))}
      </ul>
    </aside>
  );
}

function AuthPage() {
  const { modo } = Route.useSearch();
  const navigate = useNavigate();
  const { user, ready, recovery } = useAuth();
  const mode: Mode = modo ?? "login";

  const [message, setMessage] = useState<{ tone: NoticeTone; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [login, setLogin] = useState({ email: "", password: "" });
  const [signup, setSignup] = useState({
    name: "",
    cpf: "",
    phone: "",
    email: "",
    password: "",
    confirm: "",
    tipo: "cliente" as AccountType,
  });

  // Quem já está conectado não precisa desta tela.
  useEffect(() => {
    if (!ready || !user) return;
    if (recovery) void navigate({ to: "/perfil", search: { aba: "configuracoes" }, replace: true });
    else void navigate({ to: "/", replace: true });
  }, [ready, user, recovery, navigate]);

  function switchMode(next: Mode) {
    setMessage(null);
    void navigate({ to: "/auth", search: next === "cadastro" ? { modo: "cadastro" } : {}, replace: true });
  }

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage({ tone: "info", text: "Entrando..." });
    try {
      const { error } = await getSupabase().auth.signInWithPassword({
        email: login.email.trim(),
        password: login.password,
      });
      if (error) throw error;
    } catch (error) {
      setMessage({ tone: "error", text: translateError(error) });
    } finally {
      setBusy(false);
    }
  }

  async function handleSignup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const problem = validateSignup(signup);
    if (problem) {
      setMessage({ tone: "error", text: problem });
      return;
    }
    setBusy(true);
    setMessage({ tone: "info", text: "Criando sua conta..." });
    try {
      const { data, error } = await getSupabase().auth.signUp({
        email: signup.email.trim(),
        password: signup.password,
        options: {
          data: {
            nome: signup.name.trim(),
            cpf: digits(signup.cpf),
            telefone: digits(signup.phone),
            tipo_conta: signup.tipo,
          },
          emailRedirectTo: `${window.location.origin}/auth`,
        },
      });
      if (error) throw error;
      if (!data.session) {
        setMessage({
          tone: "success",
          text: "Cadastro iniciado! Enviamos um link de confirmação para seu e-mail. Confirme o endereço para conseguir entrar.",
        });
      }
    } catch (error) {
      setMessage({ tone: "error", text: translateError(error) });
    } finally {
      setBusy(false);
    }
  }

  async function handleForgotPassword() {
    const email = login.email.trim();
    if (!email) {
      setMessage({
        tone: "error",
        text: "Digite seu e-mail no campo acima para receber o link de recuperação.",
      });
      return;
    }
    try {
      const { error } = await getSupabase().auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/auth`,
      });
      if (error) throw error;
      setMessage({
        tone: "success",
        text: "Se esse e-mail estiver cadastrado, você receberá as instruções de recuperação.",
      });
    } catch (error) {
      setMessage({ tone: "error", text: translateError(error) });
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader variant="auth" />
      <main className="grid min-h-screen pt-16 lg:grid-cols-[1fr_1.05fr]">
        <VisualPanel />

        <section className="flex items-start justify-center bg-gradient-hero px-4 py-10 sm:px-8 lg:items-center lg:py-14">
          <div className="w-full max-w-xl animate-rise">
            <h1 className="text-3xl font-extrabold text-foreground sm:text-4xl">
              Bem-vindo ao Me Leva Ali
            </h1>
            <p className="mt-2 text-muted-foreground">
              Entre ou crie sua conta para encontrar e oferecer caronas.
            </p>

            <div className="mt-7 rounded-3xl border border-border bg-card p-5 shadow-elevated sm:p-8">
              <div role="tablist" aria-label="Acesso" className="relative mb-7 grid grid-cols-2 rounded-full bg-muted p-1">
                <span
                  aria-hidden
                  className={cn(
                    "absolute inset-y-1 left-1 w-[calc(50%_-_0.25rem)] rounded-full bg-card shadow-soft transition-transform duration-300 ease-out",
                    mode === "cadastro" ? "translate-x-full" : "translate-x-0",
                  )}
                />
                {(["login", "cadastro"] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={mode === tab}
                    onClick={() => switchMode(tab)}
                    className={cn(
                      "relative z-10 h-10 rounded-full text-sm font-bold transition-colors focus-visible:outline-hidden focus-visible:ring-4 focus-visible:ring-primary/20",
                      mode === tab ? "text-primary" : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {tab === "login" ? "Entrar" : "Criar conta"}
                  </button>
                ))}
              </div>

              {mode === "login" ? (
                <form key="login" id="login-form" noValidate onSubmit={handleLogin} className="grid animate-rise gap-5">
                  <Field
                    id="login-email"
                    label="E-mail"
                    type="email"
                    icon={Mail}
                    autoComplete="email"
                    required
                    value={login.email}
                    onChange={(e) => setLogin((v) => ({ ...v, email: e.target.value }))}
                  />
                  <Field
                    id="login-password"
                    label="Senha"
                    type="password"
                    icon={Lock}
                    autoComplete="current-password"
                    minLength={6}
                    required
                    value={login.password}
                    onChange={(e) => setLogin((v) => ({ ...v, password: e.target.value }))}
                  />
                  <Button type="submit" variant="hero" size="xl" className="w-full" disabled={busy}>
                    {busy ? <Loader2 aria-hidden className="animate-spin" /> : null}
                    Entrar na minha conta
                  </Button>
                  <button
                    type="button"
                    onClick={() => void handleForgotPassword()}
                    className="mx-auto text-sm font-semibold text-primary underline-offset-4 hover:underline"
                  >
                    Esqueci minha senha
                  </button>
                </form>
              ) : (
                <form key="cadastro" id="signup-form" noValidate onSubmit={handleSignup} className="grid animate-rise gap-5">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field
                      id="signup-name"
                      label="Nome completo"
                      icon={User}
                      autoComplete="name"
                      maxLength={100}
                      required
                      wrapperClassName="sm:col-span-2"
                      value={signup.name}
                      onChange={(e) => setSignup((v) => ({ ...v, name: e.target.value }))}
                    />
                    <Field
                      id="signup-cpf"
                      label="CPF"
                      icon={IdCard}
                      inputMode="numeric"
                      maxLength={14}
                      placeholder="000.000.000-00"
                      required
                      value={signup.cpf}
                      onChange={(e) => setSignup((v) => ({ ...v, cpf: maskCpf(e.target.value) }))}
                    />
                    <Field
                      id="signup-phone"
                      label="WhatsApp"
                      type="tel"
                      icon={Phone}
                      autoComplete="tel"
                      placeholder="(79) 99999-9999"
                      required
                      value={signup.phone}
                      onChange={(e) => setSignup((v) => ({ ...v, phone: maskPhone(e.target.value) }))}
                    />
                    <Field
                      id="signup-email"
                      label="E-mail"
                      type="email"
                      icon={Mail}
                      autoComplete="email"
                      required
                      wrapperClassName="sm:col-span-2"
                      value={signup.email}
                      onChange={(e) => setSignup((v) => ({ ...v, email: e.target.value }))}
                    />
                    <Field
                      id="signup-password"
                      label="Senha"
                      type="password"
                      icon={Lock}
                      autoComplete="new-password"
                      minLength={6}
                      required
                      value={signup.password}
                      onChange={(e) => setSignup((v) => ({ ...v, password: e.target.value }))}
                    />
                    <Field
                      id="signup-password-confirm"
                      label="Confirmar senha"
                      type="password"
                      icon={KeyRound}
                      autoComplete="new-password"
                      minLength={6}
                      required
                      value={signup.confirm}
                      onChange={(e) => setSignup((v) => ({ ...v, confirm: e.target.value }))}
                    />
                  </div>

                  <fieldset>
                    <legend className="mb-3 text-sm font-semibold text-foreground">
                      Como deseja usar o Me Leva Ali?
                    </legend>
                    <div className="grid gap-2 sm:grid-cols-3">
                      {accountTypes.map((option) => (
                        <label key={option.value} className="relative cursor-pointer">
                          <input
                            type="radio"
                            name="tipo-conta"
                            value={option.value}
                            checked={signup.tipo === option.value}
                            onChange={() => setSignup((v) => ({ ...v, tipo: option.value }))}
                            className="peer sr-only"
                          />
                          <span className="flex h-full items-center gap-3 rounded-xl border border-input bg-card p-3 transition-all hover:border-primary/40 peer-checked:border-primary peer-checked:bg-secondary peer-checked:shadow-soft peer-focus-visible:ring-4 peer-focus-visible:ring-primary/20 sm:flex-col sm:items-start sm:gap-2">
                            <option.icon aria-hidden className="size-5 shrink-0 text-primary" />
                            <span className="min-w-0">
                              <span className="block text-sm font-bold text-foreground">{option.label}</span>
                              <span className="block text-xs text-muted-foreground">{option.text}</span>
                            </span>
                          </span>
                        </label>
                      ))}
                    </div>
                  </fieldset>

                  <Button type="submit" variant="hero" size="xl" className="w-full" disabled={busy}>
                    {busy ? <Loader2 aria-hidden className="animate-spin" /> : null}
                    Criar minha conta
                  </Button>
                  <p className="text-xs text-muted-foreground">
                    Ao criar a conta, você concorda em usar a plataforma com responsabilidade e
                    compartilhar apenas informações necessárias.
                  </p>
                </form>
              )}

              {message ? (
                <Notice tone={message.tone} className="mt-5">
                  {message.text}
                </Notice>
              ) : null}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
