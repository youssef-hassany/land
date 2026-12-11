import "server-only"
import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose"

const siteSchema = new Schema(
  {
    ownerId: { type: String, required: true, index: true },
    name: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    theme: { type: String, required: true, default: "minimal" },
    published: { type: Boolean, default: false },
    // Validated with zod (lib/schema.ts) before every write.
    data: { type: Schema.Types.Mixed, default: {} },
  },
  { timestamps: true, minimize: false },
)

export type SiteDoc = InferSchemaType<typeof siteSchema> & { _id: mongoose.Types.ObjectId }

export const Site: Model<SiteDoc> =
  (mongoose.models.Site as Model<SiteDoc>) || mongoose.model<SiteDoc>("Site", siteSchema)
