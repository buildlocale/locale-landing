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

// How much of the scroll each stage holds still. The first is tiny so the scene moves as soon as you scroll.
const HOLDS = [0.025, 0.1, 0.1, 0.11];
const MORPH = (1 - HOLDS.reduce((a, b) => a + b, 0)) / 3;
const LAST = STORY.stages.length - 1;
// Where each stage sits in the scroll (0 to 1), at the middle of its still moment.
const STOPS = HOLDS.map((h, s) => (s === 0 ? 0 : HOLDS.slice(0, s).reduce((a, b) => a + b, 0) + s * MORPH + h * 0.5));
const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(Math.max((x - a) / (b - a), 0), 1);
  return t * t * (3 - 2 * t);
};
const PIN = typeof Path2D !== "undefined" ? new Path2D("M12 1.5a8 8 0 0 0-8 8c0 5.8 8 13 8 13s8-7.2 8-13a8 8 0 0 0-8-8z") : null;

function mapProgress(p: number): { t: number; stage: number } {
  let acc = 0;
  for (let s = 0; s <= LAST; s++) {
    if (p <= acc + HOLDS[s]) return { t: s / LAST, stage: s };
    acc += HOLDS[s];
    if (s < LAST) {
      if (p <= acc + MORPH) {
        const k = (p - acc) / MORPH;
        // The first move starts right away; later ones ease in and out so each lands softly.
        const e = s === 0 ? 1 - Math.pow(1 - k, 2.2) : k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        return { t: (s + e) / LAST, stage: k < 0.4 ? s : s + 1 };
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
  const scene = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const copy = useRef<HTMLDivElement>(null);
  const vel = useRef({ last: 0, v: 0 });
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
      const vv = vel.current;
      const y = window.scrollY;
      const raw = Math.max(-1, Math.min(1, (y - vv.last) / 60));
      vv.last = y;
      vv.v += (raw - vv.v) * 0.1;
      const ms = mouse.current;
      ms.x += (ms.tx - ms.x) * 0.06;
      ms.y += (ms.ty - ms.y) * 0.06;
      const el = sticky.current;
      if (el) {
        el.style.setProperty("--p", pr.now.toFixed(4));
        el.style.setProperty("--mx", calm ? "0" : ms.x.toFixed(4));
        el.style.setProperty("--my", calm ? "0" : ms.y.toFixed(4));
        el.style.setProperty("--v", calm ? "0" : vv.v.toFixed(4));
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

  // One scroll, swipe, or key press moves exactly one stage, then the scene stops so it can be seen.
  // On phones the page still follows your finger; when you let go it glides to the next stage.
  useEffect(() => {
    const el = section.current;
    if (!el) return;
    type L = { scrollTo: (y: number, o: object) => void };
    const lenis = () => (window as unknown as { __lenis?: L }).__lenis;
    let animating = false;
    let lastWheel = 0;
    let raf = 0;
    const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

    const bounds = () => {
      const top = el.offsetTop;
      const total = el.offsetHeight - window.innerHeight;
      const ys: number[] = [];
      for (let s = 0; s <= LAST; s++) ys.push(top + total * STOPS[s]);
      return { top, end: top + total, ys, exit: top + total + window.innerHeight * 0.7 };
    };
    const inStory = (y: number, b: ReturnType<typeof bounds>) => y >= b.top - 2 && y <= b.end + 2;

    const animateTo = (y: number, ms: number) => {
      animating = true;
      const done = () => {
        animating = false;
      };
      const l = lenis();
      if (l) {
        l.scrollTo(y, { duration: ms / 1000, easing: ease, lock: true, force: true, onComplete: done });
        return;
      }
      const y0 = window.scrollY;
      const t0 = performance.now();
      cancelAnimationFrame(raf);
      const step = () => {
        const k = Math.min((performance.now() - t0) / ms, 1);
        window.scrollTo(0, y0 + (y - y0) * ease(k));
        if (k < 1) raf = requestAnimationFrame(step);
        else done();
      };
      raf = requestAnimationFrame(step);
    };

    const go = (dir: number, from = window.scrollY, ms = 1400) => {
      const b = bounds();
      if (dir > 0) {
        const next = b.ys.find((v) => v > from + 4);
        animateTo(next ?? b.exit, next === undefined ? Math.min(ms, 1000) : ms);
      } else {
        const prev = [...b.ys].reverse().find((v) => v < from - 4);
        animateTo(prev ?? b.top, ms);
      }
    };

    const onWheel = (e: WheelEvent) => {
      const b = bounds();
      const y = window.scrollY;
      const dir = Math.sign(e.deltaY);
      if (!dir || !inStory(y, b)) return;
      if (dir < 0 && y <= b.top + 2) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      const now = performance.now();
      const gap = now - lastWheel;
      lastWheel = now;
      // One continuous flick counts once. A new step needs a short pause in the wheel events.
      if (animating || gap < 220) return;
      go(dir);
    };

    let touchY = 0;
    let touchScroll = 0;
    let touchInStory = false;
    const onTouchStart = (e: TouchEvent) => {
      cancelAnimationFrame(raf);
      animating = false;
      touchY = e.touches[0].clientY;
      touchScroll = window.scrollY;
      touchInStory = inStory(touchScroll, bounds());
    };
    const onTouchEnd = (e: TouchEvent) => {
      if (!touchInStory) return;
      const dy = touchY - (e.changedTouches[0]?.clientY ?? touchY);
      const b = bounds();
      if (Math.abs(dy) > 30) {
        if (dy < 0 && touchScroll <= b.top + 2) return;
        go(Math.sign(dy), touchScroll, 750);
      } else {
        // a tiny nudge: settle on the closest stage
        const y = window.scrollY;
        const near = b.ys.reduce((a, v) => (Math.abs(v - y) < Math.abs(a - y) ? v : a), b.ys[0]);
        if (Math.abs(near - y) > 4 && inStory(y, b)) animateTo(near, 500);
      }
    };

    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT|BUTTON)$/.test(t.tagName))) return;
      const down = ["ArrowDown", "PageDown", " "].includes(e.key);
      const up = ["ArrowUp", "PageUp"].includes(e.key);
      if (!down && !up) return;
      const b = bounds();
      const y = window.scrollY;
      if (!inStory(y, b) || (up && y <= b.top + 2)) return;
      e.preventDefault();
      if (!animating) go(down ? 1 : -1);
    };

    window.addEventListener("wheel", onWheel, { passive: false, capture: true });
    window.addEventListener("keydown", onKey);
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("wheel", onWheel, { capture: true });
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchend", onTouchEnd);
    };
  }, []);

  // Locale pins: a few drift around early on, then stream into the shop once the customers come.
  useEffect(() => {
    const cv = canvas.current;
    const sc = scene.current;
    if (!cv || !sc || !PIN) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    const small = window.innerWidth < 900;
    const N = small ? 34 : 70;
    let W = 0, H = 0, dpr = 1;
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = cv.clientWidth;
      H = cv.clientHeight;
      cv.width = W * dpr;
      cv.height = H * dpr;
    };
    resize();
    type P = { x: number; y: number; z: number; dx: number; dy: number; life: number; hue: number };
    const spawn = (p: P, edge: boolean) => {
      p.z = 0.35 + Math.random() * 0.65;
      p.hue = Math.random();
      p.life = 1;
      if (!edge) {
        p.x = Math.random() * W;
        p.y = small ? H * (0.38 + Math.random() * 0.62) : Math.random() * H;
      } else {
        const side = Math.random();
        if (side < 0.45) { p.x = W * (0.35 + Math.random() * 0.7); p.y = -30; }
        else if (side < 0.8) { p.x = W + 30; p.y = Math.random() * H; }
        else { p.x = W * (0.4 + Math.random() * 0.6); p.y = H + 30; }
        if (small) {
          const left = Math.random() < 0.5;
          if (Math.random() < 0.6) { p.x = left ? -30 : W + 30; p.y = H * (0.35 + Math.random() * 0.5); }
          else { p.x = Math.random() * W; p.y = H + 30; }
        }
      }
      p.dx = (Math.random() - 0.5) * 0.25;
      p.dy = -0.12 - Math.random() * 0.25;
    };
    const ps: P[] = Array.from({ length: N }, () => {
      const p = { x: 0, y: 0, z: 1, dx: 0, dy: 0, life: 1, hue: 0 };
      spawn(p, false);
      return p;
    });
    let raf = 0;
    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(cv);
    const draw = () => {
      raf = requestAnimationFrame(draw);
      if (!visible) return;
      const pr = prog.current.now;
      const pull = smooth(0.7, 0.9, pr);
      const r = sc.getBoundingClientRect();
      const cr = cv.getBoundingClientRect();
      const tr = copy.current?.getBoundingClientRect();
      const textRight = tr ? tr.right - cr.left : 0;
      const textBottom = tr ? tr.bottom - cr.top : 0;
      const tx = r.left - cr.left + r.width * (small ? 0.55 : 0.5);
      const ty = r.top - cr.top + r.height * 0.62;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      for (const p of ps) {
        const ddx = tx - p.x;
        const ddy = ty - p.y;
        const d = Math.hypot(ddx, ddy);
        const speed = (2.2 + 4.5 * p.z) * pull;
        p.x += p.dx * (1 - pull) + (ddx / (d || 1)) * speed;
        p.y += p.dy * (1 - pull) + (ddy / (d || 1)) * speed;
        const near = pull > 0.05 ? smooth(18, 140, d) : 1;
        if ((pull > 0.05 && d < 18) || p.y < -60 || p.y > H + 60 || p.x < -60 || p.x > W + 60) spawn(p, pull > 0.2);
        const clear = small ? smooth(textBottom - 10, textBottom + 50, p.y) : smooth(textRight - 20, textRight + 90, p.x);
        const a = (0.06 + 0.7 * pull) * p.z * near * clear;
        if (a < 0.01) continue;
        const size = (small ? 10 : 12) + 16 * p.z * (0.6 + 0.4 * near);
        ctx.save();
        ctx.translate(p.x - size / 2, p.y - size);
        ctx.scale(size / 24, size / 24);
        ctx.globalAlpha = a;
        ctx.fillStyle = p.hue < 0.75 ? "#2a3fd6" : p.hue < 0.9 ? "#f5a524" : "#16a34a";
        ctx.shadowColor = "rgba(42,63,214,0.35)";
        ctx.shadowBlur = 8;
        ctx.fill(PIN!);
        ctx.shadowBlur = 0;
        ctx.globalAlpha = a;
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(12, 9.5, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    };
    raf = requestAnimationFrame(draw);
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("resize", resize);
    };
  }, [media]);

  if (failed) return null;

  return (
    <section ref={section} className={`story${started ? " is-started" : ""}`} data-stage={stage} aria-label="How Locale helps a local business grow">
      <div ref={sticky} className="story-sticky" style={{ background: STORY.bg }}>
        <div className="story-glow" aria-hidden="true" />


        <div className="story-copy-wrap" ref={copy}>
          <ol className="story-rail" aria-hidden="true">
            {STORY.stages.map((s, i) => (
              <li key={s.label} className={stage === i ? "is-now" : stage > i ? "is-done" : ""}>
                {s.label}
              </li>
            ))}
            <i className="story-rail-fill" />
          </ol>
          <div className="story-copy-stack">
          {STORY.stages.map((s, i) => (
            <div key={s.label} className={`story-copy${stage === i ? " is-on" : ""}`} aria-hidden={stage !== i}>
              <span className={`story-word w-${i}`}>{s.word}</span>
              {i === 0 ? <h1>{s.title}</h1> : <h2>{s.title}</h2>}
              <ul className="story-pains">
                {s.pains.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
              <p className="story-fix">{s.fix}</p>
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
        </div>

        <div className="story-stage" aria-hidden="true">
          <div className="story-scene" ref={scene}>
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

        <canvas ref={canvas} className="story-pins" aria-hidden="true" />

        <a className="story-skip" href="#start">Skip to the form</a>

        <div className={`story-hint${started ? " is-gone" : ""}`} aria-hidden="true">
          {src || loaded >= 1 ? "Scroll to see how" : `Loading ${Math.round(loaded * 100)}%`}
          <svg viewBox="0 0 16 16"><path d="M3 6l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </div>
      </div>
    </section>
  );
}
