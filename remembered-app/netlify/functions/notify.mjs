import { devices, setupPush, send, localNow, notificationsFor } from "../lib/shared.mjs";

// Runs every hour. For each device whose local time has reached its chosen hour
// and that hasn't been checked today, send that day's birthday notifications.
export default async (req) => {
  const store = devices(), wp = setupPush(null), now = new Date();
  const { blobs } = await store.list({ prefix: "dev/" });
  let checked = 0, sent = 0, removed = 0;
  for (const { key } of blobs) {
    const rec = await store.get(key, { type: "json" });
    if (!rec) continue;
    const t = localNow(rec.tz, now), stamp = `${t.y}-${t.m}-${t.d}`;
    if (t.hour < rec.hour || rec.lastSent === stamp) continue;
    checked++;
    let gone = false;
    for (const n of notificationsFor(rec, t)) {
      const r = await send(wp, rec.sub, n);
      if (r === "ok") sent++;
      if (r === "gone") { gone = true; break; }
    }
    if (gone) { await store.delete(key); removed++; continue; }
    await store.setJSON(key, { ...rec, lastSent: stamp });
  }
  console.log(JSON.stringify({ devices: blobs.length, checked, sent, removed }));
};

export const config = { schedule: "@hourly" };
