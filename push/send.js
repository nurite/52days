// Sends a reminder push to every phone listed in subscriptions.json.
// The app itself decides whether to show it (it stays quiet once today is marked done).
const webpush = require('web-push');
const subs = require('./subscriptions.json');

webpush.setVapidDetails(
  'https://github.com/nurite/52days',
  'BKnX3UFAZ_Kt5zmRH8xwvvedM1X08T8dxzpQ_g6rRTw0d_mYXHdAggKjECNj2gCnvMMXNcJB_IFNUrCY9jre5Z8',
  process.env.VAPID_PRIVATE_KEY
);

const hour = Number(new Intl.DateTimeFormat('en-GB', { hour: 'numeric', hour12: false, timeZone: 'Asia/Jerusalem' }).format(new Date()));
const slot = hour < 11 ? 9 : hour < 15 ? 12 : 18;

(async () => {
  if (!subs.length) return console.log('No phones connected yet.');
  for (const sub of subs) {
    try {
      await webpush.sendNotification(sub, JSON.stringify(process.env.TEST ? { test: true } : { h: slot }), { TTL: 3 * 3600 });
      console.log('Sent', slot, sub.endpoint.slice(0, 40));
    } catch (e) {
      console.log('Failed', e.statusCode, e.body);
      process.exitCode = 1;
    }
  }
})();
