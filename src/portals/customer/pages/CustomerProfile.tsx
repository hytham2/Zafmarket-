import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  User, Phone, Mail, Lock, LogOut, ChevronRight, MapPin, 
  Settings, Shield, HelpCircle, Info
} from 'lucide-react';
import { motion } from 'motion/react';
import { useAuth } from '../../../contexts/AuthContext';
import { auth, db } from '../../../lib/firebase';
import { updateProfile, updateEmail, updatePassword, signOut } from 'firebase/auth';
import { doc, updateDoc } from 'firebase/firestore';
import { cn } from '../../../lib/utils';

export default function CustomerProfile() {
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const [editing, setEditing] = useState<string | null>(null);
  const [newValue, setNewValue] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/auth');
  };

  const handleUpdate = async (field: string) => {
    if (!user || !newValue) return;
    setLoading(true);
    try {
      if (field === 'fullName') {
        await updateProfile(user, { displayName: newValue });
        await updateDoc(doc(db, 'users', user.uid), { fullName: newValue });
      } else if (field === 'phone') {
        await updateDoc(doc(db, 'users', user.uid), { phone: newValue });
      } else if (field === 'email') {
        await updateEmail(user, newValue);
        await updateDoc(doc(db, 'users', user.uid), { email: newValue });
      }
      setEditing(null);
      setNewValue('');
    } catch (error: any) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-6 p-6">
      {/* Profile Header */}
      <div className="flex flex-col items-center py-8">
        <div className="w-24 h-24 bg-primary rounded-full flex items-center justify-center text-4xl text-white font-display font-bold shadow-xl shadow-primary/20 mb-4 border-4 border-white">
          {profile?.fullName.charAt(0).toUpperCase()}
        </div>
        <h2 className="text-2xl font-display font-bold text-slate-800">{profile?.fullName}</h2>
        <p className="text-slate-400 font-medium">{profile?.email}</p>
      </div>

      <div className="space-y-4">
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest px-4">Account Settings</h3>
        
        {[
          { id: 'fullName', label: 'Full Name', value: profile?.fullName, icon: User },
          { id: 'phone', label: 'Phone Number', value: profile?.phone, icon: Phone },
          { id: 'email', label: 'Email Address', value: profile?.email, icon: Mail },
        ].map((item) => (
          <div key={item.id} className="bg-white rounded-3xl p-5 shadow-sm border border-slate-100">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="bg-slate-50 p-2 rounded-xl">
                  <item.icon className="w-5 h-5 text-slate-400" />
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-wider font-bold text-slate-300">{item.label}</p>
                  {editing === item.id ? (
                    <input 
                      type="text" 
                      autoFocus
                      className="text-primary font-bold outline-none border-b-2 border-primary"
                      value={newValue}
                      onChange={(e) => setNewValue(e.target.value)}
                      onBlur={() => handleUpdate(item.id)}
                    />
                  ) : (
                    <p className="font-bold text-slate-700">{item.value}</p>
                  )}
                </div>
              </div>
              <button onClick={() => { setEditing(item.id); setNewValue(item.value || ''); }} className="text-primary text-sm font-bold">
                Edit
              </button>
            </div>
          </div>
        ))}

        <div className="bg-white rounded-3xl p-5 shadow-sm border border-slate-100 flex items-center justify-between cursor-pointer">
          <div className="flex items-center gap-4">
            <div className="bg-slate-50 p-2 rounded-xl">
               <Lock className="w-5 h-5 text-slate-400" />
            </div>
            <p className="font-bold text-slate-700">Change Password</p>
          </div>
          <ChevronRight className="w-5 h-5 text-slate-300" />
        </div>

        <div className="bg-white rounded-3xl p-5 shadow-sm border border-slate-100 flex items-center justify-between cursor-pointer">
          <div className="flex items-center gap-4">
            <div className="bg-slate-50 p-2 rounded-xl">
               <MapPin className="w-5 h-5 text-slate-400" />
            </div>
            <p className="font-bold text-slate-700">Manage Addresses</p>
          </div>
          <ChevronRight className="w-5 h-5 text-slate-300" />
        </div>
      </div>

      <div className="space-y-4 mt-4">
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest px-4">Other</h3>
        
        <div 
          onClick={() => navigate('/faq')}
          className="bg-white rounded-3xl p-5 shadow-sm border border-slate-100 flex items-center justify-between cursor-pointer"
        >
          <div className="flex items-center gap-4">
            <div className="bg-slate-50 p-2 rounded-xl">
               <HelpCircle className="w-5 h-5 text-slate-400" />
            </div>
            <p className="font-bold text-slate-700">FAQ & Help</p>
          </div>
          <ChevronRight className="w-5 h-5 text-slate-300" />
        </div>

        <div className="bg-white rounded-3xl p-5 shadow-sm border border-slate-100 flex items-center justify-between" onClick={() => navigate('/support')}>
          <div className="flex items-center gap-4">
            <div className="bg-slate-50 p-2 rounded-xl">
               <Shield className="w-5 h-5 text-slate-400" />
            </div>
            <p className="font-bold text-slate-700">About ZAF MARKET</p>
          </div>
          <ChevronRight className="w-5 h-5 text-slate-300" />
        </div>
      </div>

      <button 
        onClick={handleLogout}
        className="w-full bg-red-50 text-red-500 py-5 rounded-[2rem] font-bold flex items-center justify-center gap-3 mt-4 border border-red-100 active:scale-95 transition"
      >
        <LogOut className="w-5 h-5" />
        Log Out
      </button>

      <div className="text-center pb-8 p-4">
        <p className="text-xs text-slate-300 font-bold uppercase tracking-[0.2em] mb-1">ZAF MARKET v1.0.0</p>
        <p className="text-xs text-slate-300">© {new Date().getFullYear()} ZAFARAN GROUP LTD. All Rights Reserved.</p>
      </div>
    </div>
  );
}
