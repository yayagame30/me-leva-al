import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// Projeto Supabase do próprio Me Leva Ali (mesmo do site original).
// A chave abaixo é a chave pública (publishable): pode ficar no código do navegador.
const SUPABASE_URL = "https://afxhqsxxyhppwjpefmmv.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_HRJCm_nitY6eDKChZhhUJw_PZ5RSvoX";

let client: SupabaseClient | undefined;

/** Cliente único, criado sob demanda (nunca no escopo do módulo, por causa do SSR). */
export function getSupabase(): SupabaseClient {
  client ??= createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
  return client;
}
