import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Loader2, Send } from "lucide-react";
import { useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { toast } from "sonner";

import { Field, Notice, SectionHeading, inputClass, type NoticeTone } from "@/components/form";
import { SignInPrompt } from "@/components/home/route-search";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { translateError } from "@/lib/format";
import { isDriver, publishRoute } from "@/lib/rotas";
import {
  ROUTE_FORM_INCOMPLETE,
  emptyRouteForm,
  firstMissingRouteField,
  type RouteFormValues,
} from "@/lib/validation";

const fieldIds: Record<keyof RouteFormValues, string> = {
  city: "city",
  neighborhood: "neighborhood",
  region: "region",
  address: "address",
  departure: "departure",
  returnTime: "return-time",
  weekdays: "weekdays",
  tripType: "trip-type",
  brand: "brand",
  model: "model",
  color: "color",
  plate: "plate",
  year: "year",
  plan: "plan-Diário",
  price: "price",
  consent: "consent",
};

const plans = ["Diário", "Semanal", "Mensal"] as const;

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="min-w-0">
      <legend className="mb-4 w-full border-b border-border pb-2 font-display text-lg font-bold text-primary">
        {title}
      </legend>
      {children}
    </fieldset>
  );
}

export function DriverForm() {
  const { user, ready } = useAuth();
  const queryClient = useQueryClient();
  const [form, setForm] = useState<RouteFormValues>(emptyRouteForm);
  const [message, setMessage] = useState<{ tone: NoticeTone; text: string } | null>(null);

  const set = <K extends keyof RouteFormValues>(key: K, value: RouteFormValues[K]) =>
    setForm((current) => ({ ...current, [key]: value }));

  const publish = useMutation({
    mutationFn: (values: RouteFormValues) => {
      if (!user) throw new Error("Entre na sua conta para cadastrar uma rota.");
      return publishRoute(user.id, values);
    },
    onSuccess: async () => {
      setForm(emptyRouteForm);
      setMessage({ tone: "success", text: "Rota publicada com sucesso! Ela já está disponível na busca." });
      toast.success("Rota publicada com sucesso!");
      await queryClient.invalidateQueries({ queryKey: ["rotas-ativas"] });
      await queryClient.invalidateQueries({ queryKey: ["minhas-rotas"] });
      document.getElementById("buscar")?.scrollIntoView({ behavior: "smooth" });
    },
    onError: (error) => {
      console.error(error);
      setMessage({ tone: "error", text: translateError(error) });
    },
  });

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isDriver(user)) {
      setMessage({
        tone: "error",
        text: "Sua conta está cadastrada apenas como cliente. Para oferecer caronas, será necessário habilitar o perfil de motorista.",
      });
      return;
    }
    const missing = firstMissingRouteField(form);
    if (missing) {
      setMessage({ tone: "error", text: ROUTE_FORM_INCOMPLETE });
      document.getElementById(fieldIds[missing])?.focus();
      return;
    }
    setMessage({ tone: "info", text: "Salvando rota..." });
    publish.mutate(form);
  }

  return (
    <section id="motorista" className="py-16 sm:py-20">
      <div className="mx-auto w-full max-w-3xl px-4 sm:px-6">
        <SectionHeading
          eyebrow="Para motoristas"
          title="Cadastre uma rota"
          description="Você poderá cadastrar outras rotas depois."
        />

        {!ready ? (
          <div className="h-96 animate-pulse rounded-3xl border border-border bg-card" aria-hidden />
        ) : !user ? (
          <SignInPrompt
            title="Entre para oferecer caronas"
            text="Crie sua conta como motorista para publicar suas rotas e receber contatos pelo WhatsApp."
          />
        ) : (
          <form
            id="driver-form"
            noValidate
            onSubmit={handleSubmit}
            className="grid gap-8 rounded-3xl border border-border bg-card p-5 shadow-soft sm:p-9"
          >
            <Group title="Trajeto">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field id="city" label="Cidade" maxLength={80} required value={form.city} onChange={(e) => set("city", e.target.value)} />
                <Field id="neighborhood" label="Bairro de saída" maxLength={80} required value={form.neighborhood} onChange={(e) => set("neighborhood", e.target.value)} />
                <Field id="region" label="Região de destino" maxLength={100} required value={form.region} onChange={(e) => set("region", e.target.value)} />
                <Field id="address" label="Ponto de referência do destino" maxLength={150} required value={form.address} onChange={(e) => set("address", e.target.value)} />
                <Field id="departure" label="Horário de saída" type="time" required value={form.departure} onChange={(e) => set("departure", e.target.value)} />
                <Field id="return-time" label="Horário de retorno" type="time" required value={form.returnTime} onChange={(e) => set("returnTime", e.target.value)} />
                <Field id="weekdays" label="Dias da semana" placeholder="Ex.: Segunda a sexta" maxLength={100} required value={form.weekdays} onChange={(e) => set("weekdays", e.target.value)} />
                <div className="flex min-w-0 flex-col gap-1.5">
                  <label htmlFor="trip-type" className="text-sm font-semibold text-foreground">
                    Tipo de viagem
                  </label>
                  <select id="trip-type" required className={inputClass} value={form.tripType} onChange={(e) => set("tripType", e.target.value)}>
                    <option value="">Selecione</option>
                    <option value="Ida e volta">Ida e volta</option>
                    <option value="Somente ida">Somente ida</option>
                    <option value="Somente volta">Somente volta</option>
                  </select>
                </div>
              </div>
            </Group>

            <Group title="Veículo">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field id="brand" label="Marca" maxLength={40} required value={form.brand} onChange={(e) => set("brand", e.target.value)} />
                <Field id="model" label="Modelo" maxLength={60} required value={form.model} onChange={(e) => set("model", e.target.value)} />
                <Field id="color" label="Cor" maxLength={30} required value={form.color} onChange={(e) => set("color", e.target.value)} />
                <Field id="plate" label="Placa" maxLength={8} placeholder="ABC1D23" required value={form.plate} onChange={(e) => set("plate", e.target.value)} />
                <Field id="year" label="Ano" type="number" min={1980} max={2035} required value={form.year} onChange={(e) => set("year", e.target.value)} />
              </div>
            </Group>

            <Group title="Plano e preço">
              <div className="mb-4 grid grid-cols-3 gap-2" role="radiogroup" aria-label="Plano">
                {plans.map((plan) => (
                  <label key={plan} className="relative cursor-pointer">
                    <input
                      id={`plan-${plan}`}
                      type="radio"
                      name="plan"
                      value={plan}
                      checked={form.plan === plan}
                      onChange={() => set("plan", plan)}
                      className="peer sr-only"
                    />
                    <span className="block rounded-xl border border-input bg-card px-2 py-3 text-center text-sm font-semibold text-foreground transition-all hover:border-primary/40 peer-checked:border-brand peer-checked:bg-brand-soft peer-checked:text-brand-deep peer-focus-visible:ring-4 peer-focus-visible:ring-primary/20">
                      {plan}
                    </span>
                  </label>
                ))}
              </div>
              <Field id="price" label="Valor (R$)" type="number" min={1} max={50000} step="0.01" required value={form.price} onChange={(e) => set("price", e.target.value)} />
            </Group>

            <label className="flex items-start gap-3 text-sm text-foreground">
              <input
                id="consent"
                type="checkbox"
                required
                checked={form.consent}
                onChange={(e) => set("consent", e.target.checked)}
                className="mt-0.5 size-5 shrink-0 accent-brand-deep"
              />
              <span>
                Autorizo a exibição dos dados da rota, do veículo e do meu nome, e o contato pelo
                WhatsApp.
              </span>
            </label>

            <Button type="submit" variant="hero" size="xl" className="w-full" disabled={publish.isPending}>
              {publish.isPending ? <Loader2 aria-hidden className="animate-spin" /> : <Send aria-hidden />}
              {publish.isPending ? "Publicando..." : "Publicar rota"}
            </Button>

            {message ? <Notice tone={message.tone}>{message.text}</Notice> : null}
          </form>
        )}
      </div>
    </section>
  );
}
