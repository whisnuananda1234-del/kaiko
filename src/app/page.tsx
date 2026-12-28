import { streakFor } from "@/account/streak";
import { Dashboard } from "@/dashboard/Dashboard";
import { currentAccount } from "@/server/supabase/server";
import { loadModuleSummaries } from "@/content/lessons";

export const dynamic = "force-dynamic";
export default async function Home() {
  const account = await currentAccount();
  let name: string | undefined;
  let streak: ReturnType<typeof streakFor> | undefined;
  if (account.state === "signed-in") {
    const [{ data }, days] = await Promise.all([
      account.db.from("profiles").select("display_name").eq("user_id", account.user.id).maybeSingle(),
      account.db.from("learning_streaks").select("practice_day").order("practice_day", { ascending: false }).limit(366),
    ]);
    if (days.data) streak = streakFor(days.data.map((row) => row.practice_day));
    const fallback = account.user.user_metadata.display_name;
    name = data?.display_name ?? (typeof fallback === "string" && fallback.trim() ? fallback.trim().slice(0, 60) : "Learner");
  }
  return <Dashboard modules={loadModuleSummaries()} learnerName={name} accountState={account.state} streakData={streak} />;
}
