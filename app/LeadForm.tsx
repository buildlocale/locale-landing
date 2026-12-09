"use client";

import { useEffect, useRef, useState } from "react";
import { BUDGETS, SERVICES, type BudgetKey, type ServiceKey } from "@/lib/leads";

type Status = "idle" | "sending" | "done" | "error";
type Tracking = Record<string, string>;

const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content"] as const;

// Reads which ad or link sent the visitor, so each lead shows where it came from.
function readTracking(): Tracking {
  const params = new URLSearchParams(window.location.search);
  const t: Tracking = {};
  for (const k of UTM_KEYS) {
    const v = params.get(k);
    if (v) t[k] = v;
  }
  // Instagram's in-app browser and ad clicks often skip UTM tags. Fall back to clues it leaves.
  if (!t.utm_source) {
    const ua = navigator.userAgent || "";
    if (/Instagram/i.test(ua)) t.utm_source = "instagram";
    else if (/FBAN|FBAV/i.test(ua)) t.utm_source = "facebook";
    else if (params.get("fbclid")) t.utm_source = "meta";
  }
  if (document.referrer) t.referrer = document.referrer;
  return t;
}

type Answers = {
  looking_for: ServiceKey[];
  message: string;
  past_experience: string;
  budget: BudgetKey | "";
  name: string;
  business_name: string;
  email: string;
  phone: string;
  company_site: string;
};

const EMPTY: Answers = {
  looking_for: [],
  message: "",
  past_experience: "",
  budget: "",
  name: "",
  business_name: "",
  email: "",
  phone: "",
  company_site: "",
};

const STEPS = ["services", "problems", "past", "budget", "about", "contact"] as const;
type Step = (typeof STEPS)[number];

const emailOk = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());
const phoneOk = (v: string) => v.replace(/\D/g, "").length >= 10;

