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

## Finding birthdays (the Find birthdays tab)
1. **Phone contacts:** export your contacts as a `.vcf` file (iPhone: Contacts, then Lists, then hold All Contacts, then Export; Android: Contacts, then Export to file; or contacts.google.com, then Export, then vCard) and pick it. It brings in every contact with a saved birthday, plus their mobile number. A birthday calendar `.ics` file works too.
2. **WhatsApp chats:** finds the days when "happy birthday" was said.
   - **All chats at once (iPhone):** pick WhatsApp's `ChatStorage.sqlite` from an unencrypted computer backup of the iPhone (file `7c/7c7fba66680ef796b916b067077cc246adacf01d` in the backup folder), or from the WhatsApp Mac app's group container. It is read in the browser with sql.js, and only birthday and thank-you messages are queried. Group senders come from ZWAGROUPMEMBER and push names, and phone numbers come from the chat IDs.
   - **One chat at a time:** exported `.txt` or `.zip` chats (iPhone and Android).
3. **Ask them:** a link like `/ask.html?to=<device>&from=<your name>` where friends type in their own birthday. It shows up in the app for you to add, with a notification if notifications are on.
4. **Other places:** tips for Facebook, Snapchat, LinkedIn, Google Calendar and so on.

On Android, the add-person form also has **Fill in from my contacts** to pick a name and number. Browsers don't give access to the birthdays saved in contacts, which is why step 1 uses an exported file.

## How it works
- `public/`: the app (`index.html`), service worker (`sw.js`: offline use, shows pushes, opens the right person on tap), manifest and icons.
- `netlify/functions/sync.mjs` (`POST/DELETE /api/sync`): saves a device's push subscription, time zone, settings and the people list (name, day, month, birth year) in Netlify Blobs. Each device has a random id and token, so only that device can change its record.
- `netlify/functions/ask.mjs` (`POST /api/ask`) and `inbox.mjs` (`POST /api/inbox`): friends' answers from the ask link are kept in Netlify Blobs until the owner's device collects them. Only the device holding the token can read them.
- `netlify/functions/test.mjs` (`POST /api/test`): sends a test notification.
- `netlify/functions/notify.mjs` (runs hourly): for every device whose local time has reached its chosen hour and that hasn't been checked today, sends that day's notifications. Devices whose subscription has expired are removed.
- `netlify/lib/shared.mjs`: date logic (Feb 29 birthdays fall on Feb 28 in other years), message text, push sending.

Push keys are Netlify environment variables (`VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`). The public key is also in `public/index.html`. The private key is never committed.

## Deploy
```
npm install
netlify deploy --prod --dir public --functions netlify/functions --no-build
```
