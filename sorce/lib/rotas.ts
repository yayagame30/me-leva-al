// Acesso às rotas no Supabase. Tabelas e colunas iguais às do site original.
import type { User } from "@supabase/supabase-js";

import { digits, normalize } from "./format";
import { getSupabase } from "./supabase";
import type { RouteFormValues } from "./validation";

export type AccountType = "cliente" | "motorista" | "ambos";

export function accountType(user: User | null): AccountType | null {
  const tipo: unknown = user?.user_metadata["tipo_conta"];
  return tipo === "cliente" || tipo === "motorista" || tipo === "ambos" ? tipo : null;
}

export function isDriver(user: User | null): boolean {
  const tipo = accountType(user);
  return tipo === "motorista" || tipo === "ambos";
}

export function accountTypeLabel(tipo: AccountType | null): string {
  if (tipo === "cliente") return "Passageiro";
  if (tipo === "motorista") return "Motorista";
  if (tipo === "ambos") return "Passageiro e motorista";
  return "Não informado";
}

/** Linha devolvida pela função buscar_rotas_ativas (nunca inclui CPF nem e-mail). */
export interface ActiveRoute {
  rota_id: string;
  cidade: string | null;
  bairro_origem: string | null;
  regiao_destino: string | null;
  endereco_destino: string | null;
  horario_saida: string | null;
  horario_volta: string | null;
  dia_semana: string | null;
  tipo_viagem: string | null;
  plano: string | null;
  valor: number | string | null;
  motorista_nome: string | null;
  motorista_telefone: string | null;
  veiculo_modelo: string | null;
  veiculo_cor: string | null;
}

export async function fetchActiveRoutes(): Promise<ActiveRoute[]> {
  const { data, error } = await getSupabase().rpc("buscar_rotas_ativas");
  if (error) throw error;
  return (data ?? []) as ActiveRoute[];
}

export function filterRoutes(routes: ActiveRoute[], destination: string, origin: string) {
  const dest = normalize(destination);
  const from = normalize(origin);
  return routes.filter(
    (r) =>
      (!dest ||
        normalize([r.cidade, r.regiao_destino, r.endereco_destino].join(" ")).includes(dest)) &&
      (!from || normalize([r.cidade, r.bairro_origem].join(" ")).includes(from)),
  );
}

export interface MyRoute {
  id: string;
  cidade: string | null;
  bairro_origem: string | null;
  regiao_destino: string | null;
  endereco_destino: string | null;
  horario_saida: string | null;
  horario_volta: string | null;
  dia_semana: string | null;
  tipo_viagem: string | null;
  plano: string | null;
  valor: number | string | null;
  ativo: boolean | null;
}

export async function fetchMyRoutes(userId: string): Promise<MyRoute[]> {
  const { data, error } = await getSupabase()
    .from("rotas")
    .select(
      "id, cidade, bairro_origem, regiao_destino, endereco_destino, horario_saida, horario_volta, dia_semana, tipo_viagem, plano, valor, ativo",
    )
    .eq("motorista_uuid", userId)
    .order("criado_em", { ascending: false });
  if (error) throw error;
  return (data ?? []) as MyRoute[];
}

/** Publica veículo + rota do motorista conectado (mesma sequência do site original). */
export async function publishRoute(userId: string, form: RouteFormValues): Promise<void> {
  const supabase = getSupabase();

  const { data: profile, error: profileError } = await supabase
    .from("motorista")
    .select("id")
    .eq("id", userId)
    .single();

  if (profileError || !profile) {
    throw new Error(
      "Não encontramos seu perfil de motorista. Saia e entre novamente; se persistir, fale com o suporte.",
    );
  }

  const plate = form.plate.trim().toUpperCase();

  const { data: vehicle, error: vehicleError } = await supabase
    .from("veiculo_motorista")
    .insert({
      motorista_uuid: profile.id,
      modelo: `${form.brand.trim()} ${form.model.trim()}`,
      cor: form.color.trim(),
      placa: digits(plate).length === 7 ? plate.replace("-", "") : plate,
      ano: form.year,
    })
    .select("id")
    .single();

  if (vehicleError) throw vehicleError;

  const { error: routeError } = await supabase.from("rotas").insert({
    motorista_uuid: profile.id,
    carro_uuid: vehicle.id,
    cidade: form.city.trim(),
    bairro_origem: form.neighborhood.trim(),
    regiao_destino: form.region.trim(),
    endereco_destino: form.address.trim(),
    embarque: form.neighborhood.trim(),
    destino: form.region.trim(),
    horario_saida: form.departure,
    horario_volta: form.returnTime || null,
    dia_semana: form.weekdays.trim(),
    tipo_viagem: form.tripType,
    plano: form.plan,
    valor: Number(form.price),
    ativo: true,
  });

  if (routeError) {
    // Não deixa veículo órfão quando a rota falha.
    await supabase.from("veiculo_motorista").delete().eq("id", vehicle.id);
    throw routeError;
  }
}
