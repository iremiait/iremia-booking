import React, { useState, useEffect } from 'react';
import { contentService } from '../lib/contentService';

// Paragrafi di benvenuto: una sezione a sé, sotto la Hero (testi gestiti dalla scheda "Benvenuto")
const Welcome = () => {
  const [heroData, setHeroData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        setHeroData(await contentService.getHeroSection());
      } catch (error) {
        console.error('Errore caricamento benvenuto:', error);
      }
      setLoading(false);
    };
    load();
  }, []);

  const defaultParagraph1 = "Immersa tra i boschi dell'Appennino modenese, a 850 metri di altitudine, Iremia è la tua casetta di montagna dove ritrovare tranquillità e connessione con la natura.";
  const defaultParagraph2 = 'Perfetta per coppie o piccole famiglie, offre tutto ciò che serve per un soggiorno autentico: spazi accoglienti, una vista meravigliosa e la pace che solo la montagna sa regalare.';

  if (loading) return null;

  const paragraph1 = heroData ? heroData.welcome_paragraph_1 : defaultParagraph1;
  const paragraph2 = heroData ? heroData.welcome_paragraph_2 : defaultParagraph2;

  if (!paragraph1 && !paragraph2) return null;

  return (
    <div className="max-w-3xl mx-auto px-6 text-center mt-10 space-y-4">
      {paragraph1 && (
        <p className="text-lg leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
          {paragraph1}
        </p>
      )}
      {paragraph2 && (
        <p className="text-lg leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
          {paragraph2}
        </p>
      )}
    </div>
  );
};

export default Welcome;
