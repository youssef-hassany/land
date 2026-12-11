import Image from "next/image"
import Link from "next/link"
import { cn } from "@/lib/utils"

/** Symbol + "Land" wordmark. */
export function Logo({ className, href = "/" }: { className?: string; href?: string }) {
  return (
    <Link href={href} className={cn("inline-flex shrink-0 items-center", className)} aria-label="Land home">
      <Image
        src="/land-wordmark-light.png"
        alt="Land"
        width={900}
        height={240}
        priority
        className="-ml-2 h-9 w-auto max-w-none"
      />
    </Link>
  )
}

/** Just the sun-over-hill symbol. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <Image
      src="/land-symbol-color.svg"
      alt=""
      width={240}
      height={180}
      className={cn("h-6 w-auto max-w-none", className)}
    />
  )
}
