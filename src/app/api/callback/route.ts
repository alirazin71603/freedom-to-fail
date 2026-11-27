import { NextResponse, type NextRequest } from "next/server";

export const dynamic = "force-dynamic";

/** Hands the result back to the CMS window using Decap's postMessage handshake, to our own origin only. */
function reply(origin: string, status: "success" | "error", body: object) {
  const msg = JSON.stringify(`authorization:github:${status}:${JSON.stringify(body)}`);
  const html = `<!doctype html><meta charset="utf-8"><title>Signing in…</title><p>Signing in…</p><script>
(function () {
  var origin = ${JSON.stringify(origin)};
  function receive(e) {
    if (e.origin !== origin) return;
    window.opener.postMessage(${msg}, origin);
    window.removeEventListener("message", receive);
  }
  window.addEventListener("message", receive);
  window.opener && window.opener.postMessage("authorizing:github", origin);
})();
</script>`;
  const res = new NextResponse(html, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } });
  res.cookies.delete({ name: "ftf_oauth", path: "/api" });
  return res;
}

/** Step 2 of the CMS login: swap GitHub's code for a token. */
export async function GET(req: NextRequest) {
  const origin = req.nextUrl.origin;
  const code = req.nextUrl.searchParams.get("code");
  const state = req.nextUrl.searchParams.get("state");
  if (!code || !state || state !== req.cookies.get("ftf_oauth")?.value) return reply(origin, "error", { message: "Login expired or was interrupted. Please try again." });
  try {
    const r = await fetch("https://github.com/login/oauth/access_token", {
      method: "POST",
      headers: { accept: "application/json", "content-type": "application/json" },
      body: JSON.stringify({ client_id: process.env.GITHUB_CLIENT_ID, client_secret: process.env.GITHUB_CLIENT_SECRET, code, redirect_uri: new URL("/api/callback", origin).toString() }),
    });
    const data = (await r.json()) as { access_token?: string; error_description?: string };
    if (!data.access_token) return reply(origin, "error", { message: data.error_description || "GitHub did not return a token." });
    return reply(origin, "success", { token: data.access_token, provider: "github" });
  } catch {
    return reply(origin, "error", { message: "Could not reach GitHub." });
  }
}
