import React, { useState, useEffect } from 'react';
import { contentService } from '../lib/contentService';

const Zone = () => {
  const [zoneData, setZoneData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadZone();
  }, []);

  const loadZone = async () => {
    try {
      const zone = await contentService.getZone();
      setZoneData(zone);
    } catch (error) {
      console.error('Errore caricamento dati zona:', error);
    }
    setLoading(false);
  };

  const zoneTitle = zoneData?.title || 'La Zona';
  const zoneDescription = zoneData?.description || "Lama Mocogno è un piccolo paese dell'Appennino Modenese a 850 m s.l.m., ideale per sfuggire al caldo della pianura nei periodi estivi e per passare qualche giornata sulla neve d'inverno.";
  const zoneCards = zoneData?.cards || [
    { icon: '⛷️', title: 'Piste da Sci', desc: "Vicinissimi alle Piane di Mocogno e a 30' dal comprensorio del Cimone" },
    { icon: '🥾', title: 'Via Vandelli', desc: 'Sulla storica Via Vandelli del 1738, da Modena a Massa' },
    { icon: '🏔️', title: 'Frignano', desc: 'Nel cuore del territorio del Frignano, tra natura e tradizione' },
  ];

  if (loading) {
    return (
      <div className="mt-20 max-w-4xl mx-auto px-4 text-center py-12">
        <div
          className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-t-transparent"
          style={{ borderColor: 'var(--color-primary)', borderTopColor: 'transparent' }}
        ></div>
      </div>
    );
  }

  return (
    <div
      id="zona"
      className="mt-20 rounded-lg shadow-sm p-8 max-w-4xl mx-auto"
      style={{
        background: 'linear-gradient(135deg, var(--color-primary-100), var(--color-primary-50))',
        border: '1px solid var(--color-primary-100)',
        scrollMarginTop: '60px',
      }}
    >
      <h3 className="text-3xl font-light mb-6 text-center" style={{ color: 'var(--color-text-primary)' }}>
        {zoneTitle}
      </h3>
      <div className="leading-relaxed space-y-4" style={{ color: 'var(--color-text-secondary)' }}>
        <p>{zoneDescription}</p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
          {zoneCards.map((item, i) => (
            <div key={i} className="text-center">
              <div className="text-4xl mb-3">{item.icon}</div>
              <h4 className="font-semibold mb-2" style={{ color: 'var(--color-text-primary)' }}>{item.title}</h4>
              <p className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>{item.desc || item.description}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Zone;
