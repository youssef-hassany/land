import "server-only"
import { GridFSBucket, ObjectId } from "mongodb"
import { connectClient, connectDb, mongoClient, DB_NAME } from "@/lib/db"
import { Site } from "@/lib/models/site"
import { deleteObject, getObject, isR2Enabled, publicUrl, putObject } from "@/lib/r2"
import { UPLOAD_URL_PREFIX, uploadIdFromUrl, type PortfolioData } from "@/lib/schema"

/**
 * Image uploads. They go to Cloudflare R2 when it's configured (lib/r2.ts),
 * otherwise into MongoDB with GridFS, so Land also runs without extra services.
 *
 * Either way a site stores "/api/uploads/<id>", never the storage address, so
 * the bucket's domain can change and images saved in MongoDB before R2 was
 * turned on keep working.
 */

export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024
/** Uploads per user kept at once; unused ones are cleaned up on save. */
const MAX_UPLOADS_PER_USER = 60
/** Unreferenced uploads younger than this are kept (the user may not have saved yet). */
const ORPHAN_GRACE_MS = 24 * 60 * 60 * 1000

/** One record per image in R2: who owns it and when it was added. */
type R2Upload = { _id: ObjectId; ownerId: string; createdAt: Date }
const r2Uploads = () => mongoClient.db(DB_NAME).collection<R2Upload>("r2_uploads")
const r2Key = (id: ObjectId | string) => `uploads/${id}`

function bucket() {
  return new GridFSBucket(mongoClient.db(DB_NAME), { bucketName: "uploads" })
}

/** Detects the real image type from the file's first bytes. SVG is not accepted. */
export function sniffImageType(bytes: Uint8Array): string | null {
  const b = bytes
  if (b.length < 12) return null
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return "image/png"
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg"
  if (b[0] === 0x47 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x38) return "image/gif"
  const ascii = (from: number, to: number) => String.fromCharCode(...b.slice(from, to))
  if (ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP") return "image/webp"
  return null
}

export class UploadError extends Error {}

/** Stores an image for ownerId and returns its public URL. */
export async function saveUpload(ownerId: string, bytes: Uint8Array): Promise<string> {
  const contentType = sniffImageType(bytes)
  if (!contentType) throw new UploadError("Only PNG, JPEG, WebP or GIF images are allowed")
  if (bytes.byteLength > MAX_UPLOAD_BYTES) throw new UploadError("Image is too large (max 4 MB)")

  await connectClient()
  if ((await countUploads(ownerId)) >= MAX_UPLOADS_PER_USER) {
    // Try to make room before refusing.
    await cleanupUploads(ownerId)
    if ((await countUploads(ownerId)) >= MAX_UPLOADS_PER_USER) {
      throw new UploadError("You have too many images. Save your site to clean up unused ones.")
    }
  }

  const id = new ObjectId()
  if (isR2Enabled) {
    // Record first: if the upload then fails, cleanupUploads still knows about it.
    await r2Uploads().insertOne({ _id: id, ownerId, createdAt: new Date() })
    await putObject(r2Key(id), bytes, contentType)
    return `${UPLOAD_URL_PREFIX}${id}`
  }
  await new Promise<void>((resolve, reject) => {
    const stream = bucket().openUploadStreamWithId(id, `${id}`, { metadata: { ownerId, contentType } })
    stream.once("finish", () => resolve())
    stream.once("error", reject)
    stream.end(Buffer.from(bytes))
  })
  return `${UPLOAD_URL_PREFIX}${id}`
}

async function countUploads(ownerId: string) {
  const [inR2, inMongo] = await Promise.all([
    r2Uploads().countDocuments({ ownerId }),
    mongoClient.db(DB_NAME).collection("uploads.files").countDocuments({ "metadata.ownerId": ownerId }),
  ])
  return inR2 + inMongo
}

/** The public address of an upload in R2, or null if it isn't there. */
export async function uploadPublicUrl(id: string) {
  if (!isR2Enabled || !ObjectId.isValid(id)) return null
  await connectClient()
  const upload = await r2Uploads().findOne({ _id: new ObjectId(id) })
  return upload ? publicUrl(r2Key(upload._id)) : null
}

/** Reads an upload's bytes from wherever it's stored, or null if it doesn't exist. */
export async function readUpload(id: string) {
  if (!ObjectId.isValid(id)) return null
  const _id = new ObjectId(id)
  await connectClient()

  if (isR2Enabled && (await r2Uploads().findOne({ _id }))) {
    const bytes = await getObject(r2Key(_id))
    return bytes && { bytes, contentType: sniffImageType(bytes) ?? "application/octet-stream" }
  }

  const file = await mongoClient.db(DB_NAME).collection("uploads.files").findOne({ _id })
  if (!file) return null
  const chunks: Buffer[] = []
  for await (const chunk of bucket().openDownloadStream(_id)) chunks.push(chunk as Buffer)
  return {
    bytes: Buffer.concat(chunks),
    contentType: (file.metadata?.contentType as string | undefined) ?? "application/octet-stream",
  }
}

/** Upload ids referenced by a portfolio (avatar and project images). */
export function uploadIdsIn(data: Partial<PortfolioData> | undefined): string[] {
  const urls = [data?.profile?.avatar, ...(data?.projects ?? []).map((p) => p.image)]
  return urls.map((u) => uploadIdFromUrl(u ?? "")).filter((id): id is string => !!id)
}

/** Deletes ownerId's uploads that no site of theirs uses anymore (after a grace period). */
export async function cleanupUploads(ownerId: string) {
  await Promise.all([connectDb(), connectClient()])
  const sites = await Site.find({ ownerId }).select("data").lean<{ data?: PortfolioData }[]>()
  const used = new Set(sites.flatMap((s) => uploadIdsIn(s.data)))

  const unusedSince = new Date(Date.now() - ORPHAN_GRACE_MS)

  const files = await mongoClient
    .db(DB_NAME)
    .collection("uploads.files")
    .find({ "metadata.ownerId": ownerId, uploadDate: { $lt: unusedSince } })
    .project({ _id: 1 })
    .toArray()

  const b = bucket()
  for (const f of files) {
    if (!used.has(f._id.toString())) await b.delete(f._id).catch(() => {})
  }

  if (!isR2Enabled) return
  const old = await r2Uploads().find({ ownerId, createdAt: { $lt: unusedSince } }).toArray()
  for (const { _id } of old) {
    if (used.has(_id.toString())) continue
    try {
      await deleteObject(r2Key(_id))
      await r2Uploads().deleteOne({ _id })
    } catch (err) {
      // Keep the record so the next cleanup tries again.
      console.error("Could not delete an unused image from R2", err)
    }
  }
}
