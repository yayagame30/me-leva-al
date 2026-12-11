import { Link, createFileRoute } from "@tanstack/react-router";
import { Loader2, LogOut, MapPinned, Route as RouteIcon, Settings, UserRound, type LucideIcon } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import {
  AccountPanel,
  Avatar,
  MyRoutesPanel,
  SettingsPanel,
  TripsPanel,
  useProfile,
} from "@/components/perfil/sections";
import { SiteFooter, SiteHeader } from "@/components/site-header";
import { useAuth } from "@/hooks/use-auth";
import { translateError } from "@/lib/format";
import { accountType, accountTypeLabel, isDriver } from "@/lib/rotas";
import { cn } from "@/lib/utils";
import type { User } from "@supabase/supabase-js";

const tabs = ["conta", "viagens", "caronas", "configuracoes"] as const;
type Tab = (typeof tabs)[number];

const tabInfo: Record<Tab, { label: string; icon: LucideIcon }> = {
  conta: { label: "Minha conta", icon: UserRound },
  viagens: { label: "Minhas viagens", icon: MapPinned },
  caronas: { label: "Minhas caronas publicadas", icon: RouteIcon },
  configuracoes: { label: "Configurações", icon: Settings },
};

const title = "Meu perfil | Me Leva Ali";

export const Route = createFileRoute("/_authenticated/perfil")({
  validateSearch: (search: Record<string, unknown>): { aba?: Tab } => {
    const aba = tabs.find((tab) => tab === search["aba"]);
    return aba && aba !== "conta" ? { aba } : {};
  },
  head: () => ({
    meta: [
      { title },
      { name: "description", content: "Veja e edite as informações da sua conta no Me Leva Ali." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: title },
      { property: "og:description", content: "Veja e edite as informações da sua conta no Me Leva Ali." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ProfilePage,
});

function ProfilePage() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader variant="perfil" />
      <main className="bg-gradient-hero pt-16">
        <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
          {user ? (
            <ProfileContent user={user} />
          ) : (
            <div className="grid min-h-[50vh] place-items-center text-muted-foreground" role="status">
              <Loader2 aria-label="Carregando perfil" className="size-8 animate-spin" />
            </div>
          )}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

function ProfileContent({ user }: { user: User }) {
  const { aba } = Route.useSearch();
  const { signOut, recovery, clearRecovery } = useAuth();
  const profile = useProfile(user);
  const [leaving, setLeaving] = useState(false);

  const driver = isDriver(user);
  const visibleTabs = tabs.filter((tab) => tab !== "caronas" || driver);
  const active: Tab = aba && visibleTabs.includes(aba) ? aba : "conta";
  const name = profile.data?.name ?? "";

  async function handleSignOut() {
    setLeaving(true);
    try {
      await signOut();
    } catch (error) {
      toast.error(translateError(error));
      setLeaving(false);
    }
  }

  const tabClass = (selected: boolean) =>
    cn(
      "flex shrink-0 items-center gap-3 whitespace-nowrap rounded-xl px-4 py-3 text-sm font-semibold transition-all focus-visible:outline-hidden focus-visible:ring-4 focus-visible:ring-primary/20",
      selected
        ? "bg-gradient-brand text-primary-foreground shadow-soft"
        : "text-muted-foreground hover:bg-secondary hover:text-secondary-foreground",
    );

  return (
    <>
      <section className="animate-rise overflow-hidden rounded-3xl border border-border bg-card shadow-elevated">
        <div className="h-24 bg-gradient-deep sm:h-32" aria-hidden />
        <div className="flex flex-col gap-4 px-5 pb-6 sm:flex-row sm:items-end sm:gap-6 sm:px-8 sm:pb-8">
          <Avatar
            user={user}
            name={name}
            className="-mt-12 size-24 border-4 border-card text-3xl shadow-soft sm:-mt-14 sm:size-28"
          />
          <div className="min-w-0 flex-1">
            <h1 className="break-words text-2xl font-extrabold text-foreground sm:text-3xl">
              {profile.isPending ? "Carregando..." : name || "Nome não informado"}
            </h1>
            <p className="mt-1 truncate text-muted-foreground">{user.email}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <span className="rounded-full bg-secondary px-3 py-1 text-xs font-bold text-secondary-foreground">
                {accountTypeLabel(accountType(user))}
              </span>
              <span className="flex items-center gap-2 rounded-full bg-brand-soft px-3 py-1 text-xs font-bold text-brand-deep">
                <span className="relative flex size-2">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-brand opacity-60" aria-hidden />
                  <span className="relative inline-flex size-2 rounded-full bg-brand" aria-hidden />
                </span>
                Conta conectada
              </span>
            </div>
          </div>
        </div>
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-[17rem_minmax(0,1fr)] lg:items-start">
        <nav
          aria-label="Seções do perfil"
          className="flex gap-1 overflow-x-auto rounded-3xl border border-border bg-card p-2 shadow-soft lg:sticky lg:top-24 lg:flex-col"
        >
          {visibleTabs.map((tab) => {
            const info = tabInfo[tab];
            return (
              <Link
                key={tab}
                to="/perfil"
                search={tab === "conta" ? {} : { aba: tab }}
                resetScroll={false}
                aria-current={active === tab ? "page" : undefined}
                className={tabClass(active === tab)}
              >
                <info.icon aria-hidden className="size-[18px] shrink-0" />
                {info.label}
              </Link>
            );
          })}
          <button
            type="button"
            onClick={() => void handleSignOut()}
            disabled={leaving}
            className="flex shrink-0 items-center gap-3 whitespace-nowrap rounded-xl px-4 py-3 text-sm font-semibold text-destructive transition-colors hover:bg-destructive/8 focus-visible:outline-hidden focus-visible:ring-4 focus-visible:ring-destructive/20 disabled:opacity-60 lg:mt-1 lg:border-t lg:border-border lg:pt-4"
          >
            {leaving ? (
              <Loader2 aria-hidden className="size-[18px] animate-spin" />
            ) : (
              <LogOut aria-hidden className="size-[18px]" />
            )}
            Sair da conta
          </button>
        </nav>

        <div key={active} className="min-w-0">
          {active === "conta" ? <AccountPanel user={user} /> : null}
          {active === "viagens" ? <TripsPanel /> : null}
          {active === "caronas" ? <MyRoutesPanel user={user} /> : null}
          {active === "configuracoes" ? (
            <SettingsPanel recovery={recovery} onPasswordChanged={clearRecovery} />
          ) : null}
        </div>
      </div>
    </>
  );
}
