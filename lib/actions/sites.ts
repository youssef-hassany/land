"use server"

import { updateTag } from "next/cache"
import { after } from "next/server"
import { redirect } from "next/navigation"
import { isValidObjectId } from "mongoose"
import { z } from "zod"
import { connectDb } from "@/lib/db"
import { Site } from "@/lib/models/site"
import { requireUser } from "@/lib/session"
import { PUBLISHED_LIST_TAG, siteTag } from "@/lib/sites"
import { cleanupUploads } from "@/lib/uploads"
import { checkSlug } from "@/lib/slugs"
import { portfolioSchema, siteNameSchema, emptyPortfolio, type PortfolioData } from "@/lib/schema"
import { defaultThemeId, isThemeId } from "@/themes/registry"

export type CreateSiteState = {
  error?: string
  fields?: { name?: string; slug?: string }
  values?: { name: string; slug: string }
}

function isDuplicateKey(err: unknown) {
  return typeof err === "object" && err !== null && (err as { code?: number }).code === 11000
}

export async function createSite(_prev: CreateSiteState, formData: FormData): Promise<CreateSiteState> {
  const user = await requireUser()
  const kind = formData.get("kind") === "brand" ? "brand" : "portfolio"
  const values = {
    name: String(formData.get("name") ?? ""),
    slug: String(formData.get("slug") ?? ""),
  }

  const name = siteNameSchema.safeParse(values.name)
  const slug = await checkSlug(values.slug)
  if (!name.success || slug.status !== "available") {
    return {
      values,
      fields: {
        name: name.error?.issues[0]?.message,
        slug: slug.status === "available" ? undefined : slug.message,
      },
    }
  }

  let id: string
  try {
    const site = await Site.create({
      ownerId: user.id,
      name: name.data,
      slug: slug.slug,
      theme: defaultThemeId(kind),
      published: false,
      data: {
        ...emptyPortfolio,
        profile: { ...emptyPortfolio.profile, name: kind === "brand" ? name.data : user.name },
      },
    })
    id = site._id.toString()
  } catch (err) {
    if (isDuplicateKey(err)) return { values, fields: { slug: "That address is already taken" } }
    throw err
  }

  redirect(`/dashboard/sites/${id}`)
}

export type SaveResult = { ok: true; updatedAt: string } | { ok: false; error: string }

const saveInput = z.object({
  name: siteNameSchema,
  theme: z.string().refine(isThemeId, "Unknown theme"),
  data: portfolioSchema,
})

export async function saveSite(
  id: string,
  input: { name: string; theme: string; data: PortfolioData },
): Promise<SaveResult> {
  const user = await requireUser()
  if (!isValidObjectId(id)) return { ok: false, error: "Site not found" }

  const parsed = saveInput.safeParse(input)
  if (!parsed.success) {
    const issue = parsed.error.issues[0]
    const where = issue?.path.length ? ` (${issue.path.join(" → ")})` : ""
    return { ok: false, error: `${issue?.message ?? "Invalid data"}${where}` }
  }

  await connectDb()
  const site = await Site.findOneAndUpdate(
    { _id: id, ownerId: user.id },
    { $set: parsed.data },
    { returnDocument: "after" },
  )
  if (!site) return { ok: false, error: "Site not found" }

  updateTag(siteTag(site.slug))
  updateTag(PUBLISHED_LIST_TAG)
  // Delete images this user uploaded but no longer uses, after responding.
  after(() => cleanupUploads(user.id))
  return { ok: true, updatedAt: site.updatedAt.toISOString() }
}

export type ChangeSlugResult = { ok: true; slug: string } | { ok: false; error: string }

/** Changes a site's address. The old address stops working immediately. */
export async function changeSiteSlug(id: string, newSlug: string): Promise<ChangeSlugResult> {
  const user = await requireUser()
  if (!isValidObjectId(id)) return { ok: false, error: "Site not found" }

  const check = await checkSlug(newSlug, id)
  if (check.status !== "available") return { ok: false, error: check.message }

  await connectDb()
  const before = await Site.findOne({ _id: id, ownerId: user.id }).select("slug").lean<{ slug: string }>()
  if (!before) return { ok: false, error: "Site not found" }
  if (before.slug === check.slug) return { ok: true, slug: check.slug }

  try {
    await Site.updateOne({ _id: id, ownerId: user.id }, { $set: { slug: check.slug } })
  } catch (err) {
    // Someone took it between the check and the write.
    if (isDuplicateKey(err)) return { ok: false, error: "That address is already taken" }
    throw err
  }

  // Old address now 404s; new one renders fresh.
  updateTag(siteTag(before.slug))
  updateTag(siteTag(check.slug))
  updateTag(PUBLISHED_LIST_TAG)
  return { ok: true, slug: check.slug }
}

export async function setSitePublished(id: string, published: boolean): Promise<SaveResult> {
  const user = await requireUser()
  if (!isValidObjectId(id)) return { ok: false, error: "Site not found" }

  await connectDb()
  const site = await Site.findOneAndUpdate({ _id: id, ownerId: user.id }, { $set: { published } }, { returnDocument: "after" })
  if (!site) return { ok: false, error: "Site not found" }

  updateTag(siteTag(site.slug))
  updateTag(PUBLISHED_LIST_TAG)
  return { ok: true, updatedAt: site.updatedAt.toISOString() }
}

export async function deleteSite(id: string) {
  const user = await requireUser()
  if (!isValidObjectId(id)) return

  await connectDb()
  const site = await Site.findOneAndDelete({ _id: id, ownerId: user.id })
  if (site) {
    updateTag(siteTag(site.slug))
    updateTag(PUBLISHED_LIST_TAG)
    after(() => cleanupUploads(user.id))
  }
  redirect("/dashboard")
}