export function LeadForm() {
  const [i, setI] = useState(0);
  const [dir, setDir] = useState<"fwd" | "back">("fwd");
  const [a, setA] = useState<Answers>(EMPTY);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const [tracking, setTracking] = useState<Tracking>({});
  const panel = useRef<HTMLDivElement>(null);
  const started = useRef(false);

  useEffect(() => {
    setTracking(readTracking());
  }, []);

  // Move focus to the new question after each step (not on first load).
  useEffect(() => {
    if (!started.current) {
      started.current = true;
      return;
    }
    panel.current?.querySelector<HTMLElement>("input, textarea, button.opt-btn")?.focus({ preventScroll: true });
  }, [i]);

  const step: Step = STEPS[i];
  const set = <K extends keyof Answers>(k: K, v: Answers[K]) => {
    setA((prev) => ({ ...prev, [k]: v }));
    setError("");
  };

  function check(): string {
    if (step === "problems" && !a.message.trim()) return "Tell us a little about what's going on.";
    if (step === "budget" && !a.budget) return "Pick one to keep going.";
    if (step === "about" && !a.name.trim()) return "Please add your name.";
    if (step === "contact") {
      if (!emailOk(a.email)) return "Please add a valid email.";
      if (!phoneOk(a.phone)) return "Please add a valid phone number.";
    }
    return "";
  }

  function next() {
    const msg = check();
    if (msg) return setError(msg);
    if (i === STEPS.length - 1) return submit();
    setDir("fwd");
    setI(i + 1);
  }

  function back() {
    setError("");
    setDir("back");
    setI(Math.max(0, i - 1));
  }

  async function submit() {
    setStatus("sending");
    setError("");
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...a, ...tracking }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Something went wrong.");
      setStatus("done");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setStatus("error");
    }
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter" && !(e.target instanceof HTMLTextAreaElement) && !(e.target instanceof HTMLButtonElement)) {
      e.preventDefault();
      next();
    }
  }

  if (status === "done") {
    return (
      <div className="wizard">
        <div className="step slide-fwd done">
          <div className="done-check" aria-hidden="true">
            <svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </div>
          <h3>Thanks{a.name ? `, ${a.name.split(" ")[0]}` : ""}. We got it.</h3>
          <p>We&apos;ll reach out within one business day to talk about your business.</p>
        </div>
      </div>
    );
  }

  const progress = ((i + 1) / STEPS.length) * 100;
  const last = i === STEPS.length - 1;

  return (
    <div className="wizard" onKeyDown={onKeyDown}>
      <div className="wizard-top">
        <span className="wizard-count">
          Question {i + 1} of {STEPS.length}
        </span>
        <div className="bar" aria-hidden="true">
          <span style={{ width: `${progress}%` }} />
        </div>
      </div>

      <div key={i} ref={panel} className={`step slide-${dir}`} aria-live="polite">
        {step === "services" && (
          <fieldset>
            <legend className="q">What can we help you with?</legend>
            <p className="hint">Pick as many as you like.</p>
            <div className="pills">
              {(Object.entries(SERVICES) as [ServiceKey, string][]).map(([key, label]) => {
                const on = a.looking_for.includes(key);
                return (
                  <label className="pill" key={key}>
                    <input
                      type="checkbox"
                      checked={on}
                      onChange={() =>
                        set("looking_for", on ? a.looking_for.filter((k) => k !== key) : [...a.looking_for, key])
                      }
                    />
                    <span>{label}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>
        )}

        {step === "problems" && (
          <label className="field">
            <span className="q">What problems is your business facing that we can help with?</span>
            <textarea
              rows={4}
              value={a.message}
              onChange={(e) => set("message", e.target.value)}
              placeholder="Not enough calls, slow season, no time to post, need a better website..."
            />
          </label>
        )}

        {step === "past" && (
          <label className="field">
            <span className="q">Have you worked with a consultant or agency before? What didn&apos;t work?</span>
            <span className="hint">Optional. It helps us avoid the same mistakes.</span>
            <textarea
              rows={4}
              value={a.past_experience}
              onChange={(e) => set("past_experience", e.target.value)}
              placeholder="Slow replies, no results, long contracts, didn't understand my business..."
            />
          </label>
        )}

        {step === "budget" && (
          <fieldset>
            <legend className="q">What&apos;s your monthly budget?</legend>
            <p className="hint">Every quote is custom. This just helps us plan.</p>
            <div className="options">
              {(Object.entries(BUDGETS) as [BudgetKey, string][]).map(([key, label]) => (
                <button
                  type="button"
                  key={key}
                  className={`opt-btn${a.budget === key ? " is-on" : ""}`}
                  aria-pressed={a.budget === key}
                  onClick={() => {
                    set("budget", key);
                    setTimeout(() => {
                      setDir("fwd");
                      setI((n) => (STEPS[n] === "budget" ? n + 1 : n));
                    }, 220);
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
          </fieldset>
        )}

        {step === "about" && (
          <div className="fields">
            <span className="q">Who are we talking to?</span>
            <label className="field">
              Your name
              <input value={a.name} onChange={(e) => set("name", e.target.value)} autoComplete="name" />
            </label>
            <label className="field">
              <span>
                Business name <span className="opt">Optional</span>
              </span>
              <input
                value={a.business_name}
                onChange={(e) => set("business_name", e.target.value)}
                autoComplete="organization"
              />
            </label>
          </div>
        )}

        {step === "contact" && (
          <div className="fields">
            <span className="q">How can we reach you?</span>
            <label className="field">
              Email
              <input type="email" value={a.email} onChange={(e) => set("email", e.target.value)} autoComplete="email" />
            </label>
            <label className="field">
              Phone
              <input type="tel" value={a.phone} onChange={(e) => set("phone", e.target.value)} autoComplete="tel" />
            </label>
            {/* Hidden from people, catches bots. */}
            <input
              className="hp"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              value={a.company_site}
              onChange={(e) => set("company_site", e.target.value)}
            />
          </div>
        )}
      </div>

      {error && <p className="error">{error}</p>}

      <div className="wizard-nav">
        {i > 0 ? (
          <button type="button" className="btn-text" onClick={back}>
            Back
          </button>
        ) : (
          <span />
        )}
        {step !== "budget" && (
          <button type="button" className="btn" onClick={next} disabled={status === "sending"}>
            {last ? (status === "sending" ? "Sending..." : "Get my free plan") : step === "past" && !a.past_experience.trim() ? "Skip" : "Next"}
          </button>
        )}
      </div>
    </div>
  );
}
