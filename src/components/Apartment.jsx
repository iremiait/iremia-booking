import React, { useState, useEffect } from 'react';
import { contentService } from '../lib/contentService';

const Apartment = () => {
  const [apartmentData, setApartmentData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadApartment();
  }, []);

  const loadApartment = async () => {
    try {
      const data = await contentService.getApartment();
      setApartmentData(data);
    } catch (error) {
      console.error('Errore caricamento appartamento:', error);
    }
    setLoading(false);
  };

  const title = apartmentData?.title || "L'Appartamento";
  const description_1 = apartmentData?.description_1 || "L'appartamento di 55 m² si trova al primo piano di una palazzina di due piani e offre tutto il comfort per un soggiorno rigenerante.";
  const description_2 = apartmentData?.description_2 || 'Gli spazi includono un ampio soggiorno con cucinotto, una camera matrimoniale, un bagno completo e un balcone con vista sul tranquillo giardino condominiale interno.';
  const description_3 = apartmentData?.description_3 || 'Vi forniamo tutto il necessario per il vostro soggiorno, così non dovrete "traslocare" quando verrete a trovarci. Possiamo ospitare al massimo 3 persone: due nella camera matrimoniale e uno nel divano letto in soggiorno.';
  const note = apartmentData?.note || 'I bimbi sotto i due anni non pagano e possono dormire nel lettone con i genitori. Su richiesta possiamo fornire un lettino (dovrete portare lenzuoline e cuscini).';

  if (loading) return (
    <div className="mt-20 max-w-4xl mx-auto px-4 text-center py-12">
      <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-t-transparent" style={{ borderColor: 'var(--color-primary)', borderTopColor: 'transparent' }}></div>
    </div>
  );

  return (
    <>
      {/* L'Appartamento */}
      <div
        id="appartamento"
        className="mt-20 rounded-lg shadow-sm p-8 max-w-4xl mx-auto"
        style={{
          backgroundColor: 'var(--color-bg-card)',
          border: '1px solid var(--color-primary-100)',
        }}
      >
        <h3 className="text-3xl font-light mb-6 text-center" style={{ color: 'var(--color-text-primary)' }}>
          {title}
        </h3>
        <div className="leading-relaxed space-y-4" style={{ color: 'var(--color-text-secondary)' }}>
          <p>{description_1}</p>
          <p>{description_2}</p>
          <p>{description_3}</p>
          {note && (
            <p className="text-sm italic" style={{ color: 'var(--color-primary)' }}>
              {note}
            </p>
          )}
        </div>
      </div>
    </>
  );
};

export default Apartment;
