import React from 'react';
import { Settings, Bell, Lock, Shield, CreditCard, ChevronRight } from 'lucide-react';
import { useAuth } from '../../../contexts/AuthContext';
import { auth } from '../../../lib/firebase';
import { signOut } from 'firebase/auth';
import { useNavigate } from 'react-router-dom';

export default function VendorSettings() {
  const { profile } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/auth');
  };

  return (
    <div className="max-w-4xl space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-display font-bold text-slate-800">Operational Settings</h1>
        <p className="text-slate-500 font-medium">Manage your shop's internal preferences and security.</p>
      </div>

      <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-100 overflow-hidden divide-y divide-slate-100">
        <div className="p-8 hover:bg-slate-50 transition cursor-pointer flex items-center justify-between">
          <div className="flex items-center gap-4">
             <div className="bg-primary/10 p-3 rounded-2xl text-primary">
                <Bell className="w-6 h-6" />
             </div>
             <div>
               <p className="font-bold text-slate-800 italic">Order Notifications</p>
               <p className="text-xs text-slate-400">Manage sound and popup alerts for new orders.</p>
             </div>
          </div>
          <div className="w-12 h-6 bg-primary rounded-full relative">
             <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full" />
          </div>
        </div>

        <div className="p-8 hover:bg-slate-50 transition cursor-pointer flex items-center justify-between">
          <div className="flex items-center gap-4">
             <div className="bg-slate-100 p-3 rounded-2xl text-slate-600">
                <Lock className="w-6 h-6" />
             </div>
             <div>
               <p className="font-bold text-slate-800 italic">Change Password</p>
               <p className="text-xs text-slate-400">Update your account access credentials.</p>
             </div>
          </div>
          <ChevronRight className="w-5 h-5 text-slate-300" />
        </div>

        <div className="p-8 hover:bg-slate-50 transition cursor-pointer flex items-center justify-between">
          <div className="flex items-center gap-4">
             <div className="bg-slate-100 p-3 rounded-2xl text-slate-600">
                <CreditCard className="w-6 h-6" />
             </div>
             <div>
               <p className="font-bold text-slate-800 italic">Payout Accounts</p>
               <p className="text-xs text-slate-400">Configure your M-Pesa or Bank details for withdrawals.</p>
             </div>
          </div>
          <ChevronRight className="w-5 h-5 text-slate-300" />
        </div>

        <div className="p-8 hover:bg-slate-50 transition cursor-pointer flex items-center justify-between" onClick={handleLogout}>
          <div className="flex items-center gap-4">
             <div className="bg-red-50 p-3 rounded-2xl text-red-500">
                <Lock className="w-6 h-6" />
             </div>
             <div>
               <p className="font-bold text-red-500 italic">Sign Out</p>
               <p className="text-xs text-red-300">Exit the vendor session securely.</p>
             </div>
          </div>
          <ChevronRight className="w-5 h-5 text-red-100" />
        </div>
      </div>

      <div className="p-8 bg-slate-900 rounded-[2.5rem] text-white flex items-center justify-between">
         <div className="flex items-center gap-4">
            <div className="bg-primary p-3 rounded-2xl">
              <Shield className="w-6 h-6" />
            </div>
            <div>
              <p className="font-display font-bold">Privacy Policy v2.4</p>
              <p className="text-xs text-white/40">Last updated May 2026</p>
            </div>
         </div>
         <button className="text-xs font-bold uppercase tracking-widest bg-white/10 px-4 py-2 rounded-xl hover:bg-white/20 transition">Read Legal</button>
      </div>
    </div>
  );
}
