import React, { useState, useEffect } from 'react';
import { contentService } from '../lib/contentService';

const formatTime = (time) => {
  if (!time) return '';
  return time.slice(0, 5); // "16:00:00" → "16:00"
};

const HouseRules = () => {
  const [rulesData, setRulesData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadHouseRules();
  }, []);

  const loadHouseRules = async () => {
    setLoading(true);
    try {
      const data = await contentService.getHouseRules();
      setRulesData(data);
    } catch (error) {
      console.error('Errore caricamento regole:', error);
    }
    setLoading(false);
  };

  const title = rulesData?.title || 'Regole della Casa';
  const checkinStart = formatTime(rulesData?.checkin_start) || '16:00';
  const checkinEnd = formatTime(rulesData?.checkin_end) || '21:00';
  const checkoutTime = formatTime(rulesData?.checkout_time) || '11:00';
  const rules = rulesData?.rules || [
    { icon: '🚭', title: 'Vietato fumare', description: 'È vietato fumare all\'interno dell\'appartamento' },
    { icon: '🐾', title: 'Animali non ammessi', description: 'Spiacenti, non possiamo accettare animali domestici' },
    { icon: '🎉', title: 'Feste ed eventi', description: 'Non sono permesse feste o eventi' },
    { icon: '🤫', title: 'Silenzio notturno', description: 'Rispetto della quiete dopo le 23:00' },
    { icon: '♻️', title: 'Gestione rifiuti', description: 'Da gestire personalmente secondo le indicazioni fornite' }
  ];

  if (loading) {
    return (
      <div className="mt-16 rounded-lg shadow-sm p-8 max-w-4xl mx-auto" style={{ backgroundColor: 'var(--color-bg-card)', border: '1px solid var(--color-primary-100)' }}>
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-t-transparent" style={{ borderColor: 'var(--color-primary)', borderTopColor: 'transparent' }}></div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="mt-16 rounded-lg shadow-sm p-8 max-w-4xl mx-auto"
      style={{ backgroundColor: 'var(--color-bg-card)', border: '1px solid var(--color-primary-100)' }}
    >
      <h3 className="text-2xl font-light mb-6 text-center" style={{ color: 'var(--color-text-primary)' }}>
        {title}
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Check-in / Check-out */}
        <div className="flex items-start gap-3">
          <div className="text-2xl">🕐</div>
          <div>
            <h4 className="font-semibold mb-1" style={{ color: 'var(--color-text-primary)' }}>Check-in / Check-out</h4>
            <p className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>Check-in: {checkinStart} - {checkinEnd}</p>
            <p className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>Check-out: entro le {checkoutTime}</p>
          </div>
        </div>

        {/* Regole dinamiche */}
        {rules.map((rule, index) => (
          <div key={index} className="flex items-start gap-3">
            <div className="text-2xl">{rule.icon}</div>
            <div>
              <h4 className="font-semibold mb-1" style={{ color: 'var(--color-text-primary)' }}>{rule.title}</h4>
              <p className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>{rule.description}</p>
            </div>
          </div>
        ))}
      </div>

    </div>
  );
};

export default HouseRules;
