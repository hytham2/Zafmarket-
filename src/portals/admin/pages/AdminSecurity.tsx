import React, { useState } from 'react';
import { ShieldCheck, Lock, Eye, EyeOff, Save, CheckCircle2, AlertCircle } from 'lucide-react';
import { auth } from '../../../lib/firebase';
import { updatePassword, EmailAuthProvider, reauthenticateWithCredential } from 'firebase/auth';
import { cn } from '../../../lib/utils';

export default function AdminSecurity() {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showPass, setShowPass] = useState(false);

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    if (newPassword !== confirmPassword) {
      setError('New passwords do not match.');
      setLoading(false);
      return;
    }

    try {
      const user = auth.currentUser;
      if (!user || !user.email) throw new Error('Not authenticated.');

      // Re-authenticate user first
      const credential = EmailAuthProvider.credential(user.email, currentPassword);
      await reauthenticateWithCredential(user, credential);

      // Update password
      await updatePassword(user, newPassword);
      setSuccess('Security protocols updated. Dashboard access remains active.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: any) {
      setError(err.message || 'Security update failed. Verify current credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl animate-in fade-in duration-500">
      <div className="bg-surface p-10 rounded-[3rem] shadow-2xl border border-border overflow-hidden relative">
        <div className="absolute top-0 right-0 w-48 h-48 bg-primary/10 rounded-full blur-3xl -mr-10 -mt-10" />
        
        <div className="relative z-10">
          <div className="flex items-center gap-4 mb-8">
            <div className="p-4 bg-primary rounded-2xl shadow-xl shadow-primary/20">
              <ShieldCheck className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-display font-bold text-text-main">Security Core</h1>
              <p className="text-text-dim text-sm font-medium">Update your administrative access credentials.</p>
            </div>
          </div>

          <form onSubmit={handleUpdatePassword} className="space-y-6">
            <div className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-text-dim uppercase tracking-widest pl-4">Current Authorization Key</label>
                <div className="relative">
                  <Lock className="absolute left-6 top-1/2 -translate-y-1/2 w-4 h-4 text-text-dim" />
                  <input 
                    required
                    type={showPass ? "text" : "password"}
                    value={currentPassword}
                    onChange={e => setCurrentPassword(e.target.value)}
                    className="w-full bg-bg border border-border rounded-xl py-5 pl-14 pr-14 font-bold text-text-main focus:ring-1 focus:ring-primary outline-none transition"
                    placeholder="Enter current password"
                  />
                  <button 
                    type="button"
                    onClick={() => setShowPass(!showPass)}
                    className="absolute right-6 top-1/2 -translate-y-1/2 text-text-dim hover:text-primary transition"
                  >
                    {showPass ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              <div className="h-px bg-border my-6" />

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-text-dim uppercase tracking-widest pl-4">New Access Node</label>
                <div className="relative">
                  <Lock className="absolute left-6 top-1/2 -translate-y-1/2 w-4 h-4 text-primary" />
                  <input 
                    required
                    type="password"
                    value={newPassword}
                    onChange={e => setNewPassword(e.target.value)}
                    className="w-full bg-bg border border-border rounded-xl py-5 pl-14 pr-6 font-bold text-text-main focus:ring-1 focus:ring-primary outline-none transition"
                    placeholder="Minimum 6 characters"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-text-dim uppercase tracking-widest pl-4">Confirm New Node</label>
                <div className="relative">
                  <Lock className="absolute left-6 top-1/2 -translate-y-1/2 w-4 h-4 text-primary" />
                  <input 
                    required
                    type="password"
                    value={confirmPassword}
                    onChange={e => setConfirmPassword(e.target.value)}
                    className="w-full bg-bg border border-border rounded-xl py-5 pl-14 pr-6 font-bold text-text-main focus:ring-1 focus:ring-primary outline-none transition"
                    placeholder="Repeat new password"
                  />
                </div>
              </div>
            </div>

            {error && (
              <div className="bg-red-500/10 border border-red-500/20 p-4 rounded-xl flex items-center gap-3 text-red-500">
                <AlertCircle className="w-5 h-5 shrink-0" />
                <p className="text-xs font-bold italic">! {error}</p>
              </div>
            )}

            {success && (
              <div className="bg-emerald-500/10 border border-emerald-500/20 p-4 rounded-xl flex items-center gap-3 text-emerald-500">
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                <p className="text-xs font-bold italic">✓ {success}</p>
              </div>
            )}

            <button 
              disabled={loading}
              type="submit"
              className="w-full bg-primary text-white py-5 rounded-2xl font-bold shadow-xl shadow-primary/20 hover:bg-blue-600 active:scale-95 transition disabled:opacity-50 flex items-center justify-center gap-2"
            >
              <Save className="w-5 h-5" />
              {loading ? 'Transmitting Data...' : 'Commit Security Update'}
            </button>
          </form>
        </div>
      </div>

      <div className="mt-10 p-8 bg-bg rounded-[2rem] border border-border flex items-start gap-4">
        <AlertCircle className="w-6 h-6 text-accent shrink-0 mt-1" />
        <div>
          <p className="text-xs font-bold text-text-main uppercase tracking-widest mb-1">Administrative Protocol</p>
          <p className="text-sm text-text-dim leading-relaxed font-medium">
            Changing your password will update the primary access node for the Admin Guardianship. All currently active sessions will remain valid for up to 60 minutes.
          </p>
        </div>
      </div>
    </div>
  );
}
