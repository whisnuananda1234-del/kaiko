import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { AccountFrame } from "@/account/AccountFrame";
import { currentAccount } from "@/server/supabase/server";
import { updatePassword } from "../actions";

export default async function UpdatePasswordPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const account = await currentAccount();
  if (account.state !== "signed-in" || (await cookies()).get("kaiko-recovery")?.value !== account.user.id)
    redirect("/auth?mode=reset&status=expired");
  const { status } = await searchParams;
  return (
    <AccountFrame title="Choose a new password" pose="encouraging">
      {status && <p role="status" className="account-message">{status === "invalid" ? "Use matching passwords with 8 to 72 characters." : "Your password couldn’t be changed. Try again."}</p>}
      <form action={updatePassword} className="account-form">
        <label>New password<input name="password" type="password" autoComplete="new-password" minLength={8} maxLength={72} required /></label>
        <label>Confirm password<input name="confirm_password" type="password" autoComplete="new-password" minLength={8} maxLength={72} required /></label>
        <button className="account-button">Update password</button>
      </form>
    </AccountFrame>
  );
}
