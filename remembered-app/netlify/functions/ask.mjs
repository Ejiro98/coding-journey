import { getStore } from "@netlify/blobs";
import { json, validId, devices, setupPush, send } from "../lib/shared.mjs";

// POST {to, name, d, m, y?}: a friend submits their own birthday to someone's list.
export default async (req) => {
  if (req.method !== "POST") return json({ error: "method" }, 405);
  let b; try { b = await req.json(); } catch { return json({ error: "bad json" }, 400); }
  const name = typeof b.name === "string" ? b.name.trim().slice(0, 60) : "";
  const d = +b.d, m = +b.m, y = Number.isInteger(b.y) && b.y > 1900 && b.y <= new Date().getFullYear() ? b.y : null;
  if (!validId(b.to) || !name || !(m >= 1 && m <= 12) || !(d >= 1 && d <= new Date(2024, m, 0).getDate())) return json({ error: "invalid" }, 400);
  const inbox = getStore({ name: "inbox", consistency: "strong" });
  if (!(await inbox.get("owner/" + b.to))) return json({ error: "no such list" }, 404);
  const { blobs } = await inbox.list({ prefix: `ask/${b.to}/` });
  if (blobs.length >= 100) return json({ error: "inbox full" }, 429);
  await inbox.setJSON(`ask/${b.to}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, { name, d, m, y, at: new Date().toISOString() });
  // Let the owner know straight away if they have notifications on.
  try {
    const rec = await devices().get("dev/" + b.to, { type: "json" });
    if (rec) await send(setupPush(req), rec.sub, { title: `${name} sent you their birthday 🎂`, body: "Tap to add it to your list.", url: "/#upcoming", tag: "ask" });
  } catch {}
  return json({ ok: true });
};

export const config = { path: "/api/ask" };
