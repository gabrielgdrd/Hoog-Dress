import { useState } from 'react';

const LOGO_URLS: Record<string, string> = {
  zara: 'https://logo.clearbit.com/zara.com',
  hm: 'https://logo.clearbit.com/hm.com',
  nike: 'https://logo.clearbit.com/nike.com',
  adidas: 'https://logo.clearbit.com/adidas.com',
  uniqlo: 'https://logo.clearbit.com/uniqlo.com',
  mango: 'https://logo.clearbit.com/mango.com',
  pullbear: 'https://logo.clearbit.com/pullandbear.com',
  bershka: 'https://logo.clearbit.com/bershka.com',
  levis: 'https://logo.clearbit.com/levi.com',
  celio: 'https://logo.clearbit.com/celio.com',
};

const BRAND_NAMES: Record<string, string> = {
  zara: 'ZARA', hm: 'H&M', nike: 'NIKE', adidas: 'ADIDAS',
  uniqlo: 'UNIQLO', mango: 'MANGO', pullbear: 'PULL&BEAR',
  bershka: 'BERSHKA', levis: "LEVI'S", celio: 'CELIO',
};

const BRAND_TEXT_STYLE: Record<string, React.CSSProperties> = {
  zara: { fontWeight: 900, letterSpacing: '0.2em', fontSize: '1.4rem', color: '#ffffff' },
  hm: { fontWeight: 900, fontSize: '1.4rem', color: '#ffffff' },
  nike: { fontWeight: 900, letterSpacing: '0.08em', fontSize: '1.4rem', color: '#ffffff' },
  adidas: { fontWeight: 900, letterSpacing: '0.05em', fontSize: '1.1rem', color: '#ffffff' },
  uniqlo: { fontWeight: 900, letterSpacing: '0.05em', fontSize: '1rem', color: '#ffffff' },
  mango: { fontWeight: 700, letterSpacing: '0.15em', fontSize: '1.2rem', color: '#ffffff' },
  pullbear: { fontWeight: 900, letterSpacing: '0.05em', fontSize: '0.9rem', color: '#ffffff' },
  bershka: { fontWeight: 900, letterSpacing: '0.08em', fontSize: '1.1rem', color: '#ffffff' },
  levis: { fontWeight: 900, letterSpacing: '0.05em', fontSize: '1.2rem', color: '#ffffff' },
  celio: { fontWeight: 900, letterSpacing: '0.1em', fontSize: '1.2rem', color: '#ffffff', fontStyle: 'italic' },
};

interface BrandLogoProps {
  shopSlug: string;
  /** @deprecated use shopSlug */
  shopId?: string;
  size?: number;
  style?: 'dark' | 'light' | 'auto';
  className?: string;
}

export default function BrandLogo({ shopSlug, shopId, size = 40, style = 'auto', className = '' }: BrandLogoProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const key = shopSlug || shopId || '';
  const url = LOGO_URLS[key];
  const name = BRAND_NAMES[key] || key.toUpperCase();
  const textStyle = BRAND_TEXT_STYLE[key] || { fontWeight: 900, color: '#ffffff' };

  if (!imgFailed && url) {
    return (
      <img
        src={url}
        alt={name}
        style={{ height: size, width: 'auto', maxWidth: size * 3, objectFit: 'contain' }}
        className={className}
        onError={() => setImgFailed(true)}
      />
    );
  }

  return (
    <span style={{ ...textStyle, ...(style === 'light' ? { color: '#1a1a1a' } : {}) }} className={className}>
      {name}
    </span>
  );
}

export { BRAND_NAMES, LOGO_URLS };
