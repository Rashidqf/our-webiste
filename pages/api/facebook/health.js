import dbConnect from "../../../lib/mongodb";
import FacebookPage from "../../../models/FacebookPage";
import { decryptToken } from "../../../lib/facebook/tokenCrypto";
import { debugToken } from "../../../lib/facebook/graph";

export const config = { maxDuration: 30 };

/** GET /api/facebook/health -> token validity per Page (expires_at 0 = never) */
export default async function handler(req, res) {
  try {
    await dbConnect();
    const docs = await FacebookPage.find({}).lean();
    const results = await Promise.all(
      docs.map(async (d) => {
        try {
          const t = await debugToken(decryptToken(d.encryptedToken));
          return {
            pageId: d.pageId,
            name: d.name,
            valid: t.is_valid,
            expiresAt: t.expires_at ? new Date(t.expires_at * 1000).toISOString() : "never",
            dataAccessExpiresAt: t.data_access_expires_at ? new Date(t.data_access_expires_at * 1000).toISOString() : null,
            canPublish: (t.scopes || []).includes("pages_manage_posts"),
          };
        } catch (e) {
          return { pageId: d.pageId, name: d.name, valid: false, error: e.message };
        }
      }),
    );
    return res.status(200).json({ pages: results });
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
}
