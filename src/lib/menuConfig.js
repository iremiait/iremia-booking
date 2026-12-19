// Voci di menu disponibili: ogni voce punta a un'ancora e dipende da una sezione.
// "section" è il nome usato nella tabella section_visibility: se quella sezione è
// nascosta, la voce non compare nel menu anche se è attiva.
export const MENU_DEFINITIONS = {
  appartamento: { href: '#appartamento', label: "L'Appartamento", section: 'apartment' },
  about: { href: '#about', label: 'Chi siamo', section: 'about' },
  galleria: { href: '#galleria', label: 'Galleria', section: 'gallery' },
  zona: { href: '#zona', label: 'La Zona', section: 'zone' },
  contatti: { href: '#contatti', label: 'Contatti', section: 'contact' },
  activities: { href: '#activities', label: 'Cosa fare', section: 'activities' },
  restaurants: { href: '#restaurants', label: 'Dove mangiare', section: 'restaurants' },
  poi: { href: '#poi', label: 'Luoghi da visitare', section: 'poi' },
  faqs: { href: '#faqs', label: 'FAQ', section: 'faqs' },
};

// Menu di partenza (usato se la tabella menu_items è vuota o non esiste ancora)
export const DEFAULT_MENU = [
  { item_key: 'appartamento', label: "L'Appartamento", is_visible: true },
  { item_key: 'about', label: 'Chi siamo', is_visible: true },
  { item_key: 'galleria', label: 'Galleria', is_visible: true },
  { item_key: 'zona', label: 'La Zona', is_visible: true },
  { item_key: 'contatti', label: 'Contatti', is_visible: true },
  { item_key: 'activities', label: 'Cosa fare', is_visible: false },
  { item_key: 'restaurants', label: 'Dove mangiare', is_visible: false },
  { item_key: 'poi', label: 'Luoghi da visitare', is_visible: false },
  { item_key: 'faqs', label: 'FAQ', is_visible: false },
];

// Costruisce le voci del menu del sito: ordine scelto in dashboard, solo voci attive
// e solo se la sezione collegata è visibile.
export const buildMenuLinks = (rows, visibleSections) => {
  const known = (rows || [])
    .filter(r => MENU_DEFINITIONS[r.item_key])
    .sort((a, b) => (a.order_position || 0) - (b.order_position || 0));

  // Voci non ancora presenti nel database: in fondo, con le impostazioni di partenza
  const present = new Set(known.map(r => r.item_key));
  const missing = DEFAULT_MENU.filter(d => !present.has(d.item_key));

  return [...known, ...missing]
    .filter(r => r.is_visible !== false)
    .filter(r => visibleSections.includes(MENU_DEFINITIONS[r.item_key].section))
    .map(r => ({
      href: MENU_DEFINITIONS[r.item_key].href,
      label: (r.label || '').trim() || MENU_DEFINITIONS[r.item_key].label,
    }));
};
