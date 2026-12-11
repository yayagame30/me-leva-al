import type { User } from "@supabase/supabase-js";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import {
  Camera,
  Check,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  MapPinned,
  Phone,
  Plus,
  RefreshCw,
  Route as RouteIcon,
  User as UserIcon,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { toast } from "sonner";

import { Field, Notice, type NoticeTone } from "@/components/form";
import { Button } from "@/components/ui/button";
import { currency, initials, maskPhone, translateError } from "@/lib/format";
import { avatarUrl, changePassword, fetchProfile, saveProfile, uploadAvatar } from "@/lib/perfil";
import { accountType, accountTypeLabel, fetchMyRoutes } from "@/lib/rotas";
import { cn } from "@/lib/utils";
import { validateName, validatePassword, validatePhone } from "@/lib/validation";

type Message = { tone: NoticeTone; text: string } | null;

export function Avatar({ user, name, className }: { user: User; name: string; className?: string }) {
  const url = avatarUrl(user);
  return (
    <span
      className={cn(
        "grid shrink-0 place-items-center overflow-hidden rounded-full bg-gradient-brand font-display font-bold text-primary-foreground",
        className,
      )}
    >
      {url ? (
        <img src={url} alt={`Foto de ${name || "perfil"}`} className="size-full object-cover" />
      ) : (
        <span aria-hidden>{initials(name) || <UserIcon className="size-1/2" />}</span>
      )}
    </span>
  );
}

export function Panel({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <section className="animate-rise rounded-3xl border border-border bg-card p-5 shadow-soft sm:p-8">
      <h2 className="text-2xl font-bold text-foreground">{title}</h2>
      {description ? <p className="mt-1 text-sm text-muted-foreground">{description}</p> : null}
      <div className="mt-6">{children}</div>
    </section>
  );
}

function EmptyState({ icon: Icon, title, text, action }: { icon: typeof RouteIcon; title: string; text: string; action?: ReactNode }) {
  return (
    <div className="rounded-2xl border-2 border-dashed border-border bg-background p-8 text-center sm:p-10">
      <span className="mx-auto mb-4 grid size-14 place-items-center rounded-2xl bg-secondary text-primary">
        <Icon aria-hidden className="size-6" />
      </span>
      <h3 className="text-lg font-bold text-foreground">{title}</h3>
      <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">{text}</p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}

export function useProfile(user: User) {
  return useQuery({ queryKey: ["perfil", user.id], queryFn: () => fetchProfile(user) });
}

/** Minha conta → "Minhas informações": nome, WhatsApp e foto. E-mail só para leitura. */
export function AccountPanel({ user }: { user: User }) {
  const queryClient = useQueryClient();
  const profile = useProfile(user);
  const fileInput = useRef<HTMLInputElement>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState<Message>(null);
  const [justSaved, setJustSaved] = useState(false);

  const savedName = profile.data?.name ?? "";
  const savedPhone = maskPhone(profile.data?.phone ?? "");

  useEffect(() => {
    setName(savedName);
    setPhone(savedPhone);
  }, [savedName, savedPhone]);

  const dirty = name !== savedName || phone !== savedPhone;

  const save = useMutation({
    mutationFn: () => saveProfile(user, { name, phone }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["perfil", user.id] });
      setMessage({ tone: "success", text: "Informações atualizadas com sucesso." });
      setJustSaved(true);
      toast.success("Perfil atualizado!");
    },
    onError: (error) => {
      console.error(error);
      setMessage({ tone: "error", text: translateError(error) });
    },
  });

  const upload = useMutation({
    mutationFn: (file: File) => uploadAvatar(user, file),
    onSuccess: () => {
      setMessage({ tone: "success", text: "Foto de perfil atualizada." });
      toast.success("Foto atualizada!");
    },
    onError: (error) => setMessage({ tone: "error", text: translateError(error) }),
  });

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const problem = validateName(name) ?? validatePhone(phone);
    if (problem) {
      setMessage({ tone: "error", text: problem });
      return;
    }
    setMessage(null);
    save.mutate();
  }

  function handleCancel() {
    setName(savedName);
    setPhone(savedPhone);
    setMessage(null);
    setJustSaved(false);
  }

  return (
    <Panel title="Minhas informações" description="Mantenha seus dados de contato atualizados.">
      {profile.isPending ? (
        <div className="space-y-4" aria-hidden>
          <div className="h-20 animate-pulse rounded-2xl bg-muted" />
          <div className="h-12 animate-pulse rounded-xl bg-muted" />
          <div className="h-12 animate-pulse rounded-xl bg-muted" />
        </div>
      ) : (
        <form noValidate onSubmit={handleSubmit} className="grid gap-6">
          <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-border bg-background p-4">
            <Avatar user={user} name={savedName} className="size-16 text-xl" />
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-foreground">Foto de perfil</p>
              <p className="text-sm text-muted-foreground">JPG ou PNG, até 2 MB.</p>
            </div>
            <input
              ref={fileInput}
              type="file"
              accept="image/*"
              className="sr-only"
              aria-label="Escolher foto de perfil"
              onChange={(event) => {
                const file = event.target.files?.[0];
                event.target.value = "";
                if (file) upload.mutate(file);
              }}
            />
            <Button type="button" variant="soft" size="pill" disabled={upload.isPending} onClick={() => fileInput.current?.click()}>
              {upload.isPending ? <Loader2 aria-hidden className="animate-spin" /> : <Camera aria-hidden />}
              {upload.isPending ? "Enviando..." : "Alterar foto"}
            </Button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              id="perfil-nome"
              label="Nome completo"
              icon={UserIcon}
              autoComplete="name"
              maxLength={100}
              required
              wrapperClassName="sm:col-span-2"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setJustSaved(false);
              }}
            />
            <Field
              id="perfil-telefone"
              label="WhatsApp"
              type="tel"
              icon={Phone}
              autoComplete="tel"
              placeholder="(79) 99999-9999"
              required
              value={phone}
              onChange={(e) => {
                setPhone(maskPhone(e.target.value));
                setJustSaved(false);
              }}
            />
            <Field
              id="perfil-email"
              label="E-mail da conta"
              type="email"
              icon={Mail}
              value={user.email ?? ""}
              disabled
              readOnly
              hint="O e-mail não pode ser alterado por aqui."
            />
          </div>

          {message ? <Notice tone={message.tone}>{message.text}</Notice> : null}

          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Button type="button" variant="soft" size="xl" disabled={!dirty || save.isPending} onClick={handleCancel}>
              Cancelar
            </Button>
            <Button type="submit" variant="hero" size="xl" disabled={!dirty || save.isPending}>
              {save.isPending ? (
                <Loader2 aria-hidden className="animate-spin" />
              ) : justSaved && !dirty ? (
                <Check aria-hidden />
              ) : null}
              {save.isPending ? "Salvando..." : justSaved && !dirty ? "Alterações salvas" : "Salvar alterações"}
            </Button>
          </div>
        </form>
      )}

      <dl className="mt-8 grid gap-4 border-t border-border pt-6 sm:grid-cols-2">
        <div>
          <dt className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Tipo de conta</dt>
          <dd className="mt-1 font-semibold text-foreground">{accountTypeLabel(accountType(user))}</dd>
        </div>
        <div>
          <dt className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Situação</dt>
          <dd className="mt-1 flex items-center gap-2 font-semibold text-brand-deep">
            <span className="size-2 rounded-full bg-brand" aria-hidden />
            Conta conectada
          </dd>
        </div>
      </dl>
    </Panel>
  );
}

