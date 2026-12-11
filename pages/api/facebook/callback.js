import { exchangeCode, getLongLivedUserToken, getMe } from "../../../lib/facebook/graph";
import { savePagesFromUserToken } from "../../../lib/facebook/pageStore";

export const config = { maxDuration: 60 };

/** GET /api/facebook/callback?code=...&state=... (Facebook redirects here) */
export default async function handler(req, res) {
  const back = (qs) => res.redirect(302, `/internal/social?${new URLSearchParams(qs)}`);
  const { code, state, error_description } = req.query;

  if (error_description) return back({ error: error_description });

  const cookieState = (req.headers.cookie || "")
    .split(";")
    .map((c) => c.trim().split("="))
    .find(([k]) => k === "fb_oauth_state")?.[1];
  res.setHeader("Set-Cookie", "fb_oauth_state=; Path=/api/facebook; Max-Age=0");

  if (!code || !state || state !== cookieState) return back({ error: "Invalid OAuth state, try again" });

  try {
    const short = await exchangeCode(code, process.env.FB_REDIRECT_URI);
    const long = await getLongLivedUserToken(short.access_token);
    const me = await getMe(long.access_token);
    const { total, saved } = await savePagesFromUserToken(long.access_token, `${me.name} (${me.id})`);
    return back({ connected: String(saved), total: String(total) });
  } catch (e) {
    console.error("[facebook/callback]", e);
    return back({ error: e.message });
  }
}
