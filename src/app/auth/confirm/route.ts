import { cookies } from "next/headers";
import { secureCookies } from "@/server/supabase/config";
import { authClient } from "@/server/supabase/server";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const type = url.searchParams.get("type");
  const token_hash = url.searchParams.get("token_hash");
  let target = "/auth?mode=login&status=expired";
  if (type === "recovery") target = "/auth?mode=reset&status=expired";
  if (token_hash && token_hash.length <= 512 && (type === "email" || type === "recovery")) {
    const db = await authClient(true);
    try {
      const result = await db?.auth.verifyOtp({ type, token_hash });
      const user = result?.data.user;
      if (!result?.error && user && result?.data.session) {
        if (type === "recovery") {
          (await cookies()).set("kaiko-recovery", user.id, {
            httpOnly: true, sameSite: "lax", secure: secureCookies(),
            maxAge: 900, path: "/",
          });
          target = "/auth/update-password";
        } else target = "/account?status=verified";
      }
    } catch {}
  }
  // A relative redirect keeps the exact public origin that received the session cookie.
  return new Response(null, {
    status: 303,
    headers: { Location: target, "Cache-Control": "private, no-store", "Referrer-Policy": "no-referrer" },
  });
}
