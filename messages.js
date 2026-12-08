// Shared by the page and the service worker
const TOTAL = 52;
const PENDING = [
  "Today is a fresh chance. Just start, the first minute is the hardest.",
  "You don't need to be perfect, you just need to show up.",
  "Small steps every day add up to big change.",
  "Future you is going to be so grateful for this.",
  "Do it now, and enjoy the rest of the day knowing it's done.",
  "You've already proven you can do this. One more day.",
  "Motivation follows action. Begin, and the energy will come.",
  "This is how habits are built: one ordinary day at a time.",
];
const LATE = [
  "There's still time today. Don't break the chain! 🔗",
  "Evening check-in: a little effort now, a proud feeling later.",
  "The day isn't over yet. You can still make it count.",
];
const FINISHED = [
  "Done! You kept your promise to yourself today. 🌟",
  "Another day in the bag. You should be proud. 💪",
  "That's how it's done. See you tomorrow!",
  "Consistency looks good on you. ✨",
  "One more brick in the wall you're building. Rest well.",
  "You showed up. That's everything. 🎉",
];
function milestone(n) {
  return {
    1: "Day 1, the most important day. Let's go! 🚀",
    7: "One full week! Your new habit is taking root. 🌱",
    14: "Two weeks strong. You're doing what most people only talk about.",
    26: "Halfway there! 26 days down, 26 to go. 🏔️",
    40: "Day 40, the finish line is in sight. Keep going!",
    50: "Only 2 days left. You're almost there!",
    52: "DAY 52! The last one. Finish strong! 🏆",
  }[n] || null;
}
const pick = (arr, n) => arr[((n % arr.length) + arr.length) % arr.length];
const ymd = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const parseYmd = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (s, n) => { const d = parseYmd(s); d.setDate(d.getDate() + n); return ymd(d); };
const daysBetween = (a, b) => Math.round((parseYmd(b) - parseYmd(a)) / 86400000);
const todayYmd = () => ymd(new Date());
const dayNumber = st => daysBetween(st.start, todayYmd()) + 1;
