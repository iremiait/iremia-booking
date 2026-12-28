import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { contentService } from '../lib/contentService';

const DEFAULTS = {
  title: 'Ti aspettiamo a Iremia',
  description: 'Scrivici per sapere se le date che hai in mente sono libere.',
  button_text: 'Chiedi disponibilità',
  whatsapp_message: 'Ciao! Vorrei chiedere la disponibilità per un soggiorno a Iremia',
};

const CallToAction = () => {
  const [data, setData] = useState(null);

  useEffect(() => {
    const load = async () => {
      // Se la tabella non esiste ancora, restano i testi predefiniti
      const [cta, contact] = await Promise.all([
        supabase.from('cta_section').select('*').maybeSingle().then(r => r.data).catch(() => null),
        contentService.getContactInfo().catch(() => null),
      ]);
      setData({ cta, contact });
    };
    load();
  }, []);

  if (!data) return null;

  const title = data.cta?.title || DEFAULTS.title;
  const description = data.cta?.description || DEFAULTS.description;
  const buttonText = data.cta?.button_text || DEFAULTS.button_text;
  const message = data.cta?.whatsapp_message || DEFAULTS.whatsapp_message;
  const base = data.contact?.whatsapp_link || 'https://wa.me/393474160611';
  const href = `${base}${base.includes('?') ? '&' : '?'}text=${encodeURIComponent(message)}`;

  return (
    <div className="mt-20 max-w-4xl mx-auto px-4">
      <div
        className="rounded-2xl shadow-sm p-8 sm:p-12 text-center"
        style={{ backgroundColor: 'var(--color-bg-card)', border: '1px solid var(--color-primary-100)' }}
      >
        <h3 className="text-3xl font-light mb-4" style={{ color: 'var(--color-text-primary)' }}>{title}</h3>
        <p className="mb-8" style={{ color: 'var(--color-text-secondary)' }}>{description}</p>
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-block text-white px-8 py-4 rounded-lg text-lg font-medium shadow-md hover:shadow-lg hover:scale-105 transition-all"
          style={{ backgroundColor: 'var(--color-primary)' }}
        >
          {buttonText}
        </a>
      </div>
    </div>
  );
};

export default CallToAction;
