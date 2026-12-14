import type { Metadata } from "next";
import type { ReactNode } from "react";
import "@fontsource-variable/nunito";
import "./globals.css";

export const metadata: Metadata = {
  title: "KAIKO",
  description: "KAIKO Mandarin learning for adult beginners.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
