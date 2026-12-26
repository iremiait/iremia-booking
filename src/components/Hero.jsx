import React, { useState, useEffect } from 'react';
import { contentService } from '../lib/contentService';

const Hero = ({ heroImage, bookingLink = '#contatti' }) => {
  const [heroData, setHeroData] = useState(null);
  const [imgReady, setImgReady] = useState(false);

  useEffect(() => {
    const fetchHeroData = async () => {
      try {
        const data = await contentService.getHeroSection();
        setHeroData(data);
      } catch (error) {
        console.error('Errore caricamento hero data:', error);
      }
    };
    fetchHeroData();
  }, []);

  // La foto compare con una dissolvenza solo quando è davvero caricata
  useEffect(() => {
    if (!heroImage) {
      setImgReady(false);
      return undefined;
    }
    let cancelled = false;
    const img = new Image();
    img.onload = () => { if (!cancelled) setImgReady(true); };
    img.onerror = () => { if (!cancelled) setImgReady(true); };
    img.src = heroImage;
    return () => { cancelled = true; };
  }, [heroImage]);

  const defaultHeroData = {
    main_title: 'Qui il tempo rallenta',
    subtitle: 'a Lama Mocogno',
    etymology_word: 'Iremía',
    etymology_greek: 'ηρεμία',
    etymology_translation: 'calma · serenità · tranquillità',
    welcome_paragraph_1: 'Immersa tra i boschi dell\'Appennino modenese, a 850 metri di altitudine, Iremia è la tua casetta di montagna dove ritrovare tranquillità e connessione con la natura.',
    welcome_paragraph_2: 'Perfetta per coppie o piccole famiglie, offre tutto ciò che serve per un soggiorno autentico: spazi accoglienti, una vista meravigliosa e la pace che solo la montagna sa regalare.',
    info_cards: [
      { icon: '🏠', value: '55 m²', label: 'Appartamento' },
      { icon: '🌲', value: '850 m', label: 'Altitudine' },
      { icon: '👥', value: 'Max 3', label: 'Ospiti' },
    ]
  };

  const data = heroData || defaultHeroData;
  const isExternalBooking = /^https?:/i.test(bookingLink);
  const hasCards = data.info_cards && data.info_cards.length > 0;

  return (
    <section className="relative">
      {/* Foto: a tutta larghezza ma più bassa, così si intravede la sezione successiva */}
      <div
        className="relative overflow-hidden rounded-b-[2rem] shadow-xl h-[68vh] min-h-[480px] md:h-[78vh]"
        style={{ backgroundColor: 'var(--color-primary-dark)' }}
      >
        {/* Sfondo con zoom lento */}
        <div
          className="hero-zoom absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: heroImage ? `url('${heroImage}')` : undefined,
            opacity: imgReady ? 1 : 0,
            transition: 'opacity 0.6s ease',
          }}
        ></div>

        {/* Ombreggiatura a gradiente: scura dove c'è il testo, foto viva al centro */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 75% 60% at 50% 48%, rgba(0,0,0,0.42) 0%, rgba(0,0,0,0) 100%), linear-gradient(to bottom, rgba(0,0,0,0.50) 0%, rgba(0,0,0,0.12) 38%, rgba(0,0,0,0.18) 62%, rgba(0,0,0,0.60) 100%)',
          }}
        ></div>

        {/* Contenuto */}
        <div className="relative z-10 h-full flex flex-col items-center justify-center text-center text-white px-6 pb-16 md:pb-20">
          {/* Etimologia: riga sottile sopra il titolo */}
          <p
            className="hero-fade inline-block backdrop-blur-sm rounded-full px-4 py-1.5 mb-5 text-xs md:text-sm tracking-wide"
            style={{ backgroundColor: 'rgba(0,0,0,0.38)', color: 'rgba(255,255,255,0.95)' }}
          >
            Dal greco antico · <span className="italic font-serif">{data.etymology_word} — {data.etymology_greek}</span> · {data.etymology_translation}
          </p>

          <h1
            className="hero-fade text-4xl sm:text-5xl md:text-7xl font-light tracking-tight leading-tight mb-3"
            style={{ animationDelay: '0.15s', textShadow: '0 2px 4px rgba(0,0,0,0.40), 0 4px 24px rgba(0,0,0,0.45)' }}
          >
            {data.main_title}
          </h1>

          <p
            className="hero-fade text-xl md:text-3xl mb-8"
            style={{ animationDelay: '0.3s', color: '#ffffff', textShadow: '0 2px 4px rgba(0,0,0,0.40), 0 3px 16px rgba(0,0,0,0.45)' }}
          >
            {data.subtitle}
          </p>

          {/* Pulsanti */}
          <div className="hero-fade flex flex-col sm:flex-row gap-3" style={{ animationDelay: '0.45s' }}>
            <a
              href={bookingLink}
              {...(isExternalBooking ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
              className="inline-block text-white px-8 py-3 rounded-lg font-medium shadow-lg transition-all hover:opacity-90"
              style={{ backgroundColor: 'var(--color-primary)' }}
              onMouseEnter={e => (e.currentTarget.style.backgroundColor = 'var(--color-primary-dark)')}
              onMouseLeave={e => (e.currentTarget.style.backgroundColor = 'var(--color-primary)')}
            >
              Prenota
            </a>
            <a
              href="#appartamento"
              className="inline-block text-white px-8 py-3 rounded-lg font-medium backdrop-blur-sm transition-all hover:bg-white/25"
              style={{ backgroundColor: 'rgba(255,255,255,0.15)', border: '1px solid rgba(255,255,255,0.6)' }}
            >
              Scopri la casa
            </a>
          </div>
        </div>
      </div>

      {/* Card con i dati: a cavallo tra la foto e lo sfondo */}
      {hasCards && (
        <div className="relative z-20 max-w-3xl mx-auto px-4 sm:px-6 -mt-12 md:-mt-14">
          <div className="grid grid-cols-3 gap-3 md:gap-4">
            {data.info_cards.map((card, index) => (
              <div
                key={index}
                className="rounded-lg shadow-sm p-3 md:p-5 text-center hover:shadow-md transition"
                style={{
                  backgroundColor: 'var(--color-bg-card)',
                  border: '1px solid var(--color-primary-100)',
                  borderLeft: '4px solid var(--color-primary)',
                }}
              >
                <div className="text-2xl md:text-3xl mb-1">{card.icon}</div>
                <div className="text-lg md:text-2xl font-semibold leading-tight" style={{ color: 'var(--color-text-primary)' }}>
                  {card.value}
                </div>
                <div className="text-xs md:text-sm mt-0.5" style={{ color: 'var(--color-text-secondary)' }}>
                  {card.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Testo di benvenuto: sotto la foto, così la foto resta protagonista */}
      {(data.welcome_paragraph_1 || data.welcome_paragraph_2) && (
        <div className="max-w-3xl mx-auto px-6 text-center mt-10 space-y-4">
          {data.welcome_paragraph_1 && (
            <p className="text-lg leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
              {data.welcome_paragraph_1}
            </p>
          )}
          {data.welcome_paragraph_2 && (
            <p className="text-lg leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
              {data.welcome_paragraph_2}
            </p>
          )}
        </div>
      )}
    </section>
  );
};

export default Hero;
