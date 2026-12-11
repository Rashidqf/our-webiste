import { getLongLivedUserToken, getMe } from "../../../lib/facebook/graph";
import { savePagesFromUserToken } from "../../../lib/facebook/pageStore";

export const config = { maxDuration: 60 };

/**
 * POST /api/facebook/sync  { "userToken": "<user access token>" }
 * One-off import using a token from Graph API Explorer / Access Token Debugger.
 * The token is exchanged for a long-lived one, Page tokens are encrypted and stored.
 * The user token itself is never stored.
 */
export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });
  const userToken = req.body?.userToken?.trim();
  if (!userToken) return res.status(400).json({ error: "userToken required" });

  try {
    let token = userToken;
    try {
      token = (await getLongLivedUserToken(userToken)).access_token;
    } catch {
      /* already long-lived or exchange not allowed: use as-is */
    }
    const me = await getMe(token);
    const result = await savePagesFromUserToken(token, `${me.name} (${me.id})`);
    return res.status(200).json(result);
  } catch (e) {
    console.error("[facebook/sync]", e);
    return res.status(400).json({ error: e.message });
  }
}
