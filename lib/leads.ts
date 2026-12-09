// Options shown on the form. Keys are what gets stored.
export const SERVICES = {
  content: "Photos and short videos",
  social: "Social media",
  google: "Google profile and reviews",
  seo: "Showing up on Google (SEO)",
  ads: "Paid ads",
  email_sms: "Email and text campaigns",
  website: "A new or better website",
  reception: "Never missing a call",
} as const;

export const BUDGETS = {
  under_750: "Under $750 a month",
  "750_1500": "$750 to $1,500 a month",
  "1500_3000": "$1,500 to $3,000 a month",
  "3000_plus": "$3,000+ a month",
  not_sure: "Not sure yet",
} as const;

export type ServiceKey = keyof typeof SERVICES;
export type BudgetKey = keyof typeof BUDGETS;

const BUDGET_POINTS: Record<BudgetKey, number> = {
  under_750: 5,
  not_sure: 15,
  "750_1500": 30,
  "1500_3000": 45,
  "3000_plus": 60,
};

// Rough 0 to 100 score so the best fits float to the top in the CRM.
// Budget matters most, then how many things they need, then how much they told us.
export function scoreLead(lead: {
  budget: BudgetKey | null;
  looking_for: ServiceKey[];
  business_name: string;
  message: string;
}): number {
  let score = lead.budget ? BUDGET_POINTS[lead.budget] : 10;
  score += Math.min(lead.looking_for.length, 4) * 5;
  if (lead.business_name) score += 10;
  if (lead.message.length >= 40) score += 10;
  return Math.min(score, 100);
}
