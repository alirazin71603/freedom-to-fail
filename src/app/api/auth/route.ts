import { randomBytes } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";

export const dynamic = "force-dynamic";

/** Step 1 of the CMS login: send the editor to GitHub. Needs GITHUB_CLIENT_ID (see README). */
export function GET(req: NextRequest) {
  const id = process.env.GITHUB_CLIENT_ID;
  if (!id) return new NextResponse("CMS login is not set up yet: add GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET (see README).", { status: 503 });
  const state = randomBytes(16).toString("hex");
  const url = new URL("https://github.com/login/oauth/authorize");
  url.searchParams.set("client_id", id);
  url.searchParams.set("scope", req.nextUrl.searchParams.get("scope") || "repo,user");
  url.searchParams.set("state", state);
  url.searchParams.set("redirect_uri", new URL("/api/callback", req.nextUrl.origin).toString());
  const res = NextResponse.redirect(url);
  res.cookies.set("ftf_oauth", state, { httpOnly: true, secure: req.nextUrl.protocol === "https:", sameSite: "lax", path: "/api", maxAge: 600 });
  return res;
}
