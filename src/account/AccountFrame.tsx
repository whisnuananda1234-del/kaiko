import { BrandName, brandName } from "@/components/BrandName";
import Link from "next/link";
import { Pengyou } from "@/components/Pengyou";
import { profileFor, type PengyouId } from "@/pengyou/profiles";
import type { Pose } from "@/pengyou/assets";
import type { ReactNode } from "react";
import "./account.css";

export function AccountFrame({ title, children, companion = "qingqing", pose = "greeting" }: {
  title: string; children: ReactNode; companion?: PengyouId; pose?: Pose;
}) {
  return (
    <main className="account-page">
      <Link className="wordmark" href="/" aria-label={brandName + " home"}><BrandName /></Link>
      <div className="account-frame">
        <header>
          <Pengyou profile={profileFor(companion)} pose={pose} decorative sizes="100px" />
          <h1>{title}</h1>
        </header>
        {children}
      </div>
    </main>
  );
}
