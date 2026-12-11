/**
 * Meta Graph API helpers for Ryzonix Social Publisher (server-side only).
 * Env: FB_APP_ID, FB_APP_SECRET, FB_GRAPH_VERSION (optional)
 */
const VERSION = process.env.FB_GRAPH_VERSION || "v21.0";
const GRAPH = `https://graph.facebook.com/${VERSION}`;

export const FB_DIALOG_URL = `https://www.facebook.com/${VERSION}/dialog/oauth`;

async function graph(path, params = {}, method = "GET") {
  const qs = new URLSearchParams(params);
  const url = method === "GET" ? `${GRAPH}/${path}?${qs}` : `${GRAPH}/${path}`;
  const res = await fetch(url, method === "GET" ? {} : { method, body: qs });
  const json = await res.json();
  if (json.error) {
    const err = new Error(json.error.message || "Graph API error");
    err.code = json.error.code;
    err.subcode = json.error.error_subcode;
    throw err;
  }
  return json;
}

/** OAuth code -> short-lived user token */
export async function exchangeCode(code, redirectUri) {
  return graph("oauth/access_token", {
    client_id: process.env.FB_APP_ID,
    client_secret: process.env.FB_APP_SECRET,
    redirect_uri: redirectUri,
    code,
  });
}

/** Short-lived user token -> long-lived (~60 days) */
export async function getLongLivedUserToken(shortToken) {
  return graph("oauth/access_token", {
    grant_type: "fb_exchange_token",
    client_id: process.env.FB_APP_ID,
    client_secret: process.env.FB_APP_SECRET,
    fb_exchange_token: shortToken,
  });
}

/** Long-lived user token -> Pages with never-expiring Page tokens */
export async function getManagedPages(userToken) {
  const out = [];
  let next = { fields: "id,name,category,tasks,access_token,picture{url}", limit: 100, access_token: userToken };
  let path = "me/accounts";
  while (next) {
    const json = await graph(path, next);
    out.push(...(json.data || []));
    const after = json.paging?.cursors?.after;
    next = json.paging?.next && after ? { ...next, after } : null;
  }
  return out;
}

export async function getMe(userToken) {
  return graph("me", { fields: "id,name", access_token: userToken });
}

export async function debugToken(inputToken) {
  const appToken = `${process.env.FB_APP_ID}|${process.env.FB_APP_SECRET}`;
  const { data } = await graph("debug_token", { input_token: inputToken, access_token: appToken });
  return data;
}

/** Single image post: photo appears in feed with caption */
export async function postSingleImage(pageId, pageToken, imageUrl, message) {
  const r = await graph(`${pageId}/photos`, { url: imageUrl, caption: message || "", access_token: pageToken }, "POST");
  return { id: r.post_id || r.id };
}

/** Multi-image post: upload unpublished photos, then one feed post with attached_media */
export async function postMultiImage(pageId, pageToken, imageUrls, message) {
  const uploads = await Promise.all(
    imageUrls.map((url) =>
      graph(`${pageId}/photos`, { url, published: "false", access_token: pageToken }, "POST"),
    ),
  );
  const params = { message: message || "", access_token: pageToken };
  uploads.forEach((u, i) => {
    params[`attached_media[${i}]`] = JSON.stringify({ media_fbid: u.id });
  });
  const r = await graph(`${pageId}/feed`, params, "POST");
  return { id: r.id };
}

/** Text-only post */
export async function postText(pageId, pageToken, message, link) {
  const params = { message, access_token: pageToken };
  if (link) params.link = link;
  const r = await graph(`${pageId}/feed`, params, "POST");
  return { id: r.id };
}

export async function publishToPage(pageId, pageToken, { message, imageUrls = [], link }) {
  if (imageUrls.length === 0) return postText(pageId, pageToken, message, link);
  if (imageUrls.length === 1) return postSingleImage(pageId, pageToken, imageUrls[0], message);
  return postMultiImage(pageId, pageToken, imageUrls, message);
}
