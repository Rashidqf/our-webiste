import { listPages, setPageEnabled } from "../../../lib/facebook/pageStore";

/**
 * GET   /api/facebook/pages                      -> connected Pages (no tokens)
 * PATCH /api/facebook/pages { pageId, enabled }  -> enable/disable a Page
 */
export default async function handler(req, res) {
  try {
    if (req.method === "GET") return res.status(200).json({ pages: await listPages() });
    if (req.method === "PATCH") {
      const { pageId, enabled } = req.body || {};
      if (!pageId) return res.status(400).json({ error: "pageId required" });
      await setPageEnabled(String(pageId), enabled);
      return res.status(200).json({ ok: true });
    }
    return res.status(405).json({ error: "GET or PATCH only" });
  } catch (e) {
    console.error("[facebook/pages]", e);
    return res.status(500).json({ error: e.message });
  }
}
