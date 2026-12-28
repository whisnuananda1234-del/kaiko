import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { authCookie, secureCookies, supabaseConfig, supabaseFetch } from "@/server/supabase/config";

export async function proxy(request: NextRequest) {
  const config = supabaseConfig();
  let response = NextResponse.next({ request });
  if (!config) return response;
  const name = authCookie(config);
  if (!request.cookies.getAll().some((cookie) => cookie.name === name || cookie.name.startsWith(name + ".")))
    return response;
  const client = createServerClient(config.url, config.key, {
    cookieOptions: { name, httpOnly: true, secure: secureCookies() },
    global: { fetch: supabaseFetch },
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (updates, headers) => {
        for (const { name, value } of updates) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const { name, value, options } of updates) response.cookies.set(name, value, options);
        for (const [key, value] of Object.entries(headers ?? {})) response.headers.set(key, value);
      },
    },
  });
  await client.auth.getClaims().catch(() => null);
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

export const config = {
  matcher: ["/", "/learn/:path*", "/account/:path*", "/auth/:path*", "/api/restaurant", "/api/progress"],
};
