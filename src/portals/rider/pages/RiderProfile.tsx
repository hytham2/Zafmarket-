import React, { useState } from 'react';
import { 
  User, Phone, Bike, Mail, Lock, LogOut, 
  ChevronRight, Settings, Shield, Bell 
} from 'lucide-react';
import { useAuth } from '../../../contexts/AuthContext';
import { auth, db } from '../../../lib/firebase';
import { signOut } from 'firebase/auth';
import { doc, updateDoc } from 'firebase/firestore';
import { useNavigate } from 'react-router-dom';

export default function RiderProfile() {
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const [editing, setEditing] = useState<string | null>(null);
  const [newValue, setNewValue] = useState('');

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/auth');
  };

  const handleUpdate = async (field: string) => {
    if (!user || !newValue) return;
    try {
      await updateDoc(doc(db, 'users', user.uid), { [field]: newValue });
      if (field === 'vehicleNumber') {
        await updateDoc(doc(db, 'riders', user.uid), { vehicleNumber: newValue });
      }
      setEditing(null);
      setNewValue('');
    } catch (err: any) {
      alert(err.message);
    }
  };

  return (
    <div className="flex flex-col gap-6 animate-in fade-in duration-500">
      <div className="flex flex-col items-center py-8">
        <div className="w-24 h-24 bg-slate-800 rounded-[2rem] flex items-center justify-center text-4xl text-white font-display font-bold shadow-2xl mb-4 border-4 border-white relative">
           {profile?.fullName.charAt(0).toUpperCase()}
           <div className="absolute -bottom-2 -right-2 bg-primary p-2 rounded-xl border-4 border-white">
             <Bike className="w-5 h-5 text-white" />
           </div>
        </div>
        <h2 className="text-2xl font-display font-bold text-slate-800">{profile?.fullName}</h2>
        <p className="text-slate-400 font-bold text-xs uppercase tracking-widest">Registered Rider</p>
      </div>

      <div className="space-y-4">
        <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] px-4">Profile Details</h3>
        
        {[
          { id: 'fullName', label: 'Rider Name', value: profile?.fullName, icon: User },
          { id: 'phone', label: 'Contact Phone', value: profile?.phone, icon: Phone },
          { id: 'vehicleNumber', label: 'Vehicle Number', value: 'MC 456 ABC', icon: Bike },
        ].map((item) => (
          <div key={item.id} className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="bg-slate-50 p-2.5 rounded-2xl">
                  <item.icon className="w-5 h-5 text-slate-400" />
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-wider font-bold text-slate-300">{item.label}</p>
                  {editing === item.id ? (
                    <input 
                      autoFocus
                      className="text-primary font-bold outline-none"
                      value={newValue}
                      onChange={e => setNewValue(e.target.value)}
                      onBlur={() => handleUpdate(item.id)}
                    />
                  ) : (
                    <p className="font-bold text-slate-700">{item.value}</p>
                  )}
                </div>
              </div>
              <button 
                onClick={() => { setEditing(item.id); setNewValue(item.value || ''); }}
                className="text-primary text-xs font-bold"
              >
                Edit
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="space-y-4 pt-4">
        <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] px-4">App Configuration</h3>
        
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 flex items-center justify-between cursor-pointer">
          <div className="flex items-center gap-4">
            <div className="bg-slate-50 p-2.5 rounded-2xl">
              <Bell className="w-5 h-5 text-slate-400" />
            </div>
            <p className="font-bold text-slate-700 italic">Push Notifications</p>
          </div>
          <div className="w-12 h-6 bg-primary rounded-full relative">
             <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full" />
          </div>
        </div>

        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 flex items-center justify-between cursor-pointer transition active:scale-95" onClick={handleLogout}>
          <div className="flex items-center gap-4">
            <div className="bg-red-50 p-2.5 rounded-2xl">
              <LogOut className="w-5 h-5 text-red-500" />
            </div>
            <p className="font-bold text-red-500 italic">Sign Out</p>
          </div>
          <ChevronRight className="w-5 h-5 text-red-200" />
        </div>
      </div>
    </div>
  );
}
