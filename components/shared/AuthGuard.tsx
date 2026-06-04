"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { AuthChangeEvent, Session } from "@supabase/supabase-js";
import { getBrowserClient } from "@/lib/supabase/browser";
import { Spinner } from "@/components/shared/Spinner";

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const sb = getBrowserClient();

    sb.auth.getSession().then(({ data: { session } }: { data: { session: Session | null } }) => {
      if (session) {
        setReady(true);
      } else {
        router.replace("/login");
      }
    });

    const { data: { subscription } } = sb.auth.onAuthStateChange(
      (_event: AuthChangeEvent, session: Session | null) => {
        if (!session) router.replace("/login");
      }
    );

    return () => subscription.unsubscribe();
  }, [router]);

  if (!ready) {
    return (
      <div style={{
        minHeight: "100vh", display: "flex",
        alignItems: "center", justifyContent: "center",
        background: `var(--orb-1), var(--orb-2), var(--color-background-tertiary)`,
      }}>
        <Spinner size="md" label="Carregando…" />
      </div>
    );
  }

  return <>{children}</>;
}
