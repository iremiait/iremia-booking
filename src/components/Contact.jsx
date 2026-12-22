import React, { useState, useEffect, useRef } from 'react';
import { contentService } from '../lib/contentService';

// Chiave pubblica di Cloudflare Turnstile (la chiave segreta sta solo su Vercel)
const TURNSTILE_SITE_KEY = '0x4AAAAAAG7XG1w8fCE1AHDs';
const COOLDOWN_MS = 60 * 1000;
const COOLDOWN_KEY = 'iremia_contact_last_sent';
const MAX_LINKS = 2;

let turnstilePromise = null;
const loadTurnstile = () => {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  if (!turnstilePromise) {
    turnstilePromise = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      script.async = true;
      script.defer = true;
      script.onload = () => resolve(window.turnstile);
      script.onerror = () => {
        turnstilePromise = null;
        reject(new Error('Turnstile non caricato'));
      };
      document.head.appendChild(script);
    });
  }
  return turnstilePromise;
};

const Contact = () => {
  const [contactData, setContactData] = useState(null);
  const [loading, setLoading] = useState(true);

  // Modulo: stato dell'invio e antispam
  const [status, setStatus] = useState({ type: 'idle', message: '' });
  const [turnstileToken, setTurnstileToken] = useState('');
  const turnstileBoxRef = useRef(null);
  const widgetIdRef = useRef(null);
  const preparedRef = useRef(false);
  const startedAtRef = useRef(0);

  useEffect(() => {
    loadContactInfo();
  }, []);

  const loadContactInfo = async () => {
    setLoading(true);
    try {
      const data = await contentService.getContactInfo();
      setContactData(data);
    } catch (error) {
      console.error('Errore caricamento contatti:', error);
    }
    setLoading(false);
  };

  const formTitle = contactData?.form_title || 'Richiedi Informazioni';
  const infoTitle = contactData?.info_title || 'Contattaci';
  const email = contactData?.email || 'iremiait@gmail.com';
  const phone = contactData?.phone || '+39 347 416 0611';
  const whatsappLink = contactData?.whatsapp_link || 'https://wa.me/393474160611';
  const addressLine1 = contactData?.address_line1 || 'Via per Palagano 28';
  const addressLine2 = contactData?.address_line2 || 'Lama Mocogno (MO)';
  const addressLine3 = contactData?.address_line3 || '850 m s.l.m.';
  const mapEmbedUrl = contactData?.map_embed_url || 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2844.147!2d10.7330137!3d44.3088135!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x132aa5bde3099f93%3A0x41ba2e28c8fb83b0!2sVia%20per%20Palagano%2C%2028%2C%2041040%20Lama%20Mocogno%20MO%2C%20Italy!5e0!3m2!1sit!2sus!4v1682681099904!5m2!1sit!2sus';

  // Alla prima interazione con il modulo carichiamo Turnstile e facciamo partire il cronometro
  const prepareForm = () => {
    if (preparedRef.current) return;
    preparedRef.current = true;
    startedAtRef.current = Date.now();
    loadTurnstile()
      .then((turnstile) => {
        if (!turnstileBoxRef.current) return;
        widgetIdRef.current = turnstile.render(turnstileBoxRef.current, {
          sitekey: TURNSTILE_SITE_KEY,
          appearance: 'interaction-only',
          callback: (token) => setTurnstileToken(token),
          'expired-callback': () => setTurnstileToken(''),
          'error-callback': () => setTurnstileToken(''),
        });
      })
      .catch(() => {
        preparedRef.current = false;
      });
  };

  useEffect(() => {
    return () => {
      if (window.turnstile && widgetIdRef.current !== null) {
        try { window.turnstile.remove(widgetIdRef.current); } catch (e) { /* niente */ }
      }
    };
  }, []);

  const resetTurnstile = () => {
    setTurnstileToken('');
    if (window.turnstile && widgetIdRef.current !== null) {
      try { window.turnstile.reset(widgetIdRef.current); } catch (e) { /* niente */ }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (status.type === 'sending') return;

    const form = e.target;
    const data = new FormData(form);
    const nome = String(data.get('nome') || '').trim();
    const email = String(data.get('email') || '').trim();
    const messaggio = String(data.get('messaggio') || '').trim();
    const privacy = data.get('privacy') === 'on';
    const website = String(data.get('website') || '');
    const fail = (message) => setStatus({ type: 'error', message });

    if (messaggio.length < 10) return fail('Il messaggio è troppo corto: scrivi almeno qualche parola.');
    if (messaggio.length > 2000) return fail('Il messaggio è troppo lungo (massimo 2000 caratteri).');
    if ((messaggio.match(/(https?:\/\/|www\.)/gi) || []).length > MAX_LINKS) {
      return fail('Il messaggio contiene troppi link.');
    }
    if (!privacy) return fail("Per inviare devi accettare l'informativa sulla privacy.");

    try {
      const last = Number(localStorage.getItem(COOLDOWN_KEY) || 0);
      if (Date.now() - last < COOLDOWN_MS) {
        return fail('Hai appena inviato un messaggio. Attendi un minuto prima di inviarne un altro.');
      }
    } catch (err) { /* localStorage non disponibile: si prosegue */ }

    if (!turnstileToken) {
      return fail('Verifica di sicurezza in corso. Attendi un attimo e riprova.');
    }

    setStatus({ type: 'sending', message: '' });

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nome,
          email,
          messaggio,
          privacy,
          website,
          elapsedMs: startedAtRef.current ? Date.now() - startedAtRef.current : 0,
          turnstileToken,
        }),
      });
      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        resetTurnstile();
        return fail(result.error || "Errore nell'invio. Riprova o contattaci via WhatsApp.");
      }

      try { localStorage.setItem(COOLDOWN_KEY, String(Date.now())); } catch (err) { /* niente */ }
      form.reset();
      resetTurnstile();
      setStatus({ type: 'success', message: 'Messaggio inviato! Ti risponderemo il prima possibile.' });
    } catch (err) {
      resetTurnstile();
      fail("Errore nell'invio. Riprova o contattaci via WhatsApp.");
    }
  };

  if (loading) {
    return (
      <div className="mt-20 max-w-6xl mx-auto px-4">
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-t-transparent" style={{ borderColor: 'var(--color-primary)', borderTopColor: 'transparent' }}></div>
        </div>
      </div>
    );
  }

  return (
    <div className="mt-20 max-w-6xl mx-auto px-4">

      {/* Google Maps */}
      <div className="mb-16">
        <div className="rounded-lg shadow-sm overflow-hidden" style={{ border: '1px solid var(--color-primary-100)' }}>
          <iframe
            src={mapEmbedUrl}
            width="100%"
            height="400"
            style={{ border: 0 }}
            allowFullScreen=""
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            title="Mappa Iremia Lama Mocogno"
          />
        </div>
      </div>

      {/* Form + Info */}
      <div id="contatti" style={{ scrollMarginTop: '50px' }} />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

        {/* Form Contatto */}
        <div className="rounded-lg shadow-sm p-8" style={{ backgroundColor: 'var(--color-bg-card)', border: '1px solid var(--color-primary-100)' }}>
          <h3 className="text-2xl font-light mb-6" style={{ color: 'var(--color-text-primary)' }}>
            {formTitle}
          </h3>

          <form className="space-y-4" onSubmit={handleSubmit} onFocus={prepareForm}>
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: 'var(--color-text-secondary)' }}>
                Nome e Cognome
              </label>
              <input
                type="text"
                name="nome"
                required
                className="w-full px-4 py-2 border rounded-lg outline-none transition"
                style={{ borderColor: 'var(--color-primary-100)', color: 'var(--color-text-primary)' }}
                onFocus={e => e.target.style.borderColor = 'var(--color-primary)'}
                onBlur={e => e.target.style.borderColor = 'var(--color-primary-100)'}
                placeholder="Il tuo nome"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: 'var(--color-text-secondary)' }}>
                Email
              </label>
              <input
                type="email"
                name="email"
                required
                className="w-full px-4 py-2 border rounded-lg outline-none transition"
                style={{ borderColor: 'var(--color-primary-100)', color: 'var(--color-text-primary)' }}
                onFocus={e => e.target.style.borderColor = 'var(--color-primary)'}
                onBlur={e => e.target.style.borderColor = 'var(--color-primary-100)'}
                placeholder="tua@email.com"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: 'var(--color-text-secondary)' }}>
                Messaggio
              </label>
              <textarea
                name="messaggio"
                rows="4"
                required
                className="w-full px-4 py-2 border rounded-lg outline-none transition"
                style={{ borderColor: 'var(--color-primary-100)', color: 'var(--color-text-primary)' }}
                onFocus={e => e.target.style.borderColor = 'var(--color-primary)'}
                onBlur={e => e.target.style.borderColor = 'var(--color-primary-100)'}
                placeholder="Scrivi qui la tua richiesta..."
              ></textarea>
            </div>

            {/* Campo trappola: nascosto alle persone, i bot lo compilano */}
            <div aria-hidden="true" style={{ position: 'absolute', left: '-9999px', width: '1px', height: '1px', overflow: 'hidden' }}>
              <label>
                Non compilare questo campo
                <input type="text" name="website" tabIndex={-1} autoComplete="off" />
              </label>
            </div>

            <label className="flex items-start gap-3 text-sm cursor-pointer" style={{ color: 'var(--color-text-secondary)' }}>
              <input
                type="checkbox"
                name="privacy"
                required
                className="mt-1 w-4 h-4 flex-shrink-0"
                style={{ accentColor: 'var(--color-primary)' }}
              />
              <span>
                Ho letto la{' '}
                <a href="/privacy" target="_blank" rel="noopener noreferrer" className="underline" style={{ color: 'var(--color-primary)' }}>
                  Privacy Policy
                </a>{' '}
                e acconsento al trattamento dei miei dati per rispondere alla richiesta.
              </span>
            </label>

            {/* Controllo antispam Cloudflare Turnstile: compare solo se serve */}
            <div ref={turnstileBoxRef}></div>

            <button
              type="submit"
              disabled={status.type === 'sending'}
              className="w-full text-white py-3 rounded-lg font-medium transition-all hover:opacity-90 disabled:opacity-60 disabled:cursor-not-allowed"
              style={{ backgroundColor: 'var(--color-primary)' }}
              onMouseEnter={e => e.currentTarget.style.backgroundColor = 'var(--color-primary-dark)'}
              onMouseLeave={e => e.currentTarget.style.backgroundColor = 'var(--color-primary)'}
            >
              {status.type === 'sending' ? 'Invio in corso...' : 'Invia Richiesta'}
            </button>

            {status.type === 'success' && (
              <div role="status" className="rounded-lg px-4 py-3 text-sm font-medium" style={{ backgroundColor: '#ecfdf5', color: '#065f46', border: '1px solid #a7f3d0' }}>
                ✅ {status.message}
              </div>
            )}
            {status.type === 'error' && (
              <div role="alert" className="rounded-lg px-4 py-3 text-sm font-medium" style={{ backgroundColor: '#fef2f2', color: '#991b1b', border: '1px solid #fecaca' }}>
                ❌ {status.message}
              </div>
            )}

            <p className="text-xs text-center" style={{ color: 'var(--color-text-muted)' }}>
              Modulo protetto da Cloudflare Turnstile contro lo spam.
            </p>
          </form>
        </div>

        {/* Info Contatto */}
        <div className="rounded-lg shadow-sm p-8" style={{ backgroundColor: 'var(--color-bg-card)', border: '1px solid var(--color-primary-100)' }}>
          <h3 className="text-2xl font-light mb-6" style={{ color: 'var(--color-text-primary)' }}>
            {infoTitle}
          </h3>

          <div className="space-y-6">
            <div className="flex items-start gap-4">
              <div className="text-3xl">📧</div>
              <div className="min-w-0">
                <div className="text-lg font-medium mb-0.5" style={{ color: 'var(--color-text-primary)' }}>Email</div>
                <a href={`mailto:${email}`} style={{ color: 'var(--color-primary)' }} className="text-lg break-words hover:opacity-75 transition">
                  {email}
                </a>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="text-3xl">📞</div>
              <div className="min-w-0">
                <div className="text-lg font-medium mb-0.5" style={{ color: 'var(--color-text-primary)' }}>Telefono / WhatsApp</div>
                <a href={`tel:${phone}`} style={{ color: 'var(--color-primary)' }} className="text-lg hover:opacity-75 transition block">
                  {phone}
                </a>
                <a href={whatsappLink} target="_blank" rel="noopener noreferrer"
                  style={{ color: 'var(--color-primary)' }}
                  className="text-base font-medium hover:opacity-75 transition inline-flex items-center gap-1 mt-1.5">
                  💬 Scrivici su WhatsApp
                </a>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="text-3xl">📍</div>
              <div className="min-w-0">
                <div className="text-lg font-medium mb-0.5" style={{ color: 'var(--color-text-primary)' }}>Dove siamo</div>
                <div className="text-base leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
                  {addressLine1}<br />
                  {addressLine2}<br />
                  {addressLine3}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;
