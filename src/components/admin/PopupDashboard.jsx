import React, { useState, useEffect } from 'react';
import { LogOut, ExternalLink } from 'lucide-react';
import ImageManager from './ImageManager';
import ReviewManager from './ReviewManager';
import AboutManager from './AboutManager';
import ActivityManager from './ActivityManager';
import RestaurantManager from './RestaurantManager';
import POIManager from './POIManager';
import FAQManager from './FAQManager';
import ContentVisibilityManager from './ContentVisibilityManager';
import MenuManager from './MenuManager';
import HouseRulesManager from './HouseRulesManager';
import BookingManager from './BookingManager';
import ContactInfoManager from './ContactInfoManager';
import HeroSectionManager from './HeroSectionManager';
import WelcomeManager from './WelcomeManager';
import PopupManager from './PopupManager';
import ThemeManager from './ThemeManager';
import ApartmentManager from './ApartmentManager';
import FeaturesManager from './FeaturesManager';
import ZoneManager from './ZoneManager';
import CtaManager from './CtaManager';
import CalendarManager from './CalendarManager';

const PopupDashboard = ({ onLogout }) => {
  const tabs = [
    { id: 'images', label: 'Immagini', icon: '🖼️', component: ImageManager },
    { id: 'reviews', label: 'Recensioni', icon: '⭐', component: ReviewManager },
    { id: 'hero', label: 'Hero Section', icon: '🎯', component: HeroSectionManager },
    { id: 'welcome', label: 'Benvenuto', icon: '💬', component: WelcomeManager },
    { id: 'apartment', label: 'Appartamento', icon: '🏠', component: ApartmentManager },
    { id: 'features', label: 'Cosa troverai', icon: '✨', component: FeaturesManager },
    { id: 'zone', label: 'La Zona', icon: '🗺️', component: ZoneManager },
    { id: 'cta', label: 'Invito a prenotare', icon: '📲', component: CtaManager },
    { id: 'about', label: 'Chi Siamo', icon: 'ℹ️', component: AboutManager },
    { id: 'houseRules', label: 'Regole Casa', icon: '📋', component: HouseRulesManager },
    { id: 'booking', label: 'Prenota', icon: '🔗', component: BookingManager },
    { id: 'calendar', label: 'Calendario', icon: '📅', component: CalendarManager },
    { id: 'contact', label: 'Contatti', icon: '📧', component: ContactInfoManager },
    { id: 'activities', label: 'Attività', icon: '🎿', component: ActivityManager },
    { id: 'restaurants', label: 'Ristoranti', icon: '🍽️', component: RestaurantManager },
    { id: 'poi', label: 'POI', icon: '📍', component: POIManager },
    { id: 'faq', label: 'FAQ', icon: '❓', component: FAQManager },
    { id: 'popup', label: 'Popup', icon: '💬', component: PopupManager },
    { id: 'visibility', label: 'Visibilità', icon: '👁️', component: ContentVisibilityManager },
    { id: 'menu', label: 'Menu', icon: '🧭', component: MenuManager },
    { id: 'theme', label: 'Tema', icon: '🎨', component: ThemeManager },
  ];

  const [activeTab, setActiveTab] = useState(tabs[0].id);
  const [toasts, setToasts] = useState([]);

  // Notifiche discrete: mentre la dashboard è aperta, i messaggi che prima comparivano come finestra
  // del browser (✅ salvato, ❌ errore) diventano piccole notifiche in alto a destra.
  // Alla chiusura della dashboard il comportamento originale viene ripristinato.
  useEffect(() => {
    const originalAlert = window.alert;
    window.alert = (message) => {
      const raw = String(message ?? '').trim();
      const type = raw.startsWith('❌') ? 'error' : raw.startsWith('✅') ? 'success' : 'info';
      const text = raw.replace(/^[✅❌]\s*/, '');
      const id = Date.now() + Math.random();
      setToasts((prev) => [...prev, { id, text, type }]);
      setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), type === 'error' ? 7000 : 3500);
    };
    return () => { window.alert = originalAlert; };
  }, []);

  const dismissToast = (id) => setToasts((prev) => prev.filter((t) => t.id !== id));

  const activeTabData = tabs.find(tab => tab.id === activeTab);
  const ActiveComponent = activeTabData?.component;

  const handleLogout = async () => {
    if (confirm('Sei sicuro di voler uscire?')) {
      await onLogout();
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-7xl mx-auto">

        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">📊 Dashboard Admin</h1>
            <p className="text-gray-600">Gestisci tutti i contenuti del sito Iremia</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setActiveTab('calendar')}
              aria-pressed={activeTab === 'calendar'}
              className={`flex items-center gap-2 px-5 py-2 border rounded-lg transition shadow-sm font-medium ${
                activeTab === 'calendar'
                  ? 'bg-amber-700 border-amber-700 text-white'
                  : 'bg-white border-gray-200 text-gray-700 hover:bg-amber-50 hover:text-amber-700 hover:border-amber-200'
              }`}
            >
              <span>📅</span>
              Calendario
            </button>
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-5 py-2 bg-white border border-gray-200 text-gray-700 rounded-lg hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200 transition shadow-sm font-medium"
            >
              <ExternalLink size={18} />
              Vai al sito
            </a>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-5 py-2 bg-white border border-gray-200 text-gray-700 rounded-lg hover:bg-red-50 hover:text-red-600 hover:border-red-200 transition shadow-sm font-medium"
            >
              <LogOut size={18} />
              Esci
            </button>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-lg mb-6 overflow-x-auto">
          <div className="flex gap-2 p-4 min-w-min">
            {tabs.filter(tab => tab.id !== 'calendar').map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`whitespace-nowrap px-4 py-2 rounded-lg font-medium transition-all flex items-center gap-2 ${
                  activeTab === tab.id
                    ? 'bg-amber-700 text-white shadow-lg'
                    : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
                }`}
              >
                <span className="text-lg">{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-lg p-6">
          {ActiveComponent ? (
            <>
              <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                <span className="text-3xl">{activeTabData.icon}</span>
                {activeTabData.label}
              </h2>
              <ActiveComponent />
            </>
          ) : (
            <div className="text-center py-12">
              <p className="text-gray-500 text-lg">Componente non trovato</p>
            </div>
          )}
        </div>

        <div className="mt-8 text-center text-gray-600 text-sm">
          <p>© {new Date().getFullYear()} Iremia Dashboard</p>
        </div>
      </div>

      {/* Notifiche */}
      <div
        aria-live="polite"
        className="fixed top-4 right-4 z-50 flex flex-col gap-2 w-[calc(100%-2rem)] sm:w-96 pointer-events-none"
      >
        {toasts.map((toast) => {
          const styles = {
            success: { bg: '#ecfdf5', border: '#6ee7b7', text: '#065f46', icon: '✅' },
            error: { bg: '#fef2f2', border: '#fca5a5', text: '#991b1b', icon: '❌' },
            info: { bg: '#eff6ff', border: '#93c5fd', text: '#1e40af', icon: 'ℹ️' },
          }[toast.type];
          return (
            <div
              key={toast.id}
              role={toast.type === 'error' ? 'alert' : 'status'}
              onClick={() => dismissToast(toast.id)}
              className="pointer-events-auto flex items-start gap-3 rounded-lg px-4 py-3 shadow-lg cursor-pointer"
              style={{
                backgroundColor: styles.bg,
                border: `1px solid ${styles.border}`,
                color: styles.text,
                animation: 'toastIn 0.25s ease-out',
              }}
            >
              <span className="text-lg leading-none mt-0.5">{styles.icon}</span>
              <p className="flex-1 text-sm font-medium break-words">{toast.text}</p>
              <span className="text-xs opacity-60 mt-0.5">✕</span>
            </div>
          );
        })}
      </div>
      <style>{`
        @keyframes toastIn {
          from { opacity: 0; transform: translateY(-8px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
};

export default PopupDashboard;
