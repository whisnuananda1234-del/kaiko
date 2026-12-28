"use client";

import { useState } from "react";
import { poses, type Pose } from "@/pengyou/assets";
import { profiles } from "@/pengyou/profiles";
import { Pengyou } from "@/components/Pengyou";
import { Button, Vocabulary } from "@/components/ui";

function Arrow({ back = false }: { back?: boolean }) {
  return (
    <svg
      width="26"
      height="24"
      viewBox="0 0 26 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden="true"
    >
      <path
        transform={back ? "rotate(180 13 12)" : undefined}
        d="M2 12h21m-8-8 8 8-8 8"
      />
    </svg>
  );
}

export function Gallery() {
  const [index, select] = useState(0);
  const [lesson, showLesson] = useState(false);
  const [pose, setPose] = useState<Pose>("happy");
  const profile = profiles[index];
  function step(delta: number) {
    select((index + delta + profiles.length) % profiles.length);
  }
  return (
    <>
      <div
        className="companion-index"
        role="group"
        aria-label="Choose a profile"
      >
        {profiles.map(({ id, name }, i) => (
          <button key={id} aria-pressed={index === i} onClick={() => select(i)}>
            <span aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
            {name}
            {index === i && <Arrow />}
          </button>
        ))}
      </div>
      <div className="profile">
        <div className="portrait">
          <button aria-label="Previous companion" onClick={() => step(-1)}>
            <Arrow back />
          </button>
          <div className="specimen" id="specimen">
            {lesson ? (
              <div className="example">
                <div className="byline">
                  <Pengyou profile={profile} pose="reading" compact />
                  <b>{profile.name}</b>
                </div>
                <div className="kicker">Vocabulary preview</div>
                <Vocabulary
                  hanzi="朋友"
                  pinyin="péngyou"
                  en="Friend"
                  id="Teman"
                />
              </div>
            ) : (
              <Pengyou profile={profile} pose={pose} />
            )}
          </div>
          <button aria-label="Next companion" onClick={() => step(1)}>
            <Arrow />
          </button>
        </div>
        <div aria-live="polite" aria-atomic="true">
          <h2>{profile.name}</h2>
          <p>{profile.identity}</p>
        </div>
        {!lesson && (
          <label className="pose-choice">
            Expression
            <select value={pose} onChange={(event) => setPose(event.target.value as Pose)}>
              {poses.map((entry) => <option key={entry} value={entry}>{entry}</option>)}
            </select>
          </label>
        )}
        <Button
          className="switch"
          aria-controls="specimen"
          onClick={() => showLesson(!lesson)}
        >
          {lesson ? (
            <Arrow back />
          ) : (
            <svg
              width="19"
              height="19"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M12 6Q7 3 2 4.5V19q5-1.5 10 1.5Q17 17.5 22 19V4.5Q17 3 12 6v14.5" />
            </svg>
          )}
          {lesson ? "View portrait" : "Preview in a lesson"}
        </Button>
      </div>
    </>
  );
}
