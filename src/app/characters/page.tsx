import { BrandName, brandName } from "@/components/BrandName";
import Link from "next/link";
import { Gallery } from "./gallery";
import "./characters.css";

export const metadata = { title: "Pengyou · " + brandName };

const principles = [
  ["Openness in Mind", "Explore other perspectives and learn across cultures."],
  [
    "Discipline in Practice",
    "Build consistency through structured, responsible practice.",
  ],
  [
    "Balance in Character",
    "Pair skill with empathy and ambition with humility.",
  ],
];

export default function Characters() {
  return (
    <div className="people">
      <header>
        <div className="frame">
          <Link className="wordmark" href="/">
            <BrandName />
          </Link>
          <nav aria-label="Preview navigation">
            <a href="#sanyou">Sān Yǒu</a>
            <Link href="/design-system">
              Design system
              <svg
                width="14"
                height="14"
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.4"
                aria-hidden="true"
              >
                <path d="M3 13 13 3M4 3h9v9" />
              </svg>
            </Link>
          </nav>
        </div>
      </header>
      <main>
        <section aria-labelledby="pengyou" className="frame gallery">
          <div className="chapter">
            <h1 id="pengyou">
              Pengyou <span lang="zh-Hans">朋友</span>
            </h1>
            <p>Your Mandarin learning companions</p>
          </div>
          <Gallery />
        </section>
        <section id="sanyou" aria-labelledby="philosophy">
          <div className="frame">
            <div className="chapter">
              <h2 id="philosophy">
                Sān Yǒu <span lang="zh-Hans">三友</span>
              </h2>
              <p>Three values for Mandarin practice</p>
            </div>
            <dl>
              {principles.map(([title, detail]) => (
                <div key={title}>
                  <dt>{title}</dt>
                  <dd>{detail}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      </main>
    </div>
  );
}
