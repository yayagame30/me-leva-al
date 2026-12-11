// Formatação, máscaras e mensagens — regras herdadas do script.js original.

export const currency = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

export function digits(value: unknown): string {
  return String(value ?? "").replace(/\D/g, "");
}

export function normalize(value: unknown): string {
  return String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export function maskCpf(value: string): string {
  const v = digits(value).slice(0, 11);
  if (v.length > 9) return v.replace(/^(\d{3})(\d{3})(\d{3})(\d{0,2}).*/, "$1.$2.$3-$4");
  if (v.length > 6) return v.replace(/^(\d{3})(\d{3})(\d{0,3}).*/, "$1.$2.$3");
  if (v.length > 3) return v.replace(/^(\d{3})(\d{0,3}).*/, "$1.$2");
  return v;
}

export function maskPhone(value: string): string {
  let v = digits(value).slice(0, 11);
  if (v.length > 2) v = `(${v.slice(0, 2)}) ${v.slice(2)}`;
  if (v.length > 10) v = `${v.slice(0, 10)}-${v.slice(10)}`;
  return v;
}

export function whatsappUrl(phone: unknown, name?: string | null): string {
  let number = digits(phone);
  if (number.length <= 11) number = `55${number}`;
  const msg = `Olá, ${name || "vi sua rota"}! Encontrei sua rota no Me Leva Ali e gostaria de conversar sobre a carona.`;
  return `https://wa.me/${number}?text=${encodeURIComponent(msg)}`;
}

export function initials(name: string | null | undefined): string {
  const parts = String(name ?? "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  const first = parts[0]?.[0] ?? "";
  const last = parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? "") : "";
  return (first + last).toUpperCase();
}

export function translateError(error: unknown): string {
  const message =
    (error instanceof Error ? error.message : (error as { message?: string } | null)?.message) ||
    "Não foi possível concluir a operação.";

  if (/Invalid login credentials/i.test(message)) {
    return "E-mail ou senha incorretos. Se acabou de se cadastrar, confirme seu e-mail.";
  }
  if (/User already registered/i.test(message)) {
    return "Este e-mail já possui cadastro. Tente entrar.";
  }
  if (/duplicate key|unique constraint/i.test(message)) {
    return "Já existe uma conta cadastrada com esse CPF.";
  }
  if (/Email not confirmed/i.test(message)) {
    return "Confirme seu e-mail antes de entrar.";
  }
  if (/Failed to fetch|NetworkError/i.test(message)) {
    return "Sem conexão com o servidor. Verifique sua internet e tente novamente.";
  }
  return message;
}
