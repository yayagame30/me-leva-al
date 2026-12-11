-- Execute SOMENTE se o perfil não salvar. Cada pessoa lê e altera apenas a própria linha.
GRANT SELECT, UPDATE (nome, telefone) ON public.cliente, public.motorista TO authenticated;

DROP POLICY IF EXISTS "perfil_le_cliente" ON public.cliente;
CREATE POLICY "perfil_le_cliente" ON public.cliente FOR SELECT TO authenticated USING (id = (SELECT auth.uid()));
DROP POLICY IF EXISTS "perfil_edita_cliente" ON public.cliente;
CREATE POLICY "perfil_edita_cliente" ON public.cliente FOR UPDATE TO authenticated
USING (id = (SELECT auth.uid())) WITH CHECK (id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "perfil_le_motorista" ON public.motorista;
CREATE POLICY "perfil_le_motorista" ON public.motorista FOR SELECT TO authenticated USING (id = (SELECT auth.uid()));
DROP POLICY IF EXISTS "perfil_edita_motorista" ON public.motorista;
CREATE POLICY "perfil_edita_motorista" ON public.motorista FOR UPDATE TO authenticated
USING (id = (SELECT auth.uid())) WITH CHECK (id = (SELECT auth.uid()));
