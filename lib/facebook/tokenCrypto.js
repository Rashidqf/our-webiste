/**
 * AES-256-GCM encryption for Page access tokens stored in MongoDB.
 * Env: FB_TOKEN_ENC_KEY (any long random string; hashed to 32 bytes)
 */
import crypto from "crypto";

function key() {
  const raw = process.env.FB_TOKEN_ENC_KEY;
  if (!raw) throw new Error("FB_TOKEN_ENC_KEY is not set");
  return crypto.createHash("sha256").update(raw).digest();
}

export function encryptToken(plain) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", key(), iv);
  const enc = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return [iv, tag, enc].map((b) => b.toString("base64")).join(".");
}

export function decryptToken(stored) {
  const [iv, tag, enc] = stored.split(".").map((s) => Buffer.from(s, "base64"));
  const decipher = crypto.createDecipheriv("aes-256-gcm", key(), iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(enc), decipher.final()]).toString("utf8");
}
