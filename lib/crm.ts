// Sends each new lead straight to the CRM, if CRM_WEBHOOK_URL is set.
// The CRM checks the "Authorization: Bearer <LEADS_API_KEY>" header to know it's really us.
// If the CRM is down, the lead is still saved here and can be pulled later from GET /api/leads.
export async function pushToCrm(lead: Record<string, unknown>): Promise<boolean> {
  const url = process.env.CRM_WEBHOOK_URL;
  const key = process.env.LEADS_API_KEY;
  if (!url || !key) return false;

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
      body: JSON.stringify({ event: "lead.created", lead }),
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) {
      console.error("CRM webhook returned", res.status);
      return false;
    }
    return true;
  } catch (err) {
    console.error("CRM webhook failed:", err);
    return false;
  }
}
