import React, { useState, useEffect } from 'react';
import { Save } from 'lucide-react';
import { contentService } from '../../lib/contentService';
import { BookingCard } from '../BookingSection';

const BookingManager = () => {
  const [rulesData, setRulesData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  const [formData, setFormData] = useState({
    show_airbnb_section: true,
    airbnb_text: 'Preferisci prenotare tramite Airbnb?',
    airbnb_link: 'https://airbnb.it/h/iremia',
    airbnb_button_text: 'Prenota su Airbnb',
    show_booking_section: false,
    booking_text: 'Preferisci prenotare tramite Booking?',
    booking_link: '',
    booking_button_text: 'Prenota su Booking',
    booking_notes: ''
  });

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await contentService.getHouseRules();
      if (data) {
        setRulesData(data);
        setFormData({
          show_airbnb_section: data.show_airbnb_section !== false,
          airbnb_text: data.airbnb_text || 'Preferisci prenotare tramite Airbnb?',
          airbnb_link: data.airbnb_link || 'https://airbnb.it/h/iremia',
          airbnb_button_text: data.airbnb_button_text || 'Prenota su Airbnb',
          show_booking_section: data.show_booking_section === true,
          booking_text: data.booking_text || 'Preferisci prenotare tramite Booking?',
          booking_link: data.booking_link || '',
          booking_button_text: data.booking_button_text || 'Prenota su Booking',
          booking_notes: data.booking_notes || ''
        });
      }
    } catch (error) {
      console.error('Errore caricamento prenotazione:', error);
      alert('❌ Errore nel caricamento. Hai eseguito l\'SQL per la colonna delle note?');
    }
    setLoading(false);
  };

  const updateField = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!rulesData) {
      alert('Prima salva la scheda "Regole Casa": serve a creare la riga dei dati.');
      return;
    }
    setSaving(true);
    try {
      // Si inviano solo i campi di questa scheda: il resto di Regole Casa non viene toccato
      await contentService.updateHouseRules(rulesData.id, formData);
      await loadData();
      alert('✅ Sezione Prenota salvata con successo!');
    } catch (error) {
      console.error('Errore salvataggio prenotazione:', error);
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
        <h3 className="text-2xl font-light text-gray-900 mb-2">Gestione Sezione "Prenota"</h3>
        <p className="text-sm text-gray-600">
          I pulsanti per prenotare su Airbnb e Booking. Puoi accendere o spegnere ognuno e, dalla scheda Visibilità,
          spostare o nascondere tutta la sezione.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Sezione Airbnb */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h4 className="text-lg font-medium text-gray-900">Sezione Airbnb</h4>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.show_airbnb_section}
                onChange={(e) => updateField('show_airbnb_section', e.target.checked)}
                className="w-5 h-5 text-teal-600 rounded focus:ring-teal-500"
              />
              <span className="text-sm font-medium text-gray-700">Mostra sezione</span>
            </label>
          </div>

          {formData.show_airbnb_section && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Testo introduttivo
                </label>
                <input
                  type="text"
                  value={formData.airbnb_text}
                  onChange={(e) => updateField('airbnb_text', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                  placeholder="Preferisci prenotare tramite Airbnb?"
                />
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Link Airbnb
                  </label>
                  <input
                    type="url"
                    value={formData.airbnb_link}
                    onChange={(e) => updateField('airbnb_link', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                    placeholder="https://airbnb.it/h/..."
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Testo Bottone
                  </label>
                  <input
                    type="text"
                    value={formData.airbnb_button_text}
                    onChange={(e) => updateField('airbnb_button_text', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                    placeholder="Prenota su Airbnb"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Sezione Booking */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h4 className="text-lg font-medium text-gray-900">Sezione Booking</h4>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.show_booking_section}
                onChange={(e) => updateField('show_booking_section', e.target.checked)}
                className="w-5 h-5 text-teal-600 rounded focus:ring-teal-500"
              />
              <span className="text-sm font-medium text-gray-700">Mostra sezione</span>
            </label>
          </div>

          {formData.show_booking_section && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Testo introduttivo
                </label>
                <input
                  type="text"
                  value={formData.booking_text}
                  onChange={(e) => updateField('booking_text', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                  placeholder="Preferisci prenotare tramite Booking?"
                />
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Link Booking
                  </label>
                  <input
                    type="url"
                    value={formData.booking_link}
                    onChange={(e) => updateField('booking_link', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                    placeholder="https://www.booking.com/hotel/it/..."
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Testo Bottone
                  </label>
                  <input
                    type="text"
                    value={formData.booking_button_text}
                    onChange={(e) => updateField('booking_button_text', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                    placeholder="Prenota su Booking"
                  />
                </div>
              </div>
              {formData.booking_link.trim() === '' && (
                <p className="text-sm text-amber-700">
                  Inserisci il link: finché è vuoto, il pulsante Booking non compare sul sito.
                </p>
              )}
            </div>
          )}
        </div>

        {/* Note sotto i pulsanti */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h4 className="text-lg font-medium text-gray-900 mb-1">Note sotto i pulsanti</h4>
          <p className="text-sm text-gray-500 mb-4">
            Facoltative: compaiono sul sito, sotto i due pulsanti, solo se scrivi qualcosa. Lascia vuoto per non mostrarle.
          </p>
          <textarea
            value={formData.booking_notes}
            onChange={(e) => updateField('booking_notes', e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent h-28"
            placeholder="Es: Prenotando direttamente con noi hai assistenza diretta e la massima flessibilità."
          />
          <p className="text-xs text-gray-500 mt-1">{formData.booking_notes.length} caratteri</p>
        </div>

        {/* Actions */}
        <div className="flex justify-between items-center">
          <button
            type="button"
            onClick={() => setShowPreview(!showPreview)}
            className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition"
          >
            {showPreview ? 'Nascondi' : 'Mostra'} Anteprima
          </button>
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

        {showPreview && (
          <div className="rounded-xl border border-gray-200 p-6" style={{ backgroundColor: 'var(--color-primary-50)' }}>
            <p className="text-xs text-gray-500 mb-4">Anteprima (non ancora salvata)</p>
            {formData.show_airbnb_section || (formData.show_booking_section && formData.booking_link.trim() !== '') ? (
              <BookingCard data={formData} withMargin={false} />
            ) : (
              <p className="text-sm text-gray-500">Nessun pulsante attivo: la sezione non comparirà sul sito.</p>
            )}
          </div>
        )}
      </form>
    </div>
  );
};

export default BookingManager;
