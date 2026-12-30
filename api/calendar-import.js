// Legge i calendari di Airbnb e Booking (dal browser non si può). Solo per chi è loggato.
const ALLOWED = /(^|\.)(airbnb\.[a-z.]{2,6}|booking\.com)$/;

const toDay = (v) => `${v.slice(0, 4)}-${v.slice(4, 6)}-${v.slice(6, 8)}`;

const parseIcs = (text) => {
  const days = new Set();
  const unfolded = text.replace(/\r?\n[ \t]/g, '');
  for (const event of unfolded.split('BEGIN:VEVENT').slice(1)) {
    const start = event.match(/^DTSTART[^:\n]*:(\d{8})/m)?.[1];
    const end = event.match(/^DTEND[^:\n]*:(\d{8})/m)?.[1];
    if (!start || /^STATUS:CANCELLED/m.test(event)) continue;
    const d = new Date(`${toDay(start)}T00:00:00Z`);
    const stop = end ? toDay(end) : null; // il giorno di partenza resta libero
    for (let i = 0; i < 800; i++) {
      const day = d.toISOString().slice(0, 10);
      if (i > 0 && (!stop || day >= stop)) break;
      days.add(day);
      d.setUTCDate(d.getUTCDate() + 1);
    }
  }
  return [...days];
};

const load = async (link) => {
  const url = new URL(link);
  if (url.protocol !== 'https:' || !ALLOWED.test(url.hostname)) throw new Error('Indirizzo non valido');
  const response = await fetch(url, { signal: AbortSignal.timeout(8000), headers: { 'User-Agent': 'IremiaCalendar/1.0' } });
  if (!response.ok) throw new Error(`Risposta ${response.status}`);
  const text = await response.text();
  if (!text.includes('BEGIN:VCALENDAR')) throw new Error('Non è un calendario');
  return parseIcs(text);
};

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const url = process.env.VITE_SUPABASE_URL;
  const key = process.env.VITE_SUPABASE_ANON_KEY;
  const auth = req.headers.authorization || '';

  // La tabella è leggibile solo da utenti loggati: senza un accesso valido non torna nulla
  const response = await fetch(`${url}/rest/v1/calendar_settings?select=airbnb_ical_url,booking_ical_url`, {
    headers: { apikey: key, Authorization: auth },
  });
  const settings = response.ok ? (await response.json())[0] : null;
  if (!settings) return res.status(401).json({ error: 'Non autorizzato' });

  const result = {};
  await Promise.all(['airbnb', 'booking'].map(async (name) => {
    const link = settings[`${name}_ical_url`];
    if (!link) return;
    try { result[name] = { days: await load(link) }; }
    catch (error) { result[name] = { error: error.message }; }
  }));
  return res.status(200).json(result);
}
