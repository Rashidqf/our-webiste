import { publishToPage } from "../../../lib/facebook/graph";
import { getPagesWithTokens, recordResult } from "../../../lib/facebook/pageStore";

export const config = { maxDuration: 60 };

const MAX_IMAGES = 10;

function absolutize(url, req) {
  if (/^https?:\/\//i.test(url)) return url;
  const base = process.env.NEXT_PUBLIC_SITE_URL || `https://${req.headers.host}`;
  return `${base.replace(/\/$/, "")}/${url.replace(/^\//, "")}`;
}

/**
 * POST /api/facebook/publish
 * { "pageIds": ["123", "456"], "message": "Caption", "imageUrls": ["https://.../1.jpg"], "link": "optional" }
 * 0 images = text post, 1 = single photo post, 2-10 = multi-image post.
 */
export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });

  const { pageIds, message = "", link } = req.body || {};
  const imageUrls = (req.body?.imageUrls || []).map((u) => String(u).trim()).filter(Boolean);

  if (!Array.isArray(pageIds) || pageIds.length === 0) return res.status(400).json({ error: "pageIds required" });
  if (!message && imageUrls.length === 0) return res.status(400).json({ error: "message or imageUrls required" });
  if (imageUrls.length > MAX_IMAGES) return res.status(400).json({ error: `Max ${MAX_IMAGES} images` });

  try {
    const pages = await getPagesWithTokens(pageIds.map(String));
    if (pages.length === 0) return res.status(404).json({ error: "No enabled Pages matched pageIds" });

    const urls = imageUrls.map((u) => absolutize(u, req));
    const results = await Promise.all(
      pages.map(async (p) => {
        try {
          const r = await publishToPage(p.pageId, p.token, { message, imageUrls: urls, link });
          await recordResult(p.pageId, true);
          return { pageId: p.pageId, name: p.name, ok: true, postId: r.id };
        } catch (e) {
          await recordResult(p.pageId, false, e.message);
          return { pageId: p.pageId, name: p.name, ok: false, error: e.message, code: e.code };
        }
      }),
    );

    const okCount = results.filter((r) => r.ok).length;
    return res.status(okCount ? 200 : 502).json({ published: okCount, failed: results.length - okCount, results });
  } catch (e) {
    console.error("[facebook/publish]", e);
    return res.status(500).json({ error: e.message });
  }
}
