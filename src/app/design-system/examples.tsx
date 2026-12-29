"use client";

import Link from "next/link";

import { useEffect, useState, type ReactNode } from "react";
import { Button, ExerciseOption, Feedback, Navigation } from "@/components/ui";
import { beginnerStage, stageColors, stageIds, type StageId } from "@/theme/stages";

const sections = {
  overview: "Overview",
  colors: "Colors",
  components: "Cards",
  patterns: "Patterns",
  foundations: "Type & space",
};

export function Header() {
  const [current, setCurrent] = useState("overview");
  useEffect(() => {
    function update() {
      const last =
        window.scrollY + innerHeight >=
        document.documentElement.scrollHeight - 2;
      const active = Object.keys(sections).filter(
        (id) =>
          (document.getElementById(id)?.getBoundingClientRect().top ??
            Infinity) <= 145,
      );
      const target = location.hash.slice(1);
      const atEnd =
        last &&
        target === "patterns" &&
        (document.getElementById(target)?.getBoundingClientRect().top ?? 0) >=
          90;
      setCurrent(
        atEnd ? target : last ? "foundations" : (active.at(-1) ?? "overview"),
      );
    }
    update();
    window.addEventListener("scroll", update);
    window.addEventListener("resize", update);
    window.addEventListener("hashchange", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      window.removeEventListener("hashchange", update);
    };
  }, []);
  return (
    <header>
      <div className="wrap">
        <Link className="wordmark" href="/">
          San You Hao
        </Link>
        <Navigation
          links={sections}
          label="Design system sections"
          current={current}
        />
        <span className="version">v0.4</span>
      </div>
    </header>
  );
}

const colors: { name: string; token: string; stageId?: StageId }[] = [
  ...stageIds.map((stageId) => ({
    name: `Stage ${stageId} · ${stageColors[stageId]}`,
    token: "--accent-primary",
    stageId,
  })),
  { name: "Ink", token: "--ink" },
  { name: "Paper", token: "--paper" },
  { name: "Surface", token: "--surface" },
  { name: "Correct", token: "--success" },
  { name: "Incorrect", token: "--error" },
];
export function Palette() {
  const [notice, setNotice] = useState("Select a color to copy");
  return (
    <>
      <p className="notice" role="status">
        {notice}
      </p>
      <div className="palette">
        {colors.map(({ name, token, stageId }) => (
          <button
            key={name}
            data-stage={stageId}
            onClick={async (event) => {
              const hex = getComputedStyle(event.currentTarget)
                .getPropertyValue(token)
                .trim();
              try {
                await navigator.clipboard.writeText(hex);
                setNotice(name + " copied");
              } catch {
                setNotice("Copy manually · " + hex);
              }
            }}
          >
            <i style={{ backgroundColor: `var(${token})` }} />
            <b>{name}</b>
            <span
              className="hex"
              ref={(node) => {
                if (node)
                  node.textContent = getComputedStyle(node)
                    .getPropertyValue(token)
                    .trim();
              }}
            />
          </button>
        ))}
      </div>
    </>
  );
}

export function StagePreview({ children }: { children: ReactNode }) {
  const [activeStage, selectStage] = useState<StageId>(beginnerStage);
  return (
    <>
      <fieldset className="stage-picker">
        <legend>Stage theme preview</legend>
        <p>Preview component colors for each stage.</p>
        <div>
          {stageIds.map((stageId) => (
            <Button
              key={stageId}
              variant="secondary"
              aria-pressed={activeStage === stageId}
              onClick={() => selectStage(stageId)}
            >
              Stage {stageId} · {stageColors[stageId]}
            </Button>
          ))}
        </div>
      </fieldset>
      <div className="stage-demo" data-stage={activeStage}>
        {children}
      </div>
    </>
  );
}

export function Practice() {
  const [choice, setChoice] = useState("");
  const [checked, setChecked] = useState(false);
  return (
    <div className="practice">
      <h3>Exercise options</h3>
      <p>Which word means “tea”?</p>
      <div className="choices">
        {["水", "茶", "牛奶"].map((word) => (
          <ExerciseOption
            key={word}
            selected={choice === word}
            onSelect={() => {
              setChoice(word);
              setChecked(false);
            }}
          >
            <span lang="zh-Hans">{word}</span>
          </ExerciseOption>
        ))}
      </div>
      <div className="actions">
        <Button disabled={!choice || checked} onClick={() => setChecked(true)}>
          Check answer
        </Button>
        <Button
          variant="secondary"
          onClick={() => {
            setChoice("");
            setChecked(false);
          }}
        >
          Reset
        </Button>
      </div>
      <Feedback success={choice === "茶"}>
        {checked &&
          (choice === "茶"
            ? "Correct. 茶 (chá) means tea."
            : "Try again. Look for chá.")}
      </Feedback>
    </div>
  );
}
