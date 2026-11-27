import { cmsConfig } from "@/lib/cms-config";

export const dynamic = "force-static";

export function GET() {
  return new Response(cmsConfig(), { headers: { "content-type": "text/yaml; charset=utf-8" } });
}
