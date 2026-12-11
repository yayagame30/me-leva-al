-- ME LEVA ALI: ajustes opcionais para a página de perfil.
-- Execute no SQL Editor do Supabase. Nada aqui apaga dados nem renomeia tabelas/colunas.

-- 1) Cada usuário pode ler e atualizar apenas o próprio cadastro.
--    (Se você já tem políticas equivalentes, estas apenas se somam a elas.)
DROP POLICY IF EXISTS "cliente_le_proprio_perfil" ON public.cliente;
CREATE POLICY "cliente_le_proprio_perfil" ON public.cliente
FOR SELECT TO authenticated
USING (id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "cliente_atualiza_proprio_perfil" ON public.cliente;
CREATE POLICY "cliente_atualiza_proprio_perfil" ON public.cliente
FOR UPDATE TO authenticated
USING (id = (SELECT auth.uid()))
WITH CHECK (id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "motorista_le_proprio_perfil" ON public.motorista;
CREATE POLICY "motorista_le_proprio_perfil" ON public.motorista
FOR SELECT TO authenticated
USING (id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "motorista_atualiza_proprio_perfil" ON public.motorista;
CREATE POLICY "motorista_atualiza_proprio_perfil" ON public.motorista
FOR UPDATE TO authenticated
USING (id = (SELECT auth.uid()))
WITH CHECK (id = (SELECT auth.uid()));

-- 2) "Minhas caronas publicadas": o motorista lê as próprias rotas.
DROP POLICY IF EXISTS "motorista_le_rotas_proprias" ON public.rotas;
CREATE POLICY "motorista_le_rotas_proprias" ON public.rotas
FOR SELECT TO authenticated
USING (motorista_uuid = (SELECT auth.uid()));

-- 3) Foto de perfil: bucket público "avatars"; cada usuário só grava na própria pasta.
INSERT INTO storage.buckets (id, name, public)
VALUES ('avatars', 'avatars', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "avatars_leitura_publica" ON storage.objects;
CREATE POLICY "avatars_leitura_publica" ON storage.objects
FOR SELECT USING (bucket_id = 'avatars');

DROP POLICY IF EXISTS "avatars_envio_proprio" ON storage.objects;
CREATE POLICY "avatars_envio_proprio" ON storage.objects
FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'avatars' AND (storage.foldername(name))[1] = (SELECT auth.uid())::text);

DROP POLICY IF EXISTS "avatars_atualiza_proprio" ON storage.objects;
CREATE POLICY "avatars_atualiza_proprio" ON storage.objects
FOR UPDATE TO authenticated
USING (bucket_id = 'avatars' AND (storage.foldername(name))[1] = (SELECT auth.uid())::text);

DROP POLICY IF EXISTS "avatars_remove_proprio" ON storage.objects;
CREATE POLICY "avatars_remove_proprio" ON storage.objects
FOR DELETE TO authenticated
USING (bucket_id = 'avatars' AND (storage.foldername(name))[1] = (SELECT auth.uid())::text);