/** Ainda não há registro de viagens no banco: mostramos apenas o estado vazio. */
export function TripsPanel() {
  return (
    <Panel title="Minhas viagens" description="Histórico das caronas que você combinou.">
      <EmptyState
        icon={MapPinned}
        title="Nenhuma viagem registrada"
        text="Por enquanto as caronas são combinadas direto pelo WhatsApp e não ficam registradas aqui."
        action={
          <Button asChild variant="hero" size="pill">
            <Link to="/" hash="buscar">
              Encontrar carona
            </Link>
          </Button>
        }
      />
    </Panel>
  );
}

export function MyRoutesPanel({ user }: { user: User }) {
  const routes = useQuery({ queryKey: ["minhas-rotas", user.id], queryFn: () => fetchMyRoutes(user.id) });

  return (
    <Panel title="Minhas caronas publicadas" description="Rotas que você cadastrou como motorista.">
      {routes.isPending ? (
        <div className="space-y-3" aria-hidden>
          <div className="h-24 animate-pulse rounded-2xl bg-muted" />
          <div className="h-24 animate-pulse rounded-2xl bg-muted" />
        </div>
      ) : routes.isError ? (
        <div className="space-y-4">
          <Notice tone="error">Não foi possível carregar suas rotas agora.</Notice>
          <Button variant="soft" size="pill" onClick={() => void routes.refetch()}>
            <RefreshCw aria-hidden />
            Tentar de novo
          </Button>
        </div>
      ) : routes.data.length === 0 ? (
        <EmptyState
          icon={RouteIcon}
          title="Você ainda não publicou rotas"
          text="Cadastre sua primeira rota para aparecer na busca de quem faz o mesmo trajeto."
          action={
            <Button asChild variant="hero" size="pill">
              <Link to="/" hash="motorista">
                <Plus aria-hidden />
                Cadastrar rota
              </Link>
            </Button>
          }
        />
      ) : (
        <ul className="space-y-3">
          {routes.data.map((route) => (
            <li
              key={route.id}
              className="grid gap-3 rounded-2xl border border-border bg-background p-4 transition-all hover:border-primary/30 hover:shadow-soft sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center"
            >
              <div className="min-w-0">
                <p className="break-words font-semibold text-foreground">
                  {route.bairro_origem || "Saída não informada"} → {route.regiao_destino || "Destino não informado"}
                </p>
                <p className="mt-1 break-words text-sm text-muted-foreground">
                  {[
                    route.cidade,
                    `${route.horario_saida || "—"}${route.horario_volta ? ` / ${route.horario_volta}` : ""}`,
                    route.dia_semana,
                    route.tipo_viagem,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              </div>
              <div className="flex items-center gap-3 sm:justify-end">
                <span
                  className={
                    route.ativo
                      ? "rounded-full bg-brand-soft px-3 py-1 text-xs font-bold text-brand-deep"
                      : "rounded-full bg-muted px-3 py-1 text-xs font-bold text-muted-foreground"
                  }
                >
                  {route.ativo ? "Ativa" : "Inativa"}
                </span>
                <span className="text-right">
                  <span className="block font-display text-lg font-bold text-primary">
                    {currency.format(Number(route.valor || 0))}
                  </span>
                  {route.plano ? <span className="block text-xs text-muted-foreground">Plano {route.plano}</span> : null}
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}

export function SettingsPanel({ recovery, onPasswordChanged }: { recovery: boolean; onPasswordChanged: () => void }) {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [message, setMessage] = useState<Message>(null);

  const change = useMutation({
    mutationFn: () => changePassword(password),
    onSuccess: () => {
      setPassword("");
      setConfirm("");
      setMessage({ tone: "success", text: "Senha alterada com sucesso." });
      toast.success("Senha alterada!");
      onPasswordChanged();
    },
    onError: (error) => setMessage({ tone: "error", text: translateError(error) }),
  });

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const problem = validatePassword(password, confirm);
    if (problem) {
      setMessage({ tone: "error", text: problem });
      return;
    }
    setMessage(null);
    change.mutate();
  }

  return (
    <Panel title="Configurações" description="Segurança da sua conta.">
      {recovery ? (
        <Notice tone="info" className="mb-6">
          Você entrou por um link de recuperação. Defina sua nova senha abaixo.
        </Notice>
      ) : null}
      <form noValidate onSubmit={handleSubmit} className="grid gap-5">
        <h3 className="text-lg font-bold text-foreground">Alterar senha</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            id="nova-senha"
            label="Nova senha"
            type="password"
            icon={Lock}
            autoComplete="new-password"
            minLength={6}
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <Field
            id="confirmar-nova-senha"
            label="Confirmar nova senha"
            type="password"
            icon={KeyRound}
            autoComplete="new-password"
            minLength={6}
            required
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
          />
        </div>
        {message ? <Notice tone={message.tone}>{message.text}</Notice> : null}
        <div className="flex justify-end">
          <Button type="submit" variant="hero" size="xl" disabled={change.isPending || !password}>
            {change.isPending ? <Loader2 aria-hidden className="animate-spin" /> : null}
            {change.isPending ? "Salvando..." : "Salvar nova senha"}
          </Button>
        </div>
      </form>
    </Panel>
  );
}
