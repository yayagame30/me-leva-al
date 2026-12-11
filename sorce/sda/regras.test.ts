import { describe, expect, it } from "vitest";

import { maskCpf, maskPhone, whatsappUrl } from "@/lib/format";
import { filterRoutes, type ActiveRoute } from "@/lib/rotas";
import { emptyRouteForm, firstMissingRouteField, validateSignup } from "@/lib/validation";

const valid = {
  name: "Maria Souza",
  cpf: "123.456.789-01",
  phone: "(79) 99999-9999",
  password: "segredo1",
  confirm: "segredo1",
};

describe("cadastro", () => {
  it("aceita dados completos", () => {
    expect(validateSignup(valid)).toBeNull();
  });
  it("exige nome completo", () => {
    expect(validateSignup({ ...valid, name: "Maria" })).toBe("Informe seu nome completo.");
  });
  it("exige CPF com 11 números", () => {
    expect(validateSignup({ ...valid, cpf: "123.456" })).toBe("O CPF deve conter 11 números.");
  });
  it("exige WhatsApp com DDD", () => {
    expect(validateSignup({ ...valid, phone: "99999-9999" })).toBe("Informe um WhatsApp com DDD.");
  });
  it("exige senha de 6 caracteres e confirmação igual", () => {
    expect(validateSignup({ ...valid, password: "12345", confirm: "12345" })).toBe(
      "A senha precisa ter pelo menos 6 caracteres.",
    );
    expect(validateSignup({ ...valid, confirm: "outra123" })).toBe("As senhas não coincidem.");
  });
});

describe("máscaras e WhatsApp", () => {
  it("formata CPF e telefone", () => {
    expect(maskCpf("12345678901")).toBe("123.456.789-01");
    expect(maskPhone("79999999999")).toBe("(79) 99999-9999");
  });
  it("acrescenta o código do Brasil ao link do WhatsApp", () => {
    expect(whatsappUrl("(79) 99999-9999", "João")).toMatch(/^https:\/\/wa\.me\/5579999999999\?text=/);
  });
});

describe("rotas", () => {
  const route = (over: Partial<ActiveRoute>): ActiveRoute => ({
    rota_id: "1",
    cidade: "Aracaju",
    bairro_origem: "Grageru",
    regiao_destino: "Distrito Industrial",
    endereco_destino: "",
    horario_saida: "07:00",
    horario_volta: "18:00",
    dia_semana: "",
    tipo_viagem: "",
    plano: "Mensal",
    valor: 200,
    motorista_nome: "João",
    motorista_telefone: "79999999999",
    veiculo_modelo: "",
    veiculo_cor: "",
    ...over,
  });
  const routes = [route({}), route({ rota_id: "2", bairro_origem: "Centro", regiao_destino: "São Cristóvão" })];

  it("filtra por destino e bairro ignorando acentos e maiúsculas", () => {
    expect(filterRoutes(routes, "sao cristovao", "").map((r) => r.rota_id)).toEqual(["2"]);
    expect(filterRoutes(routes, "", "GRAGERU").map((r) => r.rota_id)).toEqual(["1"]);
    expect(filterRoutes(routes, "", "")).toHaveLength(2);
  });

  it("só libera a publicação com todos os campos e a autorização", () => {
    const full = {
      ...emptyRouteForm,
      city: "Aracaju",
      neighborhood: "Grageru",
      region: "Centro",
      address: "Praça",
      departure: "07:00",
      returnTime: "18:00",
      weekdays: "Segunda a sexta",
      tripType: "Ida e volta",
      brand: "Fiat",
      model: "Uno",
      color: "Prata",
      plate: "ABC1D23",
      year: "2020",
      plan: "Mensal",
      price: "200",
    };
    expect(firstMissingRouteField(full)).toBe("consent");
    expect(firstMissingRouteField({ ...full, consent: true })).toBeNull();
    expect(firstMissingRouteField({ ...full, consent: true, plan: "" })).toBe("plan");
  });
});
