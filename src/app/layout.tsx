import type { Metadata } from "next";
import type { ReactNode } from "react";
import { CloudProvider } from "@/learning/CloudProgress";
import { currentAccount } from "@/server/supabase/server";
import "@fontsource-variable/nunito";
import "./globals.css";

export const metadata: Metadata = {
  title: "KAIKO",
  description: "KAIKO Mandarin learning for adult beginners.",
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const account = await currentAccount();
  return (
    <html lang="en">
      <body><CloudProvider accountId={account.state === "signed-in" ? account.user.id : undefined}>{children}</CloudProvider></body>
    </html>
  );
}
