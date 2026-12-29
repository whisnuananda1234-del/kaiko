import Link from "next/link";
import { redirect } from "next/navigation";
import { AccountFrame } from "@/account/AccountFrame";
import { proficiency, languages, companions } from "@/account/options";
import { logout, saveProfile } from "@/app/auth/actions";
import { GuestImport } from "@/learning/CloudProgress";
import { loadModuleSummaries } from "@/content/lessons";
import { currentAccount } from "@/server/supabase/server";

const messages: Record<string, string> = {
  verified: "Email verified. Your account is ready.",
  password: "Your password was updated.",
  saved: "Your profile was saved.",
  invalid: "Check your profile details and try again.",
  unavailable: "Profile storage is temporarily unavailable.",
  "logout-failed": "Sign-out couldn’t finish. Try again when the connection returns.",
};

export default async function AccountPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const account = await currentAccount();
  if (account.state === "guest") redirect("/auth");
  if (account.state === "unavailable")
    return <AccountFrame title="Account unavailable" pose="encouraging"><p>Reload this page to retry.</p></AccountFrame>;
  const { user, db } = account;
  const { data: profile, error } = await db.from("profiles").select("display_name, mandarin_level, learning_goals, learning_language, pengyou_id")
    .eq("user_id", user.id).maybeSingle();
  const metadataName = user.user_metadata.display_name;
  const displayName = profile?.display_name ?? (typeof metadataName === "string" ? metadataName.slice(0, 60) : "");
  const pengyou = companions.find(([id]) => id === profile?.pengyou_id)?.[0] ?? "qingqing";
  const value = (await searchParams).status ?? "";
  const status = Object.hasOwn(messages, value) ? messages[value] : undefined;
  return (
    <AccountFrame title="Your San You Hao profile" companion={pengyou} pose="happy">
      <div className="account-links">
        <Link href="/account/progress">Progres Belajar</Link>
        <Link href="/account/history">Learning history</Link>
        <Link href="/">Dashboard</Link>
        <form action={logout}><button>Sign out</button></form>
      </div>
      {status && <p className="account-message" role="status">{status}</p>}
      <dl>
        <div><dt>Verified email</dt><dd>{user.email}</dd></div>
        <div><dt>Account created</dt><dd><time dateTime={user.created_at}>{new Date(user.created_at).toLocaleDateString("en", { dateStyle: "long", timeZone: "UTC" })}</time></dd></div>
      </dl>
      {error ? <p role="status" className="account-message">Profile storage is temporarily unavailable.</p> :
        <form action={saveProfile} className="account-form">
          <label>Display name<input name="display_name" defaultValue={displayName} autoComplete="nickname" maxLength={60} required /></label>
          <label>Mandarin proficiency<select name="mandarin_level" defaultValue={profile?.mandarin_level ?? proficiency[0]}>
            {proficiency.map((level) => <option key={level}>{level}</option>)}
          </select></label>
          <label>Learning goals<textarea name="learning_goals" defaultValue={profile?.learning_goals ?? ""} maxLength={600} /></label>
          <label>Preferred learning language<select name="learning_language" defaultValue={profile?.learning_language ?? "id"}>
            {languages.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
          </select></label>
          <label>Assigned Pengyou<select name="pengyou_id" defaultValue={pengyou}>
            {companions.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
          </select></label>
          <button className="account-button">Save profile</button>
        </form>}
      <GuestImport modules={loadModuleSummaries().map((module) => module.id)} />
    </AccountFrame>
  );
}
