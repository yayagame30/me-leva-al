import { Outlet, createFileRoute, redirect } from "@tanstack/react-router";

import { getSupabase } from "@/lib/supabase";

// Tudo dentro de _authenticated/ exige sessão. ssr: false porque a sessão do
// Supabase fica guardada no navegador e o servidor não consegue lê-la.
export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async () => {
    const { data } = await getSupabase().auth.getUser();
    if (!data.user) throw redirect({ to: "/auth" });
  },
  component: () => <Outlet />,
});
