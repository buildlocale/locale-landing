"use client";

import { useEffect, useState } from "react";
import { BUDGETS, SERVICES } from "@/lib/leads";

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

export function LeadForm() {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const [tracking, setTracking] = useState<Tracking>({});

  useEffect(() => {
    setTracking(readTracking());
  }, []);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("sending");
    setError("");
    const form = new FormData(e.currentTarget);
    const payload = {
      name: form.get("name"),
      business_name: form.get("business_name"),
      email: form.get("email"),
      phone: form.get("phone"),
      looking_for: form.getAll("looking_for"),
      budget: form.get("budget"),
      message: form.get("message"),
      past_experience: form.get("past_experience"),
      company_site: form.get("company_site"),
      ...tracking,
    };
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Something went wrong.");
      setStatus("done");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setStatus("error");
    }
  }

  if (status === "done") {
    return (
      <div className="form done">
        <h3>Thanks, we got it.</h3>
        <p>We&apos;ll reach out within one business day to talk about your business.</p>
      </div>
    );
  }

  return (
    <form className="form" onSubmit={onSubmit}>
      <div className="row">
        <label>
          Your name
          <input name="name" required autoComplete="name" />
        </label>
        <label>
          Business name
          <input name="business_name" autoComplete="organization" />
        </label>
      </div>
      <div className="row">
        <label>
          Email
          <input name="email" type="email" required autoComplete="email" />
        </label>
        <label>
          Phone
          <input name="phone" type="tel" required autoComplete="tel" />
        </label>
      </div>

      <fieldset>
        <legend>What are you looking for?</legend>
        <div className="pills">
          {Object.entries(SERVICES).map(([key, label]) => (
            <label className="pill" key={key}>
              <input type="checkbox" name="looking_for" value={key} />
              <span>{label}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <label>
        Monthly budget
        <select name="budget" defaultValue="">
          <option value="" disabled>
            Pick one
          </option>
          {Object.entries(BUDGETS).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>
      </label>

      <label>
        What problems is your business facing that we can help with?
        <textarea name="message" rows={3} placeholder="Not enough calls, slow season, no time to post, need a better website..." />
      </label>

      <label>
        <span>
          Worked with a consultant or agency before? What didn&apos;t work? <span className="opt">Optional</span>
        </span>
        <textarea name="past_experience" rows={2} placeholder="Slow replies, no results, long contracts, didn't understand my business..." />
      </label>

      {/* Hidden from people, catches bots. */}
      <input className="hp" name="company_site" tabIndex={-1} autoComplete="off" aria-hidden="true" />

      {status === "error" && <p className="error">{error}</p>}

      <button className="btn btn-block" type="submit" disabled={status === "sending"}>
        {status === "sending" ? "Sending..." : "Get my free plan"}
      </button>
    </form>
  );
}
