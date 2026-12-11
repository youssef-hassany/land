import { auth } from "@/lib/auth"
import { checkSlug } from "@/lib/slugs"

/** GET /api/slug-check?slug=my-name[&siteId=...] -> SlugStatus. Signed-in users only. */
export async function GET(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers })
  if (!session) return Response.json({ status: "invalid", message: "Please sign in again" }, { status: 401 })

  const params = new URL(request.url).searchParams
  const result = await checkSlug(params.get("slug") ?? "", params.get("siteId") ?? undefined)
  return Response.json(result, { headers: { "Cache-Control": "no-store" } })
}
