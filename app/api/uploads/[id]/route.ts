import { readUpload } from "@/lib/uploads"

/** GET /api/uploads/:id serves an uploaded image. Ids are never reused, so it can be cached forever. */
export async function GET(_request: Request, ctx: RouteContext<"/api/uploads/[id]">) {
  const { id } = await ctx.params
  const file = await readUpload(id)
  if (!file) return new Response("Not found", { status: 404 })

  return new Response(new Uint8Array(file.bytes), {
    headers: {
      "Content-Type": file.contentType,
      "Content-Length": String(file.bytes.byteLength),
      "Cache-Control": "public, max-age=31536000, immutable",
      // Only ever treat this as an image.
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; sandbox",
    },
  })
}
