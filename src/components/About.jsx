import React, { useState, useEffect } from 'react';
import { contentService } from '../lib/contentService';

const ALIGN_CLASSES = {
  left: 'text-left',
  center: 'text-center',
  justify: 'text-justify'
};

// Componente "di sola visualizzazione": usato sia dal sito sia dall'anteprima in dashboard
export const AboutContent = ({ data, withId = true }) => {
  const layout = data.layout || 'image-left';
  const align = ALIGN_CLASSES[data.text_align] || ALIGN_CLASSES.left;
  const hasImage = Boolean(data.image_url) && layout !== 'text-only';

  const imageClass =
    layout === 'image-top'
      ? 'w-full h-48 md:h-72 object-cover'
      : layout === 'image-wrap'
      ? 'w-full h-64 md:h-80 object-cover'
      : 'w-full h-64 md:h-[360px] object-cover';

  const imageBlock = hasImage ? (
    <div className="relative rounded-2xl overflow-hidden shadow-xl">
      <img src={data.image_url} alt={data.title} className={imageClass} />
      <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent pointer-events-none"></div>
    </div>
  ) : null;

  const textBlock = (
    <div className={align}>
      <p
        className="leading-relaxed whitespace-pre-wrap text-base md:text-lg"
        style={{ color: 'var(--color-text-secondary)' }}
      >
        {data.description}
      </p>

      {data.highlights && data.highlights.length > 0 && (
        <div className="mt-5 space-y-3 text-left">
          {data.highlights.map((highlight, index) => (
            <div key={index} className="flex items-start gap-3">
              <div
                className="flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center"
                style={{ backgroundColor: 'var(--color-primary-100)' }}
              >
                <span className="font-semibold text-sm" style={{ color: 'var(--color-primary)' }}>
                  {index + 1}
                </span>
              </div>
              <p className="pt-0.5" style={{ color: 'var(--color-text-secondary)' }}>
                {highlight}
              </p>
            </div>
          ))}
        </div>
      )}

      {data.cta_text && data.cta_link && (
        <div className="mt-5 clear-both">
          <a
            href={data.cta_link}
            className="inline-block text-white px-6 py-2.5 rounded-lg transition-all shadow-md hover:opacity-90"
            style={{ backgroundColor: 'var(--color-primary)' }}
            onMouseEnter={e => (e.currentTarget.style.backgroundColor = 'var(--color-primary-dark)')}
            onMouseLeave={e => (e.currentTarget.style.backgroundColor = 'var(--color-primary)')}
          >
            {data.cta_text}
          </a>
        </div>
      )}
    </div>
  );

  let body;
  if (!hasImage) {
    // Solo testo (scelto, oppure nessuna foto caricata)
    body = <div className="max-w-3xl mx-auto">{textBlock}</div>;
  } else if (layout === 'image-top') {
    body = (
      <div className="max-w-4xl mx-auto space-y-6">
        {imageBlock}
        <div className="max-w-3xl mx-auto">{textBlock}</div>
      </div>
    );
  } else if (layout === 'image-wrap') {
    // La foto sta a lato e il testo la "avvolge": niente foto sola quando il testo è lungo
    body = (
      <div className="max-w-5xl mx-auto flow-root">
        <div className="md:float-left md:w-5/12 md:mr-8 mb-4">{imageBlock}</div>
        {textBlock}
      </div>
    );
  } else {
    const imageFirst = layout === 'image-left';
    body = (
      <div className="grid md:grid-cols-2 gap-8 items-center">
        <div className={imageFirst ? 'order-2 md:order-1' : 'order-2'}>{imageBlock}</div>
        <div className={imageFirst ? 'order-1 md:order-2' : 'order-1'}>{textBlock}</div>
      </div>
    );
  }

  return (
    <section
      id={withId ? 'about' : undefined}
      className="py-12 md:py-14"
      style={{
        background:
          'linear-gradient(135deg, var(--color-primary-50), var(--color-bg-secondary), var(--color-primary-50))'
      }}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8 md:mb-10">
          <h2
            className="text-3xl md:text-4xl font-light mb-3"
            style={{ color: 'var(--color-text-primary)' }}
          >
            {data.title}
          </h2>
          {data.subtitle && (
            <p className="text-lg md:text-xl max-w-3xl mx-auto" style={{ color: 'var(--color-text-secondary)' }}>
              {data.subtitle}
            </p>
          )}
        </div>

        {body}
      </div>
    </section>
  );
};

const About = () => {
  const [aboutData, setAboutData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadAbout(); }, []);

  const loadAbout = async () => {
    try {
      const data = await contentService.getAbout();
      setAboutData(data);
    } catch (error) {
      console.error('Errore caricamento sezione About:', error);
    }
    setLoading(false);
  };

  if (loading) return (
    <section className="py-12" style={{ backgroundColor: 'var(--color-bg-secondary)' }}>
      <div className="max-w-7xl mx-auto px-4 text-center">
        <div
          className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-t-transparent"
          style={{ borderColor: 'var(--color-primary)', borderTopColor: 'transparent' }}
        ></div>
      </div>
    </section>
  );

  if (!aboutData) return null;

  return <AboutContent data={aboutData} />;
};

export default About;
