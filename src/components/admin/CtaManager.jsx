import React, { useState, useEffect } from 'react';
import { Save } from 'lucide-react';
import { supabase } from '../../lib/supabase';

// Impostazioni del pulsante verde WhatsApp in basso a destra
const FIELDS = [
  { key: 'button_text', label: 'Testo del pulsante', placeholder: 'Chiedi disponibilità' },
  { key: 'whatsapp_message', label: 'Messaggio WhatsApp', placeholder: 'Ciao! Vorrei chiedere la disponibilità per un soggiorno a Iremia' },
];

const EMPTY = { button_text: '', whatsapp_message: '' };

const CtaManager = () => {
  const [formData, setFormData] = useState(EMPTY);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [saving, setSaving] = useState(false);

  const [contactId, setContactId] = useState(null);

  useEffect(() => {
    const load = async () => {
      // Il messaggio è lo stesso della scheda "Contatti"
      const [cta, contact] = await Promise.all([
        supabase.from('cta_section').select('button_text').maybeSingle(),
        supabase.from('contact_info').select('id, whatsapp_message_ask').maybeSingle(),
      ]);
      const error = cta.error || contact.error;
      if (error) {
        console.error('Errore caricamento pulsante:', error);
        setLoadFailed(true);
        alert('❌ Errore nel caricamento: ' + error.message);
      } else {
        setContactId(contact.data?.id ?? null);
        setFormData({
          button_text: cta.data?.button_text || '',
          whatsapp_message: contact.data?.whatsapp_message_ask || '',
        });
      }
      setLoading(false);
    };
    load();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!contactId) {
      alert('❌ Salva prima i dati nella scheda "Contatti".');
      return;
    }
    setSaving(true);
    const now = new Date().toISOString();
    const [cta, contact] = await Promise.all([
      supabase.from('cta_section').upsert({ id: 1, button_text: formData.button_text, updated_at: now }),
      supabase.from('contact_info').update({ whatsapp_message_ask: formData.whatsapp_message, updated_at: now }).eq('id', contactId),
    ]);
    setSaving(false);
    const error = cta.error || contact.error;
    alert(error ? '❌ Errore nel salvataggio: ' + error.message : '✅ Pulsante salvato con successo!');
  };

  if (loading) return <p className="text-gray-500 py-10 text-center">Caricamento...</p>;

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <p className="text-sm text-gray-600">Pulsante verde WhatsApp in basso a destra. Se lasci un campo vuoto, il sito usa il testo mostrato in grigio. Sui telefoni si vede solo l'icona.</p>
      {FIELDS.map(field => (
        <div key={field.key}>
          <label className="block text-sm font-medium text-gray-700 mb-2">{field.label}</label>
          <input
            type="text"
            value={formData[field.key]}
            placeholder={field.placeholder}
            onChange={e => setFormData(prev => ({ ...prev, [field.key]: e.target.value }))}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
          />
        </div>
      ))}
      <button
        type="submit"
        disabled={saving || loadFailed}
        className="px-5 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition flex items-center gap-2 disabled:opacity-50"
      >
        <Save size={16} />
        {saving ? 'Salvataggio...' : 'Salva'}
      </button>
    </form>
  );
};

export default CtaManager;
