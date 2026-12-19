import React, { useState, useEffect } from 'react';
import { contentService } from '../lib/contentService';

const formatTime = (time) => {
  if (!time) return '';
  return time.slice(0, 5); // "16:00:00" → "16:00"
};

// Pulsanti di prenotazione (Airbnb e Booking.com): usato dal sito e dall'anteprima in dashboard.
// Ognuno si attiva/disattiva da solo; Booking compare solo se ha anche un link.
export const BookingOptions = ({ data }) => {
  const showAirbnb = data?.show_airbnb_section !== false;
  const airbnbText = data?.airbnb_text || 'Preferisci prenotare tramite Airbnb?';
  const airbnbLink = data?.airbnb_link || 'https://airbnb.it/h/iremia';
  const airbnbButtonText = data?.airbnb_button_text || 'Prenota su Airbnb';

  const bookingLink = (data?.booking_link || '').trim();
  const showBooking = data?.show_booking_section === true && bookingLink !== '';
  const bookingText = data?.booking_text || 'Preferisci prenotare tramite Booking.com?';
  const bookingButtonText = data?.booking_button_text || 'Prenota su Booking.com';

  if (!showAirbnb && !showBooking) return null;

  const both = showAirbnb && showBooking;

  return (
    <div className="mt-8 pt-8" style={{ borderTop: '1px solid var(--color-primary-100)' }}>
      <div className={`grid gap-8 text-center ${both ? 'md:grid-cols-2' : ''}`}>
        {showAirbnb && (
          <div>
            <p className="mb-4" style={{ color: 'var(--color-text-secondary)' }}>{airbnbText}</p>
            <a
              href={airbnbLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-white px-6 py-3 rounded-lg font-medium transition-all shadow-md hover:shadow-lg hover:scale-105"
              style={{ backgroundColor: '#FF5A5F' }}
            >
              {/* Simbolo Airbnb, disegnato a tratto: prende il colore bianco del pulsante */}
              <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 3C9.7 3 8.5 4.7 7.4 7.3L4.9 13.1C3.9 15.6 3.6 18.3 5.2 19.7C7.1 21.3 9.9 20 12 16.3C13.4 13.9 14.2 12 13.7 10.8C13.2 9.8 10.8 9.8 10.3 10.8C9.8 12 10.6 13.9 12 16.3"/>
                <path d="M12 3C14.3 3 15.5 4.7 16.6 7.3L19.1 13.1C20.1 15.6 20.4 18.3 18.8 19.7C16.9 21.3 14.1 20 12 16.3"/>
              </svg>
              {airbnbButtonText}
            </a>
          </div>
        )}

        {showBooking && (
          <div>
            <p className="mb-4" style={{ color: 'var(--color-text-secondary)' }}>{bookingText}</p>
            <a
              href={bookingLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-white px-6 py-3 rounded-lg font-medium transition-all shadow-md hover:shadow-lg hover:scale-105"
              style={{ backgroundColor: '#003580' }}
            >
              <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
                <rect width="24" height="24" rx="5" />
                <text x="12" y="17.5" textAnchor="middle" fontSize="15" fontWeight="700" fontFamily="Arial, sans-serif" fill="#003580">B</text>
              </svg>
              {bookingButtonText}
            </a>
          </div>
        )}
      </div>
    </div>
  );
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

      {/* Prenotazione: Airbnb e/o Booking.com */}
      <BookingOptions data={rulesData} />
    </div>
  );
};

export default HouseRules;
