import React, { useState, useEffect, useRef, useCallback } from 'react';
import { X, ChevronLeft, ChevronRight, ChevronDown, ChevronUp, Download } from 'lucide-react';

// Quante foto mostrare prima di "Vedi tutte" (9 = foto grande + 8, riempie la griglia senza buchi)
const INITIAL_VISIBLE = 9;

const Gallery = ({ galleryImages }) => {
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const [fade, setFade] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const touchStartX = useRef(null);

  // Identifica il biglietto da visita: per alt (case-insensitive) o ultima immagine
  const isBusinessCard = useCallback((img, index) => {
    const alt = (img?.alt || '').toLowerCase();
    if (alt.includes('biglietto da visita')) return true;
    if (index === galleryImages.length - 1) return true;
    return false;
  }, [galleryImages]);

  const openLightbox = (index) => {
    setLightboxIndex(index);
    setFade(true);
  };

  const closeLightbox = () => setLightboxIndex(null);

  const goTo = (index) => {
    setFade(false);
    setTimeout(() => {
      setLightboxIndex(index);
      setFade(true);
    }, 150);
  };

  const prev = () => goTo((lightboxIndex - 1 + galleryImages.length) % galleryImages.length);
  const next = () => goTo((lightboxIndex + 1) % galleryImages.length);

  useEffect(() => {
    const handleKey = (e) => {
      if (lightboxIndex === null) return;
      if (e.key === 'ArrowLeft') prev();
      if (e.key === 'ArrowRight') next();
      if (e.key === 'Escape') closeLightbox();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [lightboxIndex]);

  const handleTouchStart = (e) => { touchStartX.current = e.touches[0].clientX; };
  const handleTouchEnd = (e) => {
    if (touchStartX.current === null) return;
    const diff = touchStartX.current - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) diff > 0 ? next() : prev();
    touchStartX.current = null;
  };

  const optimizeUrl = (url, width = 800) => {
    if (!url.includes('cloudinary.com')) return url;
    return url.replace('/upload/', `/upload/w_${width},q_auto,f_auto/`);
  };
  const thumbUrl = (url) => optimizeUrl(url, 600);
  const mosaicUrl = (url, featured) => optimizeUrl(url, featured ? 1000 : 700);
  const fullUrl = (url) => optimizeUrl(url, 1400);

  // Download con fetch + blob per forzare il salvataggio
  const handleDownload = async (e, img) => {
    e.stopPropagation();
    setDownloading(true);
    try {
      const url = img?.src || img;
      const response = await fetch(url);
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = 'iremia-biglietto-da-visita.jpg';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(blobUrl);
    } catch (err) {
      console.error('Errore download:', err);
      window.open(img?.src || img, '_blank');
    } finally {
      setDownloading(false);
    }
  };

  if (!galleryImages || galleryImages.length === 0) return null;

  const progress = lightboxIndex !== null ? ((lightboxIndex + 1) / galleryImages.length) * 100 : 0;
  const currentImg = lightboxIndex !== null ? galleryImages[lightboxIndex] : null;
  const currentIsBusinessCard = lightboxIndex !== null && isBusinessCard(currentImg, lightboxIndex);

  // Foto del mosaico e biglietto da visita (mostrato a parte, sotto la gallery)
  const entries = galleryImages.map((img, index) => ({ img, index }));
  const photoEntries = entries.filter(({ img, index }) => !isBusinessCard(img, index));
  const cardEntries = entries.filter(({ img, index }) => isBusinessCard(img, index));
  const businessCard = cardEntries.length > 0 ? cardEntries[cardEntries.length - 1] : null;

  const visibleEntries = showAll ? photoEntries : photoEntries.slice(0, INITIAL_VISIBLE);
  // La foto grande ha senso solo con abbastanza foto per non lasciare buchi
  const useFeatured = photoEntries.length >= 5;

  const collapseGallery = () => {
    setShowAll(false);
    const section = document.getElementById('galleria');
    if (section) section.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const renderTile = ({ img, index }, position) => {
    const isFeatured = useFeatured && position === 0;
    const isNew = showAll && position >= INITIAL_VISIBLE;

    return (
      <div
        key={index}
        onClick={() => openLightbox(index)}
        className={`relative overflow-hidden rounded-xl cursor-pointer group shadow-md hover:shadow-2xl hover:z-10 transition-shadow duration-500 ${
          isFeatured ? 'col-span-2 row-span-2' : ''
        }`}
        style={isNew ? { animation: `galleryIn 0.5s ease-out ${(position - INITIAL_VISIBLE) * 60}ms both` } : undefined}
      >
        <img
          src={mosaicUrl(img.src || img, isFeatured)}
          alt={img.alt || `Foto ${index + 1}`}
          loading="lazy"
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
        />

        {/* Sfumatura: sempre leggera su telefono (per leggere la didascalia), al passaggio su computer */}
        <div
          className="absolute inset-0 transition-opacity duration-500 opacity-100 md:opacity-0 md:group-hover:opacity-100"
          style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.65) 0%, rgba(0,0,0,0.15) 45%, transparent 100%)' }}
        />

        {/* Didascalia */}
        {img.alt && (
          <div className="absolute bottom-0 left-0 right-0 p-2.5 md:p-4 md:translate-y-2 md:group-hover:translate-y-0 md:opacity-0 md:group-hover:opacity-100 transition-all duration-500">
            <p
              className={`text-white font-medium ${isFeatured ? 'text-sm md:text-lg' : 'text-xs md:text-sm'}`}
              style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}
            >
              {img.alt}
            </p>
          </div>
        )}

        {/* Icona zoom */}
        <div className="absolute top-2 right-2 md:top-3 md:right-3 w-8 h-8 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 scale-75 group-hover:scale-100">
          <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7" />
          </svg>
        </div>

        {/* Badge foto in evidenza */}
        {isFeatured && (
          <div
            className="absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-medium text-white hidden md:block"
            style={{ backgroundColor: 'var(--color-primary)' }}
          >
            In evidenza
          </div>
        )}
      </div>
    );
  };

  return (
    <>
      <section id="galleria" className="mt-0 md:mt-20 max-w-7xl mx-auto px-4">
        {/* Titolo sezione */}
        <div className="text-center mb-10">
          <p className="text-xs font-semibold uppercase tracking-widest mb-3" style={{ color: 'var(--color-primary)' }}>
            Esplora
          </p>
          <h3 className="text-4xl font-light mb-3" style={{ color: 'var(--color-text-primary)' }}>
            Scopri gli spazi
          </h3>
          <div className="flex items-center justify-center gap-3 mb-3">
            <div className="h-px w-16" style={{ backgroundColor: 'var(--color-primary-100)' }}></div>
            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: 'var(--color-primary)' }}></div>
            <div className="h-px w-16" style={{ backgroundColor: 'var(--color-primary-100)' }}></div>
          </div>
          <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>
            {photoEntries.length} foto · clicca per ingrandire
          </p>
        </div>

        {/* Mosaico: la prima foto è grande, le altre le stanno intorno */}
        {visibleEntries.length > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-4 grid-flow-dense gap-2.5 md:gap-4 auto-rows-[150px] sm:auto-rows-[180px] md:auto-rows-[200px] lg:auto-rows-[230px]">
            {visibleEntries.map((entry, position) => renderTile(entry, position))}
          </div>
        )}

        {/* Vedi tutte / Mostra meno */}
        {photoEntries.length > INITIAL_VISIBLE && (
          <div className="text-center mt-8">
            <button
              type="button"
              onClick={() => (showAll ? collapseGallery() : setShowAll(true))}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg font-medium shadow-sm hover:shadow-md transition"
              style={{
                backgroundColor: 'var(--color-bg-card)',
                border: '1px solid var(--color-primary-100)',
                borderLeft: '4px solid var(--color-primary)',
                color: 'var(--color-text-primary)'
              }}
            >
              {showAll ? (
                <>
                  <ChevronUp size={18} style={{ color: 'var(--color-primary)' }} />
                  Mostra meno
                </>
              ) : (
                <>
                  <ChevronDown size={18} style={{ color: 'var(--color-primary)' }} />
                  Vedi tutte le {photoEntries.length} foto
                </>
              )}
            </button>
          </div>
        )}

        {/* Biglietto da visita: card a parte con download */}
        {businessCard && (
          <div
            className="mt-10 max-w-3xl mx-auto rounded-lg shadow-sm p-4 md:p-5 flex flex-col sm:flex-row items-center gap-4 md:gap-6"
            style={{
              backgroundColor: 'var(--color-bg-card)',
              border: '1px solid var(--color-primary-100)',
              borderLeft: '4px solid var(--color-primary)'
            }}
          >
            <img
              src={thumbUrl(businessCard.img.src || businessCard.img)}
              alt={businessCard.img.alt || 'Biglietto da visita'}
              loading="lazy"
              onClick={() => openLightbox(businessCard.index)}
              className="w-full sm:w-52 h-32 object-contain rounded-lg cursor-pointer bg-white"
              style={{ border: '1px solid var(--color-primary-100)' }}
            />
            <div className="flex-1 text-center sm:text-left">
              <h4 className="text-lg font-medium mb-1" style={{ color: 'var(--color-text-primary)' }}>
                Il nostro biglietto da visita
              </h4>
              <p className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>
                Scaricalo per avere sempre i nostri contatti a portata di mano.
              </p>
            </div>
            <button
              type="button"
              onClick={(e) => handleDownload(e, businessCard.img)}
              disabled={downloading}
              className="flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold text-white shadow-md transition-all hover:opacity-90 active:scale-95 disabled:opacity-60 flex-shrink-0"
              style={{ backgroundColor: 'var(--color-primary)' }}
              title="Scarica biglietto da visita"
            >
              <Download size={16} className={downloading ? 'animate-bounce' : ''} />
              {downloading ? 'Download...' : 'Scarica'}
            </button>
          </div>
        )}
      </section>

      {/* Lightbox */}
      {lightboxIndex !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center"
          style={{
            backgroundColor: 'rgba(0,0,0,0.92)',
            backdropFilter: 'blur(8px)',
            animation: 'fadeIn 0.3s ease-out'
          }}
          onClick={closeLightbox}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          {/* Barra progresso */}
          <div className="absolute top-0 left-0 right-0 h-0.5" style={{ backgroundColor: 'rgba(255,255,255,0.1)' }}>
            <div
              className="h-full transition-all duration-300"
              style={{ width: `${progress}%`, backgroundColor: 'var(--color-primary)' }}
            />
          </div>

          {/* Chiudi */}
          <button
            onClick={closeLightbox}
            className="absolute top-5 right-5 z-10 w-10 h-10 rounded-full flex items-center justify-center transition-all hover:scale-110"
            style={{ color: 'white', backgroundColor: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(4px)' }}
          >
            <X size={20} />
          </button>

          {/* Contatore */}
          <div
            className="absolute top-5 left-1/2 -translate-x-1/2 text-sm px-5 py-1.5 rounded-full font-medium"
            style={{ color: 'white', backgroundColor: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(4px)' }}
          >
            {lightboxIndex + 1} <span style={{ color: 'rgba(255,255,255,0.5)' }}>/ {galleryImages.length}</span>
          </div>

          {/* Bottone download nel lightbox */}
          {currentIsBusinessCard && (
            <button
              onClick={(e) => { e.stopPropagation(); handleDownload(e, currentImg); }}
              disabled={downloading}
              className="absolute top-5 left-5 z-10 flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold text-white transition-all hover:scale-105 active:scale-95 disabled:opacity-60"
              style={{ backgroundColor: 'var(--color-primary)', backdropFilter: 'blur(4px)' }}
              title="Scarica biglietto da visita"
            >
              <Download size={16} className={downloading ? 'animate-bounce' : ''} />
              {downloading ? 'Download...' : 'Scarica biglietto'}
            </button>
          )}

          {/* Freccia sinistra */}
          <button
            onClick={(e) => { e.stopPropagation(); prev(); }}
            className="absolute left-4 z-10 w-12 h-12 rounded-full flex items-center justify-center transition-all hover:scale-110"
            style={{ color: 'white', backgroundColor: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(4px)' }}
          >
            <ChevronLeft size={24} />
          </button>

          {/* Immagine con fade */}
          <div
            className="max-w-5xl max-h-[80vh] px-20 transition-opacity duration-150"
            style={{ opacity: fade ? 1 : 0 }}
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={fullUrl(galleryImages[lightboxIndex]?.src || galleryImages[lightboxIndex])}
              alt={galleryImages[lightboxIndex]?.alt || ''}
              className="max-w-full max-h-[80vh] object-contain rounded-xl shadow-2xl"
            />
            {galleryImages[lightboxIndex]?.alt && (
              <p
                className="text-center text-sm mt-4 font-medium"
                style={{ color: 'rgba(255,255,255,0.7)' }}
              >
                {galleryImages[lightboxIndex].alt}
              </p>
            )}
          </div>

          {/* Freccia destra */}
          <button
            onClick={(e) => { e.stopPropagation(); next(); }}
            className="absolute right-4 z-10 w-12 h-12 rounded-full flex items-center justify-center transition-all hover:scale-110"
            style={{ color: 'white', backgroundColor: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(4px)' }}
          >
            <ChevronRight size={24} />
          </button>

          {/* Thumbnail strip */}
          <div className="absolute bottom-5 left-1/2 -translate-x-1/2 flex gap-2 max-w-lg overflow-x-auto px-4 pb-1">
            {galleryImages.map((img, i) => (
              <div
                key={i}
                onClick={(e) => { e.stopPropagation(); goTo(i); }}
                className="flex-shrink-0 rounded-lg overflow-hidden cursor-pointer transition-all duration-300"
                style={{
                  width: i === lightboxIndex ? '52px' : '40px',
                  height: i === lightboxIndex ? '52px' : '40px',
                  opacity: i === lightboxIndex ? 1 : 0.45,
                  border: i === lightboxIndex ? '2px solid var(--color-primary)' : '2px solid transparent',
                  transform: i === lightboxIndex ? 'scale(1.1)' : 'scale(1)',
                }}
              >
                <img src={thumbUrl(img.src || img)} alt="" className="w-full h-full object-cover" />
              </div>
            ))}
          </div>
        </div>
      )}

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes galleryIn {
          from { opacity: 0; transform: translateY(16px) scale(0.97); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        @media (prefers-reduced-motion: reduce) {
          [style*="galleryIn"] { animation: none !important; }
        }
      `}</style>
    </>
  );
};

export default Gallery;
