import "server-only"
import mongoose from "mongoose"
import { MongoClient } from "mongodb"

const uri = process.env.MONGODB_CONNECTION_STRING
if (!uri) {
  throw new Error("MONGODB_CONNECTION_STRING is not set. See .env.example.")
}

export const DB_NAME = process.env.MONGODB_DB || "land"

// Next.js dev reloads modules often; keep a single connection on globalThis
// so we don't open a new pool on every change.
const globalForDb = globalThis as unknown as {
  mongoClient?: MongoClient
  mongoosePromise?: Promise<typeof mongoose>
}

/** Native driver client, used by Better Auth. */
export const mongoClient = globalForDb.mongoClient ?? new MongoClient(uri)
globalForDb.mongoClient = mongoClient

/**
 * Call before using `mongoClient`. If the driver's first connection fails, it
 * keeps the closed connection and every later query fails with
 * MongoTopologyClosedError; connect() is what makes it try again. It returns
 * right away when already connected.
 */
export async function connectClient() {
  await mongoClient.connect()
}

/** Mongoose connection, used by the app's own models (sites). */
export function connectDb() {
  globalForDb.mongoosePromise ??= mongoose.connect(uri!, { dbName: DB_NAME }).catch((err) => {
    // Forget the failed attempt so the next request tries again.
    globalForDb.mongoosePromise = undefined
    throw err
  })
  return globalForDb.mongoosePromise
}
