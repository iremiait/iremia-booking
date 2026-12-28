import React, { useState, useEffect } from 'react';
import { Save } from 'lucide-react';
import { supabase } from '../../lib/supabase';

const FIELDS = [
  { key: 'title', label: 'Titolo', placeholder: 'Ti aspettiamo a Iremia' },
  { key: 'description', label: 'Testo', placeholder: 'Scrivici per sapere se le date che hai in mente sono libere.' },
  { key: 'button_text', label: 'Testo del pulsante', placeholder: 'Chiedi disponibilità' },
  { key: 'whatsapp_message', label: 'Messaggio WhatsApp', placeholder: 'Ciao! Vorrei chiedere la disponibilità per un soggiorno a Iremia' },
];

const EMPTY = { title: '', description: '', button_text: '', whatsapp_message: '' };

const CtaManager = () => {
  const [formData, setFormData] = useState(EMPTY);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const load = async () => {
      const { data, error } = await supabase.from('cta_section').select('*').maybeSingle();
      if (error) {
        console.error('Errore caricamento invito:', error);
        setLoadFailed(true);
        alert('❌ Errore nel caricamento. Hai eseguito l\'SQL per creare la tabella cta_section?');
      } else if (data) {
        setFormData({
          title: data.title || '',
          description: data.description || '',
          button_text: data.button_text || '',
          whatsapp_message: data.whatsapp_message || '',
        });
      }
      setLoading(false);
    };
    load();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    const { error } = await supabase
      .from('cta_section')
      .upsert({ id: 1, ...formData, updated_at: new Date().toISOString() });
    setSaving(false);
    alert(error ? '❌ Errore nel salvataggio: ' + error.message : '✅ Invito salvato con successo!');
  };

  if (loading) return <p className="text-gray-500 py-10 text-center">Caricamento...</p>;

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <p className="text-sm text-gray-600">Se lasci un campo vuoto, il sito usa il testo mostrato in grigio.</p>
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
