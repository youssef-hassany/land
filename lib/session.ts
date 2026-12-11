import "server-only"
import { headers } from "next/headers"
import { redirect } from "next/navigation"
import { auth } from "@/lib/auth"

export type CurrentUser = {
  id: string
  name: string
  email: string
  image: string | null
}

/** The signed-in user, or null. Reads request headers, so call it inside <Suspense>. */
export async function getCurrentUser(): Promise<CurrentUser | null> {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session) return null
  const { id, name, email, image } = session.user
  return { id, name, email, image: image ?? null }
}

/** The signed-in user; redirects to /sign-in when there is none. */
export async function requireUser(): Promise<CurrentUser> {
  const user = await getCurrentUser()
  if (!user) redirect("/sign-in")
  return user
}
