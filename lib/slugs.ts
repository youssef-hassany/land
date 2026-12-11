import "server-only"
import { isValidObjectId } from "mongoose"
import { connectDb } from "@/lib/db"
import { Site } from "@/lib/models/site"
import { slugSchema } from "@/lib/schema"

export type SlugStatus =
  | { status: "available"; slug: string }
  | { status: "taken" | "invalid"; message: string }

/**
 * Checks whether slug can be used. A site's own current slug counts as
 * available for that site (pass its id as exceptSiteId).
 */
export async function checkSlug(raw: string, exceptSiteId?: string): Promise<SlugStatus> {
  const parsed = slugSchema.safeParse(raw)
  if (!parsed.success) return { status: "invalid", message: parsed.error.issues[0]?.message ?? "Invalid address" }

  await connectDb()
  const filter: Record<string, unknown> = { slug: parsed.data }
  if (exceptSiteId && isValidObjectId(exceptSiteId)) filter._id = { $ne: exceptSiteId }
  if (await Site.exists(filter)) return { status: "taken", message: "That address is already taken" }
  return { status: "available", slug: parsed.data }
}
