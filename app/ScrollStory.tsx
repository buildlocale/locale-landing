"use client";

import { useEffect, useRef, useState } from "react";
import { STORY, type StoryCard } from "@/lib/story";

/*
  Scroll-driven 3D story. A tall section with a sticky scene: as you scroll,
  the video moves forward or back to match, the scene tilts in 3D, and each
  stage's words and floating cards come in while that stage is on screen.

  Scroll is split into: hold 1, morph, hold 2, morph, hold 3, morph, hold 4.
  Holds keep the picture still while the words are read.
*/

const HOLD = 0.11;
const MORPH = (1 - HOLD * 4) / 3;
const LAST = STORY.stages.length - 1;

function mapProgress(p: number): { t: number; stage: number } {
  let acc = 0;
  for (let s = 0; s <= LAST; s++) {
    if (p <= acc + HOLD) return { t: s / LAST, stage: s };
    acc += HOLD;
    if (s < LAST) {
      if (p <= acc + MORPH) {
        const k = (p - acc) / MORPH;
        // ease in and out so each morph starts and lands softly
        const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        return { t: (s + e) / LAST, stage: k < 0.45 ? s : s + 1 };
      }
      acc += MORPH;
    }
  }
  return { t: 1, stage: LAST };
}

const ICONS: Record<StoryCard["icon"], React.ReactNode> = {
  play: <path d="M8 5.5v13l11-6.5z" fill="currentColor" />,
  heart: <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" fill="currentColor" />,
  globe: (
    <g fill="none" stroke="currentColor" strokeWidth="1.8">
      <circle cx="12" cy="12" r="8.5" />
      <path d="M3.5 12h17M12 3.5c2.6 2.6 2.6 14.4 0 17M12 3.5c-2.6 2.6-2.6 14.4 0 17" />
    </g>
  ),
  bolt: <path d="M13 2.5 5 13.5h6l-1 8 8-11h-6z" fill="currentColor" />,
  star: <path d="m12 3 2.7 5.6 6.1.8-4.5 4.2 1.1 6L12 16.7 6.6 19.6l1.1-6L3.2 9.4l6.1-.8z" fill="currentColor" />,
  phone: <path d="M6.6 3.5h3l1.5 4-2 1.3a11 11 0 0 0 6 6l1.3-2 4 1.5v3a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.6 5.7a2 2 0 0 1 2-2.2z" fill="currentColor" />,
  calendar: (
    <g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
      <rect x="4" y="5.5" width="16" height="14.5" rx="2.5" />
      <path d="M4 10h16M8.5 3.5v4M15.5 3.5v4M9 14.5l2 2 4-4" />
    </g>
  ),
};

