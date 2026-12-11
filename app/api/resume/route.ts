import { auth } from "@/lib/auth"
import { ResumeFormatError, detectResumeKind, extractResume } from "@/lib/resume/extract"
import { parseResume } from "@/lib/resume/parse"

const MAX_BYTES = 5 * 1024 * 1024

/**
 * POST /api/resume with multipart field "file" (PDF, DOCX or TXT).
 * Returns { data: PortfolioData, warnings: string[] }. The file is not stored.
 */
export async function POST(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers })
  if (!session) return Response.json({ error: "Please sign in again" }, { status: 401 })

  if (Number(request.headers.get("content-length") ?? 0) > MAX_BYTES + 64 * 1024) {
    return Response.json({ error: "That file is too large (max 5 MB)" }, { status: 413 })
  }

  let file: FormDataEntryValue | null
  try {
    file = (await request.formData()).get("file")
  } catch {
    return Response.json({ error: "Invalid upload" }, { status: 400 })
  }
  if (!(file instanceof File)) return Response.json({ error: "No file received" }, { status: 400 })
  if (file.size > MAX_BYTES) return Response.json({ error: "That file is too large (max 5 MB)" }, { status: 413 })

  const bytes = new Uint8Array(await file.arrayBuffer())
  const kind = detectResumeKind(bytes, file.name)
  if (!kind) return Response.json({ error: "Use a PDF, Word (.docx) or text file" }, { status: 400 })

  try {
    const { lines, links } = await extractResume(bytes, kind)
    return Response.json(parseResume(lines, links))
  } catch (err) {
    if (err instanceof ResumeFormatError) return Response.json({ error: err.message }, { status: 422 })
    console.error("Resume import failed", err)
    return Response.json({ error: "Something went wrong reading this file" }, { status: 500 })
  }
}
