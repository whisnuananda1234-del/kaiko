import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Pengyou } from "./Pengyou";
import type { PengyouProfile } from "@/pengyou/profiles";

export function Button({
  variant = "primary",
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "quiet";
}) {
  return (
    <button
      type="button"
      className={`action ${variant} ${className}`}
      {...props}
    />
  );
}

export function Navigation({
  links,
  current,
  label,
}: {
  links: Record<string, string>;
  current: string;
  label: string;
}) {
  return (
    <nav aria-label={label}>
      {Object.entries(links).map(([id, name]) => (
        <a
          key={id}
          href={`#${id}`}
          aria-current={current === id ? "location" : undefined}
        >
          {name}
        </a>
      ))}
    </nav>
  );
}

type Count = { value: number; total: number; label: string };
export function Progress({ value, total, label }: Count) {
  return (
    <div className="meter">
      <progress value={value} max={total} aria-label={label} />
      <span>
        {value} / {total}
      </span>
    </div>
  );
}

export function LearningCard({
  category,
  title,
  subtitle,
  companion,
  tone,
  ...count
}: Count & {
  category: string;
  title: string;
  subtitle: string;
  tone: "indigo" | "jade" | "blue";
  companion: PengyouProfile;
}) {
  return (
    <article className={`lesson ${tone}`}>
      <div className="kicker">{category}</div>
      <h3>{title}</h3>
      <p lang="zh-Hans">{subtitle}</p>
      <Pengyou profile={companion} scene decorative />
      <Progress {...count} />
    </article>
  );
}

export function Vocabulary({
  hanzi,
  pinyin,
  en,
  id,
}: {
  hanzi: string;
  pinyin: string;
  en: string;
  id: string;
}) {
  return (
    <div className="vocab">
      <strong lang="zh-Hans">{hanzi}</strong>
      <div>
        <b lang="zh-Latn">{pinyin}</b>
        <p>
          <span lang="en">{en}</span> · <span lang="id">{id}</span>
        </p>
      </div>
    </div>
  );
}

export function ExerciseOption({
  selected,
  children,
  onSelect,
}: {
  selected: boolean;
  children: ReactNode;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      className="option"
      aria-pressed={selected}
      onClick={onSelect}
    >
      {children}
    </button>
  );
}

export function Bubble({
  outgoing = false,
  children,
}: {
  outgoing?: boolean;
  children: ReactNode;
}) {
  return (
    <div className={outgoing ? "bubble outgoing" : "bubble"}>
      <span className="sr-only">{outgoing ? "You" : "Other speaker"}</span>
      {children}
    </div>
  );
}

export function Feedback({
  success,
  children,
}: {
  success: boolean;
  children: ReactNode;
}) {
  return (
    <p role="status" className={success ? "correct" : "retry"}>
      {children}
    </p>
  );
}

export function CompanionSlot({ children }: { children?: ReactNode }) {
  return <div className="companion">{children}</div>;
}
