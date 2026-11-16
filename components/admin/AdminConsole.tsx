"use client";
/* eslint-disable @next/next/no-img-element -- Neon Object Storage is a user-configured remote endpoint and bypasses Next's image optimizer. */

import { FormEvent, useCallback, useEffect, useState } from "react";

const modules = [
  ["overview", "Dashboard"], ["about", "About Studio"], ["expertise", "Expertise"], ["service", "Services"],
  ["award", "Awards & Recognition"], ["project", "Completed Projects"], ["founder", "Founder Profile"],
  ["media", "Media Library"],
] as const;
type Module = (typeof modules)[number][0];
type Item = { id: string; type: string; slug: string; title: string; description: string; data: Record<string, unknown>; imageKey: string | null; displayOrder: number; isPublished: boolean; updatedAt?: string };
type Asset = { id: string; label: string; fileName: string; contentType: string; sizeBytes: number; width: number | null; height: number | null; storageKey: string; url: string };
type Draft = Omit<Item, "id" | "type" | "updatedAt">;
const emptyDraft = (): Draft => ({ slug: "", title: "", description: "", data: {}, imageKey: null, displayOrder: 0, isPublished: false });

function ProjectGalleryPanel({ assets, selected, onToggle }: { assets: Asset[]; selected: string[]; onToggle: (id: string) => void }) {
  return <section className="cms-panel cms-gallery-panel"><h2>Project photographs</h2><p>Select additional images for this project. Set the cover image in the Image field above.</p><div className="cms-gallery-grid">{assets.map((asset) => <label key={asset.id}><input type="checkbox" checked={selected.includes(asset.id)} onChange={() => onToggle(asset.id)} /><img src={asset.url} alt="" /><span>{asset.label}</span></label>)}</div></section>;
}

