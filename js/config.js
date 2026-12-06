const FIREBASE_DB_URL = 'https://pismeno-live-default-rtdb.europe-west1.firebasedatabase.app';
const ADMIN_PASSWORD = 'zmen_si_heslo'; // Zde si nastav své tajné admin heslo
const STORAGE_KEY = 'pismeno_daily_v8';
const DEFAULT_SUBTITLE = 'Hádanky a matematické chytáky';

function getTodayDateKey() {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Prague',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).formatToParts(new Date());

  const y = parts.find(p => p.type === 'year').value;
  const m = parts.find(p => p.type === 'month').value;
  const d = parts.find(p => p.type === 'day').value;
  return `${y}-${m}-${d}`;
}

const todayDateKey = getTodayDateKey();

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&')
    .replace(/</g, '<')
    .replace(/>/g, '>')
    .replace(/"/g, '"');
}