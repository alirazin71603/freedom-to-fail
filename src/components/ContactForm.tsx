"use client";

import { useEffect, useState } from "react";
import { track } from "@/lib/track";

/** Contact form: corrections, founder suggestions, anything else. Posts to /api/contact (Resend). */
export function ContactForm({ fallbackEmail }: { fallbackEmail?: string }) {
  const [state, setState] = useState<"idle" | "busy" | "sent" | "off" | "error">("idle");
  const [msg, setMsg] = useState("");
  const [preset, setPreset] = useState({ topic: "other", founder: "", t: 0 });

  useEffect(() => {
    const q = new URLSearchParams(location.search);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read the link's ?topic=&founder= once on load
    setPreset({ topic: q.get("topic") || "other", founder: q.get("founder") || "", t: Date.now() });
  }, []);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget));
    setState("busy");
    try {
      const r = await fetch("/api/contact", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...f, founder: preset.founder, t: preset.t }) });
      const d = (await r.json().catch(() => ({}))) as { message?: string };
      if (r.ok) {
        setState("sent");
        track("contact_sent", { topic: String(f.topic) });
      } else if (r.status === 503) setState("off");
      else {
        setMsg(d.message || "");
        setState("error");
      }
    } catch {
      setState("error");
    }
  }

  if (state === "sent")
    return (
      <p className="form-ok" role="status">
        Thank you. Your message is on its way, and replies go to the email you gave.
      </p>
    );

  return (
    <form className="cform" onSubmit={submit} key={preset.t}>
      <label>
        What is it about?
        <select name="topic" defaultValue={preset.topic}>
          <option value="correction">A correction to a story</option>
          <option value="suggest">Suggest a founder</option>
          <option value="other">Something else</option>
        </select>
      </label>
      {preset.founder && <p className="cform-ctx">About: /founders/{preset.founder}</p>}
      <label>
        Your name
        <input name="name" required maxLength={120} autoComplete="name" />
      </label>
      <label>
        Your email
        <input name="email" type="email" required autoComplete="email" />
      </label>
      <label>
        Message
        <textarea name="message" required minLength={10} maxLength={5000} rows={7} placeholder="If it's a correction, a link to your source helps us check it." />
      </label>
      <input className="hp" name="company" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <button type="submit" disabled={state === "busy"}>
        {state === "busy" ? "Sending…" : "Send message"}
      </button>
      {state === "off" && (
        <p className="form-note" role="status">
          The form isn&apos;t switched on yet.{fallbackEmail ? (
            <>
              {" "}Email <a href={`mailto:${fallbackEmail}`}>{fallbackEmail}</a> instead.
            </>
          ) : null}
        </p>
      )}
      {state === "error" && (
        <p className="form-note" role="alert">
          {msg || "That didn't go through. Please try again."}
        </p>
      )}
    </form>
  );
}
