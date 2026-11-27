import { NextResponse } from "next/server";
import { clientIp, isEmail, rateLimited } from "@/lib/guard";

export const dynamic = "force-dynamic";

const TOPICS: Record<string, string> = { correction: "Correction", suggest: "Founder suggestion", other: "Message" };

/** Sends a contact message by email through Resend. Needs RESEND_API_KEY, CONTACT_TO and CONTACT_FROM (see README). */
export async function POST(req: Request) {
  const b = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  if (b.company) return NextResponse.json({ status: "ok" }); // honeypot
  const name = String(b.name ?? "").trim().slice(0, 120);
  const message = String(b.message ?? "").trim().slice(0, 5000);
  const topic = TOPICS[String(b.topic)] ? String(b.topic) : "other";
  const founder = String(b.founder ?? "").replace(/[^a-z0-9-]/g, "").slice(0, 60);
  const started = Number(b.t ?? 0);
  if (!name || !isEmail(b.email) || message.length < 10) return NextResponse.json({ message: "Please add your name, a valid email and a message of at least 10 characters." }, { status: 400 });
  if (started && Date.now() - started < 2500) return NextResponse.json({ status: "ok" }); // filled in faster than a person could
  if (rateLimited(clientIp(req), 4)) return NextResponse.json({ message: "Too many messages. Please try again later." }, { status: 429 });

  const key = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO;
  if (!key || !to) return NextResponse.json({ message: "The contact form is not switched on yet." }, { status: 503 });

  const subject = `[Freedom to Fail] ${TOPICS[topic]}${founder ? ` · ${founder}` : ""} from ${name}`;
  const text = `${message}\n\n— ${name} <${b.email}>${founder ? `\nFounder page: /founders/${founder}` : ""}`;
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "content-type": "application/json" },
    body: JSON.stringify({ from: process.env.CONTACT_FROM || "Freedom to Fail <onboarding@resend.dev>", to: [to], reply_to: b.email, subject, text }),
  }).catch(() => null);
  if (!r || !r.ok) return NextResponse.json({ message: "Your message couldn't be sent right now. Please try again shortly." }, { status: 502 });
  return NextResponse.json({ status: "sent" });
}
