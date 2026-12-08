# Remembered: phone app with birthday notifications

Live at **https://remembered-birthdays.netlify.app**. Open it on your phone and add it to your home screen.

An installable web app (PWA) for iPhone and Android, with push notifications sent by a small Netlify backend.

## Install on your phone
- **iPhone (iOS 16.4 or later):** open the link in **Safari**, tap Share, then **Add to Home Screen**. Open Remembered from the home screen, go to Reminders, tap **Turn on notifications**, then tap **Allow**.
- **Android:** open the link in **Chrome**, tap **Install** (or ⋮, then Add to Home screen), then turn on notifications in Reminders.

## What you get notified about
At the time of day you choose (default 9am in your own time zone):
- **N days before** (default 3): "Chidi's birthday is in 3 days 🎁". Tapping it opens gift ideas.
- **The day before:** "Chidi's birthday is tomorrow".
- **On the day:** "It's Chidi's birthday today 🎂". Tapping it opens message ideas with Send on WhatsApp.

## How it works
- `public/`: the app (`index.html`), service worker (`sw.js`: offline use, shows pushes, opens the right person on tap), manifest and icons.
- `netlify/functions/sync.mjs` (`POST/DELETE /api/sync`): saves a device's push subscription, time zone, settings and the people list (name, day, month, birth year) in Netlify Blobs. Each device has a random id and token, so only that device can change its record.
- `netlify/functions/test.mjs` (`POST /api/test`): sends a test notification.
- `netlify/functions/notify.mjs` (runs hourly): for every device whose local time has reached its chosen hour and that hasn't been checked today, sends that day's notifications. Devices whose subscription has expired are removed.
- `netlify/lib/shared.mjs`: date logic (Feb 29 birthdays fall on Feb 28 in other years), message text, push sending.

Push keys are Netlify environment variables (`VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`). The public key is also in `public/index.html`. The private key is never committed.

## Deploy
```
npm install
netlify deploy --prod --dir public --functions netlify/functions --no-build
```
