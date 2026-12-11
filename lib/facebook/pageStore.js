import dbConnect from "../mongodb";
import FacebookPage from "../../models/FacebookPage";
import { encryptToken, decryptToken } from "./tokenCrypto";
import { getManagedPages } from "./graph";

/** Upsert every Page the user can publish to. Returns count saved. */
export async function savePagesFromUserToken(userToken, connectedBy) {
  await dbConnect();
  const pages = await getManagedPages(userToken);
  const publishable = pages.filter((p) => (p.tasks || []).includes("CREATE_CONTENT"));
  await Promise.all(
    publishable.map((p) =>
      FacebookPage.findOneAndUpdate(
        { pageId: p.id },
        {
          pageId: p.id,
          name: p.name,
          category: p.category,
          pictureUrl: p.picture?.data?.url,
          tasks: p.tasks,
          encryptedToken: encryptToken(p.access_token),
          connectedBy,
          lastSyncedAt: new Date(),
        },
        { upsert: true, setDefaultsOnInsert: true },
      ),
    ),
  );
  return { total: pages.length, saved: publishable.length };
}

/** Public-safe list (no tokens) */
export async function listPages() {
  await dbConnect();
  const docs = await FacebookPage.find({}).sort({ name: 1 }).select("-encryptedToken").lean();
  return docs.map((d) => ({
    pageId: d.pageId,
    name: d.name,
    category: d.category,
    pictureUrl: d.pictureUrl,
    enabled: d.enabled,
    lastSyncedAt: d.lastSyncedAt,
    lastPostAt: d.lastPostAt,
    lastError: d.lastError,
  }));
}

/** Pages with decrypted tokens, for server-side publishing only */
export async function getPagesWithTokens(pageIds) {
  await dbConnect();
  const docs = await FacebookPage.find({ pageId: { $in: pageIds }, enabled: true }).lean();
  return docs.map((d) => ({ pageId: d.pageId, name: d.name, token: decryptToken(d.encryptedToken) }));
}

export async function setPageEnabled(pageId, enabled) {
  await dbConnect();
  return FacebookPage.updateOne({ pageId }, { enabled: !!enabled });
}

export async function recordResult(pageId, ok, error) {
  await FacebookPage.updateOne(
    { pageId },
    ok ? { lastPostAt: new Date(), lastError: null } : { lastError: String(error).slice(0, 500) },
  );
}
