import { getStore } from "@netlify/blobs";
import webpush from "web-push";

export const devices = () => getStore({ name: "devices", consistency: "strong" });

export function setupPush(req) {
  const pub = process.env.VAPID_PUBLIC_KEY, priv = process.env.VAPID_PRIVATE_KEY;
  if (!pub || !priv) throw new Error("Push keys are not configured");
  const subject = process.env.URL || (req ? new URL(req.url).origin : "https://example.netlify.app");
  webpush.setVapidDetails(subject, pub, priv);
  return webpush;
}

export const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json" } });

const ID = /^[A-Za-z0-9_-]{8,64}$/;
export const validId = (s) => typeof s === "string" && ID.test(s);

/** Today's date and hour in an IANA time zone. */
export function localNow(tz, now = new Date()) {
  let parts;
  try {
    parts = new Intl.DateTimeFormat("en-GB", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", hourCycle: "h23" }).formatToParts(now);
  } catch { return localNow("UTC", now); }
  const g = (t) => +parts.find((p) => p.type === t).value;
  return { y: g("year"), m: g("month"), d: g("day"), hour: g("hour") };
}

const isLeap = (y) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
const occ = (p, y) => Date.UTC(y, p.m - 1, p.m === 2 && p.d === 29 && !isLeap(y) ? 28 : p.d);

/** Days from local "today" to the person's next birthday (0 = today). */
export function daysUntil(p, t) {
  const today = Date.UTC(t.y, t.m - 1, t.d);
  let o = occ(p, t.y);
  if (o < today) o = occ(p, t.y + 1);
  return Math.round((o - today) / 864e5);
}

/** The notifications a device should get today. */
export function notificationsFor(rec, t) {
  const ahead = rec.ahead || 3, out = [];
  for (const p of rec.people || []) {
    const n = daysUntil(p, t), first = String(p.name).trim().split(/\s+/)[0];
    const age = p.y ? t.y + (n > 0 && occ(p, t.y) < Date.UTC(t.y, t.m - 1, t.d) ? 1 : 0) - p.y : null;
    const turns = age && age > 0 && age < 130 ? ` They're turning ${age}.` : "";
    if (n === 0) out.push({ title: `It's ${p.name}'s birthday today 🎂`, body: `Tap to send ${first} your message before the day runs away.`, url: `/?p=${p.id}&pane=msg`, tag: `bd-${p.id}-0` });
    else if (n === 1 && ahead !== 1) out.push({ title: `${p.name}'s birthday is tomorrow`, body: `Got the gift? Have your message ready for the morning.${turns}`, url: `/?p=${p.id}&pane=gift`, tag: `bd-${p.id}-1` });
    else if (n === ahead) out.push({ title: `${p.name}'s birthday is in ${n} days 🎁`, body: `Now's the time to sort the gift. Tap for ideas.${turns}`, url: `/?p=${p.id}&pane=gift`, tag: `bd-${p.id}-${n}` });
  }
  return out;
}

export async function send(wp, sub, payload) {
  try {
    await wp.sendNotification(sub, JSON.stringify(payload), { TTL: 60 * 60 * 12, urgency: "high" });
    return "ok";
  } catch (e) {
    return e && (e.statusCode === 404 || e.statusCode === 410) ? "gone" : "error";
  }
}
