import React, { useState, useEffect } from 'react';
import { Save } from 'lucide-react';
import { contentService } from '../../lib/contentService';

const ApartmentManager = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description_1: '',
    description_2: '',
    description_3: '',
    note: '',
  });

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const result = await contentService.getApartment();
      if (result) {
        setData(result);
        setFormData({
          title: result.title || '',
          description_1: result.description_1 || '',
          description_2: result.description_2 || '',
          description_3: result.description_3 || '',
          note: result.note || '',
        });
      }
    } catch (error) {
      console.error('Errore caricamento appartamento:', error);
    }
    setLoading(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await contentService.updateApartment(data.id, formData);
      await loadData();
      alert('✅ Appartamento salvato con successo!');
    } catch (error) {
      alert('❌ Errore nel salvataggio: ' + error.message);
    }
    setSaving(false);
  };

  const updateField = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  if (loading) return (
    <div className="flex justify-center items-center py-20">
      <div className="animate-spin rounded-full h-12 w-12 border-4 border-teal-600 border-t-transparent"></div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-2xl font-light text-gray-900 mb-2">Gestione Appartamento</h3>
        <p className="text-sm text-gray-600">Modifica i testi della sezione appartamento. I servizi "Cosa troverai" hanno una scheda a parte.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">

        {/* Testi principali */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-4">
          <h4 className="text-lg font-medium text-gray-900">Testi Principali</h4>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Titolo Sezione</label>
            <input
              type="text"
              value={formData.title}
              onChange={e => updateField('title', e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
              placeholder="L'Appartamento"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Paragrafo 1</label>
            <textarea
              value={formData.description_1}
              onChange={e => updateField('description_1', e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent h-24"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Paragrafo 2</label>
            <textarea
              value={formData.description_2}
              onChange={e => updateField('description_2', e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent h-24"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Paragrafo 3</label>
            <textarea
              value={formData.description_3}
              onChange={e => updateField('description_3', e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent h-24"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Nota in corsivo</label>
            <textarea
              value={formData.note}
              onChange={e => updateField('note', e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent h-20"
              placeholder="Es: I bimbi sotto i due anni..."
            />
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

export default ApartmentManager;
