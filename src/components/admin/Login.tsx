import React, { useState } from 'react';
import { motion } from 'motion/react';
import { auth } from '../../lib/firebase';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { useNavigate } from 'react-router-dom';
import { Loader2, Lock, Mail, Key } from 'lucide-react';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  React.useEffect(() => {
    const unsub = auth.onAuthStateChanged((u) => {
      if (u) {
        console.log('Login: Existing session detected. Diverting to dashboard.');
        navigate('/admin/dashboard');
      }
    });
    return () => unsub();
  }, [navigate]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please provide both email and password.');
      return;
    }

    setLoading(true);
    setError('');
    try {
      await signInWithEmailAndPassword(auth, email, password);
      navigate('/admin/dashboard');
    } catch (err: any) {
      console.error(err);
      if (err.code === 'auth/operation-not-allowed') {
        setError('Manual login is not enabled. Go to Firebase Console > Authentication > Sign-in method and enable Email/Password.');
      } else if (err.code === 'auth/user-not-found') {
        setError('Operator not found. Ensure this email is registered in Firebase Authentication.');
      } else if (err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') {
        setError('Invalid security key. Access denied.');
      } else if (err.code === 'auth/too-many-requests') {
        setError('Too many failed attempts. Terminal locked. Try later.');
      } else {
        setError(`System Error: ${err.message || 'Unknown protocol failure.'}`);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-navy flex items-center justify-center p-6">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md bg-white p-12 shadow-2xl rounded-3xl relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 w-32 h-32 bg-blue-accent/5 blur-3xl rounded-full translate-x-1/2 -translate-y-1/2" />
        
        <div className="text-center mb-10">
          <div className="w-16 h-16 bg-navy/5 rounded-2xl flex items-center justify-center mx-auto mb-6 transition-transform hover:scale-110 duration-500">
            <Lock className="text-navy" size={24} />
          </div>
          <h1 className="text-3xl font-black uppercase tracking-tighter text-navy italic">Admin Access.</h1>
          <p className="text-sm font-mono mt-2 uppercase tracking-widest text-navy/40">// BlueAnt Operating System</p>
        </div>

        {error && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-red-50 text-red-500 p-4 rounded-xl text-xs font-bold mb-8 border border-red-100 uppercase tracking-tight flex items-center gap-3"
          >
             <div className="w-1.5 h-1.5 bg-red-500 rounded-full shrink-0" />
            {error}
          </motion.div>
        )}

        <form onSubmit={handleLogin} className="space-y-6">
          <div className="space-y-2">
            <label className="text-[10px] font-mono text-navy/40 uppercase tracking-widest block font-bold px-1">Email Terminal</label>
            <div className="relative group">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-navy/20 group-focus-within:text-blue-accent transition-colors" size={18} />
              <input 
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                className="w-full bg-navy/5 border-none rounded-xl py-4 pl-12 pr-4 text-sm font-bold focus:ring-2 focus:ring-blue-accent transition-all text-navy placeholder:text-navy/20"
                placeholder="operator@blueant.com"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-mono text-navy/40 uppercase tracking-widest block font-bold px-1">Secure Key</label>
            <div className="relative group">
              <Key className="absolute left-4 top-1/2 -translate-y-1/2 text-navy/20 group-focus-within:text-blue-accent transition-colors" size={18} />
              <input 
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                className="w-full bg-navy/5 border-none rounded-xl py-4 pl-12 pr-4 text-sm font-bold focus:ring-2 focus:ring-blue-accent transition-all text-navy placeholder:text-navy/20"
                placeholder="••••••••"
              />
            </div>
          </div>

          <button 
            type="submit"
            disabled={loading}
            className="w-full bg-navy text-white font-black uppercase tracking-[0.2em] py-5 rounded-xl hover:bg-blue-accent transition-all duration-300 shadow-xl disabled:opacity-70 flex items-center justify-center gap-4 group mt-10"
          >
            {loading ? (
              <Loader2 className="animate-spin" />
            ) : (
              <>
                Initialize Access // Run
              </>
            )}
          </button>
        </form>

        <div className="mt-10 pt-10 border-t border-navy/5">
           <p className="text-[9px] font-mono text-center text-navy/30 uppercase tracking-[0.2em] leading-relaxed">
            Proprietary System // Global Vision Control<br/>
            Security Infrastructure: Manual Override Engaged.
          </p>
        </div>
      </motion.div>
    </div>
  );
}
