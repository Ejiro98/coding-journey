# Remembered: a birthday reminder app

A single-page app (`index.html`) that helps you remember the birthdays of the people who matter.

- **Upcoming:** the next birthday shown as a big calendar page, an alert for anyone within 3 days, and a "missed one?" nudge for birthdays in the last 10 days you didn't mark as wished.
- **People:** add people with their birthday (year optional), relationship, WhatsApp number, interests and notes.
- **From WhatsApp:** pick exported chats (`.txt` or `.zip`, many at once, group chats included). The app finds "happy birthday", "HBD", "happy born day" and similar wishes, works out who each wish was for, and suggests the date. A date seen in several years counts as a strong match. Chats are read in the browser only and are never uploaded.
- **Message ideas:** 3 ready-made texts per relationship, Copy, and "Send on WhatsApp", which opens the chat with the message typed. With Claude enabled, it can also write fresh messages in a chosen tone.
- **Gift ideas:** suggestions based on interests and relationship, with shop search links (UK, Nigeria, US). With Claude enabled, it gives budget-aware ideas. A gift log helps you avoid repeats.
- **Reminders:** exports `birthdays.ics`, with a yearly event per person, an alarm 3 days before at 9am and another at 8am on the day.

Fully automatic WhatsApp sending isn't possible from a personal account without breaking WhatsApp's rules, so the app uses a one-tap "Send on WhatsApp" link. The Reminders tab explains how to schedule a message with iMessage Send Later, Samsung Messages or Telegram.
