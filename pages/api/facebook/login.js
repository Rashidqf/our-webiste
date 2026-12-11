import crypto from "crypto";
import { FB_DIALOG_URL } from "../../../lib/facebook/graph";

/** GET /api/facebook/login -> redirects to Facebook Login for Business */
export default function handler(req, res) {
  const { FB_APP_ID, FB_LOGIN_CONFIG_ID, FB_REDIRECT_URI } = process.env;
  if (!FB_APP_ID || !FB_LOGIN_CONFIG_ID || !FB_REDIRECT_URI) {
    return res.status(503).json({ error: "FB_APP_ID, FB_LOGIN_CONFIG_ID or FB_REDIRECT_URI not set" });
  }

  const state = crypto.randomBytes(16).toString("hex");
  res.setHeader(
    "Set-Cookie",
    `fb_oauth_state=${state}; Path=/api/facebook; HttpOnly; Secure; SameSite=Lax; Max-Age=600`,
  );

  const params = new URLSearchParams({
    client_id: FB_APP_ID,
    config_id: FB_LOGIN_CONFIG_ID,
    redirect_uri: FB_REDIRECT_URI,
    response_type: "code",
    override_default_response_type: "true",
    state,
  });
  res.redirect(302, `${FB_DIALOG_URL}?${params}`);
}
