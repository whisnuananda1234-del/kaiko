import Link from "next/link";
import { Pengyou } from "@/components/Pengyou";
import { profiles } from "@/pengyou/profiles";
import {
  LearningCard,
  Bubble,
  CompanionSlot,
  Vocabulary,
} from "@/components/ui";
import { Header, Palette, Practice, StagePreview } from "./examples";
import "./preview.css";

export const metadata = { title: "Design system · San You Hao" };

function Heading({ number, children }: { number: string; children: string }) {
  return (
    <h2>
      <span>{number}</span>
      {children}
    </h2>
  );
}

export default function DesignSystem() {
  return (
    <div id="overview" className="guide">
      <Header />
      <main className="wrap">
        <div className="intro">
          <h1>Design system</h1>
          <p>Visual foundations and components for Mandarin learning.</p>
        </div>
        <section id="colors">
          <Heading number="01">Color palette</Heading>
          <Palette />
        </section>
        <StagePreview>
          <section id="components">
            <Heading number="02">Learning cards</Heading>
            <div className="lessons">
              <LearningCard
                category="Lesson 01"
                title="Greetings"
                subtitle="你好"
                companion={profiles[0]}
                label="Greetings progress"
                value={6}
                total={10}
              />
              <LearningCard
                category="Vocabulary"
                title="Travel"
                subtitle="旅行"
                companion={profiles[1]}
                label="Travel progress"
                value={8}
                total={12}
              />
              <LearningCard
                category="Conversation"
                title="At the café"
                subtitle="在咖啡馆"
                companion={profiles[2]}
                label="Café progress"
                value={2}
                total={8}
              />
            </div>
          </section>
          <section id="patterns">
            <Heading number="03">Learning patterns</Heading>
            <div className="patterns">
              <div>
                <h3>Vocabulary</h3>
                <Vocabulary hanzi="茶" pinyin="chá" en="Tea" id="Teh" />
                <h3>Conversation</h3>
                <Bubble>
                  <span lang="zh-Hans">你喝茶吗？</span>
                  <small lang="zh-Latn">Nǐ hē chá ma?</small>
                </Bubble>
                <Bubble outgoing>
                  <span lang="zh-Hans">我喝茶。</span>
                  <small lang="zh-Latn">Wǒ hē chá.</small>
                </Bubble>
              </div>
              <Practice />
            </div>
            <div className="placement">
              <CompanionSlot>
                <Pengyou profile={profiles[0]} pose="explaining" compact />
              </CompanionSlot>
              <div>
                <h3>Companion placement</h3>
                <Link className="underline" href="/characters">
                  Meet the Pengyou →
                </Link>
              </div>
            </div>
          </section>
        </StagePreview>
        <section id="foundations">
          <Heading number="04">Type & space</Heading>
          <div className="patterns">
            <div>
              <h3>Outfit</h3>
              <p className="sample">
                Aa <span lang="zh-Hans">你好</span>{" "}
                <span lang="zh-Latn">Nǐ hǎo</span>
              </p>
              <p>Display 32–44 · Heading 24 · Body 16 · Label 12</p>
            </div>
            <div>
              <h3>Spacing & corner radii</h3>
              <div className="scale">
                {[4, 8, 12, 16, 24, 32, 48].map((n) => (
                  <span key={n}>
                    <i style={{ height: n }} />
                    {n}
                  </span>
                ))}
              </div>
              <p>Small 4 · Control 12 · Card 22</p>
            </div>
          </div>
        </section>
        <footer>
          <a href="#overview">Back to top ↑</a>
        </footer>
      </main>
    </div>
  );
}
