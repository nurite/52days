# 52 Days

A tiny web app that keeps you on one daily task for 52 days, with push reminders
at 9:00, 12:00 and 18:00 (Israel time) until you mark the day done.

- App: `index.html`, `messages.js`, `sw.js` (served by GitHub Pages)
- Reminders: `.github/workflows/reminders.yml` runs `push/send.js` on a schedule and
  pushes to every phone in `push/subscriptions.json`. The app stays silent once today is done.

One-time setup: enable GitHub Pages (Settings → Pages → deploy from this branch, root)
and add the repo secret `VAPID_PRIVATE_KEY`.
