import "server-only"
import { AwsClient } from "aws4fetch"

/** Cloudflare R2, through its S3-compatible API. Used for images when all R2_ variables are set. */

const { R2_ACCOUNT_ID, R2_ENDPOINT, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET_NAME, R2_PUBLIC_URL } = process.env

const endpoint = R2_ENDPOINT || (R2_ACCOUNT_ID ? `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com` : "")

export const isR2Enabled = !!(endpoint && R2_ACCESS_KEY_ID && R2_SECRET_ACCESS_KEY && R2_BUCKET_NAME && R2_PUBLIC_URL)

const client = isR2Enabled
  ? new AwsClient({
      accessKeyId: R2_ACCESS_KEY_ID!,
      secretAccessKey: R2_SECRET_ACCESS_KEY!,
      service: "s3",
      region: "auto",
    })
  : null

async function request(key: string, init?: RequestInit) {
  if (!client) throw new Error("R2 is not configured. See .env.example.")
  const res = await client.fetch(`${new URL(endpoint).origin}/${R2_BUCKET_NAME}/${key}`, init)
  if (!res.ok && res.status !== 404) throw new Error(`R2 ${init?.method ?? "GET"} failed with status ${res.status}`)
  return res
}

export async function putObject(key: string, bytes: Uint8Array, contentType: string) {
  const res = await request(key, {
    method: "PUT",
    body: new Uint8Array(bytes),
    headers: { "Content-Type": contentType, "Cache-Control": "public, max-age=31536000, immutable" },
  })
  // For a write, 404 means the bucket doesn't exist.
  if (!res.ok) throw new Error(`R2 PUT failed with status ${res.status}`)
}

export async function getObject(key: string) {
  const res = await request(key)
  return res.ok ? Buffer.from(await res.arrayBuffer()) : null
}

/** Deleting something that's already gone is fine. */
export async function deleteObject(key: string) {
  await request(key, { method: "DELETE" })
}

export function publicUrl(key: string) {
  return `${R2_PUBLIC_URL!.replace(/\/+$/, "")}/${key}`
}
