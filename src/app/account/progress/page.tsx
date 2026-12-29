import Link from "next/link";
import { AccountFrame } from "@/account/AccountFrame";
import { LearningProgress } from "@/account/LearningProgress";
import { streakFor } from "@/account/streak";
import { loadModuleSummaries } from "@/content/lessons";
import { currentAccount } from "@/server/supabase/server";

export const dynamic = "force-dynamic";

export default async function ProgressPage() {
  const account = await currentAccount();
  if (account.state === "unavailable") return (
    <AccountFrame title="Progres Belajar" pose="encouraging">
      <p className="account-message" lang="id">Akun belum bisa dimuat. Muat ulang halaman untuk mencoba lagi.</p>
      <div className="account-links"><Link href="/#home">Home</Link></div>
    </AccountFrame>
  );

  let accountStreak;
  let vocabulary;
  let insightsUnavailable = false;
  if (account.state === "signed-in") {
    const { db, user } = account;
    const [days, words] = await Promise.all([
      db.from("learning_streaks").select("practice_day").eq("user_id", user.id).order("practice_day", { ascending: false }).limit(366),
      db.from("vocabulary_progress").select("hanzi", { count: "exact", head: true }).eq("user_id", user.id),
    ]);
    if (days.data) accountStreak = streakFor(days.data.map((day) => day.practice_day));
    vocabulary = words.count ?? undefined;
    insightsUnavailable = Boolean(days.error || words.error);
  }

  return (
    <AccountFrame title="Progres Belajar" pose="reading">
      <div className="account-links">
        <Link href="/#home">Home</Link>
        {account.state === "signed-in" && <><Link href="/account">Profil</Link><Link href="/account/history">Riwayat belajar</Link></>}
      </div>
      <LearningProgress modules={loadModuleSummaries()} accountStreak={accountStreak} vocabulary={vocabulary} insightsUnavailable={insightsUnavailable} />
    </AccountFrame>
  );
}
