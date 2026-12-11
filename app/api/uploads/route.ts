import { auth } from "@/lib/auth"
import { MAX_UPLOAD_BYTES, UploadError, saveUpload } from "@/lib/uploads"

/** POST /api/uploads with multipart field "file". Returns { url }. */
export async function POST(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers })
  if (!session) return Response.json({ error: "Please sign in again" }, { status: 401 })

  const length = Number(request.headers.get("content-length") ?? 0)
  if (length > MAX_UPLOAD_BYTES + 64 * 1024) {
    return Response.json({ error: "Image is too large (max 4 MB)" }, { status: 413 })
  }

  let file: FormDataEntryValue | null
  try {
    file = (await request.formData()).get("file")
  } catch {
    return Response.json({ error: "Invalid upload" }, { status: 400 })
  }
  if (!(file instanceof File)) return Response.json({ error: "No file received" }, { status: 400 })

  try {
    const url = await saveUpload(session.user.id, new Uint8Array(await file.arrayBuffer()))
    return Response.json({ url }, { status: 201 })
  } catch (err) {
    if (err instanceof UploadError) return Response.json({ error: err.message }, { status: 400 })
    throw err
  }
}
