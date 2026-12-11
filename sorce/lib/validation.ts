// Regras de validação dos formulários — mesmas regras do site original.
import { digits } from "./format";

export interface SignupInput {
  name: string;
  cpf: string;
  phone: string;
  password: string;
  confirm: string;
}

export function validateName(name: string): string | null {
  return name.trim().split(/\s+/).length < 2 ? "Informe seu nome completo." : null;
}

export function validatePhone(phone: string): string | null {
  const length = digits(phone).length;
  return length < 10 || length > 11 ? "Informe um WhatsApp com DDD." : null;
}

export function validatePassword(password: string, confirm: string): string | null {
  if (password.length < 6) return "A senha precisa ter pelo menos 6 caracteres.";
  if (password !== confirm) return "As senhas não coincidem.";
  return null;
}

export function validateSignup(input: SignupInput): string | null {
  return (
    validateName(input.name) ??
    (digits(input.cpf).length !== 11 ? "O CPF deve conter 11 números." : null) ??
    validatePhone(input.phone) ??
    validatePassword(input.password, input.confirm)
  );
}

export interface RouteFormValues {
  city: string;
  neighborhood: string;
  region: string;
  address: string;
  departure: string;
  returnTime: string;
  weekdays: string;
  tripType: string;
  brand: string;
  model: string;
  color: string;
  plate: string;
  year: string;
  plan: string;
  price: string;
  consent: boolean;
}

export const emptyRouteForm: RouteFormValues = {
  city: "",
  neighborhood: "",
  region: "",
  address: "",
  departure: "",
  returnTime: "",
  weekdays: "",
  tripType: "",
  brand: "",
  model: "",
  color: "",
  plate: "",
  year: "",
  plan: "",
  price: "",
  consent: false,
};

/** Devolve o primeiro campo pendente (ou null quando tudo está preenchido). */
export function firstMissingRouteField(form: RouteFormValues): keyof RouteFormValues | null {
  const keys = Object.keys(emptyRouteForm) as (keyof RouteFormValues)[];
  for (const key of keys) {
    const value = form[key];
    if (typeof value === "boolean" ? !value : !value.trim()) return key;
  }
  return null;
}

export const ROUTE_FORM_INCOMPLETE = "Preencha todos os campos e marque a autorização.";
