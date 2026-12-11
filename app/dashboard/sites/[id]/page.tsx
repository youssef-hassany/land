import type { Metadata } from "next"
import { Suspense } from "react"
import { notFound } from "next/navigation"
import { Loader2Icon } from "lucide-react"
import { requireUser } from "@/lib/session"
import { getSiteForOwner } from "@/lib/sites"
import { APP_HOST, APP_URL } from "@/lib/app-url"
import { SiteEditor } from "@/components/editor/site-editor"

export const metadata: Metadata = { title: "Editor", robots: { index: false } }

async function Editor({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const user = await requireUser()
  const site = await getSiteForOwner(id, user.id)
  if (!site) notFound()
  return <SiteEditor site={site} baseUrl={APP_URL} host={APP_HOST} />
}

export default function EditorPage(props: PageProps<"/dashboard/sites/[id]">) {
  return (
    <Suspense
      fallback={
        <div className="grid flex-1 place-items-center text-muted-foreground">
          <Loader2Icon className="size-6 animate-spin" />
        </div>
      }
    >
      <Editor params={props.params} />
    </Suspense>
  )
}
