import React, { useState, useEffect } from 'react';
import { contentService } from '../lib/contentService';

const ALIGN_CLASSES = {
  left: 'text-left',
  center: 'text-center',
  justify: 'text-justify'
};

// Foto inserite nel testo: larghezza massima e margine sopra/sotto
const PHOTO_SIZES = {
  small: 'max-w-xs',
  medium: 'max-w-md',
  full: 'max-w-full'
};
const PHOTO_MARGIN = {
  compact: 'my-3',
  normal: 'my-4',
  wide: 'my-6'
};

// Preset di spaziatura: tutte le misure della sezione dipendono da qui
const SPACING = {
  compact: {
    section: 'py-6 md:py-8',
    card: 'p-5 md:p-6',
    header: 'mb-4 md:mb-5',
    title: 'text-2xl md:text-3xl mb-2',
    subtitle: 'text-base md:text-lg',
    text: 'text-[15px] leading-normal',
    paragraph: 'mb-2',
    gap: 'gap-6',
    stack: 'space-y-4',
    highlights: 'mt-4 space-y-2',
    cta: 'mt-4',
    imgSide: 'h-52 md:h-[260px]',
    imgTop: 'h-40 md:h-52',
    imgWrap: 'h-52 md:h-60'
  },
  normal: {
    section: 'py-10 md:py-12',
    card: 'p-6 md:p-8',
    header: 'mb-6 md:mb-8',
    title: 'text-3xl mb-3',
    subtitle: 'text-lg md:text-xl',
    text: 'text-base leading-relaxed',
    paragraph: 'mb-3',
    gap: 'gap-8',
    stack: 'space-y-6',
    highlights: 'mt-5 space-y-3',
    cta: 'mt-5',
    imgSide: 'h-64 md:h-[320px]',
    imgTop: 'h-48 md:h-64',
    imgWrap: 'h-64 md:h-72'
  },
  wide: {
    section: 'py-16 md:py-20',
    card: 'p-8 md:p-12',
    header: 'mb-10 md:mb-12',
    title: 'text-3xl md:text-4xl mb-4',
    subtitle: 'text-xl',
    text: 'text-lg leading-relaxed',
    paragraph: 'mb-5',
    gap: 'gap-12',
    stack: 'space-y-8',
    highlights: 'mt-8 space-y-4',
    cta: 'mt-8',
    imgSide: 'h-80 md:h-[420px]',
    imgTop: 'h-56 md:h-80',
    imgWrap: 'h-72 md:h-[380px]'
  }
};

// Componente "di sola visualizzazione": usato sia dal sito sia dall'anteprima in dashboard
export const AboutContent = ({ data, withId = true }) => {
  const layout = data.layout || 'image-left';
  const align = ALIGN_CLASSES[data.text_align] || ALIGN_CLASSES.left;
  const s = SPACING[data.spacing] || SPACING.compact;
  const hasImage = Boolean(data.image_url) && layout !== 'text-only';

  const extraImages = Array.isArray(data.extra_images) ? data.extra_images : [];
  const photoMargin = PHOTO_MARGIN[data.spacing] || PHOTO_MARGIN.compact;

  // Il testo può contenere segnaposto [foto:1], [foto:2]...: vengono sostituiti dalle foto extra.
  // Un paragrafo = testo separato da una o più righe vuote (senza "righe vuote" intere tra i paragrafi)
  const blocks = [];
  (data.description || '').split(/(\[foto:\d+\])/).forEach(part => {
    const match = part.match(/^\[foto:(\d+)\]$/);
    if (match) {
      const photo = extraImages[Number(match[1]) - 1];
      if (photo && photo.url) blocks.push({ type: 'photo', photo });
    } else {
      part
        .split(/\n\s*\n/)
        .map(p => p.trim())
        .filter(Boolean)
        .forEach(text => blocks.push({ type: 'text', text }));
    }
  });

  const imageHeight =
    layout === 'image-top' ? s.imgTop : layout === 'image-wrap' ? s.imgWrap : s.imgSide;

  const imageBlock = hasImage ? (
    <div className="relative rounded-2xl overflow-hidden shadow-lg">
      <img src={data.image_url} alt={data.title} className={`w-full ${imageHeight} object-cover`} />
      <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent pointer-events-none"></div>
    </div>
  ) : null;

  const textBlock = (
    <div className={align}>
      <div className={s.text} style={{ color: 'var(--color-text-secondary)' }}>
        {blocks.map((block, index) =>
          block.type === 'photo' ? (
            <figure
              key={index}
              className={`flow-root ${PHOTO_SIZES[block.photo.size] || PHOTO_SIZES.medium} mx-auto ${photoMargin}`}
            >
              <img
                src={block.photo.url}
                alt={block.photo.caption || data.title}
                className="w-full h-auto rounded-xl shadow-md"
              />
              {block.photo.caption && (
                <figcaption className="text-xs mt-1.5 text-center">{block.photo.caption}</figcaption>
              )}
            </figure>
          ) : (
            <p key={index} className={`whitespace-pre-line ${s.paragraph} last:mb-0`}>
              {block.text}
            </p>
          )
        )}
      </div>

      {data.highlights && data.highlights.length > 0 && (
        <div className={`${s.highlights} text-left`}>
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
        <div className={`${s.cta} clear-both`}>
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
    body = <div>{textBlock}</div>;
  } else if (layout === 'image-top') {
    body = (
      <div className={s.stack}>
        {imageBlock}
        {textBlock}
      </div>
    );
  } else if (layout === 'image-wrap') {
    // La foto sta a lato e il testo la "avvolge": niente foto sola quando il testo è lungo
    body = (
      <div className="flow-root">
        <div className="md:float-left md:w-5/12 md:mr-6 mb-4">{imageBlock}</div>
        {textBlock}
      </div>
    );
  } else {
    const imageFirst = layout === 'image-left';
    body = (
      <div className={`grid md:grid-cols-2 ${s.gap} items-center`}>
        <div className={imageFirst ? 'order-2 md:order-1' : 'order-2'}>{imageBlock}</div>
        <div className={imageFirst ? 'order-1 md:order-2' : 'order-1'}>{textBlock}</div>
      </div>
    );
  }

  // Stessa scheda di "L'Appartamento": larghezza max-w-4xl, sfondo card, bordo sottile
  return (
    <section
      id={withId ? 'about' : undefined}
      className={s.section}
      style={{ scrollMarginTop: '60px' }}
    >
      <div className="max-w-4xl mx-auto px-4">
        <div
          className={`rounded-lg shadow-sm ${s.card}`}
          style={{
            backgroundColor: 'var(--color-bg-card)',
            border: '1px solid var(--color-primary-100)',
            borderLeft: '4px solid var(--color-primary)'
          }}
        >
          <div className={`text-center ${s.header}`}>
            <h3 className={`${s.title} font-light`} style={{ color: 'var(--color-text-primary)' }}>
              {data.title}
            </h3>
            {data.subtitle && (
              <p className={`${s.subtitle} max-w-3xl mx-auto`} style={{ color: 'var(--color-text-secondary)' }}>
                {data.subtitle}
              </p>
            )}
          </div>

          {body}
        </div>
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
    <section className="py-12">
      <div className="max-w-4xl mx-auto px-4 text-center">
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
