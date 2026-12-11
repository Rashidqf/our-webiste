import { Fragment, useCallback, useEffect, useState } from "react";
import { useRouter } from "next/router";
import SeoHead from "../../../components/seo/SeoHead";

const S = {
  wrap: { maxWidth: 1100, margin: "0 auto", padding: "32px 20px", fontFamily: "system-ui, sans-serif", color: "#111" },
  card: { background: "#fff", border: "1px solid #e5e7eb", borderRadius: 12, padding: 20, marginBottom: 20 },
  row: { display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" },
  btn: { background: "#1877f2", color: "#fff", border: 0, borderRadius: 8, padding: "10px 18px", fontWeight: 600, cursor: "pointer" },
  ghost: { background: "#f3f4f6", color: "#111", border: 0, borderRadius: 8, padding: "8px 14px", cursor: "pointer" },
  input: { width: "100%", padding: 10, borderRadius: 8, border: "1px solid #d1d5db", fontSize: 14 },
  page: (on) => ({ display: "flex", alignItems: "center", gap: 10, padding: 10, borderRadius: 10, border: `2px solid ${on ? "#1877f2" : "#e5e7eb"}`, cursor: "pointer", minWidth: 240, background: on ? "#eff6ff" : "#fff" }),
  ok: { color: "#15803d" },
  err: { color: "#b91c1c" },
  muted: { color: "#6b7280", fontSize: 13 },
};

async function api(path, opts = {}) {
  const res = await fetch(path, { headers: { "Content-Type": "application/json" }, ...opts });
  const json = await res.json().catch(() => ({}));
  if (!res.ok && !json.results) throw new Error(json.error || `HTTP ${res.status}`);
  return json;
}

export default function SocialPublisher() {
  const router = useRouter();
  const [pages, setPages] = useState([]);
  const [selected, setSelected] = useState([]);
  const [message, setMessage] = useState("");
  const [images, setImages] = useState("");
  const [link, setLink] = useState("");
  const [busy, setBusy] = useState(false);
  const [results, setResults] = useState(null);
  const [notice, setNotice] = useState("");
  const [health, setHealth] = useState(null);
  const [syncToken, setSyncToken] = useState("");

  const load = useCallback(async () => {
    try {
      const { pages } = await api("/api/facebook/pages");
      setPages(pages);
    } catch (e) {
      setNotice(`Could not load Pages: ${e.message}`);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    const { connected, total, error } = router.query;
    if (connected) setNotice(`Connected ${connected} of ${total} Pages.`);
    if (error) setNotice(`Facebook error: ${error}`);
  }, [router.query]);

  const imageList = images.split(/\s+/).map((s) => s.trim()).filter(Boolean);
  const enabledPages = pages.filter((p) => p.enabled);
  const toggle = (id) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  const publish = async () => {
    if (!selected.length) return setNotice("Select at least one Page.");
    if (!message && !imageList.length) return setNotice("Add a caption or at least one image URL.");
    const kind = imageList.length > 1 ? `${imageList.length}-image post` : imageList.length ? "single-image post" : "text post";
    if (!window.confirm(`Publish a ${kind} to ${selected.length} Page(s)? This goes live immediately.`)) return;
    setBusy(true);
    setResults(null);
    try {
      const r = await api("/api/facebook/publish", {
        method: "POST",
        body: JSON.stringify({ pageIds: selected, message, imageUrls: imageList, link: link || undefined }),
      });
      setResults(r);
      load();
    } catch (e) {
      setNotice(e.message);
    } finally {
      setBusy(false);
    }
  };

  const sync = async () => {
    if (!syncToken.trim()) return;
    setBusy(true);
    try {
      const r = await api("/api/facebook/sync", { method: "POST", body: JSON.stringify({ userToken: syncToken.trim() }) });
      setNotice(`Imported ${r.saved} of ${r.total} Pages.`);
      setSyncToken("");
      load();
    } catch (e) {
      setNotice(e.message);
    } finally {
      setBusy(false);
    }
  };

  const toggleEnabled = async (p) => {
    await api("/api/facebook/pages", { method: "PATCH", body: JSON.stringify({ pageId: p.pageId, enabled: !p.enabled }) });
    setSelected((s) => s.filter((x) => x !== p.pageId));
    load();
  };

  const checkHealth = async () => {
    setHealth("loading");
    try {
      setHealth((await api("/api/facebook/health")).pages);
    } catch (e) {
      setHealth([{ name: "Error", error: e.message }]);
    }
  };

  return (
    <Fragment>
      <SeoHead title="Social Publisher | Ryzonix Internal" description="Internal Facebook Page publisher" noindex />
      <div style={{ background: "#f9fafb", minHeight: "100vh" }}>
        <div style={S.wrap}>
          <div style={{ ...S.row, justifyContent: "space-between", marginBottom: 20 }}>
            <h1 style={{ fontSize: 26, margin: 0 }}>Ryzonix Social Publisher</h1>
            <div style={S.row}>
              <a href="/api/facebook/login" style={{ ...S.btn, textDecoration: "none" }}>Connect Facebook Pages</a>
              <button style={S.ghost} onClick={checkHealth}>Check tokens</button>
            </div>
          </div>

          {notice && (
            <div style={{ ...S.card, padding: 12 }}>
              {notice} <button style={{ ...S.ghost, marginLeft: 8 }} onClick={() => setNotice("")}>×</button>
            </div>
          )}

          <div style={S.card}>
            <div style={{ ...S.row, justifyContent: "space-between" }}>
              <h2 style={{ fontSize: 18, margin: 0 }}>1. Choose Pages ({selected.length}/{enabledPages.length})</h2>
              <div style={S.row}>
                <button style={S.ghost} onClick={() => setSelected(enabledPages.map((p) => p.pageId))}>Select all</button>
                <button style={S.ghost} onClick={() => setSelected([])}>Clear</button>
              </div>
            </div>
            <div style={{ ...S.row, marginTop: 14 }}>
              {pages.length === 0 && <p style={S.muted}>No Pages yet. Click “Connect Facebook Pages” or import a token below.</p>}
              {pages.map((p) => (
                <div key={p.pageId} style={{ ...S.page(selected.includes(p.pageId)), opacity: p.enabled ? 1 : 0.5 }}
                  onClick={() => p.enabled && toggle(p.pageId)}>
                  {p.pictureUrl && <img src={p.pictureUrl} alt="" width={36} height={36} style={{ borderRadius: "50%" }} />}
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600 }}>{p.name}</div>
                    <div style={S.muted}>{p.pageId}{p.lastError ? " · last post failed" : ""}</div>
                  </div>
                  <button style={{ ...S.ghost, padding: "4px 8px", fontSize: 12 }}
                    onClick={(e) => { e.stopPropagation(); toggleEnabled(p); }}>
                    {p.enabled ? "Disable" : "Enable"}
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div style={S.card}>
            <h2 style={{ fontSize: 18, marginTop: 0 }}>2. Compose</h2>
            <label style={S.muted}>Caption</label>
            <textarea style={{ ...S.input, minHeight: 120, marginBottom: 12 }} value={message} onChange={(e) => setMessage(e.target.value)} />
            <label style={S.muted}>Image URLs — one per line (public https URLs or /images/... paths on this site). 1 = single image, 2–10 = multi-image post.</label>
            <textarea style={{ ...S.input, minHeight: 90, marginBottom: 12, fontFamily: "monospace" }} value={images} onChange={(e) => setImages(e.target.value)} />
            {imageList.length > 0 && (
              <div style={{ ...S.row, marginBottom: 12 }}>
                {imageList.map((u) => <img key={u} src={u} alt="" style={{ width: 90, height: 90, objectFit: "cover", borderRadius: 8, border: "1px solid #e5e7eb" }} />)}
              </div>
            )}
            <label style={S.muted}>Link (optional, text posts only)</label>
            <input style={{ ...S.input, marginBottom: 16 }} value={link} onChange={(e) => setLink(e.target.value)} />
            <button style={{ ...S.btn, opacity: busy ? 0.6 : 1 }} disabled={busy} onClick={publish}>
              {busy ? "Publishing…" : `Publish to ${selected.length} Page(s)`}
            </button>
          </div>

          {results && (
            <div style={S.card}>
              <h2 style={{ fontSize: 18, marginTop: 0 }}>Results: {results.published} published, {results.failed} failed</h2>
              {results.results.map((r) => (
                <div key={r.pageId} style={r.ok ? S.ok : S.err}>
                  {r.ok ? "✓" : "✗"} {r.name} — {r.ok
                    ? <a href={`https://facebook.com/${r.postId}`} target="_blank" rel="noreferrer">{r.postId}</a>
                    : r.error}
                </div>
              ))}
            </div>
          )}

          {health && (
            <div style={S.card}>
              <h2 style={{ fontSize: 18, marginTop: 0 }}>Token health</h2>
              {health === "loading" ? "Checking…" : health.map((h) => (
                <div key={h.pageId || h.name} style={h.valid ? S.ok : S.err}>
                  {h.valid ? "✓" : "✗"} {h.name} — {h.error || `expires: ${h.expiresAt}, data access until ${h.dataAccessExpiresAt?.slice(0, 10)}, publish: ${h.canPublish ? "yes" : "no"}`}
                </div>
              ))}
            </div>
          )}

          <div style={S.card}>
            <h2 style={{ fontSize: 18, marginTop: 0 }}>Import from token (one-off)</h2>
            <p style={S.muted}>Paste a user token from the Access Token Debugger. It is exchanged server-side; only encrypted Page tokens are stored.</p>
            <div style={S.row}>
              <input type="password" autoComplete="off" style={{ ...S.input, flex: 1 }} value={syncToken} onChange={(e) => setSyncToken(e.target.value)} placeholder="EAA…" />
              <button style={S.ghost} disabled={busy} onClick={sync}>Import Pages</button>
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
}
