import React, { useState, useEffect, useRef } from 'react';
import { Save, Image as ImageIcon, Trash2, Plus, Upload } from 'lucide-react';
import { contentService } from '../../lib/contentService';
import { uploadService } from '../../lib/uploadService';
import { AboutContent } from '../About';

const LAYOUT_OPTIONS = [
  { value: 'image-left', label: 'Foto a sinistra' },
  { value: 'image-right', label: 'Foto a destra' },
  { value: 'image-top', label: 'Foto in alto' },
  { value: 'image-wrap', label: 'Testo attorno alla foto' },
  { value: 'text-only', label: 'Solo testo' }
];

const ALIGN_OPTIONS = [
  { value: 'left', label: 'A sinistra' },
  { value: 'center', label: 'Centrato' },
  { value: 'justify', label: 'Giustificato' }
];

const PHOTO_SIZE_OPTIONS = [
  { value: 'small', label: 'Piccola' },
  { value: 'medium', label: 'Media' },
  { value: 'full', label: 'Intera' }
];

const SPACING_OPTIONS = [
  { value: 'compact', label: 'Compatta' },
  { value: 'normal', label: 'Normale' },
  { value: 'wide', label: 'Ampia' }
];

// Mini-schema che mostra com'è disposto il layout
const LayoutThumb = ({ type }) => {
  const photo = 'bg-teal-300 rounded-sm';
  const line = 'h-1 bg-gray-300 rounded-full';

  if (type === 'image-left') {
    return (
      <div className="flex gap-1.5 h-12 items-center">
        <div className={`${photo} w-1/3 h-full`}></div>
        <div className="flex-1 space-y-1">
          <div className={`${line} w-full`}></div>
          <div className={`${line} w-5/6`}></div>
          <div className={`${line} w-full`}></div>
          <div className={`${line} w-4/6`}></div>
        </div>
      </div>
    );
  }

  if (type === 'image-right') {
    return (
      <div className="flex gap-1.5 h-12 items-center">
        <div className="flex-1 space-y-1">
          <div className={`${line} w-full`}></div>
          <div className={`${line} w-5/6`}></div>
          <div className={`${line} w-full`}></div>
          <div className={`${line} w-4/6`}></div>
        </div>
        <div className={`${photo} w-1/3 h-full`}></div>
      </div>
    );
  }

  if (type === 'image-top') {
    return (
      <div className="h-12 space-y-1">
        <div className={`${photo} w-full h-6`}></div>
        <div className={`${line} w-full`}></div>
        <div className={`${line} w-4/6`}></div>
      </div>
    );
  }

  if (type === 'image-wrap') {
    return (
      <div className="h-12 overflow-hidden">
        <div className={`${photo} float-left w-1/3 h-6 mr-1.5 mb-1`}></div>
        <div className={`${line} w-full mb-1`}></div>
        <div className={`${line} w-5/6 mb-1`}></div>
        <div className={`${line} w-full mb-1`}></div>
        <div className={`${line} w-full mb-1`}></div>
        <div className={`${line} w-4/6`}></div>
      </div>
    );
  }

  // text-only
  return (
    <div className="h-12 flex flex-col justify-center items-center space-y-1">
      <div className={`${line} w-5/6`}></div>
      <div className={`${line} w-full`}></div>
      <div className={`${line} w-5/6`}></div>
      <div className={`${line} w-3/6`}></div>
    </div>
  );
};

