import { readUpload, uploadPublicUrl } from "@/lib/uploads"

/**
 * GET /api/uploads/:id serves an uploaded image: a redirect to R2, or the bytes
 * when it's stored in MongoDB. Ids are never reused, so bytes can be cached forever.
 */
export async function GET(_request: Request, ctx: RouteContext<"/api/uploads/[id]">) {
  const { id } = await ctx.params
  const publicUrl = await uploadPublicUrl(id)
  if (publicUrl) {
    // Cached for a day, not forever, so the bucket's domain can change.
    return new Response(null, { status: 302, headers: { Location: publicUrl, "Cache-Control": "public, max-age=86400" } })
  }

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
