import React, { useState, useEffect } from 'react';
import { Routes, Route, NavLink, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, Utensils, ShoppingCart, Wallet, User, 
  Settings, LogOut, Bell, Menu as MenuIcon, X
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { Shield } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { auth } from '../../lib/firebase';
import { signOut } from 'firebase/auth';

// Pages
import VendorDashboard from './pages/VendorDashboard';
import MenuManagement from './pages/MenuManagement';
import VendorOrders from './pages/VendorOrders';
import VendorWallet from './pages/VendorWallet';
import ShopProfile from './pages/ShopProfile';
import VendorSettings from './pages/VendorSettings';

const navItems = [
  { icon: LayoutDashboard, label: 'Dashboard', path: '/vendor' },
  { icon: ShoppingCart, label: 'Orders', path: '/vendor/orders' },
  { icon: Utensils, label: 'Menu', path: '/vendor/menu' },
  { icon: Wallet, label: 'Wallet', path: '/vendor/wallet' },
  { icon: User, label: 'Shop Profile', path: '/vendor/profile' },
];

export default function VendorPortal() {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [isSidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/auth');
  };

  if (profile?.status === 'pending' || profile?.approved === false) {
    return (
      <div className="min-h-screen bg-bg flex flex-col items-center justify-center p-6 text-center">
        <div className="w-24 h-24 bg-primary/10 rounded-[2rem] flex items-center justify-center mb-8 border border-primary/20 animate-pulse">
          <Shield className="w-12 h-12 text-primary" />
        </div>
        <h1 className="text-3xl font-display font-bold text-text-main mb-4 tracking-tight">Security Review in Progress</h1>
        <p className="text-text-dim max-w-md mb-10 leading-relaxed font-medium">
          ZAFARAN GROUP LTD is currently verifying your business credentials and spatial location. 
          Access to the terminal will be granted once authentication is finalized.
        </p>
        <div className="flex gap-4">
          <button 
            onClick={handleLogout}
            className="px-8 py-4 bg-surface border border-border rounded-xl font-bold text-text-main flex items-center gap-2 hover:bg-white/5 transition"
          >
            <LogOut className="w-5 h-5 text-red-500" />
            Sign Out
          </button>
          <a 
            href={`tel:+255774779126`}
            className="px-8 py-4 bg-primary text-white rounded-xl font-bold shadow-lg shadow-primary/20 hover:scale-105 transition"
          >
            Contact HQ
          </a>
        </div>
        <p className="mt-20 text-[10px] font-black text-text-dim/20 uppercase tracking-[0.4em]">ZAFARAN SECURITY PROTOCOL</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg flex font-sans">
      {/* Sidebar - Desktop */}
      <aside className="hidden lg:flex w-72 bg-surface border-r border-border flex-col p-6 sticky top-0 h-screen">
        <div className="flex items-center gap-3 mb-10 px-2 mt-4">
          <div className="p-3 bg-bg rounded-2xl border border-border shadow-lg relative group overflow-hidden">
             <div className="absolute inset-0 bg-primary/5 group-hover:bg-primary/10 transition" />
             <LayoutDashboard className="w-5 h-5 text-primary relative z-10" />
          </div>
          <div>
            <h1 className="text-xl font-display font-bold tracking-tight text-text-main">ZAF Vendor</h1>
            <p className="text-[10px] font-bold text-text-dim uppercase tracking-[0.2em]">Portal v1.0</p>
          </div>
        </div>

        <nav className="flex-1 space-y-1">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/vendor'}
              className={({ isActive }) => cn(
                "flex items-center gap-4 px-4 py-3 rounded-2xl font-bold transition-all",
                isActive ? "bg-bg text-primary shadow-lg border border-border" : "text-text-dim hover:text-text-main hover:bg-white/5"
              )}
            >
              <item.icon className="w-5 h-5" />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="mt-auto space-y-1 border-t border-border pt-6">
          <button 
            onClick={() => navigate('/vendor/settings')}
            className="w-full flex items-center gap-4 px-4 py-3 text-text-dim font-bold hover:text-primary transition"
          >
            <Settings className="w-5 h-5" />
            <span>Settings</span>
          </button>
          <button 
            onClick={handleLogout}
            className="w-full flex items-center gap-4 px-4 py-3 text-red-500/70 font-bold hover:text-red-500 transition"
          >
            <LogOut className="w-5 h-5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="bg-surface/80 backdrop-blur-md border-b border-border p-4 sticky top-0 z-30 lg:px-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4 lg:hidden">
               <button onClick={() => setSidebarOpen(true)} className="p-2 bg-bg rounded-xl border border-border">
                 <MenuIcon className="w-6 h-6 text-text-main" />
               </button>
               <h1 className="text-xl font-display font-bold text-text-main">ZAF Vendor</h1>
            </div>
            
            <div className="hidden lg:block">
               <p className="text-[10px] font-bold text-text-dim uppercase tracking-widest">Shift Active</p>
               <h2 className="text-lg font-bold text-text-main">Hello, {profile?.fullName.split(' ')[0]}! 👋</h2>
            </div>

            <div className="flex items-center gap-4">
               <div className="bg-emerald-500/10 text-emerald-500 px-3 py-1.5 rounded-full text-[10px] font-black flex items-center gap-2 border border-emerald-500/20 uppercase tracking-widest shadow-sm">
                  <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.6)]" />
                  Live Sync
               </div>
               <button className="relative p-2 bg-bg rounded-xl border border-border hover:bg-white/5 transition">
                  <Bell className="w-5 h-5 text-text-dim" />
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border border-surface shadow-sm" />
               </button>
            </div>
          </div>
        </header>

        {/* Dynamic Outlet */}
        <main className="p-4 lg:p-10 flex-1">
          <Routes>
            <Route path="/" element={<VendorDashboard />} />
            <Route path="/orders" element={<VendorOrders />} />
            <Route path="/menu" element={<MenuManagement />} />
            <Route path="/wallet" element={<VendorWallet />} />
            <Route path="/profile" element={<ShopProfile />} />
            <Route path="/settings" element={<VendorSettings />} />
          </Routes>
        </main>
      </div>

      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div className="fixed inset-0 bg-black/60 z-50 lg:hidden backdrop-blur-sm" onClick={() => setSidebarOpen(false)}>
          <div 
            className="w-72 bg-surface h-full p-6 animate-in slide-in-from-left duration-300 border-r border-border"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-10">
              <h1 className="text-xl font-display font-bold text-text-main">ZAF Vendor</h1>
              <button onClick={() => setSidebarOpen(false)} className="p-2 bg-bg rounded-xl border border-border">
                <X className="w-6 h-6 text-text-main" />
              </button>
            </div>
            {/* Same NavItems as Sidebar */}
            <nav className="space-y-1">
              {navItems.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === '/vendor'}
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) => cn(
                    "flex items-center gap-4 px-4 py-3 rounded-2xl font-bold transition-all",
                    isActive ? "bg-bg text-primary border border-border" : "text-text-dim hover:text-text-main"
                  )}
                >
                  <item.icon className="w-5 h-5" />
                  <span>{item.label}</span>
                </NavLink>
              ))}
            </nav>
            <div className="mt-auto pt-10 border-t border-border mt-10">
               <button onClick={handleLogout} className="w-full flex items-center gap-4 px-4 py-3 text-red-500 font-bold">
                 <LogOut className="w-5 h-5" />
                 <span>Sign Out</span>
               </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
