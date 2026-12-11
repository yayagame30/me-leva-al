// Leitura e edição do perfil do usuário conectado.
import type { User } from "@supabase/supabase-js";

import { digits } from "./format";
import { accountType } from "./rotas";
import { getSupabase } from "./supabase";

export interface Profile {
  name: string;
  phone: string;
}

const AVATAR_BUCKET = "avatars";
export const AVATAR_MAX_BYTES = 2 * 1024 * 1024;

/** Tabelas de cadastro que pertencem ao tipo de conta do usuário. */
function profileTables(user: User): ("cliente" | "motorista")[] {
  const tipo = accountType(user);
  if (tipo === "ambos") return ["cliente", "motorista"];
  if (tipo === "motorista") return ["motorista"];
  if (tipo === "cliente") return ["cliente"];
  return [];
}

function metadataText(user: User, key: string): string {
  const value: unknown = user.user_metadata[key];
  return typeof value === "string" ? value : "";
}

export function avatarUrl(user: User): string | null {
  return metadataText(user, "avatar_url") || null;
}

/** Lê nome e WhatsApp do cadastro; se a tabela não responder, usa os dados da conta. */
export async function fetchProfile(user: User): Promise<Profile> {
  const fallback: Profile = {
    name: metadataText(user, "nome"),
    phone: digits(metadataText(user, "telefone")),
  };

  for (const table of profileTables(user)) {
    const { data, error } = await getSupabase()
      .from(table)
      .select("nome, telefone")
      .eq("id", user.id)
      .maybeSingle();
    if (!error && data) {
      const row = data as { nome: string | null; telefone: string | null };
      return { name: row.nome ?? fallback.name, phone: digits(row.telefone ?? fallback.phone) };
    }
  }
  return fallback;
}

export async function saveProfile(user: User, profile: Profile): Promise<void> {
  const supabase = getSupabase();
  const values = { nome: profile.name.trim(), telefone: digits(profile.phone) };

  for (const table of profileTables(user)) {
    const { data, error } = await supabase
      .from(table)
      .update(values)
      .eq("id", user.id)
      .select("id");
    if (error) throw error;
    if (!data || data.length === 0) {
      // Nenhuma linha alterada: falta permissão de UPDATE (ver docs/supabase-perfil.sql).
      console.error(`Atualização de ${table} não alterou nenhuma linha (verifique as políticas).`);
      throw new Error("Não foi possível salvar suas informações agora. Tente novamente mais tarde.");
    }
  }

  const { error } = await supabase.auth.updateUser({ data: values });
  if (error) throw error;
}

export async function uploadAvatar(user: User, file: File): Promise<void> {
  if (!file.type.startsWith("image/")) throw new Error("Escolha um arquivo de imagem.");
  if (file.size > AVATAR_MAX_BYTES) throw new Error("A foto deve ter no máximo 2 MB.");

  const supabase = getSupabase();
  const extension = (file.name.split(".").pop() ?? "jpg").toLowerCase().replace(/[^a-z0-9]/g, "");
  const path = `${user.id}/avatar-${Date.now()}.${extension || "jpg"}`;

  const { error: uploadError } = await supabase.storage
    .from(AVATAR_BUCKET)
    .upload(path, file, { contentType: file.type, upsert: true });
  if (uploadError) {
    console.error(uploadError);
    throw new Error("O envio de fotos ainda não está disponível. Tente novamente mais tarde.");
  }

  const { data } = supabase.storage.from(AVATAR_BUCKET).getPublicUrl(path);
  const { error } = await supabase.auth.updateUser({ data: { avatar_url: data.publicUrl } });
  if (error) throw error;
}

export async function changePassword(password: string): Promise<void> {
  const { error } = await getSupabase().auth.updateUser({ password });
  if (error) throw error;
}
