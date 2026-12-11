import { Suspense } from "react"
import { Logo } from "@/components/brand/logo"
import { UserMenu } from "@/components/dashboard/user-menu"
import { requireUser } from "@/lib/session"

async function CurrentUserMenu() {
  const user = await requireUser()
  return <UserMenu user={user} />
}

export default function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="sticky top-0 z-40 border-b-2 border-brand-forest bg-background">
        <div className="flex h-14 items-center justify-between gap-4 px-4 sm:px-6">
          <Logo href="/dashboard" className="[&_img]:h-8" />
          <Suspense fallback={<div className="h-9 w-28 rounded-md border-2 border-brand-forest/15 bg-muted" />}>
            <CurrentUserMenu />
          </Suspense>
        </div>
      </header>
      <div className="flex flex-1 flex-col">{children}</div>
    </div>
  )
}
