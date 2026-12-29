import Link from "next/link";
import { AccountFrame } from "@/account/AccountFrame";
import { supabaseConfig } from "@/server/supabase/config";
import { credentials } from "./actions";

const messages: Record<string, string> = {
  invalid: "Check your details. New passwords need 8 to 72 characters.",
  failed: "We couldn’t use those details. Check them and try again.",
  limited: "Too many attempts. Try again in a moment.",
  "check-email": "Check your inbox for a link from San You Hao. It will open this app.",
  "confirm-first": "Verify your email with the link in your inbox before signing in.",
  expired: "This link is invalid or has expired. Request a new link and try again.",
  unavailable: "The account service is unavailable. Try again, or continue as a guest.",
};

export default async function AuthPage({ searchParams }: {
  searchParams: Promise<{ mode?: string; status?: string }>;
}) {
  const query = await searchParams;
  const mode = query.mode === "register" || query.mode === "reset" ? query.mode : "login";
  const title = { login: "Sign in to San You Hao", register: "Create an account", reset: "Reset your password" }[mode];
  const configured = !!supabaseConfig();
  const status = configured ? query.status ?? "" : "unavailable";
  const message = Object.hasOwn(messages, status) ? messages[status] : undefined;
  return (
    <AccountFrame title={title} pose={mode === "reset" ? "encouraging" : "greeting"}>
      {message && <p className="account-message" role="status">{message}</p>}
      {configured && <form action={credentials} className="account-form">
        <input type="hidden" name="mode" value={mode} />
        {mode === "register" && <label>Display name<input name="display_name" autoComplete="nickname" required maxLength={60} /></label>}
        <label>Email<input type="email" name="email" autoComplete="email" required maxLength={254} /></label>
        {mode !== "reset" && <label>Password<input type="password" name="password" autoComplete={mode === "register" ? "new-password" : "current-password"}
          required minLength={mode === "register" ? 8 : undefined} maxLength={72} /></label>}
        <button className="account-button">{mode === "reset" ? "Email me a reset link" : mode === "register" ? "Register" : "Sign in"}</button>
      </form>}
      <div className="account-links">
        {mode !== "login" && <Link href="/auth">Sign in</Link>}
        {mode === "login" && <><Link href="/auth?mode=register">Create an account</Link><Link href="/auth?mode=reset">Forgot password?</Link></>}
        <Link href="/">Continue as guest</Link>
      </div>
    </AccountFrame>
  );
}
