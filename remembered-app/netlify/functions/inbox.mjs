import { getStore } from "@netlify/blobs";
import { json, validId } from "../lib/shared.mjs";

// POST {id, token}: register this device's ask-link (first call) and collect new answers.
export default async (req) => {
  if (req.method !== "POST") return json({ error: "method" }, 405);
  let b; try { b = await req.json(); } catch { return json({ error: "bad json" }, 400); }
  if (!validId(b.id) || !validId(b.token)) return json({ error: "bad id" }, 400);
  const inbox = getStore({ name: "inbox", consistency: "strong" });
  const owner = await inbox.get("owner/" + b.id);
  if (owner && owner !== b.token) return json({ error: "forbidden" }, 403);
  if (!owner) await inbox.set("owner/" + b.id, b.token);
  const { blobs } = await inbox.list({ prefix: `ask/${b.id}/` });
  const items = [];
  for (const { key } of blobs) {
    const v = await inbox.get(key, { type: "json" });
    if (v) items.push(v);
    await inbox.delete(key);
  }
  return json({ items });
};

export const config = { path: "/api/inbox" };
