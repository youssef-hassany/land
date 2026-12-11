"use client"

import { useRouter } from "next/navigation"
import { useState, useTransition } from "react"
import { ChevronDownIcon, LayoutGridIcon, Loader2Icon, LogOutIcon } from "lucide-react"
import { authClient } from "@/lib/auth-client"
import type { CurrentUser } from "@/lib/session"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"

export function UserMenu({ user }: { user: CurrentUser }) {
  const router = useRouter()
  const initials = user.name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join("")

  const [confirmOpen, setConfirmOpen] = useState(false)
  const [signingOut, startSignOut] = useTransition()

  function signOut() {
    startSignOut(async () => {
      await authClient.signOut()
      router.push("/")
      router.refresh()
    })
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          className="group flex items-center gap-1.5 rounded-md border-2 border-brand-forest bg-card py-1 pr-2.5 pl-1 shadow-block-sm outline-none transition hover:-translate-px hover:bg-secondary hover:shadow-block focus-visible:ring-3 focus-visible:ring-ring/40 data-popup-open:bg-secondary"
          aria-label="Account menu"
        >
          <Avatar size="sm" className="rounded-sm after:rounded-sm [&_img]:rounded-sm">
            {user.image && <AvatarImage src={user.image} alt="" />}
            <AvatarFallback className="rounded-sm bg-primary text-xs text-primary-foreground">{initials || "?"}</AvatarFallback>
          </Avatar>
          <span className="hidden max-w-32 truncate text-sm font-medium sm:inline">{user.name}</span>
          <ChevronDownIcon className="size-4 text-muted-foreground transition-transform group-data-popup-open:rotate-180" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuGroup>
            <DropdownMenuLabel>
              <p className="truncate font-medium text-foreground">{user.name}</p>
              <p className="truncate text-xs font-normal">{user.email}</p>
            </DropdownMenuLabel>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => router.push("/dashboard")}>
            <LayoutGridIcon /> My sites
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => setConfirmOpen(true)}>
            <LogOutIcon /> Sign out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <AlertDialog open={confirmOpen} onOpenChange={(open) => !signingOut && setConfirmOpen(open)}>
        <AlertDialogContent size="sm">
          <AlertDialogHeader>
            <AlertDialogMedia className="rounded-md border-2 border-brand-forest bg-secondary text-secondary-foreground">
              <LogOutIcon />
            </AlertDialogMedia>
            <AlertDialogTitle>Sign out of Land?</AlertDialogTitle>
            <AlertDialogDescription>
              You&apos;re signed in as {user.email}. Any unsaved changes in the editor will be lost.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={signingOut}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={signOut} disabled={signingOut}>
              {signingOut && <Loader2Icon className="animate-spin" />}
              Sign out
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
