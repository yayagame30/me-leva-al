import type { User } from "@supabase/supabase-js";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";

import { getSupabase } from "@/lib/supabase";

interface AuthValue {
  /** Usuário da sessão real do Supabase (null quando ninguém entrou). */
  user: User | null;
  /** false até a sessão guardada no navegador ser lida. */
  ready: boolean;
  /** true quando a pessoa chegou por um link de recuperação de senha. */
  recovery: boolean;
  clearRecovery: () => void;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthValue | null>(null);

/** Único ponto que escuta mudanças de sessão; renderizado uma vez em __root.tsx. */
export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  const [recovery, setRecovery] = useState(false);

  useEffect(() => {
    const { data } = getSupabase().auth.onAuthStateChange((event, session) => {
      setUser(session?.user ?? null);
      setReady(true);
      if (event === "PASSWORD_RECOVERY") setRecovery(true);
      if (event === "SIGNED_IN" || event === "SIGNED_OUT" || event === "USER_UPDATED") {
        void router.invalidate();
      }
    });
    return () => data.subscription.unsubscribe();
  }, [router]);

  const signOut = useCallback(async () => {
    await queryClient.cancelQueries();
    queryClient.clear();
    const { error } = await getSupabase().auth.signOut();
    if (error) throw error;
    setRecovery(false);
    await router.navigate({ to: "/", replace: true });
  }, [queryClient, router]);

  const clearRecovery = useCallback(() => setRecovery(false), []);

  const value = useMemo(
    () => ({ user, ready, recovery, clearRecovery, signOut }),
    [user, ready, recovery, clearRecovery, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthValue {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth precisa estar dentro de <AuthProvider>.");
  return value;
}
