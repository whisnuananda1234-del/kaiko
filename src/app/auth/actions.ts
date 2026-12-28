"use server";

import { redirect } from "next/navigation";
import { authClient, currentAccount } from "@/server/supabase/server";
import { cookies } from "next/headers";
import { proficiency, languages, companions } from "@/account/options";

const value = (data: FormData, name: string) => String(data.get(name) ?? "").trim();
const emailFormat = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const passwordValid = (value: string) => value.length >= 8 && value.length <= 72;
const authPage = (mode: string, status: string) => "/auth?mode=" + mode + "&status=" + status;
function authError(error: { status?: number; code?: string }) {
  if (!error.status || error.status >= 500) return "unavailable";
  if (error.status === 429) return "limited";
  if (error.code === "email_not_confirmed") return "confirm-first";
  return "failed";
}

export async function credentials(form: FormData) {
  const mode = value(form, "mode");
  if (!["login", "register", "reset"].includes(mode)) redirect("/auth");
  const email = value(form, "email").toLowerCase();
  const password = String(form.get("password") ?? "");
  const name = value(form, "display_name");
  if (email.length > 254 || !emailFormat.test(email) ||
      (mode === "register" && (!passwordValid(password) || !name || name.length > 60)) ||
      (mode === "login" && (!password || password.length > 72)))
    redirect(authPage(mode, "invalid"));
  const db = await authClient(true);
  if (!db) redirect(authPage(mode, "unavailable"));
  let status = "unavailable";
  try {
    if (mode === "register") {
      const { data, error } = await db.auth.signUp({ email, password, options: { data: { display_name: name } } });
      status = error ? authError(error) : data.session ? "signed-in" : "check-email";
    } else if (mode === "reset") {
      const { error } = await db.auth.resetPasswordForEmail(email);
      status = error ? authError(error) : "check-email";
    } else {
      const { error } = await db.auth.signInWithPassword({ email, password });
      status = error ? authError(error) : "signed-in";
    }
  } catch {
    // The form provides a recovery path when the auth service is unavailable.
  }
  redirect(status === "signed-in" ? "/account" : authPage(mode, status));
}

export async function logout() {
  const db = await authClient(true);
  if (db) {
    const result = await db.auth.signOut({ scope: "local" }).catch(() => null);
    if (!result || result.error) redirect("/account?status=logout-failed");
  }
  (await cookies()).delete("kaiko-recovery");
  redirect("/");
}

export async function updatePassword(form: FormData) {
  const password = String(form.get("password") ?? "");
  const account = await currentAccount();
  const jar = await cookies();
  if (account.state !== "signed-in" || jar.get("kaiko-recovery")?.value !== account.user.id)
    redirect(authPage("reset", "expired"));
  if (!passwordValid(password) || password !== form.get("confirm_password"))
    redirect("/auth/update-password?status=invalid");
  const db = (await authClient(true))!;
  let updated = false;
  try {
    const { error } = await db.auth.updateUser({ password });
    updated = !error;
  } catch {}
  if (!updated) redirect("/auth/update-password?status=failed");
  jar.delete("kaiko-recovery");
  redirect("/account?status=password");
}

export async function saveProfile(form: FormData) {
  const account = await currentAccount();
  if (account.state !== "signed-in") redirect("/auth");
  const display_name = value(form, "display_name");
  const mandarin_level = value(form, "mandarin_level");
  const learning_goals = value(form, "learning_goals");
  const learning_language = value(form, "learning_language");
  const pengyou_id = value(form, "pengyou_id");
  if (!display_name || display_name.length > 60 || learning_goals.length > 600 ||
      !proficiency.some((level) => level === mandarin_level) ||
      !languages.some(([id]) => id === learning_language) ||
      !companions.some(([id]) => id === pengyou_id)) redirect("/account?status=invalid");
  const { error } = await account.db.from("profiles").upsert({
    user_id: account.user.id, display_name, mandarin_level, learning_goals, learning_language, pengyou_id,
  });
  redirect("/account?status=" + (error ? "unavailable" : "saved"));
}
