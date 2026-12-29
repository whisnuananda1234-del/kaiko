import { brandName } from "@/components/BrandName";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { CloudProvider } from "@/learning/CloudProgress";
import { currentAccount } from "@/server/supabase/server";
import "@fontsource-variable/nunito";
import "@fontsource-variable/outfit";
import "./globals.css";

export const metadata: Metadata = {
  title: brandName,
  description: "Say Hello to Easy Mandarin.",
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const account = await currentAccount();
  return (
    <html lang="en">
      <body><CloudProvider accountId={account.state === "signed-in" ? account.user.id : undefined}>{children}</CloudProvider></body>
    </html>
  );
}
