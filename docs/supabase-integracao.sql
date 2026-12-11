-- ME LEVA ALI: ajustes para cadastro, múltiplas rotas e busca autenticada.
-- Execute no SQL Editor do Supabase depois de conferir os nomes das tabelas/colunas.

-- 1) Campos adicionais da rota usados pelo formulário atual.
ALTER TABLE public.rotas
  ADD COLUMN IF NOT EXISTS cidade text,
  ADD COLUMN IF NOT EXISTS bairro_origem text,
  ADD COLUMN IF NOT EXISTS regiao_destino text,
  ADD COLUMN IF NOT EXISTS endereco_destino text;

-- 2) Corrige a validação do tipo de conta no gatilho de criação de perfil.
CREATE OR REPLACE FUNCTION public.criar_perfis_usuario()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  tipo_conta text;
  nome_usuario text;
  cpf_usuario text;
  telefone_usuario text;
BEGIN
  tipo_conta := NEW.raw_user_meta_data ->> 'tipo_conta';
  nome_usuario := NEW.raw_user_meta_data ->> 'nome';
  cpf_usuario := regexp_replace(coalesce(NEW.raw_user_meta_data ->> 'cpf', ''), '\D', '', 'g');
  telefone_usuario := regexp_replace(coalesce(NEW.raw_user_meta_data ->> 'telefone', ''), '\D', '', 'g');

  IF tipo_conta IS NULL OR tipo_conta NOT IN ('cliente', 'motorista', 'ambos') THEN
    RAISE EXCEPTION 'Tipo de conta inválido';
  END IF;
  IF nome_usuario IS NULL OR length(trim(nome_usuario)) < 3 OR length(cpf_usuario) <> 11 OR length(telefone_usuario) NOT BETWEEN 10 AND 11 THEN
    RAISE EXCEPTION 'Dados obrigatórios do cadastro inválidos';
  END IF;

  IF tipo_conta IN ('cliente', 'ambos') THEN
    INSERT INTO public.cliente (id, nome, cpf, email, telefone)
    VALUES (NEW.id, trim(nome_usuario), cpf_usuario, NEW.email, telefone_usuario);
  END IF;
  IF tipo_conta IN ('motorista', 'ambos') THEN
    INSERT INTO public.motorista (id, nome, cpf, email, telefone)
    VALUES (NEW.id, trim(nome_usuario), cpf_usuario, NEW.email, telefone_usuario);
  END IF;
  RETURN NEW;
END;
$$;

-- 3) RPC de busca: só retorna informações necessárias para exibir a rota.
-- CPF e e-mail nunca são retornados.
CREATE OR REPLACE FUNCTION public.buscar_rotas_ativas()
RETURNS TABLE (
  rota_id uuid,
  cidade text,
  bairro_origem text,
  regiao_destino text,
  endereco_destino text,
  horario_saida text,
  horario_volta text,
  dia_semana text,
  tipo_viagem text,
  plano text,
  valor numeric,
  motorista_nome text,
  motorista_telefone text,
  veiculo_modelo text,
  veiculo_cor text
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT r.id,
         coalesce(r.cidade, ''), coalesce(r.bairro_origem, r.embarque, ''),
         coalesce(r.regiao_destino, r.destino, ''), coalesce(r.endereco_destino, ''),
         r.horario_saida::text, r.horario_volta::text, coalesce(r.dia_semana::text, ''),
         coalesce(r.tipo_viagem::text, ''), coalesce(r.plano::text, ''), r.valor,
         m.nome, m.telefone, v.modelo, v.cor
  FROM public.rotas r
  JOIN public.motorista m ON m.id = r.motorista_uuid
  JOIN public.veiculo_motorista v ON v.id = r.carro_uuid
  WHERE r.ativo = true
  ORDER BY r.criado_em DESC;
$$;

REVOKE ALL ON FUNCTION public.buscar_rotas_ativas() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.buscar_rotas_ativas() TO authenticated;

-- 4) Garanta que usuários autenticados possam inserir seus próprios veículos/rotas.
-- Estas políticas são recriadas com nomes explícitos. A condição impede gravar em nome de terceiros.
DROP POLICY IF EXISTS "motorista_insere_veiculo_proprio" ON public.veiculo_motorista;
CREATE POLICY "motorista_insere_veiculo_proprio" ON public.veiculo_motorista
FOR INSERT TO authenticated
WITH CHECK (motorista_uuid = (SELECT auth.uid()));

DROP POLICY IF EXISTS "motorista_insere_rota_propria" ON public.rotas;
CREATE POLICY "motorista_insere_rota_propria" ON public.rotas
FOR INSERT TO authenticated
WITH CHECK (
  motorista_uuid = (SELECT auth.uid())
  AND EXISTS (
    SELECT 1 FROM public.veiculo_motorista v
    WHERE v.id = carro_uuid AND v.motorista_uuid = (SELECT auth.uid())
  )
);

-- Observação: mantenha também as políticas SELECT/UPDATE/DELETE próprias que já criou.
-- A função RPC concede apenas a leitura das colunas de exibição para usuários autenticados.
