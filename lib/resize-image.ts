/** Browser-only: shrinks an image so its longest side is at most maxSide, re-encoded as WebP (JPEG fallback). */
export async function resizeImage(file: File, maxSide: number): Promise<Blob> {
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height))
  const width = Math.max(1, Math.round(bitmap.width * scale))
  const height = Math.max(1, Math.round(bitmap.height * scale))

  const canvas = document.createElement("canvas")
  canvas.width = width
  canvas.height = height
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, width, height)
  bitmap.close()

  const encode = (type: string) =>
    new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, 0.85))
  // Some browsers can't encode WebP and silently return PNG; use JPEG there.
  const webp = await encode("image/webp")
  if (webp?.type === "image/webp") return webp
  const jpeg = await encode("image/jpeg")
  if (!jpeg) throw new Error("Could not process this image")
  return jpeg
}
