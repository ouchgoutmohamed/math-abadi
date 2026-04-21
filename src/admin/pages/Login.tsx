import React from 'react';
import { 
  Lock, 
  Mail, 
  ArrowRight, 
  BookOpen,
  AlertCircle
} from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { useAuth } from '../context/AuthContext';
import { firebaseRuntimeInfo } from '../../lib/firebase';

const AUTH_ERROR_MESSAGES: Record<string, string> = {
  'auth/unauthorized-domain': 'Ce domaine n\'est pas autorise dans Firebase Auth. Ajoutez ce site dans Authentication > Settings > Authorized domains.',
  'auth/popup-blocked': 'Le navigateur a bloque la popup Google. Autorisez les popups puis reessayez.',
  'auth/popup-closed-by-user': 'La fenetre de connexion a ete fermee avant la fin. Reessayez.',
  'auth/cancelled-popup-request': 'Une autre tentative de connexion est deja en cours. Reessayez dans quelques secondes.',
  'auth/operation-not-allowed': 'Le provider Google n\'est pas active dans Firebase Authentication.',
  'auth/network-request-failed': 'Erreur reseau. Verifiez votre connexion internet puis reessayez.'
};

const getAuthErrorMessage = (error: unknown) => {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: string }).code)
      : '';

  if (code === 'auth/unauthorized-domain') {
    const currentHost = window.location.hostname;
    return `Domaine non autorise. Ajoutez "${currentHost}" dans Firebase Authentication > Settings > Authorized domains du projet "${firebaseRuntimeInfo.projectId}" (authDomain: ${firebaseRuntimeInfo.authDomain}).`;
  }

  return AUTH_ERROR_MESSAGES[code] || 'Echec de la connexion. Veuillez reessayer.';
};

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, isAdmin, isAuthenticated, isLoading, logout, refreshAccess, user } = useAuth();
  const [error, setError] = React.useState('');
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const accessDenied = isAuthenticated && !isAdmin;
  const adminDocumentPath = user?.uid ? `users/${user.uid}` : 'users/{uid}';

  React.useEffect(() => {
    if (isAuthenticated && isAdmin) {
      navigate('/admin', { replace: true });
    }

    if (location.state && typeof location.state === 'object' && 'reason' in location.state) {
      const reason = String((location.state as { reason?: string }).reason);
      if (reason === 'unauthorized') {
        setError('Ce compte est connecté, mais il ne possède pas encore le rôle administrateur dans Firestore.');
      }
    }
  }, [isAdmin, isAuthenticated, location.state, navigate]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');
    
    try {
      await login();
    } catch (err) {
      setError(getAuthErrorMessage(err));
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface-muted flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md"
      >
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-xl shadow-primary/20">
            <BookOpen className="text-white w-8 h-8" />
          </div>
          <h1 className="text-3xl font-bold text-text-primary">EduAdmin</h1>
          <p className="text-text-secondary mt-2">Connectez-vous pour gérer votre plateforme.</p>
        </div>

        <div className="bg-surface p-8 rounded-3xl border border-border shadow-xl shadow-border/50">
          <div className="space-y-6">
            <p className="text-sm text-text-secondary text-center">
              L'accès est réservé aux administrateurs autorisés.
            </p>

            {error && (
              <div className="p-3 bg-error-soft border border-error-soft rounded-xl flex items-center gap-3 text-error text-xs font-bold">
                <AlertCircle className="w-4 h-4" />
                {error}
              </div>
            )}

            {accessDenied && (
              <div className="p-4 bg-warning-soft border border-warning-soft rounded-xl text-warning text-sm space-y-3">
                <p>
                  Connecté en tant que <strong>{user?.email}</strong>, mais sans accès admin.
                </p>
                <div className="rounded-lg bg-surface/70 border border-warning-soft px-3 py-3 text-xs space-y-1">
                  <p>
                    UID connecté: <span className="font-mono break-all">{user?.uid || 'indisponible'}</span>
                  </p>
                  <p>
                    Document attendu: <span className="font-mono break-all">{adminDocumentPath}</span>
                  </p>
                  <p>
                    Projet: <span className="font-mono break-all">{firebaseRuntimeInfo.projectId}</span>
                  </p>
                  <p>
                    Base Firestore active: <span className="font-mono break-all">{firebaseRuntimeInfo.firestoreDatabaseId}</span>
                  </p>
                </div>
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => void refreshAccess()}
                    disabled={isLoading}
                    className="px-4 py-2 bg-primary text-white rounded-lg text-xs font-bold hover:bg-primary-hover disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Revérifier l'accès
                  </button>
                  <button
                    type="button"
                    onClick={logout}
                    disabled={isLoading}
                    className="px-4 py-2 bg-surface border border-warning-soft rounded-lg text-xs font-bold hover:bg-warning-soft disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Se déconnecter
                  </button>
                </div>
              </div>
            )}

            <button 
              onClick={handleLogin}
              disabled={isSubmitting || isLoading || accessDenied}
              className="w-full py-4 bg-primary text-white rounded-xl font-bold flex items-center justify-center gap-3 hover:bg-primary-hover transition-all shadow-lg shadow-primary/10 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting || isLoading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <svg className="w-5 h-5" viewBox="0 0 24 24">
                    <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                    <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                    <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                    <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.66l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                  </svg>
                  {accessDenied ? 'Accès administrateur requis' : 'Se connecter avec Google'}
                </>
              )}
            </button>
          </div>
        </div>

        <p className="text-center text-xs text-text-tertiary mt-8">
          &copy; {new Date().getFullYear()} MathMaroc. Accès restreint aux administrateurs.
        </p>
      </motion.div>
    </div>
  );
};

export default Login;
