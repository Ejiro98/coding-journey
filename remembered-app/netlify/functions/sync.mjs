import { devices, json, validId } from "../lib/shared.mjs";

// POST: save this device's push subscription, time zone and birthday list.
// DELETE: forget this device (notifications off).
export default async (req) => {
  if (req.method !== "POST" && req.method !== "DELETE") return json({ error: "method" }, 405);
  const text = await req.text();
  if (text.length > 300_000) return json({ error: "too large" }, 413);
  let b; try { b = JSON.parse(text); } catch { return json({ error: "bad json" }, 400); }
  if (!validId(b.id) || !validId(b.token)) return json({ error: "bad id" }, 400);
  const store = devices(), key = "dev/" + b.id;
  const old = await store.get(key, { type: "json" });
  if (old && old.token !== b.token) return json({ error: "forbidden" }, 403);
  if (req.method === "DELETE") { await store.delete(key); return json({ ok: true, deleted: true }); }

  const sub = b.sub;
  if (!sub || typeof sub.endpoint !== "string" || !/^https:\/\//.test(sub.endpoint) || !sub.keys) return json({ error: "bad subscription" }, 400);
  const people = (Array.isArray(b.people) ? b.people : []).slice(0, 1000).filter((p) => p && validId(p.id) && +p.m >= 1 && +p.m <= 12 && +p.d >= 1 && +p.d <= 31)
    .map((p) => ({ id: p.id, name: String(p.name || "Someone").slice(0, 80), d: +p.d, m: +p.m, y: Number.isInteger(p.y) ? p.y : null }));
  const hour = Number.isInteger(b.hour) && b.hour >= 0 && b.hour <= 23 ? b.hour : 9;
  const ahead = [1, 2, 3, 5, 7].includes(b.ahead) ? b.ahead : 3;
  const tz = typeof b.tz === "string" && b.tz.length < 64 ? b.tz : "UTC";
  await store.setJSON(key, { token: b.token, sub: { endpoint: sub.endpoint, keys: { p256dh: String(sub.keys.p256dh), auth: String(sub.keys.auth) } }, tz, hour, ahead, people, lastSent: old?.lastSent || null, updated: new Date().toISOString() });
  return json({ ok: true, people: people.length });
};

export const config = { path: "/api/sync" };