const AboutManager = () => {
  const [aboutData, setAboutData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    subtitle: '',
    description: '',
    image_url: '',
    highlights: [],
    cta_text: '',
    cta_link: '',
    layout: 'image-left',
    text_align: 'left',
    spacing: 'compact',
    extra_images: []
  });

  const [newHighlight, setNewHighlight] = useState('');
  const descriptionRef = useRef(null);

  useEffect(() => { loadAbout(); }, []);

  const loadAbout = async () => {
    setLoading(true);
    try {
      const data = await contentService.getAbout();
      if (data) {
        setAboutData(data);
        setFormData({
          title: data.title || '',
          subtitle: data.subtitle || '',
          description: data.description || '',
          image_url: data.image_url || '',
          highlights: data.highlights || [],
          cta_text: data.cta_text || '',
          cta_link: data.cta_link || '',
          layout: data.layout || 'image-left',
          text_align: data.text_align || 'left',
          spacing: data.spacing || 'compact',
          extra_images: Array.isArray(data.extra_images) ? data.extra_images : []
        });
      }
    } catch (error) {
      console.error('Errore caricamento About:', error);
      alert('❌ Errore nel caricamento');
    }
    setLoading(false);
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadService.uploadImage(file);
      if (url) {
        updateField('image_url', url);
        alert('✅ Immagine caricata su Cloudinary!');
      }
    } catch (error) {
      alert('❌ Errore durante l\'upload: ' + error.message);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (aboutData) {
        await contentService.updateAbout(aboutData.id, formData);
      } else {
        await contentService.createAbout(formData);
      }
      await loadAbout();
      alert('✅ Sezione "Chi Siamo" salvata con successo!');
    } catch (error) {
      console.error('Errore salvataggio:', error);
      alert('❌ Errore nel salvataggio: ' + error.message);
    }
    setSaving(false);
  };

  const updateField = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  // --- Foto da inserire dentro il testo ---
  const handleExtraImagesUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (files.length === 0) return;
    setUploading(true);
    try {
      const uploaded = [];
      for (const file of files) {
        const url = await uploadService.uploadImage(file);
        if (url) uploaded.push({ url, size: 'medium', caption: '' });
      }
      if (uploaded.length > 0) {
        setFormData(prev => ({ ...prev, extra_images: [...prev.extra_images, ...uploaded] }));
      }
    } catch (error) {
      alert('❌ Errore durante l\'upload: ' + error.message);
    } finally {
      setUploading(false);
    }
  };

  const updateExtraImage = (index, field, value) => {
    setFormData(prev => ({
      ...prev,
      extra_images: prev.extra_images.map((img, i) => (i === index ? { ...img, [field]: value } : img))
    }));
  };

  // Elimina la foto e aggiorna i segnaposto nel testo: [foto:N] della foto eliminata sparisce, i successivi scalano di uno
  const removeExtraImage = (index) => {
    const removedNumber = index + 1;
    setFormData(prev => ({
      ...prev,
      extra_images: prev.extra_images.filter((_, i) => i !== index),
      description: prev.description
        .replace(/\[foto:(\d+)\]/g, (match, n) => {
          const num = Number(n);
          if (num === removedNumber) return '';
          return num > removedNumber ? `[foto:${num - 1}]` : match;
        })
        .replace(/\n{3,}/g, '\n\n')
    }));
  };

  // Inserisce [foto:N] nel punto in cui si trova il cursore nella descrizione
  const insertPhotoMarker = (number) => {
    const marker = `[foto:${number}]`;
    const textarea = descriptionRef.current;
    const current = formData.description;
    const start = textarea ? textarea.selectionStart : current.length;
    const end = textarea ? textarea.selectionEnd : current.length;
    const before = current.slice(0, start).replace(/\s+$/, '');
    const after = current.slice(end).replace(/^\s+/, '');
    const prefix = before ? '\n\n' : '';
    const suffix = after ? '\n\n' : '';

    updateField('description', `${before}${prefix}${marker}${suffix}${after}`);

    setTimeout(() => {
      if (textarea) {
        const position = before.length + prefix.length + marker.length;
        textarea.focus();
        textarea.setSelectionRange(position, position);
      }
    }, 0);
  };

  const addHighlight = () => {
    if (newHighlight.trim()) {
      setFormData(prev => ({ ...prev, highlights: [...prev.highlights, newHighlight.trim()] }));
      setNewHighlight('');
    }
  };

  const removeHighlight = (index) => {
    setFormData(prev => ({ ...prev, highlights: prev.highlights.filter((_, i) => i !== index) }));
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
        <h3 className="text-2xl font-light text-gray-900 mb-2">Gestione Sezione "Chi Siamo"</h3>
        <p className="text-sm text-gray-600">Personalizza la sezione About con la vostra storia</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Titolo *</label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => updateField('title', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                placeholder="Es: Chi Siamo"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Sottotitolo</label>
              <input
                type="text"
                value={formData.subtitle}
                onChange={(e) => updateField('subtitle', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                placeholder="Es: La nostra storia"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Descrizione *</label>
              <textarea
                ref={descriptionRef}
                value={formData.description}
                onChange={(e) => updateField('description', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent h-40"
                placeholder="Raccontate la vostra storia..."
                required
              />
              <p className="text-xs text-gray-500 mt-1">{formData.description.length} caratteri</p>
            </div>

            {/* Foto nel testo */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <ImageIcon size={16} className="inline mr-1" />
                Foto nel testo
              </label>
              <p className="text-xs text-gray-500 mb-3">
                Carica le foto, poi clicca nella descrizione nel punto desiderato e premi "Inserisci nel testo".
                Nel testo comparirà un segnaposto tipo <span className="font-mono">[foto:1]</span>, che sul sito diventa la foto.
              </p>

              <label className="cursor-pointer block mb-4">
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 hover:border-teal-500 transition text-center">
                  <Upload className="mx-auto mb-1 text-gray-400" size={24} />
                  <p className="text-sm text-gray-600">
                    {uploading ? '⏳ Caricamento...' : '📤 Carica una o più foto'}
                  </p>
                </div>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleExtraImagesUpload}
                  className="hidden"
                  disabled={uploading}
                />
              </label>

              {formData.extra_images.length > 0 && (
                <div className="space-y-3">
                  {formData.extra_images.map((img, index) => (
                    <div key={index} className="flex flex-col sm:flex-row gap-3 p-3 bg-gray-50 border border-gray-200 rounded-lg">
                      <img src={img.url} alt={`Foto ${index + 1}`} className="w-full sm:w-28 h-24 object-cover rounded-lg" />
                      <div className="flex-1 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium text-gray-700">
                            Foto {index + 1} <span className="font-mono text-xs text-gray-500">[foto:{index + 1}]</span>
                          </span>
                          <button
                            type="button"
                            onClick={() => removeExtraImage(index)}
                            className="p-1 text-red-600 hover:bg-red-50 rounded"
                            title="Elimina foto"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <div className="inline-flex rounded-lg border border-gray-300 overflow-hidden">
                            {PHOTO_SIZE_OPTIONS.map(option => (
                              <button
                                key={option.value}
                                type="button"
                                onClick={() => updateExtraImage(index, 'size', option.value)}
                                className={`px-3 py-1 text-xs transition ${
                                  (img.size || 'medium') === option.value
                                    ? 'bg-teal-600 text-white'
                                    : 'bg-white text-gray-700 hover:bg-gray-50'
                                }`}
                              >
                                {option.label}
                              </button>
                            ))}
                          </div>
                          <button
                            type="button"
                            onClick={() => insertPhotoMarker(index + 1)}
                            className="px-3 py-1 text-xs bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition"
                          >
                            Inserisci nel testo
                          </button>
                        </div>

                        <input
                          type="text"
                          value={img.caption || ''}
                          onChange={(e) => updateExtraImage(index, 'caption', e.target.value)}
                          className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                          placeholder="Didascalia (opzionale)"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Layout */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Layout della sezione</label>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                {LAYOUT_OPTIONS.map(option => {
                  const selected = formData.layout === option.value;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => updateField('layout', option.value)}
                      className={`p-3 rounded-lg border-2 text-left transition ${
                        selected ? 'border-teal-600 bg-teal-50' : 'border-gray-200 hover:border-teal-300'
                      }`}
                    >
                      <LayoutThumb type={option.value} />
                      <p className={`text-xs mt-2 ${selected ? 'text-teal-700 font-medium' : 'text-gray-600'}`}>
                        {option.label}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Allineamento testo */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Allineamento del testo</label>
              <div className="inline-flex rounded-lg border border-gray-300 overflow-hidden">
                {ALIGN_OPTIONS.map(option => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => updateField('text_align', option.value)}
                    className={`px-4 py-2 text-sm transition ${
                      formData.text_align === option.value
                        ? 'bg-teal-600 text-white'
                        : 'bg-white text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Spaziatura */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Spaziatura della sezione</label>
              <div className="inline-flex rounded-lg border border-gray-300 overflow-hidden">
                {SPACING_OPTIONS.map(option => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => updateField('spacing', option.value)}
                    className={`px-4 py-2 text-sm transition ${
                      formData.spacing === option.value
                        ? 'bg-teal-600 text-white'
                        : 'bg-white text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Regola margini, dimensione del testo e altezza della foto. Le righe vuote tra i paragrafi vengono ridotte automaticamente.
              </p>
            </div>

            {/* Upload immagine */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <ImageIcon size={16} className="inline mr-1" />
                Immagine
              </label>

              <label className="cursor-pointer block mb-4">
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 hover:border-teal-500 transition text-center">
                  <Upload className="mx-auto mb-2 text-gray-400" size={32} />
                  <p className="text-sm text-gray-600 mb-1">
                    {uploading ? '⏳ Caricamento su Cloudinary...' : '📤 Clicca per caricare un\'immagine'}
                  </p>
                  <p className="text-xs text-gray-400">JPG, PNG, WebP (max 10MB) · Le immagini vengono caricate su Cloudinary</p>
                </div>
                <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" disabled={uploading} />
              </label>

              <div className="flex items-center gap-4 my-4">
                <div className="flex-1 border-t border-gray-300"></div>
                <span className="text-sm text-gray-500">oppure</span>
                <div className="flex-1 border-t border-gray-300"></div>
              </div>

              <div>
                <label className="block text-xs text-gray-600 mb-2">Inserisci URL immagine</label>
                <input
                  type="url"
                  value={formData.image_url}
                  onChange={(e) => updateField('image_url', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                  placeholder="https://..."
                  disabled={uploading}
                />
              </div>

              {formData.image_url && (
                <div className="mt-4">
                  <p className="text-xs text-gray-600 mb-2">Anteprima:</p>
                  <div className="relative group">
                    <img src={formData.image_url} alt="Anteprima" className="w-full max-w-md h-48 object-cover rounded-lg border-2 border-gray-200" />
                    <button
                      type="button"
                      onClick={() => updateField('image_url', '')}
                      className="absolute top-2 right-2 bg-red-500 text-white p-2 rounded-lg opacity-0 group-hover:opacity-100 transition"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Punti Chiave (opzionale)</label>
              {formData.highlights.length > 0 && (
                <div className="space-y-2 mb-4">
                  {formData.highlights.map((highlight, index) => (
                    <div key={index} className="flex items-center gap-2 bg-gray-50 p-3 rounded-lg">
                      <span className="flex-shrink-0 w-6 h-6 bg-teal-100 text-teal-600 rounded-full flex items-center justify-center text-sm font-semibold">{index + 1}</span>
                      <span className="flex-1 text-gray-700">{highlight}</span>
                      <button type="button" onClick={() => removeHighlight(index)} className="p-1 text-red-600 hover:bg-red-50 rounded">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newHighlight}
                  onChange={(e) => setNewHighlight(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addHighlight())}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                  placeholder="Aggiungi un punto chiave..."
                />
                <button type="button" onClick={addHighlight} className="px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition flex items-center gap-2">
                  <Plus size={18} />Aggiungi
                </button>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4 pt-4 border-t">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Testo Pulsante CTA</label>
                <input type="text" value={formData.cta_text} onChange={(e) => updateField('cta_text', e.target.value)} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent" placeholder="Es: Contattaci" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Link Pulsante CTA</label>
                <input type="url" value={formData.cta_link} onChange={(e) => updateField('cta_link', e.target.value)} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent" placeholder="https://..." />
              </div>
            </div>
          </div>
        </div>

        {showPreview && (
          <div className="rounded-xl border border-gray-200 overflow-hidden">
            <p className="text-xs text-gray-500 bg-gray-50 px-4 py-2 border-b border-gray-200">
              Anteprima (non ancora salvata)
            </p>
            <AboutContent data={formData} withId={false} />
          </div>
        )}

        <div className="flex justify-between items-center">
          <button type="button" onClick={() => setShowPreview(!showPreview)} className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition">
            {showPreview ? 'Nascondi' : 'Mostra'} Anteprima
          </button>
          <button type="submit" disabled={saving || uploading} className="px-6 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition flex items-center gap-2 disabled:opacity-50">
            {saving ? <><div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>Salvataggio...</> : <><Save size={18} />Salva Modifiche</>}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AboutManager;
