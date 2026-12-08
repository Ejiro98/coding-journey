import { devices, json, validId, setupPush, send, localNow, daysUntil } from "../lib/shared.mjs";

// POST {id, token}: send a test notification to this device now.
export default async (req) => {
  if (req.method !== "POST") return json({ error: "method" }, 405);
  let b; try { b = await req.json(); } catch { return json({ error: "bad json" }, 400); }
  if (!validId(b.id) || !validId(b.token)) return json({ error: "bad id" }, 400);
  const rec = await devices().get("dev/" + b.id, { type: "json" });
  if (!rec || rec.token !== b.token) return json({ error: "not found" }, 404);
  const t = localNow(rec.tz), next = (rec.people || []).map((p) => ({ p, n: daysUntil(p, t) })).sort((a, b) => a.n - b.n)[0];
  const body = next ? `Next up: ${next.p.name}, ${next.n === 0 ? "today" : next.n === 1 ? "tomorrow" : "in " + next.n + " days"}. You'll get a nudge ${rec.ahead} days before at ${String(rec.hour).padStart(2, "0")}:00.` : "Add some people and you'll get a nudge before each birthday.";
  const r = await send(setupPush(req), rec.sub, { title: "Reminders are on ✓", body, url: next ? `/?p=${next.p.id}&pane=msg` : "/", tag: "test" });
  if (r === "gone") await devices().delete("dev/" + b.id);
  return json({ ok: r === "ok", result: r }, r === "ok" ? 200 : 502);
};

export const config = { path: "/api/test" };
