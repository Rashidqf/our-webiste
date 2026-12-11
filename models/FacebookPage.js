import mongoose from "mongoose";

const facebookPageSchema = new mongoose.Schema(
  {
    pageId: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, trim: true },
    category: { type: String, trim: true },
    pictureUrl: { type: String, trim: true },
    tasks: [{ type: String }],
    /** AES-256-GCM encrypted Page access token (never returned by APIs) */
    encryptedToken: { type: String, required: true },
    enabled: { type: Boolean, default: true, index: true },
    connectedBy: { type: String, trim: true },
    lastSyncedAt: { type: Date },
    lastPostAt: { type: Date },
    lastError: { type: String },
  },
  { timestamps: true },
);

const FacebookPage =
  mongoose.models.FacebookPage || mongoose.model("FacebookPage", facebookPageSchema);

export default FacebookPage;
