import { Link } from "@tanstack/react-router";
import { ArrowLeft, Menu, User, X } from "lucide-react";
import { useState } from "react";

import { Logo } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { cn } from "@/lib/utils";

const links = [
  { hash: "como-funciona", label: "Como funciona" },
  { hash: "buscar", label: "Encontrar carona" },
  { hash: "motorista", label: "Cadastrar rota" },
] as const;

/** Botão circular de perfil: só aparece para quem está conectado. */
function ProfileButton() {
  return (
    <Link
      to="/perfil"
      aria-label="Abrir meu perfil"
      title="Perfil"
      className="group grid size-11 shrink-0 place-items-center rounded-full bg-gradient-brand p-[2px] shadow-soft transition-all duration-300 hover:-translate-y-0.5 hover:scale-105 hover:shadow-elevated focus-visible:outline-hidden focus-visible:ring-4 focus-visible:ring-primary/25"
    >
      <span className="grid size-full place-items-center rounded-full bg-card text-primary transition-colors duration-300 group-hover:bg-transparent group-hover:text-primary-foreground">
        <User aria-hidden className="size-5" />
      </span>
    </Link>
  );
}

export function SiteHeader({ variant = "home" }: { variant?: "home" | "perfil" | "auth" }) {
  const { user, ready } = useAuth();
  const [open, setOpen] = useState(false);
  const showNav = variant === "home";

  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-border/60 bg-background/75 backdrop-blur-xl">
      <nav
        aria-label="Principal"
        className="mx-auto flex h-16 w-full max-w-6xl items-center gap-3 px-4 sm:px-6"
      >
        <Link to="/" className="rounded-xl focus-visible:outline-hidden focus-visible:ring-4 focus-visible:ring-primary/20">
          <Logo />
        </Link>

        {showNav ? (
          <ul className="ml-8 hidden items-center gap-1 lg:flex">
            {links.map((link) => (
              <li key={link.hash}>
                <Link
                  to="/"
                  hash={link.hash}
                  className="rounded-full px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-secondary-foreground"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        ) : null}

        <div className="ml-auto flex items-center gap-2">
          {variant !== "home" ? (
            <Button asChild variant="soft" size="pill">
              <Link to="/">
                <ArrowLeft aria-hidden />
                <span className="hidden sm:inline">Voltar ao início</span>
                <span className="sm:hidden">Início</span>
              </Link>
            </Button>
          ) : null}

          {showNav ? (
            <button
              type="button"
              aria-label={open ? "Fechar menu" : "Abrir menu"}
              aria-expanded={open}
              aria-controls="menu-principal"
              onClick={() => setOpen((value) => !value)}
              className="grid size-11 place-items-center rounded-full border border-border bg-card text-foreground transition-colors hover:bg-secondary lg:hidden"
            >
              {open ? <X aria-hidden className="size-5" /> : <Menu aria-hidden className="size-5" />}
            </button>
          ) : null}

          {ready && !user && variant === "home" ? (
            <Button asChild variant="hero" size="pill">
              <Link to="/auth">Entrar</Link>
            </Button>
          ) : null}

          {user ? <ProfileButton /> : null}
        </div>
      </nav>

      {showNav ? (
        <ul
          id="menu-principal"
          className={cn(
            "border-t border-border/60 bg-background/95 px-4 py-3 lg:hidden",
            open ? "block animate-rise" : "hidden",
          )}
        >
          {links.map((link) => (
            <li key={link.hash}>
              <Link
                to="/"
                hash={link.hash}
                onClick={() => setOpen(false)}
                className="block rounded-xl px-3 py-3 text-base font-medium text-foreground hover:bg-secondary"
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-card">
      <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-3 px-4 py-8 text-sm text-muted-foreground sm:flex-row sm:px-6">
        <Logo className="text-base" />
        <p>Compartilhe trajetos com responsabilidade.</p>
        <p>© Me Leva Ali</p>
      </div>
    </footer>
  );
}
