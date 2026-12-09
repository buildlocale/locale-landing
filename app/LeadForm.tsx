"use client";

import { useState } from "react";
import { BUDGETS, SERVICES } from "@/lib/leads";

type Status = "idle" | "sending" | "done" | "error";

export function LeadForm() {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");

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
      company_site: form.get("company_site"),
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
        <h3>Got it, thanks!</h3>
        <p>We&apos;ll reach out within one business day to talk about what you need.</p>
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
        <div className="checks">
          {Object.entries(SERVICES).map(([key, label]) => (
            <label className="check" key={key}>
              <input type="checkbox" name="looking_for" value={key} />
              {label}
            </label>
          ))}
        </div>
      </fieldset>

      <label>
        Monthly budget for marketing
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
        Anything else we should know?
        <textarea name="message" rows={4} placeholder="What's going on with your business, what you've tried, what you want more of." />
      </label>

      {/* Hidden from people, catches bots. */}
      <input className="hp" name="company_site" tabIndex={-1} autoComplete="off" aria-hidden="true" />

      {status === "error" && <p className="error">{error}</p>}

      <button className="btn" type="submit" disabled={status === "sending"}>
        {status === "sending" ? "Sending..." : "Send"}
      </button>
    </form>
  );
}
