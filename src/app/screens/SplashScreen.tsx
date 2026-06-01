import { useEffect } from 'react';
import { motion } from 'motion/react';
import AppLogo from '../components/AppLogo';

interface Props {
  onDone: () => void;
}

export default function SplashScreen({ onDone }: Props) {
  useEffect(() => {
    const t = setTimeout(onDone, 1900);
    return () => clearTimeout(t);
  }, [onDone]);

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.04 }}
      transition={{ duration: 0.35, ease: 'easeIn' }}
      style={{
        position: 'fixed', inset: 0, zIndex: 100,
        background: '#030B1A',
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
      }}
    >
      {/* Ambient glow */}
      <div style={{
        position: 'absolute',
        width: '70vw', height: '70vw',
        background: 'radial-gradient(circle, rgba(0,102,255,0.2) 0%, transparent 70%)',
        borderRadius: '50%', pointerEvents: 'none',
      }} />

      {/* Logo */}
      <motion.div
        initial={{ opacity: 0, scale: 0.75, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.55, ease: [0.34, 1.56, 0.64, 1] }}
        style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20 }}
      >
        <AppLogo size={88} />

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35, duration: 0.4 }}
          style={{ textAlign: 'center' }}
        >
          <p style={{
            fontSize: 22, fontWeight: 900, letterSpacing: '0.22em',
            textTransform: 'uppercase', color: '#FFFFFF', margin: 0,
          }}>
            hoog dress
          </p>
          <p style={{
            fontSize: 12, fontWeight: 500, letterSpacing: '0.06em',
            color: 'rgba(255,255,255,0.32)', marginTop: 7,
          }}>
            Mode express · Toulouse
          </p>
        </motion.div>
      </motion.div>

      {/* Loading dots */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.7 }}
        style={{
          position: 'absolute', bottom: 56,
          display: 'flex', gap: 7,
        }}
      >
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            animate={{ opacity: [0.25, 0.9, 0.25] }}
            transition={{ duration: 1.1, repeat: Infinity, delay: i * 0.22, ease: 'easeInOut' }}
            style={{
              width: 6, height: 6, borderRadius: '50%',
              background: 'rgba(59,130,246,0.7)',
            }}
          />
        ))}
      </motion.div>
    </motion.div>
  );
}
