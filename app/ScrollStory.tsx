"use client";

import { useEffect, useRef, useState } from "react";
import { STORY } from "@/lib/story";

/*
  Scroll-driven 3D story. A tall section with a sticky video: as you scroll,
  the video moves forward or back to match, and each stage's headline and
  tags fade in while that stage is on screen.

  Scroll is split into: hold stage 1, morph, hold stage 2, morph, hold stage 3, morph, hold stage 4.
  Holds keep the picture still while the words are read.
*/

const HOLD = 0.1; // share of the scroll each stage stays still
const MORPH = (1 - HOLD * 4) / 3; // share of the scroll each transition takes

// Point in the video (0 to 1) and current stage, for a scroll progress (0 to 1).
function mapProgress(p: number): { t: number; stage: number } {
  let acc = 0;
  for (let s = 0; s < 4; s++) {
    if (p <= acc + HOLD) return { t: s / 3, stage: s };
    acc += HOLD;
    if (s < 3) {
      if (p <= acc + MORPH) {
        const k = (p - acc) / MORPH;
        return { t: (s + k) / 3, stage: k < 0.5 ? s : s + 1 };
      }
      acc += MORPH;
    }
  }
  return { t: 1, stage: 3 };
}

export function ScrollStory() {
  const section = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const target = useRef(0);
  const current = useRef(0);
  const [src, setSrc] = useState<string | null>(null);
  const [stage, setStage] = useState(0);
  const [started, setStarted] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  // Pick the lighter video on phones.
  useEffect(() => {
    setSrc(window.matchMedia("(max-width: 700px)").matches ? STORY.mobile : STORY.desktop);
  }, []);

  // Smoothly ease the video toward where the scroll says it should be.
  useEffect(() => {
    let raf = 0;
    const tick = () => {
      const v = video.current;
      if (v && v.duration && !v.seeking) {
        current.current += (target.current - current.current) * 0.14;
        const want = current.current * (v.duration - 0.05);
        if (Math.abs(v.currentTime - want) > 1 / 48) v.currentTime = want;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const el = section.current;
        if (!el) return;
        const r = el.getBoundingClientRect();
        const total = r.height - window.innerHeight;
        const p = Math.min(Math.max(-r.top / total, 0), 1);
        const m = mapProgress(p);
        target.current = m.t;
        setStage(m.stage);
        setStarted(p > 0.02);
      });
    };
    // iPhones only allow seeking a video after it has been touched once.
    const unlock = () => {
      const v = video.current;
      if (v) v.play().then(() => v.pause()).catch(() => {});
      window.removeEventListener("touchstart", unlock);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("touchstart", unlock, { passive: true });
    onScroll();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("touchstart", unlock);
    };
  }, []);

  if (failed) return null;

  return (
    <section ref={section} className="story" aria-label="How Locale helps a local business grow">
      <div className="story-sticky" style={{ background: STORY.bg }}>
        {src && (
          <video
            ref={video}
            className={`story-video${ready ? " is-ready" : ""}`}
            src={src}
            muted
            playsInline
            preload="auto"
            aria-hidden="true"
            onLoadedData={() => setReady(true)}
            onError={() => setFailed(true)}
          />
        )}

        {STORY.stages.map((s, i) => (
          <div key={s.title} className={`story-copy${stage === i ? " is-on" : ""}`} aria-hidden={stage !== i}>
            {i === 0 ? <h1>{s.title}</h1> : <h2>{s.title}</h2>}
            <p>{s.body}</p>
            {s.callouts.length > 0 && (
              <ul className="story-tags">
                {s.callouts.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            )}
          </div>
        ))}

        <div className="story-dots" aria-hidden="true">
          {STORY.stages.map((s, i) => (
            <span key={s.title} className={stage >= i ? "is-on" : ""} />
          ))}
        </div>

        <div className={`story-hint${started ? " is-gone" : ""}`} aria-hidden="true">
          Scroll to see how
          <svg viewBox="0 0 16 16"><path d="M3 6l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </div>
      </div>
    </section>
  );
}
