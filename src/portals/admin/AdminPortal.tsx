import React, { useState, useEffect } from 'react';
import { Routes, Route, NavLink, useNavigate, Navigate } from 'react-router-dom';
import { 
  BarChart3, Users, Store, ShoppingCart, 
  Image as ImageIcon, Wallet, Settings, 
  ShieldCheck, LogOut, Bell, Menu, X, Lock
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { auth, db } from '../../lib/firebase';
import { signOut } from 'firebase/auth';
import { doc, onSnapshot, updateDoc } from 'firebase/firestore';
import { cn } from '../../lib/utils';

// Pages
import AdminDashboard from './pages/AdminDashboard';
import UserManagement from './pages/UserManagement';
import VendorApproval from './pages/VendorApproval';
import OrderMonitor from './pages/OrderMonitor';
import AdBannerManager from './pages/AdBannerManager';
import FinancialLog from './pages/FinancialLog';
import PlatformSettings from './pages/PlatformSettings';
import AdminSecurity from './pages/AdminSecurity';
import PinChangeScreen from './pages/PinChangeScreen';

const navItems = [
  { icon: BarChart3, label: 'Analytics', path: '/admin' },
  { icon: Users, label: 'Users', path: '/admin/users' },
  { icon: ShieldCheck, label: 'Verification', path: '/admin/vendors' },
  { icon: ShoppingCart, label: 'Orders', path: '/admin/orders' },
  { icon: ImageIcon, label: 'Banners', path: '/admin/banners' },
  { icon: Wallet, label: 'Financials', path: '/admin/financials' },
  { icon: Settings, label: 'Settings', path: '/admin/settings' },
  { icon: Lock, label: 'Security', path: '/admin/security' },
];

export default function AdminPortal() {
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const [isSidebarOpen, setSidebarOpen] = useState(false);

  // First Login PIN logic
  if (profile && profile.role === 'admin' && !profile.adminPinChanged) {
    return <PinChangeScreen />;
  }

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/auth');
  };

  return (
    <div className="min-h-screen bg-bg flex">
      {/* Admin Sidebar */}
      <aside className="hidden lg:flex w-72 bg-surface flex-col p-6 sticky top-0 h-screen text-text-main border-r border-border">
        <div className="flex items-center gap-3 mb-12 px-2 mt-4">
          <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center">
            <ShieldCheck className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-display font-bold tracking-tight">ZAF Admin</h1>
            <p className="text-[10px] font-bold text-accent uppercase tracking-[0.2em]">Mission Control</p>
          </div>
        </div>

        <nav className="flex-1 space-y-1">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/admin'}
              className={({ isActive }) => cn(
                "flex items-center gap-4 px-4 py-3 rounded-xl font-bold transition-all",
                isActive ? "bg-primary text-white shadow-lg shadow-primary/20" : "text-text-dim hover:text-text-main hover:bg-white/5"
              )}
            >
              <item.icon className="w-5 h-5" />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="mt-auto space-y-2 pt-6 border-t border-border">
          <button 
            onClick={handleLogout}
            className="w-full flex items-center gap-4 px-4 py-4 text-accent font-bold hover:bg-accent/10 rounded-xl transition"
          >
            <LogOut className="w-5 h-5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Admin Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-surface border-b border-border p-4 lg:p-6 sticky top-0 z-30 lg:px-10 flex justify-between items-center shadow-sm">
          <div className="flex items-center gap-4">
            <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-2 bg-bg border border-border rounded-xl">
              <Menu className="w-6 h-6 text-text-dim" />
            </button>
            <h2 className="text-xl font-display font-bold text-text-main lg:text-2xl">ZAF Platform Control</h2>
          </div>
          
          <div className="flex items-center gap-6">
            <div className="hidden sm:flex items-center gap-1.5 px-4 py-1.5 bg-green-500/10 text-green-500 rounded-full font-bold text-xs uppercase tracking-widest border border-green-500/20">
              <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-ping" />
              Live Server
            </div>
            <div className="flex items-center gap-3">
              <div className="text-right hidden sm:block">
                <p className="text-xs font-bold text-text-dim uppercase tracking-widest leading-none mb-1">Super Admin</p>
                <p className="text-sm font-bold text-text-main">{profile?.fullName}</p>
              </div>
              <div className="w-10 h-10 bg-bg rounded-xl flex items-center justify-center font-bold text-primary border border-border">
                {profile?.fullName.charAt(0).toUpperCase()}
              </div>
            </div>
          </div>
        </header>

        <main className="p-4 lg:p-10 flex-1">
          <Routes>
            <Route path="/" element={<AdminDashboard />} />
            <Route path="/users" element={<UserManagement />} />
            <Route path="/vendors" element={<VendorApproval />} />
            <Route path="/orders" element={<OrderMonitor />} />
            <Route path="/banners" element={<AdBannerManager />} />
            <Route path="/financials" element={<FinancialLog />} />
            <Route path="/settings" element={<PlatformSettings />} />
            <Route path="/security" element={<AdminSecurity />} />
          </Routes>
        </main>
      </div>

      {/* Mobile Drawer */}
      {isSidebarOpen && (
        <div className="fixed inset-0 bg-black/60 z-50 lg:hidden backdrop-blur-sm" onClick={() => setSidebarOpen(false)}>
          <div className="w-72 bg-surface h-full p-6 text-text-main border-r border-border" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-10">
               <h1 className="text-xl font-display font-bold">ZAF Admin</h1>
               <button onClick={() => setSidebarOpen(false)} className="p-2 bg-bg rounded-xl border border-border">
                 <X className="w-6 h-6" />
               </button>
            </div>
            <nav className="space-y-1">
              {navItems.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === '/admin'}
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) => cn(
                    "flex items-center gap-4 px-4 py-3 rounded-2xl font-bold transition-all",
                    isActive ? "bg-bg text-primary shadow-lg border border-border" : "text-text-dim hover:text-text-main"
                  )}
                >
                  <item.icon className="w-5 h-5" />
                  <span>{item.label}</span>
                </NavLink>
              ))}
            </nav>
          </div>
        </div>
      )}
    </div>
  );
}
