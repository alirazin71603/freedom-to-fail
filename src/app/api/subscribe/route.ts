import { NextResponse } from "next/server";
import { clientIp, isEmail, rateLimited } from "@/lib/guard";

export const dynamic = "force-dynamic";

/** Adds an email to the Buttondown newsletter. Needs BUTTONDOWN_API_KEY (see README). */
export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as { email?: unknown; company?: unknown; where?: unknown };
  if (body.company) return NextResponse.json({ status: "ok" }); // honeypot: quietly ignore bots
  if (!isEmail(body.email)) return NextResponse.json({ message: "Please enter a valid email address." }, { status: 400 });
  const ip = clientIp(req);
  if (rateLimited(ip)) return NextResponse.json({ message: "Too many attempts. Please try again later." }, { status: 429 });
  const key = process.env.BUTTONDOWN_API_KEY;
  if (!key) return NextResponse.json({ message: "Signups are not switched on yet." }, { status: 503 });

  const tags = ["website", typeof body.where === "string" ? `from-${body.where.slice(0, 40)}` : "from-site"];
  const r = await fetch("https://api.buttondown.email/v1/subscribers", {
    method: "POST",
    headers: { Authorization: `Token ${key}`, "content-type": "application/json" },
    body: JSON.stringify({ email_address: body.email, tags, ...(ip !== "unknown" ? { ip_address: ip } : {}) }),
  }).catch(() => null);
  if (!r) return NextResponse.json({ message: "The newsletter service is not reachable right now." }, { status: 502 });
  if (r.ok) return NextResponse.json({ status: "subscribed" });
  const text = await r.text();
  // Buttondown rejects an address that already exists; treat that as success for the reader.
  if (r.status === 400 && /already|exist/i.test(text)) return NextResponse.json({ status: "exists" });
  return NextResponse.json({ message: "That address couldn't be added. Please check it and try again." }, { status: 400 });
}
