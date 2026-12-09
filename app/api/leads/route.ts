import { NextRequest, NextResponse } from "next/server";
import { timingSafeEqual } from "crypto";
import { db } from "@/lib/supabase";
import { pushToCrm } from "@/lib/crm";
import { BUDGETS, SERVICES, scoreLead, type BudgetKey, type ServiceKey } from "@/lib/leads";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Adds readable labels next to the stored keys, for the CRM.
function withLabels(l: Record<string, unknown>) {
  const keys = Array.isArray(l.looking_for) ? (l.looking_for as ServiceKey[]) : [];
  return {
    ...l,
    looking_for_labels: keys.map((k) => SERVICES[k] ?? k),
    budget_label: typeof l.budget === "string" ? BUDGETS[l.budget as BudgetKey] ?? l.budget : null,
  };
}

function text(v: unknown, max: number): string {
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

// Public: the landing page form posts here.
export async function POST(req: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Bad request" }, { status: 400 });
  }

  // Hidden field real people never fill in. Bots do. Pretend it worked.
  if (text(body.company_site, 200)) return NextResponse.json({ ok: true });

  const name = text(body.name, 120);
  const business_name = text(body.business_name, 160);
  const email = text(body.email, 200).toLowerCase();
  const phone = text(body.phone, 40);
  const message = text(body.message, 2000);
  const past_experience = text(body.past_experience, 2000);
  const budgetRaw = text(body.budget, 40);
  const budget = budgetRaw in BUDGETS ? (budgetRaw as BudgetKey) : null;
  const looking_for = Array.isArray(body.looking_for)
    ? (body.looking_for.filter((s) => typeof s === "string" && s in SERVICES) as ServiceKey[])
    : [];

  if (!name) return NextResponse.json({ error: "Please add your name." }, { status: 400 });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return NextResponse.json({ error: "Please add a valid email." }, { status: 400 });
  if (phone.replace(/\D/g, "").length < 10)
    return NextResponse.json({ error: "Please add a valid phone number." }, { status: 400 });

  const score = scoreLead({ budget, looking_for, business_name, message });

  // Where the lead came from (which ad, post, or link).
  const tracking = {
    utm_source: text(body.utm_source, 100).toLowerCase() || null,
    utm_medium: text(body.utm_medium, 100) || null,
    utm_campaign: text(body.utm_campaign, 200) || null,
    utm_content: text(body.utm_content, 200) || null,
    referrer: text(body.referrer, 500) || null,
  };

  let saved: Record<string, unknown>;
  try {
    const { data, error } = await db()
      .from("leads")
      .insert({
        name,
        business_name: business_name || null,
        email,
        phone,
        looking_for,
        budget,
        message: message || null,
        past_experience: past_experience || null,
        score,
        ...tracking,
      })
      .select("*")
      .single();
    if (error) throw error;
    saved = data;
  } catch (err) {
    console.error("Lead insert failed:", err);
    return NextResponse.json({ error: "Something went wrong. Please call or email us instead." }, { status: 500 });
  }

  // Also send it straight to the CRM if one is connected. Never blocks the visitor.
  await pushToCrm(withLabels(saved));

  return NextResponse.json({ ok: true });
}

function authorized(req: NextRequest): boolean {
  const expected = process.env.LEADS_API_KEY;
  if (!expected) return false;
  const header = req.headers.get("authorization") ?? "";
  const given = header.startsWith("Bearer ") ? header.slice(7) : "";
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

// Private: your CRM pulls leads here with the secret key.
//   GET /api/leads                      newest first
//   GET /api/leads?sort=score           best fits first
//   GET /api/leads?since=2026-12-01     only leads after a date (ISO)
//   GET /api/leads?limit=50             default 100, max 500
//   GET /api/leads?source=instagram     only leads from one source
export async function GET(req: NextRequest) {
  if (!authorized(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const params = req.nextUrl.searchParams;
  const sort = params.get("sort") === "score" ? "score" : "created_at";
  const limit = Math.min(Math.max(Number(params.get("limit")) || 100, 1), 500);
  const since = params.get("since");

  let query = db().from("leads").select("*").order(sort, { ascending: false }).limit(limit);
  if (since) {
    if (Number.isNaN(Date.parse(since)))
      return NextResponse.json({ error: "since must be a date" }, { status: 400 });
    query = query.gte("created_at", since);
  }
  const source = params.get("source");
  if (source) query = query.eq("utm_source", source.toLowerCase().slice(0, 100));

  const { data, error } = await query;
  if (error) {
    console.error("Lead fetch failed:", error);
    return NextResponse.json({ error: "Fetch failed" }, { status: 500 });
  }

  return NextResponse.json({ leads: (data ?? []).map(withLabels) });
}
