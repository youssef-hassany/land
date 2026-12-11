import type { Metadata } from "next"
import { Geist_Mono, Inter, Figtree } from "next/font/google"
import "./globals.css"
import { cn } from "@/lib/utils"
import { Toaster } from "@/components/ui/sonner"

const figtreeHeading = Figtree({ subsets: ["latin"], variable: "--font-heading" })
const inter = Inter({ subsets: ["latin"], variable: "--font-sans" })
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] })

export const metadata: Metadata = {
  title: {
    default: "Land: your portfolio, live in minutes",
    template: "%s · Land",
  },
  description:
    "Land turns your experience, projects and links into a beautiful personal website. Pick a theme, fill in your details, publish.",
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "any" },
    ],
  },
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={cn("h-full antialiased font-sans", geistMono.variable, inter.variable, figtreeHeading.variable)}
    >
      <body className="flex min-h-full flex-col">
        {children}
        <Toaster position="bottom-right" theme="light" />
      </body>
    </html>
  )
}
