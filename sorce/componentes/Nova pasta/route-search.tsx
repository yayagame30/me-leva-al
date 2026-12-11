import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { Building2, Clock, Lock, MapPin, MessageCircle, RefreshCw, Search, SearchX } from "lucide-react";
import { useState } from "react";

import { Field, SectionHeading } from "@/components/form";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { currency, initials, whatsappUrl } from "@/lib/format";
import { fetchActiveRoutes, filterRoutes, type ActiveRoute } from "@/lib/rotas";

/** Convite para entrar, usado nas áreas que exigem conta. */
export function SignInPrompt({ title, text }: { title: string; text: string }) {
  return (
    <div className="mx-auto max-w-xl rounded-3xl border border-border bg-card p-8 text-center shadow-soft">
      <span className="mx-auto mb-5 grid size-14 place-items-center rounded-2xl bg-secondary text-primary">
        <Lock aria-hidden className="size-6" />
      </span>
      <h3 className="text-xl font-bold text-foreground">{title}</h3>
      <p className="mt-2 text-muted-foreground">{text}</p>
      <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
        <Button asChild variant="hero" size="xl">
          <Link to="/auth">Entrar na minha conta</Link>
        </Button>
        <Button asChild variant="soft" size="xl">
          <Link to="/auth" search={{ modo: "cadastro" }}>
            Criar conta
          </Link>
        </Button>
      </div>
    </div>
  );
}

function RouteCard({ route }: { route: ActiveRoute }) {
  const rows: [string, string][] = [
    ["Saída", route.bairro_origem ?? ""],
    [
      "Destino",
      `${route.regiao_destino ?? ""}${route.endereco_destino ? ` — ${route.endereco_destino}` : ""}`,
    ],
    ["Horário", `${route.horario_saida || "—"}${route.horario_volta ? ` / ${route.horario_volta}` : ""}`],
    ["Dias", route.dia_semana || "Não informado"],
    ["Tipo", route.tipo_viagem || "Não informado"],
    ["Veículo", route.veiculo_modelo || "Não informado"],
    ["Cor", route.veiculo_cor || "Não informada"],
  ];
  const name = route.motorista_nome || "Motorista";

  return (
    <article className="flex min-w-0 animate-rise flex-col gap-4 rounded-2xl border border-border bg-card p-6 shadow-soft transition-all duration-300 hover:-translate-y-1.5 hover:border-primary/30 hover:shadow-elevated">
      <div className="flex items-center gap-3">
        <span className="grid size-12 shrink-0 place-items-center rounded-full bg-gradient-brand font-display text-sm font-bold text-primary-foreground" aria-hidden>
          {initials(name) || "M"}
        </span>
        <div className="min-w-0">
          <h3 className="truncate text-lg font-bold text-foreground">{name}</h3>
          {route.cidade ? (
            <p className="flex items-center gap-1 text-sm text-muted-foreground">
              <MapPin aria-hidden className="size-3.5 shrink-0" />
              <span className="truncate">{route.cidade}</span>
            </p>
          ) : null}
        </div>
      </div>

      <dl className="grid gap-2 text-sm">
        {rows.map(([label, value]) => (
          <div key={label} className="grid grid-cols-[4.75rem_minmax(0,1fr)] gap-2">
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="break-words font-medium text-foreground">{value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-auto flex items-center justify-between gap-3 border-t border-border pt-4">
        <span className="rounded-full bg-brand-soft px-3 py-1 text-xs font-bold text-brand-deep">
          Plano {route.plano}
        </span>
        <strong className="font-display text-2xl text-primary">
          {currency.format(Number(route.valor || 0))}
        </strong>
      </div>

      <Button asChild variant="whatsapp" size="xl" className="w-full">
        <a href={whatsappUrl(route.motorista_telefone, route.motorista_nome)} target="_blank" rel="noopener noreferrer">
          <MessageCircle aria-hidden />
          Falar com motorista
        </a>
      </Button>
    </article>
  );
}

function ResultsSkeleton() {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-hidden>
      {[0, 1, 2].map((item) => (
        <div key={item} className="h-80 animate-pulse rounded-2xl border border-border bg-card" />
      ))}
    </div>
  );
}

export function RouteSearch() {
  const { user, ready } = useAuth();
  const [destination, setDestination] = useState("");
  const [origin, setOrigin] = useState("");

  const routes = useQuery({
    queryKey: ["rotas-ativas", user?.id],
    queryFn: fetchActiveRoutes,
    enabled: Boolean(user),
  });

  const found = filterRoutes(routes.data ?? [], destination, origin);

  return (
    <section id="buscar" className="bg-gradient-hero py-16 sm:py-20">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
        <SectionHeading
          eyebrow="Busca"
          title="Encontre sua carona"
          description="Pesquise por cidade, bairro ou região de destino."
        />

        {!ready ? (
          <ResultsSkeleton />
        ) : !user ? (
          <SignInPrompt
            title="Entre para ver as rotas disponíveis"
            text="As rotas e os contatos dos motoristas ficam visíveis apenas para quem tem conta no Me Leva Ali."
          />
        ) : (
          <>
            <form
              className="mb-6 grid gap-4 rounded-3xl border border-border bg-card p-5 shadow-soft sm:grid-cols-[1fr_1fr_auto] sm:items-end"
              onSubmit={(event) => event.preventDefault()}
              onReset={() => {
                setDestination("");
                setOrigin("");
              }}
            >
              <Field
                id="search-destination"
                label="Destino"
                type="search"
                icon={Building2}
                placeholder="Ex.: Centro, Distrito Industrial"
                value={destination}
                onChange={(event) => setDestination(event.target.value)}
              />
              <Field
                id="search-origin"
                label="Bairro de saída (opcional)"
                type="search"
                icon={Search}
                placeholder="Ex.: Grageru"
                value={origin}
                onChange={(event) => setOrigin(event.target.value)}
              />
              <Button type="reset" variant="soft" size="xl">
                Limpar
              </Button>
            </form>

            {routes.isPending ? (
              <ResultsSkeleton />
            ) : routes.isError ? (
              <div className="rounded-3xl border border-dashed border-destructive/30 bg-card p-10 text-center">
                <h3 className="text-lg font-bold text-foreground">Não foi possível carregar as rotas</h3>
                <p className="mt-2 text-muted-foreground">Verifique sua conexão e tente novamente.</p>
                <Button variant="soft" size="pill" className="mt-5" onClick={() => void routes.refetch()}>
                  <RefreshCw aria-hidden />
                  Tentar de novo
                </Button>
              </div>
            ) : (
              <>
                <p role="status" className="mb-4 flex items-center gap-2 text-sm font-medium text-muted-foreground">
                  <Clock aria-hidden className="size-4" />
                  {found.length} {found.length === 1 ? "rota encontrada" : "rotas encontradas"}
                </p>
                {found.length > 0 ? (
                  <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {found.map((route) => (
                      <RouteCard key={route.rota_id} route={route} />
                    ))}
                  </div>
                ) : (
                  <div className="rounded-3xl border-2 border-dashed border-border bg-card/70 p-10 text-center">
                    <span className="mx-auto mb-4 grid size-14 place-items-center rounded-2xl bg-secondary text-primary">
                      <SearchX aria-hidden className="size-6" />
                    </span>
                    <h3 className="text-lg font-bold text-foreground">Nenhuma rota encontrada</h3>
                    <p className="mt-2 text-muted-foreground">Tente outro termo ou volte mais tarde.</p>
                  </div>
                )}
              </>
            )}
          </>
        )}
      </div>
    </section>
  );
}
