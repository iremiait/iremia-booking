import React, { useState, useEffect } from 'react';
import { contentService } from '../lib/contentService';

// Sezione "Cosa troverai": titolo e schede dei servizi.
// Usa gli stessi dati di prima (tabella dell'appartamento), ma è una sezione a sé.
const Features = () => {
  const [apartmentData, setApartmentData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        setApartmentData(await contentService.getApartment());
      } catch (error) {
        console.error('Errore caricamento servizi:', error);
      }
      setLoading(false);
    };
    load();
  }, []);

  const defaultFeatures = [
    { icon: '🌲', title: 'Internet Detox', description: 'Niente WiFi per una vera pausa digitale. Riscopri il piacere della disconnessione' },
    { icon: '🍳', title: 'Cucina Attrezzata', description: 'Tutto il necessario per preparare i tuoi pasti in autonomia' },
    { icon: '🌅', title: 'Balcone Privato', description: 'Vista sul tranquillo giardino condominiale interno' },
    { icon: '🤫', title: 'Zona Silenziosa', description: 'Tranquillità garantita per un riposo rigenerante' },
    { icon: '🚗', title: 'Parcheggio Comodo', description: 'Parcheggio gratuito + garage privato disponibile su richiesta' },
    { icon: '🛏️', title: 'Tutto Incluso', description: 'Lenzuola, asciugamani e tutto il necessario per il tuo comfort' },
  ];

  const featuresTitle = apartmentData?.features_title || 'Cosa troverai';
  const features = apartmentData?.features || defaultFeatures;

  if (loading) return null;
  if (!features || features.length === 0) return null;

  return (
    <div className="mt-16 max-w-4xl mx-auto">
      <h3 className="text-2xl font-light mb-8 text-center" style={{ color: 'var(--color-text-primary)' }}>
        {featuresTitle}
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {features.map((feature, index) => (
          <div
            key={index}
            className="rounded-lg shadow-sm p-6"
            style={{
              backgroundColor: 'var(--color-bg-card)',
              borderLeft: '4px solid var(--color-primary)',
            }}
          >
            <div className="flex items-start gap-4">
              <div className="text-3xl">{feature.icon}</div>
              <div>
                <h4 className="font-semibold mb-2" style={{ color: 'var(--color-text-primary)' }}>
                  {feature.title}
                </h4>
                <p className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>
                  {feature.description}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Features;
