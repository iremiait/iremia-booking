import React, { useState, useEffect } from 'react';
import { Eye, EyeOff, GripVertical, ChevronUp, ChevronDown, Save } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { MENU_DEFINITIONS, DEFAULT_MENU } from '../../lib/menuConfig';

const MenuManager = () => {
  const [items, setItems] = useState([]);
  const [hiddenSections, setHiddenSections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [draggedIndex, setDraggedIndex] = useState(null);

  useEffect(() => { loadMenu(); }, []);

  const loadMenu = async () => {
    setLoading(true);
    try {
      const [menuRes, sectionsRes] = await Promise.all([
        supabase.from('menu_items').select('*').order('order_position', { ascending: true }),
        supabase.from('section_visibility').select('section_name, is_visible'),
      ]);

      if (menuRes.error) throw menuRes.error;

      const rows = (menuRes.data || []).filter(r => MENU_DEFINITIONS[r.item_key]);
      const present = new Set(rows.map(r => r.item_key));
      const missing = DEFAULT_MENU.filter(d => !present.has(d.item_key));

      setItems([
        ...rows.map(r => ({ item_key: r.item_key, label: r.label, is_visible: r.is_visible })),
        ...missing,
      ]);
      setHiddenSections(
        (sectionsRes.data || []).filter(s => !s.is_visible).map(s => s.section_name)
      );
      setDirty(false);
    } catch (error) {
      console.error('Errore caricamento menu:', error);
      alert('❌ Errore nel caricamento del menu. Hai eseguito l\'SQL per creare la tabella menu_items?');
    }
    setLoading(false);
  };

  const markChanged = (newItems) => {
    setItems(newItems);
    setDirty(true);
  };

  const moveItem = (from, to) => {
    if (to < 0 || to >= items.length) return;
    const newItems = [...items];
    const [moved] = newItems.splice(from, 1);
    newItems.splice(to, 0, moved);
    markChanged(newItems);
  };

  const updateLabel = (index, value) => {
    markChanged(items.map((item, i) => (i === index ? { ...item, label: value } : item)));
  };

  const toggleVisible = (index) => {
    markChanged(items.map((item, i) => (i === index ? { ...item, is_visible: !item.is_visible } : item)));
  };

  // Trascinamento (computer)
  const handleDragStart = (index) => setDraggedIndex(index);

  const handleDragOver = (e, index) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === index) return;
    moveItem(draggedIndex, index);
    setDraggedIndex(index);
  };

  const handleDragEnd = () => setDraggedIndex(null);

  const handleSave = async () => {
    setSaving(true);
    try {
      const payload = items.map((item, index) => ({
        item_key: item.item_key,
        label: (item.label || '').trim() || MENU_DEFINITIONS[item.item_key].label,
        is_visible: item.is_visible,
        order_position: index,
        updated_at: new Date().toISOString(),
      }));

      const { error } = await supabase
        .from('menu_items')
        .upsert(payload, { onConflict: 'item_key' });

      if (error) throw error;

      await loadMenu();
      alert('✅ Menu salvato con successo!');
    } catch (error) {
      console.error('Errore salvataggio menu:', error);
      alert('❌ Errore nel salvataggio del menu: ' + error.message);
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

  const previewLabels = items
    .filter(item => item.is_visible)
    .map(item => (item.label || '').trim() || MENU_DEFINITIONS[item.item_key].label);

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-2xl font-light text-gray-900 mb-2">Menu del sito</h3>
        <p className="text-sm text-gray-600">
          Scegli quali voci mostrare nel menu in alto, in che ordine e con quale nome.
        </p>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex gap-3">
          <div className="text-blue-600 text-xl">💡</div>
          <ul className="text-sm text-blue-800 space-y-1">
            <li>• Trascina le voci con l'icona <GripVertical size={14} className="inline" />, oppure usa le frecce su/giù (utili da telefono)</li>
            <li>• Puoi cambiare il nome di ogni voce senza cambiare il titolo della sezione</li>
            <li>• Una voce compare nel menu solo se è attiva qui <strong>e</strong> la sua sezione è visibile in Visibilità</li>
            <li>• Ricordati di premere "Salva menu"</li>
          </ul>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
        <p className="text-xs text-gray-500 mb-2">Anteprima del menu (senza considerare la visibilità delle sezioni)</p>
        <p className="text-sm text-gray-800">
          {previewLabels.length > 0 ? previewLabels.join('  ·  ') : 'Nessuna voce attiva'}
        </p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 divide-y divide-gray-200">
        {items.map((item, index) => {
          const sectionHidden = hiddenSections.includes(MENU_DEFINITIONS[item.item_key].section);
          return (
            <div
              key={item.item_key}
              draggable
              onDragStart={() => handleDragStart(index)}
              onDragOver={(e) => handleDragOver(e, index)}
              onDragEnd={handleDragEnd}
              className={`p-4 transition ${draggedIndex === index ? 'bg-teal-50' : 'hover:bg-gray-50'}`}
            >
              <div className="flex items-center gap-3 flex-wrap sm:flex-nowrap">
                <div className="text-gray-400 cursor-grab active:cursor-grabbing">
                  <GripVertical size={22} />
                </div>

                <div className="w-7 h-7 bg-teal-100 text-teal-700 rounded-full flex items-center justify-center font-semibold text-sm flex-shrink-0">
                  {index + 1}
                </div>

                <div className="flex-1 min-w-[160px]">
                  <input
                    type="text"
                    value={item.label}
                    onChange={(e) => updateLabel(index, e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                    placeholder={MENU_DEFINITIONS[item.item_key].label}
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Porta a <span className="font-mono">{MENU_DEFINITIONS[item.item_key].href}</span>
                    {sectionHidden && (
                      <span className="ml-2 text-amber-700">· sezione nascosta: la voce non compare</span>
                    )}
                  </p>
                </div>

                <div className="flex items-center gap-2 ml-auto">
                  <button
                    type="button"
                    onClick={() => moveItem(index, index - 1)}
                    disabled={index === 0}
                    className="p-2 rounded-lg bg-gray-100 text-gray-600 hover:bg-gray-200 disabled:opacity-30"
                    title="Sposta su"
                  >
                    <ChevronUp size={18} />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveItem(index, index + 1)}
                    disabled={index === items.length - 1}
                    className="p-2 rounded-lg bg-gray-100 text-gray-600 hover:bg-gray-200 disabled:opacity-30"
                    title="Sposta giù"
                  >
                    <ChevronDown size={18} />
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleVisible(index)}
                    className={`p-2 rounded-lg flex items-center gap-2 transition ${
                      item.is_visible
                        ? 'bg-green-100 text-green-700 hover:bg-green-200'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {item.is_visible ? <Eye size={18} /> : <EyeOff size={18} />}
                    <span className="text-sm font-medium hidden sm:inline">
                      {item.is_visible ? 'Nel menu' : 'Nascosta'}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={handleSave}
          disabled={saving || !dirty}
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
              Salva menu
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default MenuManager;
