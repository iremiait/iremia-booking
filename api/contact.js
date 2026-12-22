// Funzione serverless di Vercel: riceve il modulo contatti, controlla Cloudflare Turnstile
// e invia l'email con Resend. Le chiavi restano solo qui (variabili d'ambiente di Vercel).
//
// Variabili necessarie su Vercel:
//   RESEND_API_KEY, TURNSTILE_SECRET_KEY, CONTACT_TO_EMAIL, CONTACT_FROM_EMAIL

const ALLOWED_ORIGINS = ['https://www.iremia.it', 'https://iremia.it'];
const ALLOWED_HOSTNAMES = ['www.iremia.it', 'iremia.it'];

const MIN_FILL_MS = 2500; // un invio più veloce di così è quasi sempre un bot
const MAX_LINKS = 2;
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX = 3;

// Limite per IP: funziona "al meglio" (la memoria è per singola istanza), il controllo vero è Turnstile
const hits = new Map();

const escapeHtml = (value) =>
  String(value).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const oneLine = (value) => String(value).replace(/[\r\n]+/g, ' ').trim();

const getIp = (req) =>
  (req.headers['x-forwarded-for'] || '').split(',')[0].trim() || req.socket?.remoteAddress || 'unknown';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Metodo non consentito.' });
  }

  if (!ALLOWED_ORIGINS.includes(req.headers.origin || '')) {
    return res.status(403).json({ error: 'Richiesta non consentita.' });
  }

  const { RESEND_API_KEY, TURNSTILE_SECRET_KEY, CONTACT_TO_EMAIL, CONTACT_FROM_EMAIL } = process.env;
  if (!RESEND_API_KEY || !TURNSTILE_SECRET_KEY || !CONTACT_TO_EMAIL || !CONTACT_FROM_EMAIL) {
    console.error('contact: variabili d\'ambiente mancanti');
    return res.status(500).json({ error: 'Servizio non configurato. Contattaci via WhatsApp.' });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch { body = {}; }
  }
  body = body || {};

  // Campo trappola: le persone non lo vedono, i bot lo compilano. Rispondiamo "ok" senza inviare nulla.
  if (body.website) {
    return res.status(200).json({ ok: true });
  }

  const nome = oneLine(body.nome || '');
  const email = String(body.email || '').trim();
  const messaggio = String(body.messaggio || '').trim();
  const token = String(body.turnstileToken || '');
  const elapsedMs = Number(body.elapsedMs || 0);

  if (nome.length < 2 || nome.length > 100) {
    return res.status(400).json({ error: 'Inserisci il tuo nome.' });
  }
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    return res.status(400).json({ error: 'Inserisci un indirizzo email valido.' });
  }
  if (messaggio.length < 10 || messaggio.length > 2000) {
    return res.status(400).json({ error: 'Il messaggio deve avere tra 10 e 2000 caratteri.' });
  }
  if ((messaggio.match(/(https?:\/\/|www\.)/gi) || []).length > MAX_LINKS) {
    return res.status(400).json({ error: 'Il messaggio contiene troppi link.' });
  }
  if (body.privacy !== true) {
    return res.status(400).json({ error: 'Per inviare devi accettare l\'informativa sulla privacy.' });
  }
  if (!(elapsedMs >= MIN_FILL_MS)) {
    return res.status(400).json({ error: 'Attendi qualche secondo e riprova.' });
  }
  if (!token) {
    return res.status(400).json({ error: 'Verifica antispam mancante. Ricarica la pagina e riprova.' });
  }

  // Limite di invii per indirizzo IP
  const ip = getIp(req);
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < RATE_WINDOW_MS);
  if (recent.length >= RATE_MAX) {
    return res.status(429).json({ error: 'Hai inviato troppe richieste. Riprova tra qualche minuto.' });
  }
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 500) {
    for (const [key, times] of hits) {
      if (!times.some((t) => now - t < RATE_WINDOW_MS)) hits.delete(key);
    }
  }

  // Verifica Turnstile lato server
  try {
    const verifyResponse = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ secret: TURNSTILE_SECRET_KEY, response: token, remoteip: ip }),
      signal: AbortSignal.timeout(10000),
    });
    const verify = await verifyResponse.json();
    if (!verify.success || (verify.hostname && !ALLOWED_HOSTNAMES.includes(verify.hostname))) {
      return res.status(400).json({ error: 'Verifica antispam non riuscita. Ricarica la pagina e riprova.' });
    }
  } catch (error) {
    console.error('contact: errore Turnstile', error);
    return res.status(502).json({ error: 'Impossibile completare la verifica. Riprova tra poco.' });
  }

  // Invio email con Resend
  const subject = `Nuova richiesta dal sito: ${nome}`.slice(0, 150);
  const text = `Nuova richiesta dal modulo contatti di iremia.it\n\nNome: ${nome}\nEmail: ${email}\n\nMessaggio:\n${messaggio}\n`;
  const html = `
    <div style="font-family: Arial, sans-serif; color: #1f2937; max-width: 600px;">
      <h2 style="margin: 0 0 16px;">Nuova richiesta dal sito</h2>
      <p style="margin: 0 0 4px;"><strong>Nome:</strong> ${escapeHtml(nome)}</p>
      <p style="margin: 0 0 16px;"><strong>Email:</strong> <a href="mailto:${escapeHtml(email)}">${escapeHtml(email)}</a></p>
      <p style="margin: 0 0 4px;"><strong>Messaggio:</strong></p>
      <p style="margin: 0; white-space: pre-wrap;">${escapeHtml(messaggio)}</p>
      <p style="margin: 24px 0 0; font-size: 12px; color: #6b7280;">Rispondendo a questa email scrivi direttamente a ${escapeHtml(nome)}.</p>
    </div>`;

  try {
    const sendResponse = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: CONTACT_FROM_EMAIL,
        to: [CONTACT_TO_EMAIL],
        reply_to: email,
        subject,
        text,
        html,
      }),
      signal: AbortSignal.timeout(10000),
    });

    if (!sendResponse.ok) {
      console.error('contact: errore Resend', sendResponse.status, await sendResponse.text());
      return res.status(502).json({ error: 'Invio non riuscito. Riprova o contattaci via WhatsApp.' });
    }
  } catch (error) {
    console.error('contact: errore di rete con Resend', error);
    return res.status(502).json({ error: 'Invio non riuscito. Riprova o contattaci via WhatsApp.' });
  }

  return res.status(200).json({ ok: true });
}