export function ScrollStory() {
  const section = useRef<HTMLElement>(null);
  const sticky = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const target = useRef(0);
  const current = useRef(0);
  const prog = useRef({ target: 0, now: 0 });
  const mouse = useRef({ tx: 0, ty: 0, x: 0, y: 0 });
  const [media, setMedia] = useState<{ video: string; poster: string } | null>(null);
  const [src, setSrc] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(0);
  const [ready, setReady] = useState(false);
  const [stage, setStage] = useState(0);
  const [started, setStarted] = useState(false);
  const [failed, setFailed] = useState(false);

  // Pick the right video, then download it whole so scrubbing never waits on the network.
  useEffect(() => {
    const m = window.matchMedia("(max-width: 900px)").matches ? STORY.mobile : STORY.desktop;
    setMedia(m);
    let url: string | null = null;
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(m.video);
        if (!res.ok || !res.body) throw new Error("bad response");
        const total = Number(res.headers.get("content-length")) || 0;
        const reader = res.body.getReader();
        const chunks: Uint8Array[] = [];
        let got = 0;
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          chunks.push(value);
          got += value.length;
          if (total && !cancelled) setLoaded(got / total);
        }
        if (cancelled) return;
        url = URL.createObjectURL(new Blob(chunks as BlobPart[], { type: "video/mp4" }));
        setSrc(url);
      } catch {
        if (!cancelled) setSrc(m.video); // fall back to streaming it
      }
    })();
    return () => {
      cancelled = true;
      if (url) URL.revokeObjectURL(url);
    };
  }, []);

  // One animation loop: ease the video, the 3D tilt, and the progress toward their targets.
  useEffect(() => {
    let raf = 0;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const tick = () => {
      const v = video.current;
      if (v && v.duration && !v.seeking) {
        current.current += (target.current - current.current) * 0.16;
        const want = current.current * (v.duration - 0.05);
        if (Math.abs(v.currentTime - want) > 1 / 60) v.currentTime = want;
      }
      const pr = prog.current;
      pr.now += (pr.target - pr.now) * 0.12;
      const ms = mouse.current;
      ms.x += (ms.tx - ms.x) * 0.06;
      ms.y += (ms.ty - ms.y) * 0.06;
      const el = sticky.current;
      if (el) {
        el.style.setProperty("--p", pr.now.toFixed(4));
        el.style.setProperty("--mx", calm ? "0" : ms.x.toFixed(4));
        el.style.setProperty("--my", calm ? "0" : ms.y.toFixed(4));
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const el = section.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const total = r.height - window.innerHeight;
      const p = Math.min(Math.max(-r.top / total, 0), 1);
      const m = mapProgress(p);
      target.current = m.t;
      prog.current.target = p;
      setStage(m.stage);
      setStarted(p > 0.015);
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      mouse.current.tx = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.current.ty = (e.clientY / window.innerHeight) * 2 - 1;
    };
    // iPhones only show seeked frames after the video has been played once.
    const unlock = () => {
      const v = video.current;
      if (v) v.play().then(() => v.pause()).catch(() => {});
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("touchstart", unlock, { passive: true, once: true });
    onScroll();
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("touchstart", unlock);
    };
  }, []);

  if (failed) return null;

  return (
    <section ref={section} className={`story${started ? " is-started" : ""}`} data-stage={stage} aria-label="How Locale helps a local business grow">
      <div ref={sticky} className="story-sticky" style={{ background: STORY.bg }}>
        <div className="story-glow" aria-hidden="true" />

        <div className="story-copy-wrap">
          {STORY.stages.map((s, i) => (
            <div key={s.label} className={`story-copy${stage === i ? " is-on" : ""}`} aria-hidden={stage !== i}>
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
        </div>

        <div className="story-stage" aria-hidden="true">
          <div className="story-scene">
            <div className="story-floor" />
            {media && (
              <video
                ref={video}
                className={`story-video${ready ? " is-ready" : ""}`}
                src={src ?? undefined}
                poster={media.poster}
                muted
                playsInline
                preload="auto"
                onLoadedData={() => setReady(true)}
                onError={() => setFailed(true)}
              />
            )}
            {STORY.stages.map((s, i) =>
              s.cards.map((c, j) => (
                <div
                  key={`${i}-${c.title}`}
                  className={`story-card pos-${c.pos}${stage === i ? " is-on" : ""}`}
                  style={{ transitionDelay: stage === i ? `${0.12 + j * 0.12}s` : "0s" }}
                >
                  <div className="story-card-in">
                    <span className={`story-ico ico-${c.icon}`}>
                      <svg viewBox="0 0 24 24">{ICONS[c.icon]}</svg>
                    </span>
                    <span className="story-card-text">
                      <strong>{c.title}</strong>
                      <span>{c.sub}</span>
                    </span>
                  </div>
                </div>
              )),
            )}
          </div>
        </div>

        <ol className="story-rail" aria-hidden="true">
          {STORY.stages.map((s, i) => (
            <li key={s.label} className={stage >= i ? "is-on" : ""}>
              <span>{s.label}</span>
            </li>
          ))}
          <i className="story-rail-fill" />
        </ol>

        <a className="story-skip" href="#start">Skip to the form</a>

        <div className={`story-hint${started ? " is-gone" : ""}`} aria-hidden="true">
          {src || loaded >= 1 ? "Scroll to see how" : `Loading ${Math.round(loaded * 100)}%`}
          <svg viewBox="0 0 16 16"><path d="M3 6l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </div>
      </div>
    </section>
  );
}
