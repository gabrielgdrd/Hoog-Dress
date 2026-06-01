interface Props {
  size?: number;
  /** Show the wordmark "hoog dress" below the icon */
  showName?: boolean;
  /** Drop shadow under the icon */
  shadow?: boolean;
}

/**
 * Hoog Dress brand mark.
 * Uses the official logo image as a background so it fills the container
 * completely — no white borders visible on any side.
 */
export default function AppLogo({ size = 72, showName = false, shadow = true }: Props) {
  const r = Math.round(size * 0.265);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
      <div
        style={{
          width: size,
          height: size,
          borderRadius: r,
          overflow: 'hidden',
          flexShrink: 0,
          /* Logo as background — cover fills every pixel, center keeps the hanger centred */
          backgroundImage: 'url(/logo.png)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
          backgroundColor: '#0D00CC',
          boxShadow: shadow
            ? `0 ${size * 0.2}px ${size * 0.7}px rgba(13,0,180,0.45), 0 ${size * 0.06}px ${size * 0.18}px rgba(90,24,184,0.3)`
            : 'none',
        }}
      />

      {showName && (
        <p style={{
          margin: 0,
          fontSize: size * 0.19,
          fontWeight: 900,
          letterSpacing: '0.18em',
          textTransform: 'uppercase',
          color: '#FFFFFF',
        }}>
          hoog dress
        </p>
      )}
    </div>
  );
}
