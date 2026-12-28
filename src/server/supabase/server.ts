import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { cache } from "react";
import { authCookie, secureCookies, supabaseConfig, supabaseFetch } from "./config";

export async function authClient(writable = false) {
  const config = supabaseConfig();
  if (!config) return null;
  const jar = await cookies();
  return createServerClient(config.url, config.key, {
    cookieOptions: { name: authCookie(config), httpOnly: true, secure: secureCookies() },
    global: { fetch: supabaseFetch },
    cookies: {
      getAll: () => jar.getAll(),
      setAll: (updates) => {
        if (writable) for (const { name, value, options } of updates) jar.set(name, value, options);
      },
    },
  });
}

export const currentAccount = cache(async () => {
  const config = supabaseConfig();
  if (!config) return { state: "guest" } as const;
  const name = authCookie(config);
  if (!(await cookies()).getAll().some((cookie) => cookie.name === name || cookie.name.startsWith(name + ".")))
    return { state: "guest" } as const;
  const db = (await authClient())!;
  try {
    const { data: { user }, error } = await db.auth.getUser();
    if (user?.email_confirmed_at && user.email) return { state: "signed-in", user, db } as const;
    if (error && (!error.status || error.status >= 500 || error.status === 429))
      return { state: "unavailable" } as const;
    return { state: "guest" } as const;
  } catch {
    return { state: "unavailable" } as const;
  }
});
