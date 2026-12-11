"use server"

import { updateTag } from "next/cache"
import { after } from "next/server"
import { redirect } from "next/navigation"
import { isValidObjectId } from "mongoose"
import { z } from "zod"
import { connectDb } from "@/lib/db"
import { Site } from "@/lib/models/site"
import { requireUser } from "@/lib/session"
import { siteTag } from "@/lib/sites"
import { cleanupUploads } from "@/lib/uploads"
import { portfolioSchema, siteNameSchema, slugSchema, emptyPortfolio, type PortfolioData } from "@/lib/schema"
import { DEFAULT_THEME_ID, isThemeId } from "@/themes/registry"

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
  const values = {
    name: String(formData.get("name") ?? ""),
    slug: String(formData.get("slug") ?? ""),
  }

  const name = siteNameSchema.safeParse(values.name)
  const slug = slugSchema.safeParse(values.slug)
  if (!name.success || !slug.success) {
    return {
      values,
      fields: {
        name: name.error?.issues[0]?.message,
        slug: slug.error?.issues[0]?.message,
      },
    }
  }

  await connectDb()
  if (await Site.exists({ slug: slug.data })) {
    return { values, fields: { slug: "That address is already taken" } }
  }

  let id: string
  try {
    const site = await Site.create({
      ownerId: user.id,
      name: name.data,
      slug: slug.data,
      theme: DEFAULT_THEME_ID,
      published: false,
      data: { ...emptyPortfolio, profile: { ...emptyPortfolio.profile, name: user.name } },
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
  // Delete images this user uploaded but no longer uses, after responding.
  after(() => cleanupUploads(user.id))
  return { ok: true, updatedAt: site.updatedAt.toISOString() }
}

export async function setSitePublished(id: string, published: boolean): Promise<SaveResult> {
  const user = await requireUser()
  if (!isValidObjectId(id)) return { ok: false, error: "Site not found" }

  await connectDb()
  const site = await Site.findOneAndUpdate({ _id: id, ownerId: user.id }, { $set: { published } }, { returnDocument: "after" })
  if (!site) return { ok: false, error: "Site not found" }

  updateTag(siteTag(site.slug))
  return { ok: true, updatedAt: site.updatedAt.toISOString() }
}

export async function deleteSite(id: string) {
  const user = await requireUser()
  if (!isValidObjectId(id)) return

  await connectDb()
  const site = await Site.findOneAndDelete({ _id: id, ownerId: user.id })
  if (site) {
    updateTag(siteTag(site.slug))
    after(() => cleanupUploads(user.id))
  }
  redirect("/dashboard")
}
