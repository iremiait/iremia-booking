// Calendario iCal con le notti bloccate a mano: lo leggono Airbnb e Booking.
const next = (day) => {
  const d = new Date(`${day}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
};
const compact = (day) => day.replaceAll('-', '');

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const token = String(req.query.token || '').replace(/\.ics$/, '');
  if (!/^[a-f0-9]{32}$/.test(token)) return res.status(404).send('Not found');

  const url = process.env.VITE_SUPABASE_URL;
  const key = process.env.VITE_SUPABASE_ANON_KEY;
  try {
    const response = await fetch(`${url}/rest/v1/rpc/calendar_export`, {
      method: 'POST',
      headers: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ p_token: token }),
    });
    // In caso di errore non si risponde mai con un calendario vuoto: libererebbe le date
    if (!response.ok) return res.status(502).send('Errore');
    const days = await response.json();
    if (!days) return res.status(404).send('Not found');

    // Unisce le notti consecutive in un solo periodo
    const ranges = [];
    for (const day of days) {
      const last = ranges[ranges.length - 1];
      if (last && last.end === day) last.end = next(day);
      else ranges.push({ start: day, end: next(day) });
    }

    const stamp = new Date().toISOString().replace(/[-:]|\.\d{3}/g, '');
    const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Iremia//Calendario//IT', 'CALSCALE:GREGORIAN'];
    for (const r of ranges) {
      lines.push('BEGIN:VEVENT', `UID:${compact(r.start)}-${compact(r.end)}@iremia.it`, `DTSTAMP:${stamp}`,
        `DTSTART;VALUE=DATE:${compact(r.start)}`, `DTEND;VALUE=DATE:${compact(r.end)}`,
        'SUMMARY:Non disponibile', 'END:VEVENT');
    }
    lines.push('END:VCALENDAR');

    res.setHeader('Content-Type', 'text/calendar; charset=utf-8');
    return res.status(200).send(lines.join('\r\n') + '\r\n');
  } catch (error) {
    console.error('Errore esportazione calendario:', error);
    return res.status(502).send('Errore');
  }
}
