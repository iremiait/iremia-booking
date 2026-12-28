import React, { useState, useEffect, useRef } from 'react';
import Popup from './components/Popup';
import CookieBanner from './components/CookieBanner';
import Hero from './components/Hero';
import Apartment from './components/Apartment';
import HouseRules from './components/HouseRules';
import About from './components/About';
import Activities from './components/Activities';
import Restaurants from './components/Restaurants';
import POI from './components/POI';
import FAQs from './components/FAQs';
import Gallery from './components/Gallery';
import Reviews from './components/Reviews';
import Zone from './components/Zone';
import { SnowFall, SnowDrifts } from './components/Snow';
import BookingSection from './components/BookingSection';
import Features from './components/Features';
import Welcome from './components/Welcome';
import Contact from './components/Contact';
import Footer from './components/Footer';
import { supabase } from './lib/supabase';
import { reviewService } from './lib/reviewService';
import { contentService } from './lib/contentService';
import { themeService } from './lib/themeService';
import { buildMenuLinks } from './lib/menuConfig';

// Ordine di base delle sezioni (usato se manca una riga nella tabella section_visibility)
const DEFAULT_ORDER = [
  'hero', 'welcome', 'apartment', 'features', 'house_rules', 'booking', 'about', 'activities',
  'restaurants', 'poi', 'faqs', 'gallery', 'reviews', 'zone', 'contact',
];

// Sezioni sempre mostrate finché non vengono nascoste esplicitamente dalla dashboard
const ALWAYS_PRESENT = ['hero', 'welcome', 'apartment', 'features', 'house_rules', 'booking', 'gallery', 'reviews', 'zone', 'contact'];

// Costruisce l'elenco delle sezioni visibili, nell'ordine scelto in Visibilità & Ordine
const buildSectionList = (rows) => {
  const known = rows
    .filter(r => DEFAULT_ORDER.includes(r.section_name))
    .sort((a, b) => (a.order_position || 0) - (b.order_position || 0))
    .map(r => ({ name: r.section_name, visible: r.is_visible !== false }));

  // Sezioni fisse senza riga nel database: restano nella loro posizione abituale
  ALWAYS_PRESENT.forEach(name => {
    if (known.some(s => s.name === name)) return;
    const defaultIndex = DEFAULT_ORDER.indexOf(name);
    let insertAt = 0;
    known.forEach((s, i) => {
      if (DEFAULT_ORDER.indexOf(s.name) < defaultIndex) insertAt = i + 1;
    });
    known.splice(insertAt, 0, { name, visible: true });
  });

  return known.filter(s => s.visible).map(s => s.name);
};

const NavLink = ({ href, children, onClick, style, onMouseEnter, onMouseLeave, className }) => {
  return React.createElement('a', { href, onClick, style, onMouseEnter, onMouseLeave, className }, children);
};

const ExtLink = ({ href, children, onClick, style, onMouseEnter, onMouseLeave, className }) => {
  return React.createElement('a', { href, target: '_blank', rel: 'noopener noreferrer', onClick, style, onMouseEnter, onMouseLeave, className }, children);
};

// Valori ricordati dal browser: alla visita successiva il sito parte già con colori e logo giusti
const THEME_KEYS = [
  '--color-primary', '--color-primary-dark', '--color-primary-light', '--color-primary-50',
  '--color-primary-100', '--color-accent', '--color-accent-dark', '--color-accent-light',
  '--color-text-primary', '--color-text-secondary', '--color-text-muted', '--color-bg-primary',
  '--color-bg-secondary', '--color-bg-card', '--color-bg-header',
];
const readCache = (key) => {
  try { return localStorage.getItem(key) || ''; } catch (e) { return ''; }
};
const writeCache = (key, value) => {
  try { if (value) localStorage.setItem(key, value); } catch (e) { /* niente */ }
};

// Link WhatsApp con messaggio già scritto
const DEFAULT_WA_BASE = 'https://wa.me/393474160611';
const DEFAULT_WA_BOOK = 'Ciao! Vorrei prenotare';
const DEFAULT_WA_ASK = 'Ciao! Vorrei chiedere la disponibilità per un soggiorno a Iremia';
const buildWhatsappLink = (base, message) =>
  `${base}${base.includes('?') ? '&' : '?'}text=${encodeURIComponent(message)}`;

// Logo dell'header: si mostra solo quando è caricato, con una dissolvenza, senza salti di dimensione
const HeaderLogo = ({ src }) => {
  const [loaded, setLoaded] = useState(false);
  const imgRef = useRef(null);
  const size = 'h-12 md:h-24 lg:h-20 xl:h-24';

  useEffect(() => {
    if (imgRef.current && imgRef.current.complete && imgRef.current.naturalWidth > 0) setLoaded(true);
  }, [src]);

  if (!src) return <div aria-hidden="true" className={`${size} w-24`} />;

  return (
    <img
      ref={imgRef}
      src={src}
      alt="Iremia"
      className={size}
      style={{ opacity: loaded ? 1 : 0, transition: 'opacity 0.25s ease' }}
      onLoad={() => setLoaded(true)}
    />
  );
};

