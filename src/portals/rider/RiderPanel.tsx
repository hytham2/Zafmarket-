import React, { useState, useEffect } from 'react';
import { Routes, Route, NavLink, useNavigate } from 'react-router-dom';
import { 
  Home, Bike, Wallet, User, HelpCircle, 
  Settings, LogOut, Bell, Shield, Map as MapIcon, Power
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { auth, db } from '../../lib/firebase';
import { signOut } from 'firebase/auth';
import { doc, updateDoc, onSnapshot } from 'firebase/firestore';
import { cn } from '../../lib/utils';

// Pages
import RiderHome from './pages/RiderHome';
import RiderEarnings from './pages/RiderEarnings';
import RiderProfile from './pages/RiderProfile';
import RiderSupport from './pages/RiderSupport';
import ActiveDelivery from './pages/ActiveDelivery';

export default function RiderPanel() {
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const [isOnline, setIsOnline] = useState(false);

  useEffect(() => {
    if (!user) return;
    const unsub = onSnapshot(doc(db, 'riders', user.uid), (doc) => {
      if (doc.exists()) {
        setIsOnline(doc.data().isOnline);
      }
    });
    return () => unsub();
  }, [user]);

  const toggleOnline = async () => {
    if (!user) return;
    await updateDoc(doc(db, 'riders', user.uid), { isOnline: !isOnline });
  };

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/auth');
  };

  if (profile?.status === 'pending' || profile?.approved === false) {
    return (
      <div className="min-h-screen bg-bg flex flex-col items-center justify-center p-6 text-center">
        <div className="w-20 h-20 bg-primary/10 rounded-3xl flex items-center justify-center mb-6 border border-primary/20 animate-pulse">
          <Shield className="w-10 h-10 text-primary" />
        </div>
        <h1 className="text-2xl font-display font-bold text-text-main mb-3">Verification Pending</h1>
        <p className="text-text-dim text-sm max-w-sm mb-8 font-medium">
          Your driving license and profile are being reviewed by the ZAF Security team. 
          Expect a notification via SMS shortly.
        </p>
        <button 
          onClick={handleLogout}
          className="w-full max-w-xs py-4 bg-surface border border-border rounded-xl font-bold text-text-main shadow-lg"
        >
          Logout
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-24">
      {/* Top Bar */}
      <header className="bg-white border-b border-slate-200 px-6 py-4 sticky top-0 z-40 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
            <Bike className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-display font-bold">ZAF Rider</h1>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{isOnline ? 'Go Offline' : 'Go Online'}</p>
          </div>
        </div>

        <button 
          onClick={toggleOnline}
          className={cn(
            "flex items-center gap-2 px-4 py-2 rounded-full font-bold text-xs transition active:scale-95 border-2",
            isOnline 
              ? "bg-green-50 text-green-600 border-green-200" 
              : "bg-slate-50 text-slate-400 border-slate-200"
          )}
        >
          <Power className="w-4 h-4" />
          {isOnline ? 'ONLINE' : 'OFFLINE'}
        </button>
      </header>

      {/* Main Content */}
      <main className="p-4 lg:p-8 max-w-lg mx-auto">
        <Routes>
          <Route path="/" element={<RiderHome isOnline={isOnline} />} />
          <Route path="/delivery/:orderId" element={<ActiveDelivery />} />
          <Route path="/earnings" element={<RiderEarnings />} />
          <Route path="/profile" element={<RiderProfile />} />
          <Route path="/support" element={<RiderSupport />} />
        </Routes>
      </main>

      {/* Bottom Nav */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 px-8 py-3 flex justify-between items-center z-50">
        {[
          { icon: Home, label: 'Home', path: '/rider' },
          { icon: Wallet, label: 'Earnings', path: '/rider/earnings' },
          { icon: User, label: 'Profile', path: '/rider/profile' },
          { icon: HelpCircle, label: 'Support', path: '/rider/support' },
        ].map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/rider'}
            className={({ isActive }) => cn(
              "flex flex-col items-center gap-1 transition",
              isActive ? "text-primary" : "text-slate-400"
            )}
          >
            <item.icon className="w-6 h-6" />
            <span className="text-[10px] font-bold uppercase tracking-widest">{item.label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
