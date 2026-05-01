import React, { useState } from 'react';
import { Lock, ShieldAlert, Check, ArrowRight } from 'lucide-react';
import { useAuth } from '../../../contexts/AuthContext';
import { db } from '../../../lib/firebase';
import { doc, updateDoc } from 'firebase/firestore';
import { motion } from 'motion/react';
import { cn } from '../../../lib/utils';

export default function PinChangeScreen() {
  const { user } = useAuth();
  const [oldPin, setOldPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handlePinChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (oldPin !== '000000') return setError('Incorrect current Default PIN.');
    if (newPin.length !== 6) return setError('New PIN must be exactly 6 digits.');
    if (newPin !== confirmPin) return setError('PINs do not match.');
    if (newPin === '000000') return setError('Cannot use the default PIN again.');

    setLoading(true);
    try {
      if (!user) return;
      await updateDoc(doc(db, 'users', user.uid), {
        adminPin: newPin,
        adminPinChanged: true
      });
      window.location.reload(); // Refresh to enter admin portal
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-bg flex items-center justify-center p-6">
      <motion.div 
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="w-full max-w-md bg-surface rounded-[3rem] shadow-2xl overflow-hidden p-10 border border-border"
      >
        <div className="flex flex-col items-center text-center mb-10">
          <div className="w-20 h-20 bg-primary/10 rounded-3xl flex items-center justify-center text-primary mb-6 animate-pulse border border-primary/20">
            <Lock className="w-10 h-10" />
          </div>
          <h2 className="text-3xl font-display font-bold text-text-main mb-2">Secure Your Account</h2>
          <p className="text-text-dim font-medium leading-relaxed">For security, you must change your default Admin PIN (000000) before accessing the dashboard.</p>
        </div>

        <form onSubmit={handlePinChange} className="space-y-6">
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-text-dim uppercase tracking-widest pl-4">Current Default PIN</label>
            <input 
              required
              type="password" 
              maxLength={6}
              placeholder="000000"
              value={oldPin}
              onChange={e => setOldPin(e.target.value)}
              className="w-full bg-bg border border-border rounded-2xl py-4 px-6 text-center text-2xl font-mono tracking-[0.5em] focus:ring-1 focus:ring-primary outline-none transition placeholder:text-text-dim/20 text-text-main"
            />
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-bold text-text-dim uppercase tracking-widest pl-4">New Secret PIN (6 Digits)</label>
            <input 
              required
              type="password" 
              maxLength={6}
              placeholder="••••••"
              value={newPin}
              onChange={e => setNewPin(e.target.value)}
              className="w-full bg-bg border border-border rounded-2xl py-4 px-6 text-center text-2xl font-mono tracking-[0.5em] focus:ring-1 focus:ring-primary outline-none transition placeholder:text-text-dim/20 text-text-main"
            />
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-bold text-text-dim uppercase tracking-widest pl-4">Confirm New PIN</label>
            <input 
              required
              type="password" 
              maxLength={6}
              placeholder="••••••"
              value={confirmPin}
              onChange={e => setConfirmPin(e.target.value)}
              className="w-full bg-bg border border-border rounded-2xl py-4 px-6 text-center text-2xl font-mono tracking-[0.5em] focus:ring-1 focus:ring-primary outline-none transition placeholder:text-text-dim/20 text-text-main"
            />
          </div>

          {error && (
            <div className="flex items-center gap-2 text-red-500 bg-red-500/10 p-3 rounded-xl border border-red-500/20">
               <ShieldAlert className="w-4 h-4 shrink-0" />
               <p className="text-xs font-bold">{error}</p>
            </div>
          )}

          <button 
            disabled={loading}
            className="w-full bg-primary text-white py-5 rounded-2xl font-bold text-lg shadow-xl shadow-primary/20 flex items-center justify-center gap-3 active:scale-95 transition disabled:opacity-50"
          >
            {loading ? "Saving Safety Protocols..." : "Activate Admin Access"}
            <ArrowRight className="w-6 h-6" />
          </button>
        </form>
      </motion.div>
    </div>
  );
}
