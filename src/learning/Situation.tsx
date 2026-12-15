import { useState, type ReactNode } from "react";
import { Captions, Languages, Volume2 } from "lucide-react";
import { Pengyou } from "@/components/Pengyou";
import { profiles, type PengyouId, type Pose } from "@/pengyou/profiles";
import type { Stage, Phrase, Vocabulary, Lesson } from "./model";
import { Scene } from "./Scene";
import { WorldScene } from "./WorldScene";
import { AudioButton } from "./AudioButton";

export function companion(id: PengyouId) {
  const value = profiles.find((p) => p.id === id);
  if (!value) throw new Error("Unknown companion " + id);
  return value;
}
export function Guide({
  id,
  children,
  pose = "encourage",
}: {
  id: PengyouId;
  children: ReactNode;
  pose?: Pose;
}) {
  const profile = companion(id);
  return (
    <div className="guide-note">
      <Pengyou scene compact decorative profile={profile} pose={pose} />
      <div>
        <b>{profile.name}</b>
        <p lang="id">{children}</p>
      </div>
    </div>
  );
}

export function Mandarin({
  phrase,
  reading = true,
  meaning = true,
}: {
  phrase: Phrase;
  reading?: boolean;
  meaning?: boolean;
}) {
  return (
    <span className="mandarin">
      <strong lang="zh-Hans">{phrase.zh}</strong>
      {reading && <span lang="zh-Latn">{phrase.py}</span>}
      {meaning && <span lang="id">{phrase.id}</span>}
    </span>
  );
}
export function useAssistance(stage: Stage) {
  const [reading, read] = useState(stage.support !== "optional");
  const [meaning, translate] = useState(
    !stage.support || stage.support === "full",
  );
  return {
    reading,
    meaning,
    controls: (
      <div className="assists">
        <button aria-pressed={reading} onClick={() => read(!reading)}>
          <Captions size={18} />
          Pinyin
        </button>
        <button aria-pressed={meaning} onClick={() => translate(!meaning)}>
          <Languages size={17} />
          Meaning
        </button>
      </div>
    ),
  };
}

export function Situation({
  stage,
  lesson,
  items,
  children,
  assistance,
  autoPlay,
  mute,
}: {
  stage: Stage;
  lesson: Lesson;
  items: Record<string, Vocabulary>;
  children?: ReactNode;
  autoPlay?: boolean;
  mute?: boolean;
  assistance?: ReturnType<typeof useAssistance>;
}) {
  const profile = companion(lesson.assignment[stage.companion ?? "guide"]);
  return (
    <div className="setting">
      {lesson.venue ? (
        <WorldScene guide={profile} venue={lesson.venue} items={items} />
      ) : (
        <Scene guide={profile} name={stage.scene} items={items} />
      )}
      {stage.line && (
        <div className="server-line">
          <div>
            <b>{lesson.partner}</b>
            <Mandarin
              phrase={stage.line}
              reading={assistance?.reading}
              meaning={assistance?.meaning}
            />
          </div>
          <AudioButton
            key={stage.line.zh + String(autoPlay)}
            phrase={stage.line}
            voiceRole="waiter"
            autoPlay={autoPlay}
            disabled={mute}
          />
        </div>
      )}
      {stage.detail && <p className="venue-note">{stage.detail}</p>}
      {!lesson.venue && stage.scene === "bill" && (
        <Receipt
          items={[
            ...lesson.sharedOrder,
            ...Object.values(items).filter((i) => i.price),
          ]}
        />
      )}
      {children}
    </div>
  );
}
function Receipt({ items }: { items: Vocabulary[] }) {
  return (
    <div className="receipt">
      {items.map((item, i) => (
        <span key={i}>
          <span lang="zh-Hans">{item.label ?? item.zh}</span> ¥{item.price}
        </span>
      ))}
      <b>
        Total · 2 guests{" "}
        <span>¥{items.reduce((sum, item) => sum + (item.price ?? 0), 0)}</span>
      </b>
    </div>
  );
}
export function ListenLine({
  name,
  line,
  onPlay,
  show,
}: {
  name: string;
  line: Phrase;
  onPlay: () => void;
  show: boolean;
}) {
  return (
    <div className="listen-line">
      <span>
        <Volume2 size={18} />
        {name}
      </span>
      <AudioButton phrase={line} label="Play audio" onPlay={onPlay} />
      {show && <Mandarin phrase={line} />}
    </div>
  );
}