function App() {
  const [heroImage, setHeroImage] = useState(() => readCache('iremia_hero'));
  const [logoImage, setLogoImage] = useState(() => readCache('iremia_logo'));
  const [hasCache] = useState(() => Boolean(readCache('iremia_logo') && readCache('iremia_theme_vars')));
  const [veilTimedOut, setVeilTimedOut] = useState(false);
  const [galleryImages, setGalleryImages] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [sectionRows, setSectionRows] = useState([]);
  const [menuRows, setMenuRows] = useState([]);
  const [sectionsReady, setSectionsReady] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Sicurezza: se i dati tardano, il velo sparisce comunque dopo 3 secondi
  useEffect(() => {
    const timer = setTimeout(() => setVeilTimedOut(true), 3000);
    return () => clearTimeout(timer);
  }, []);
  const [whatsappBase, setWhatsappBase] = useState(DEFAULT_WA_BASE);
  const [whatsappMessages, setWhatsappMessages] = useState({ book: '', ask: '' });
  const [showWhatsapp, setShowWhatsapp] = useState(false);
  const [askButtonText, setAskButtonText] = useState('Chiedi disponibilità');

  // Menu: ordine, nomi e voci attive si gestiscono in dashboard (scheda "Menu").
  // Una voce compare solo se la sua sezione è visibile in Visibilità.
  const whatsappLink = buildWhatsappLink(whatsappBase, whatsappMessages.book || DEFAULT_WA_BOOK);
  const whatsappAskLink = buildWhatsappLink(whatsappBase, whatsappMessages.ask || DEFAULT_WA_ASK);
  const visibleSections = buildSectionList(sectionRows);
  const snowRow = sectionRows.find(r => r.section_name === 'snow');
  const showSnow = sectionsReady && (snowRow ? snowRow.is_visible !== false : true);
  const navLinks = buildMenuLinks(menuRows, visibleSections);

  useEffect(() => {
    const handleScroll = () => setShowWhatsapp(window.scrollY > 300);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const loadAll = async () => {
      try {
        const [
          themeData,
          contactData,
          imagesData,
          reviewsData,
          sectionsData,
          menuData,
          ctaData,
        ] = await Promise.all([
          themeService.getTheme().catch(() => null),
          contentService.getContactInfo().catch(() => null),
          supabase.from('site_images').select('*').maybeSingle().then(r => r.data).catch(() => null),
          reviewService.getActiveReviews().catch(() => []),
          contentService.getSectionVisibility().catch(() => []),
          supabase.from('menu_items').select('*').then(r => r.data || []).catch(() => []),
          supabase.from('cta_section').select('button_text').maybeSingle().then(r => r.data).catch(() => null),
        ]);

        if (ctaData?.button_text?.trim()) setAskButtonText(ctaData.button_text.trim());

        if (themeData) {
          themeService.applyTheme(themeData);
          const vars = {};
          THEME_KEYS.forEach((key) => { vars[key] = document.documentElement.style.getPropertyValue(key); });
          writeCache('iremia_theme_vars', JSON.stringify(vars));
        }

        if (contactData?.whatsapp_link) setWhatsappBase(contactData.whatsapp_link);
        setWhatsappMessages({
          book: (contactData?.whatsapp_message_book || '').trim(),
          ask: (contactData?.whatsapp_message_ask || '').trim(),
        });

        if (imagesData) {
          if (imagesData.hero_url) {
            setHeroImage(imagesData.hero_url);
            writeCache('iremia_hero', imagesData.hero_url);
          }
          if (imagesData.logo_url) {
            setLogoImage(imagesData.logo_url);
            writeCache('iremia_logo', imagesData.logo_url);
          }
          if (imagesData.gallery_urls?.length > 0) {
            setGalleryImages(
              imagesData.gallery_urls.map((item, index) =>
                typeof item === 'string'
                  ? { src: item, alt: `Foto ${index + 1}` }
                  : { src: item.url, alt: item.alt || `Foto ${index + 1}` }
              )
            );
          }
        }

        // Il vecchio logo del progetto serve solo se nel database non ce n'è nessuno
        setLogoImage((prev) => prev || '/logo.png');

        setReviews(reviewsData);
        setReviewsLoading(false);

        setSectionRows(sectionsData);
        setMenuRows(menuData);
        setSectionsReady(true);

      } catch (error) {
        console.error('Errore caricamento dati:', error);
        setLogoImage((prev) => prev || '/logo.png');
        setReviewsLoading(false);
        setSectionsReady(true);
      }
    };

    loadAll();
  }, []);

  const renderSection = (name) => {
    switch (name) {
      case 'hero': return <Hero heroImage={heroImage} bookingLink={whatsappLink} />;
      case 'welcome': return <Welcome />;
      case 'apartment': return <Apartment />;
      case 'features': return <Features />;
      case 'house_rules': return <HouseRules />;
      case 'booking': return <BookingSection />;
      case 'about': return <About />;
      case 'activities': return <Activities />;
      case 'restaurants': return <Restaurants />;
      case 'poi': return <POI />;
      case 'faqs': return <FAQs />;
      case 'gallery': return <Gallery galleryImages={galleryImages} />;
      case 'reviews': return <Reviews reviews={reviews} loading={reviewsLoading} />;
      case 'zone': return <Zone />;
      case 'contact': return <Contact />;
      default: return null;
    }
  };

  return (
    <div
      id="top"
      className="min-h-screen"
      style={{ background: 'linear-gradient(to bottom, var(--color-primary-100), var(--color-primary-50), var(--color-primary-100))' }}
    >
      {/* Primissima visita: un velo pulito finché non arrivano colori e logo, poi dissolvenza */}
      {!hasCache && (
        <div
          aria-hidden="true"
          style={{
            position: 'fixed', inset: 0, zIndex: 100, backgroundColor: '#f0fdfa',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            opacity: sectionsReady || veilTimedOut ? 0 : 1, transition: 'opacity 0.4s ease', pointerEvents: 'none',
          }}
        >
          <div
            className="animate-spin rounded-full h-10 w-10 border-4 border-t-transparent"
            style={{ borderColor: '#1B7B7E', borderTopColor: 'transparent' }}
          ></div>
        </div>
      )}
      <Popup />
      <CookieBanner />
      {showSnow && <SnowFall />}

      <header className="shadow-sm sticky top-0 z-50" style={{ backgroundColor: 'var(--color-bg-header)' }}>
        <div className="max-w-7xl mx-auto px-4 py-2 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <NavLink href="#top" className="cursor-pointer flex-shrink-0">
              {/* FIX: logo più compatto, testo più visibile su entrambi mobile e desktop */}
              <HeaderLogo key={logoImage} src={logoImage} />
            </NavLink>

            <nav className="hidden lg:flex gap-6 items-center">
              {navLinks.map(link => (
                <NavLink
                  key={link.href}
                  href={link.href}
                  className="font-medium whitespace-nowrap transition-colors text-gray-700"
                  onMouseEnter={e => e.currentTarget.style.color = 'var(--color-primary)'}
                  onMouseLeave={e => e.currentTarget.style.color = '#374151'}
                >
                  {link.label}
                </NavLink>
              ))}
              <ExtLink
                href={whatsappLink}
                className="text-white px-4 py-2 rounded-lg transition-all font-medium"
                style={{ backgroundColor: 'var(--color-primary)' }}
                onMouseEnter={e => e.currentTarget.style.backgroundColor = 'var(--color-primary-dark)'}
                onMouseLeave={e => e.currentTarget.style.backgroundColor = 'var(--color-primary)'}
              >
                Prenota
              </ExtLink>
            </nav>

            <button
              className="lg:hidden text-gray-700 focus:outline-none"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              style={{ color: mobileMenuOpen ? 'var(--color-primary)' : undefined }}
            >
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                  d={mobileMenuOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"} />
              </svg>
            </button>
          </div>

          {mobileMenuOpen && (
            <div className="lg:hidden mt-4 pb-4 max-h-[calc(100vh-5rem)] overflow-y-auto">
              <nav className="flex flex-col space-y-3">
                {navLinks.map(link => (
                  <NavLink
                    key={link.href}
                    href={link.href}
                    className="font-medium transition-colors py-2 text-gray-700"
                    style={{ borderBottom: '1px solid var(--color-primary-100)' }}
                    onClick={() => setMobileMenuOpen(false)}
                    onMouseEnter={e => e.currentTarget.style.color = 'var(--color-primary)'}
                    onMouseLeave={e => e.currentTarget.style.color = '#374151'}
                  >
                    {link.label}
                  </NavLink>
                ))}
                <ExtLink
                  href={whatsappLink}
                  className="text-white px-4 py-3 rounded-lg text-center font-medium transition-all"
                  style={{ backgroundColor: 'var(--color-primary)' }}
                  onMouseEnter={e => e.currentTarget.style.backgroundColor = 'var(--color-primary-dark)'}
                  onMouseLeave={e => e.currentTarget.style.backgroundColor = 'var(--color-primary)'}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Prenota
                </ExtLink>
              </nav>
            </div>
          )}
        </div>
      </header>

      <main>
        {visibleSections.map(name => (
          <React.Fragment key={name}>{renderSection(name)}</React.Fragment>
        ))}
      </main>

      {showSnow && <SnowDrifts />}
      <Footer logoImage={logoImage} navLinks={navLinks} />

      <a
        href={whatsappAskLink}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={askButtonText}
        className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 p-4 sm:px-6 sm:py-4 rounded-full text-white shadow-lg transition-all duration-300 hover:scale-105 hover:shadow-xl"
        style={{
          backgroundColor: '#25D366',
          opacity: showWhatsapp ? 1 : 0,
          pointerEvents: showWhatsapp ? 'auto' : 'none',
          transform: showWhatsapp ? 'translateY(0) scale(1)' : 'translateY(16px) scale(0.95)',
        }}
      >
        <svg className="w-7 h-7 sm:w-8 sm:h-8 flex-shrink-0" fill="currentColor" viewBox="0 0 24 24">
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
        </svg>
        <span className="text-base font-semibold hidden sm:inline">{askButtonText}</span>
      </a>
    </div>
  );
}

export default App;
