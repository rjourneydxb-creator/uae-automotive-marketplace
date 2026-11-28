"use client";

import { useEffect, useState } from "react";
import Link from "@/components/i18n/link";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import { hasSupabaseEnv } from "@/lib/env";
import { useT } from "@/components/i18n/use-locale";

// Client-side so public pages stay static; the dashboard itself checks the session on the server.
export function UserNav() {
  const t = useT();
  const [signedIn, setSignedIn] = useState<boolean | null>(hasSupabaseEnv() ? null : false);

  useEffect(() => {
    if (!hasSupabaseEnv()) return;
    const supabase = createClient();
    supabase.auth.getSession().then(({ data }) => setSignedIn(Boolean(data.session)));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => setSignedIn(Boolean(session)));
    return () => sub.subscription.unsubscribe();
  }, []);

  if (signedIn === null) return <div className="h-9 w-32" aria-hidden />;

  return signedIn ? (
    <Button asChild size="sm" variant="outline">
      <Link href="/dashboard/">{t.nav.account}</Link>
    </Button>
  ) : (
    <>
      <Button asChild size="sm" variant="ghost">
        <Link href="/login/">{t.nav.login}</Link>
      </Button>
      <Button asChild size="sm">
        <Link href="/register/">{t.nav.signup}</Link>
      </Button>
    </>
  );
}
