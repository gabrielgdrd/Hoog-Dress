import { motion } from 'motion/react';
import { useNavigate } from 'react-router';
import { Mail } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import AppLogo from '../components/AppLogo';

export default function SignupSuccess() {
  const navigate = useNavigate();
  const { session, user, loading } = useAuth();

  // Wait for auth to settle before deciding which screen to show
  if (loading) {
    return (
      <div style={{
        minHeight: '100dvh', display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: 'linear-gradient(145deg, #0D00CC 0%, #2A0EE8 50%, #5B18B8 100%)',
      }}>
        <div style={{
          width: 32, height: 32, borderRadius: '50%',
          border: '3px solid rgba(255,255,255,0.3)',
          borderTopColor: '#FFFFFF',
          animation: 'spin 0.7s linear infinite',
        }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  // ── Email confirmation required ───────────────────────────────────
  if (!session) {
    return (
      <div
        style={{
          minHeight: '100dvh', display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center', padding: '0 32px',
          textAlign: 'center',
          background: 'linear-gradient(145deg, #0D00CC 0%, #2A0EE8 50%, #5B18B8 100%)',
        }}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.7 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: 'spring', damping: 14 }}
          style={{ marginBottom: 28 }}
        >
          <AppLogo size={80} />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: 'spring', damping: 14, delay: 0.15 }}
          style={{
            width: 72, height: 72, borderRadius: '50%',
            background: 'rgba(255,255,255,0.15)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            marginBottom: 24,
          }}
        >
          <Mail size={32} color="white" strokeWidth={1.8} />
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          style={{ fontSize: 26, fontWeight: 900, color: '#FFFFFF', margin: '0 0 10px' }}
        >
          Vérifiez vos emails
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45 }}
          style={{ fontSize: 15, color: 'rgba(255,255,255,0.75)', lineHeight: 1.6, marginBottom: 36 }}
        >
          Un lien de confirmation a été envoyé à votre adresse email.{'\n'}
          Cliquez dessus pour activer votre compte.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 12 }}
        >
          <div style={{
            background: 'rgba(255,255,255,0.12)', borderRadius: 16,
            padding: '14px 20px', fontSize: 13, color: 'rgba(255,255,255,0.8)',
            lineHeight: 1.5,
          }}>
            Pensez à vérifier vos <strong style={{ color: '#FFFFFF' }}>spams</strong> si vous ne trouvez pas l'email.
          </div>

          <motion.button
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('/login')}
            style={{
              width: '100%', padding: '16px', borderRadius: 18,
              background: '#FFFFFF', border: 'none', cursor: 'pointer',
              fontSize: 15, fontWeight: 800, color: '#1400CC',
            }}
          >
            Retour à la connexion
          </motion.button>
        </motion.div>
      </div>
    );
  }

  // ── Account confirmed & session active ───────────────────────────
  const firstName = user?.firstname ?? 'là';

  return (
    <div
      style={{
        minHeight: '100dvh', display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center', padding: '0 32px',
        textAlign: 'center',
        background: 'linear-gradient(145deg, #0D00CC 0%, #2A0EE8 50%, #5B18B8 100%)',
      }}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.7 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: 'spring', damping: 14 }}
        style={{ marginBottom: 20 }}
      >
        <AppLogo size={80} />
      </motion.div>

      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', damping: 15, delay: 0.15 }}
        style={{ fontSize: 56, marginBottom: 20 }}
      >
        🎉
      </motion.div>

      <motion.h1
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        style={{ fontSize: 28, fontWeight: 900, color: '#FFFFFF', margin: '0 0 10px' }}
      >
        Bienvenue, {firstName} !
      </motion.h1>

      <motion.p
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        style={{ fontSize: 14, color: 'rgba(255,255,255,0.75)', lineHeight: 1.7, marginBottom: 32 }}
      >
        Votre compte Hoog Dress est prêt.{'\n'}
        Livraison express à Toulouse.
      </motion.p>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
        style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 12 }}
      >
        <motion.button
          whileTap={{ scale: 0.98 }}
          onClick={() => navigate('/')}
          style={{
            width: '100%', padding: '16px', borderRadius: 18,
            background: '#FFFFFF', border: 'none', cursor: 'pointer',
            fontSize: 15, fontWeight: 800, color: '#1400CC',
          }}
        >
          Découvrir l'application
        </motion.button>
      </motion.div>
    </div>
  );
}