export function AdminConsole({ authenticated: initialAuth }: { authenticated: boolean }) {
  const [authenticated, setAuthenticated] = useState(initialAuth);
  const [active, setActive] = useState<Module>("overview");
  const [items, setItems] = useState<Item[]>([]);
  const [assets, setAssets] = useState<Asset[]>([]);
  const [galleryIds, setGalleryIds] = useState<string[]>([]);
  const [editing, setEditing] = useState<Item | null>(null);
  const [draft, setDraft] = useState<Draft>(emptyDraft());
  const [dataText, setDataText] = useState("{}");
  const [email, setEmail] = useState("mubashshirk7666@gmail.com");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    if (!authenticated) return;
    try {
      const [contentResponse, mediaResponse] = await Promise.all([fetch("/api/admin/content", { cache: "no-store" }), fetch("/api/admin/media", { cache: "no-store", headers: { "cache-control": "no-cache" } })]);
      if (contentResponse.status === 401 || mediaResponse.status === 401) { setAuthenticated(false); return; }
      if (!contentResponse.ok || !mediaResponse.ok) throw new Error("Unable to load saved content or media.");
      const content = await contentResponse.json();
      const media = await mediaResponse.json();
      setItems(content.items ?? []);
      setAssets(media.items ?? []);
    } catch { setError("Could not load saved content. Check the database connection and retry."); }
    finally { setBusy(false); }
  }, [authenticated]);

  const refreshMedia = useCallback(async () => {
    const response = await fetch(`/api/admin/media?refresh=${Date.now()}`, { cache: "no-store", headers: { "cache-control": "no-cache" } });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Unable to refresh the media library.");
    const latestAssets = (result.items ?? []) as Asset[];
    setAssets(latestAssets);
    return latestAssets;
  }, []);

  useEffect(() => { const timer = window.setTimeout(() => { void load(); }, 0); return () => window.clearTimeout(timer); }, [load]);

  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError("");
    try {
      const response = await fetch("/api/admin/auth/login", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email, password }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Unable to sign in.");
      setPassword(""); setAuthenticated(true); setMessage("Signed in securely.");
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Unable to sign in."); }
    finally { setBusy(false); }
  }

  async function logout() {
    await fetch("/api/admin/auth/logout", { method: "POST" });
    setAuthenticated(false); setItems([]); setAssets([]); setMessage("You have been signed out.");
  }

  function newItem() { setEditing(null); setDraft(emptyDraft()); setDataText("{}"); setGalleryIds([]); setError(""); }
  function editItem(item: Item) { setEditing(item); setDraft({ slug: item.slug, title: item.title, description: item.description, data: item.data ?? {}, imageKey: item.imageKey, displayOrder: item.displayOrder, isPublished: item.isPublished }); setDataText(JSON.stringify(item.data ?? {}, null, 2)); setGalleryIds(Array.isArray(item.data.galleryMediaIds) ? item.data.galleryMediaIds.filter((id): id is string => typeof id === "string") : []); setError(""); }

  async function saveItem(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError("");
    let data: Record<string, unknown>;
    try { data = JSON.parse(dataText); if (!data || Array.isArray(data) || typeof data !== "object") throw new Error(); }
    catch { setError("Additional fields must be a valid JSON object."); setBusy(false); return; }
    if (active === "project") data.galleryMediaIds = galleryIds;
    const type = active === "service" ? "expertise" : active;
    const payload = { ...draft, data };
    try {
      const response = await fetch("/api/admin/content", { method: editing ? "PATCH" : "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(editing ? { id: editing.id, item: payload } : { ...payload, type }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Unable to save content.");
      setEditing(null); setMessage("Changes saved."); await load();
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Unable to save content."); }
    finally { setBusy(false); }
  }

  async function deleteItem(item: Item) {
    if (!window.confirm(`Delete “${item.title}”? This cannot be undone.`)) return;
    const response = await fetch("/api/admin/content", { method: "DELETE", headers: { "content-type": "application/json" }, body: JSON.stringify({ id: item.id }) });
    const result = await response.json();
    if (!response.ok) setError(result.error || "Unable to delete content."); else { setMessage("Content deleted."); await load(); }
  }

  async function move(item: Item, change: -1 | 1) {
    if (item.type === "homepage_section") return;
    const sameType = items.filter((entry) => entry.type === item.type).sort((a, b) => a.displayOrder - b.displayOrder);
    const index = sameType.findIndex((entry) => entry.id === item.id);
    const neighbor = sameType[index + change]; if (!neighbor) return;
    await Promise.all([
      fetch("/api/admin/content", { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ id: item.id, item: { displayOrder: neighbor.displayOrder } }) }),
      fetch("/api/admin/content", { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ id: neighbor.id, item: { displayOrder: item.displayOrder } }) }),
    ]);
    await load();
  }

  async function upload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); const form = event.currentTarget; const data = new FormData(form); setBusy(true); setError("");
    try {
      const response = await fetch("/api/admin/media", { method: "POST", body: data });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Upload failed.");
      const uploadedAsset = result.item as Asset;
      if (!uploadedAsset?.id || !uploadedAsset.storageKey || !uploadedAsset.url) throw new Error("Upload succeeded, but the media record was not returned. Refresh the library to verify it.");
      setAssets((current) => [uploadedAsset, ...current.filter((asset) => asset.id !== uploadedAsset.id)]);
      await refreshMedia();
      setMessage("Image uploaded and is ready to select.");
      form.reset();
    }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Upload failed."); }
    finally { setBusy(false); }
  }

  async function deleteAsset(asset: Asset) {
    if (!window.confirm(`Delete ${asset.label}?`)) return;
    const response = await fetch("/api/admin/media", { method: "DELETE", headers: { "content-type": "application/json" }, body: JSON.stringify({ id: asset.id }) });
    const result = await response.json(); if (!response.ok) setError(result.error || "Unable to remove image."); else { setAssets((current) => current.filter((item) => item.id !== asset.id)); setMessage("Image deleted."); await refreshMedia(); }
  }

  if (!authenticated) return <main className="cms-login-page"><form className="cms-login-card" onSubmit={login}>
    <p className="cms-kicker">ARCH DESIGN STUDIO · PRIVATE</p><h1>Studio Admin</h1><p>Sign in to manage the website content.</p>
    <label>Email<input type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} required /></label>
    <label>Password<input type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required /></label>
    {error && <p className="cms-error" role="alert">{error}</p>}<button className="cms-primary" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
  </form></main>;

  const collection = active === "service" ? "expertise" : active;
  const visibleItems = items.filter((item) => item.type === collection);
  const counts = { project: items.filter((item) => item.type === "project").length, published: items.filter((item) => item.type === "project" && item.isPublished).length, service: items.filter((item) => item.type === "expertise").length, award: items.filter((item) => item.type === "award").length, homepage_section: items.filter((item) => item.type === "homepage_section").length, media: assets.length };

  return <main className="cms-shell">
    <aside className="cms-sidebar"><div className="cms-brand">ARCH <span>DESIGN STUDIO</span><small>CONTENT MANAGEMENT</small></div><nav aria-label="Admin modules">{modules.map(([id, label]) => <button key={id} className={active === id ? "is-active" : ""} onClick={() => { setActive(id); setEditing(null); setError(""); }}>{label}</button>)}</nav><button className="cms-logout" onClick={logout}>Sign out</button></aside>
    <section className="cms-main"><header className="cms-topbar"><div><p className="cms-kicker">PRIVATE WORKSPACE</p><h1>{modules.find(([id]) => id === active)?.[1]}</h1></div><a href="/" target="_blank" rel="noreferrer">View website ↗</a></header>
      {(message || error) && <p className={error ? "cms-error cms-notice" : "cms-success cms-notice"} role="status">{error || message}<button onClick={() => { setError(""); setMessage(""); }} aria-label="Dismiss message">×</button></p>}
      {active === "overview" ? <>
        <div className="cms-stat-grid">{[["Total Projects", counts.project], ["Published Projects", counts.published], ["Total Services", counts.service], ["Total Awards", counts.award], ["Homepage Sections", counts.homepage_section], ["Media Assets", counts.media]].map(([label, value]) => <article key={label}><span>{label}</span><strong>{value}</strong></article>)}</div>
        <div className="cms-overview-grid"><section className="cms-panel"><h2>Recently updated content</h2>{items.slice().sort((a, b) => (b.updatedAt || "").localeCompare(a.updatedAt || "")).slice(0, 6).map((item) => <p key={item.id}><span>{item.title}</span><small>{item.type.replaceAll("_", " ")}</small></p>)}</section><section className="cms-panel"><h2>Quick actions</h2><div className="cms-quick-actions"><button onClick={() => { setActive("project"); newItem(); }}>Add a project</button><button onClick={() => { setActive("award"); newItem(); }}>Add an award</button><button onClick={() => setActive("media")}>Upload media</button></div><p>Published changes are reflected in connected public sections.</p></section></div>
      </> : active === "media" ? <section className="cms-panel"><div className="cms-panel-title"><div><h2>Media Library</h2><p>Images stored in the branch-scoped Neon Object Storage bucket.</p></div></div><form className="cms-upload" onSubmit={upload}><label>Choose image<input name="file" type="file" accept="image/jpeg,image/png,image/webp,image/avif" required /></label><button className="cms-primary" disabled={busy}>Upload image</button><span>JPEG, PNG, WebP or AVIF · maximum 10 MB</span></form><div className="cms-media-grid">{assets.map((asset) => <article key={asset.id}><img src={asset.url} alt={asset.label} /><div><strong>{asset.label}</strong><small>{asset.width ?? "—"} × {asset.height ?? "—"} · {(asset.sizeBytes / 1024).toFixed(0)} KB</small><button onClick={() => deleteAsset(asset)}>Delete</button></div></article>)}</div></section> : <div className="cms-content-grid"><section className="cms-panel"><div className="cms-panel-title"><div><h2>{modules.find(([id]) => id === active)?.[1]} content</h2><p>{visibleItems.length} records · choose an item to edit</p></div><button className="cms-primary" onClick={newItem}>Add new</button></div><div className="cms-item-list">{visibleItems.map((item, index) => <article className="cms-item" key={item.id}><button className="cms-item-select" onClick={() => editItem(item)}><strong>{item.title}</strong><small>{item.slug} · {item.isPublished ? "Published" : "Draft"}</small></button><div className="cms-item-actions"><button onClick={() => move(item, -1)} disabled={index === 0} aria-label="Move up">↑</button><button onClick={() => move(item, 1)} disabled={index === visibleItems.length - 1} aria-label="Move down">↓</button><button onClick={() => deleteItem(item)} aria-label={`Delete ${item.title}`}>×</button></div></article>)}{visibleItems.length === 0 && <p>No records yet. Add one to get started.</p>}</div></section>
        <section className="cms-panel"><h2>{editing ? "Edit content" : "New content"}</h2><form className="cms-editor" onSubmit={saveItem}>
          <label>Title<input value={draft.title} onChange={(event) => setDraft({ ...draft, title: event.target.value })} required /></label>
          <label>Slug<input value={draft.slug} onChange={(event) => setDraft({ ...draft, slug: event.target.value.toLowerCase().replace(/[^a-z0-9-]+/g, "-") })} required /></label>
          <label>Description<textarea rows={4} value={draft.description} onChange={(event) => setDraft({ ...draft, description: event.target.value })} /></label>
          <label>Image<select value={draft.imageKey ?? ""} onChange={(event) => setDraft({ ...draft, imageKey: event.target.value || null })}><option value="">No image selected</option>{assets.map((asset) => <option key={asset.id} value={asset.storageKey}>{asset.label}</option>)}</select></label>
          {draft.imageKey && <div className="cms-selected-image"><img src={assets.find((asset) => asset.storageKey === draft.imageKey)?.url ?? draft.imageKey} alt={draft.title ? `Selected image for ${draft.title}` : "Selected content image"} /><button type="button" onClick={() => setDraft({ ...draft, imageKey: null })}>Remove selected image</button></div>}
          <label>Display order<input type="number" min="0" value={draft.displayOrder} onChange={(event) => setDraft({ ...draft, displayOrder: Number(event.target.value) })} /></label>
          <label>Additional fields (JSON)<textarea className="cms-json" rows={10} value={dataText} onChange={(event) => setDataText(event.target.value)} spellCheck={false} /></label>
          <label className="cms-checkbox"><input type="checkbox" checked={draft.isPublished} onChange={(event) => setDraft({ ...draft, isPublished: event.target.checked })} /> Published on the public site</label>
          <div className="cms-form-actions"><button type="button" onClick={newItem}>Cancel</button><button className="cms-primary" disabled={busy}>{busy ? "Saving…" : editing ? "Save Changes" : "Save Content"}</button></div>
        </form></section></div>}
      {active === "project" && <ProjectGalleryPanel assets={assets} selected={galleryIds} onToggle={(id) => setGalleryIds((current) => current.includes(id) ? current.filter((assetId) => assetId !== id) : [...current, id])} />}
    </section>
  </main>;
}
