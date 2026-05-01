import React, { useState, useEffect } from 'react';
import { Routes, Route, NavLink, useLocation } from 'react-router-dom';
import { Home, Search, ShoppingBag, User, HelpCircle } from 'lucide-react';
import { cn } from '../../lib/utils';

// Pages
import CustomerHome from './pages/CustomerHome';
import VendorPage from './pages/VendorPage';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import OrderTracker from './pages/OrderTracker';
import CustomerProfile from './pages/CustomerProfile';
import SupportPage from './pages/SupportPage';
import FAQPage from './pages/FAQPage';

const navItems = [
  { icon: Home, label: 'Home', path: '/' },
  { icon: ShoppingBag, label: 'Orders', path: '/orders' },
  { icon: User, label: 'Profile', path: '/profile' },
  { icon: HelpCircle, label: 'Support', path: '/support' },
];

export default function CustomerApp() {
  const [cartCount, setCartCount] = useState(0); // This should be synced with global cart state

  return (
    <div className="min-h-screen bg-slate-50 pb-24">
      <Routes>
        <Route path="/" element={<CustomerHome />} />
        <Route path="/vendor/:vendorId" element={<VendorPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/checkout" element={<CheckoutPage />} />
        <Route path="/order/:orderId" element={<OrderTracker />} />
        <Route path="/profile/*" element={<CustomerProfile />} />
        <Route path="/orders" element={<OrderTracker />} />
        <Route path="/support" element={<SupportPage />} />
        <Route path="/faq" element={<FAQPage />} />
      </Routes>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 px-6 py-3 flex justify-between items-center z-50">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) => cn(
              "flex flex-col items-center gap-1 transition-colors",
              isActive ? "text-primary" : "text-slate-400 hover:text-slate-600"
            )}
          >
            <item.icon className="w-6 h-6" />
            <span className="text-[10px] font-bold uppercase tracking-wider">{item.label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Persistent Cart FAB for mobile */}
      <NavLink
        to="/cart"
        className="fixed bottom-24 right-4 bg-accent text-white p-4 rounded-full shadow-lg shadow-accent/40 z-50 hover:scale-110 active:scale-95 transition"
      >
        <ShoppingBag className="w-6 h-6" />
        {cartCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center border-2 border-white">
            {cartCount}
          </span>
        )}
      </NavLink>
    </div>
  );
}
