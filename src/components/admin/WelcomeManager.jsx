import React, { useState, useEffect } from 'react';
import { Save } from 'lucide-react';
import { contentService } from '../../lib/contentService';

const WelcomeManager = () => {
  const [heroData, setHeroData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    welcome_paragraph_1: '',
    welcome_paragraph_2: '',
  });

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await contentService.getHeroSection();
      if (data) {
        setHeroData(data);
        setFormData({
          welcome_paragraph_1: data.welcome_paragraph_1 || '',
          welcome_paragraph_2: data.welcome_paragraph_2 || '',
        });
      }
    } catch (error) {
      console.error('Errore caricamento benvenuto:', error);
      alert('❌ Errore nel caricamento');
    }
    setLoading(false);
  };

  const updateField = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!heroData) {
      alert('Dati non trovati: controlla la scheda Hero Section.');
      return;
    }
    setSaving(true);
    try {
      // Si inviano solo i due paragrafi: il resto della Hero non viene toccato
      await contentService.updateHeroSection(heroData.id, formData);
      await loadData();
      alert('✅ Testo di benvenuto salvato con successo!');
    } catch (error) {
      console.error('Errore salvataggio benvenuto:', error);
      alert('❌ Errore nel salvataggio: ' + error.message);
    }
    setSaving(false);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-20">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-teal-600 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-2xl font-light text-gray-900 mb-2">Gestione "Benvenuto"</h3>
        <p className="text-sm text-gray-600">
          I paragrafi sotto la Hero. Dalla scheda Visibilità puoi spostare o nascondere tutta la sezione.
          Se lasci vuoto un paragrafo, non compare.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Primo paragrafo</label>
            <textarea
              value={formData.welcome_paragraph_1}
              onChange={(e) => updateField('welcome_paragraph_1', e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent h-28"
              placeholder="Inserisci il primo paragrafo di benvenuto..."
            />
            <p className="text-xs text-gray-500 mt-1">{formData.welcome_paragraph_1.length} caratteri</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Secondo paragrafo</label>
            <textarea
              value={formData.welcome_paragraph_2}
              onChange={(e) => updateField('welcome_paragraph_2', e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent h-28"
              placeholder="Inserisci il secondo paragrafo di benvenuto..."
            />
            <p className="text-xs text-gray-500 mt-1">{formData.welcome_paragraph_2.length} caratteri</p>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition flex items-center gap-2 disabled:opacity-50"
          >
            {saving ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                Salvataggio...
              </>
            ) : (
              <>
                <Save size={18} />
                Salva Modifiche
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default WelcomeManager;
