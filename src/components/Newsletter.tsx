"use client";

import { useState } from "react";
import { track } from "@/lib/track";

/** Email signup. Sends to /api/subscribe (Buttondown). Shows a clear message if signups aren't switched on yet. */
export function Newsletter({ where, tone = "journal" }: { where: string; tone?: "journal" | "wall" }) {
  const [state, setState] = useState<"idle" | "busy" | "done" | "exists" | "off" | "error">("idle");
  const [msg, setMsg] = useState("");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setState("busy");
    try {
      const r = await fetch("/api/subscribe", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email: form.get("email"), company: form.get("company"), where }) });
      const d = (await r.json().catch(() => ({}))) as { status?: string; message?: string };
      if (r.ok) {
        setState(d.status === "exists" ? "exists" : "done");
        track("newsletter_signup", { where });
      } else if (r.status === 503) setState("off");
      else {
        setMsg(d.message || "");
        setState("error");
      }
    } catch {
      setState("error");
    }
  }

  return (
    <section className={`news ${tone === "wall" ? "on-wall" : "journal"}`} aria-labelledby={`news-${where}`}>
      <h2 id={`news-${where}`}>One founder story a week</h2>
      <p>A new comeback in your inbox: what went wrong, and exactly how they came back. No spam, unsubscribe any time.</p>
      {state === "done" || state === "exists" ? (
        <p className="news-ok" role="status">
          {state === "done" ? "You're in. Check your inbox to confirm." : "You're already subscribed. Thank you."}
        </p>
      ) : (
        <form onSubmit={submit} className="news-form">
          <label className="sr" htmlFor={`email-${where}`}>
            Email address
          </label>
          <input id={`email-${where}`} name="email" type="email" required autoComplete="email" placeholder="you@example.com" />
          <input className="hp" name="company" tabIndex={-1} autoComplete="off" aria-hidden="true" />
          <button type="submit" disabled={state === "busy"}>
            {state === "busy" ? "Joining…" : "Subscribe"}
          </button>
        </form>
      )}
      {state === "off" && (
        <p className="news-note" role="status">
          Signups open soon.
        </p>
      )}
      {state === "error" && (
        <p className="news-note" role="alert">
          {msg || "That didn't go through. Please check the address and try again."}
        </p>
      )}
    </section>
  );
}
