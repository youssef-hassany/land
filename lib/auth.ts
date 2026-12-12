import "server-only"
import { betterAuth } from "better-auth"
import { mongodbAdapter } from "better-auth/adapters/mongodb"
import { createAuthMiddleware } from "better-auth/api"
import { nextCookies } from "better-auth/next-js"
import { connectClient, mongoClient, DB_NAME } from "@/lib/db"

const googleConfigured =
  !!process.env.GOOGLE_AUTH_CLIENT_ID && !!process.env.GOOGLE_AUTH_CLIENT_SECRET

export const auth = betterAuth({
  database: mongodbAdapter(mongoClient.db(DB_NAME), { client: mongoClient }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
  },
  socialProviders: googleConfigured
    ? {
        google: {
          clientId: process.env.GOOGLE_AUTH_CLIENT_ID!,
          clientSecret: process.env.GOOGLE_AUTH_CLIENT_SECRET!,
        },
      }
    : {},
  hooks: {
    // Runs before every auth call, so sign-in recovers after a database outage.
    before: createAuthMiddleware(async () => {
      await connectClient()
    }),
  },
  // nextCookies must be the last plugin: it lets server actions set auth cookies.
  plugins: [nextCookies()],
})

export const isGoogleEnabled = googleConfigured
