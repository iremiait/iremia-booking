import React, { useState, useEffect } from 'react';
import { contentService } from '../lib/contentService';

const Footer = ({ logoImage, navLinks = [] }) => {
  const [contactData, setContactData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadContactInfo();
  }, []);

  const loadContactInfo = async () => {
    setLoading(true);
    try {
      const data = await contentService.getContactInfo();
      setContactData(data);
    } catch (error) {
      console.error('Errore caricamento contatti footer:', error);
    }
    setLoading(false);
  };

  const tagline = contactData?.tagline || 'Qui il tempo rallenta, a Lama Mocogno';
  const email = contactData?.email || 'iremiait@gmail.com';
  const phone = contactData?.phone || '+39 347 416 0611';
  const whatsappLink = contactData?.whatsapp_link || 'https://wa.me/393474160611';
  const addressLine1 = contactData?.address_line1 || 'Via per Palagano 28';
  const addressLine2 = contactData?.address_line2 || 'Lama Mocogno (MO)';
  const copyrightYear = contactData?.copyright_year || new Date().getFullYear();
  const cirCode = contactData?.cir_code || '036018-AT-00002';
  const cinCode = contactData?.cin_code || 'IT036018C2UE6SRL2D';

  return (
    <footer className="mt-20" style={{ backgroundColor: 'var(--color-primary-dark)', color: 'white' }}>
      <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Logo */}
          <div>
            {logoImage ? (
              <img
                src={logoImage}
                alt="Iremia"
                loading="lazy"
                className="h-24 mb-4 brightness-0 invert"
              />
            ) : (
              <div aria-hidden="true" className="h-24 mb-4" />
            )}
            <p className="text-sm mt-2" style={{ color: 'rgba(255,255,255,0.75)' }}>
              {tagline}
            </p>
          </div>

          {/* Contatti */}
          <div>
            <h4 className="text-lg font-medium mb-4">Contatti</h4>
            <div className="space-y-2 text-base">
              <a href={`mailto:${email}`} className="block transition-colors hover:opacity-80" style={{ color: 'rgba(255,255,255,0.8)' }}>
                📧 {email}
              </a>
              <a href={`tel:${phone}`} className="block transition-colors hover:opacity-80" style={{ color: 'rgba(255,255,255,0.8)' }}>
                📞 {phone}
              </a>
              <a href={whatsappLink} target="_blank" rel="noopener noreferrer" className="block transition-colors hover:opacity-80" style={{ color: 'rgba(255,255,255,0.8)' }}>
                💬 WhatsApp
              </a>
              <p className="pt-2" style={{ color: 'rgba(255,255,255,0.7)' }}>
                📍 {addressLine1}, {addressLine2}
              </p>
            </div>
          </div>

          {/* Esplora: stessi link del menu, gestiti dalla scheda Menu della dashboard */}
          {navLinks.length > 0 && (
            <div>
              <h4 className="text-lg font-medium mb-4">Esplora</h4>
              <div className="space-y-2 text-base">
                {navLinks.map(link => (
                  <a
                    key={link.href}
                    href={link.href}
                    className="block transition-colors hover:opacity-80"
                    style={{ color: 'rgba(255,255,255,0.8)' }}
                  >
                    {link.label}
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Accesso all'area riservata: discreto, riservato al titolare */}
        <div className="hidden md:flex justify-end mt-4">
          <a
            href="/admin"
            target="_blank"
            rel="nofollow noopener"
            aria-label="Area riservata"
            title="Area riservata"
            className="opacity-25 hover:opacity-80 transition-opacity"
            style={{ color: 'white' }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="11" width="18" height="11" rx="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
          </a>
        </div>

        <div className="mt-6 pt-6" style={{ borderTop: '1px solid rgba(255,255,255,0.15)' }}>
          <div className="text-center">
            <p className="text-sm" style={{ color: 'rgba(255,255,255,0.5)' }}>
              © {copyrightYear} Iremia.it · Casa Vacanza Lama Mocogno
            </p>
            <p className="text-xs mt-2" style={{ color: 'rgba(255,255,255,0.3)' }}>
              CIR: {cirCode} · CIN: {cinCode}
            </p>
            {/* Link legali */}
            <div className="flex items-center justify-center gap-4 mt-3">
              <a
                href="/privacy"
                className="text-xs transition-opacity hover:opacity-80"
                style={{ color: 'rgba(255,255,255,0.4)' }}
              >
                Privacy Policy
              </a>
              <span style={{ color: 'rgba(255,255,255,0.2)' }}>·</span>
              <a
                href="/cookie"
                className="text-xs transition-opacity hover:opacity-80"
                style={{ color: 'rgba(255,255,255,0.4)' }}
              >
                Cookie Policy
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
