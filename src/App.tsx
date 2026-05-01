/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AnimatePresence } from 'motion/react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { SplashScreen } from './components/SplashScreen';

// Portals
import LandingPage from './portals/LandingPage';
import CustomerApp from './portals/customer/CustomerApp';
import VendorPortal from './portals/vendor/VendorPortal';
import RiderPanel from './portals/rider/RiderPanel';
import AdminPortal from './portals/admin/AdminPortal';
import AuthFlow from './portals/auth/AuthFlow';

function RootRouter() {
  const [showSplash, setShowSplash] = useState(true);
  const { user, profile, loading } = useAuth();

  if (showSplash) {
    return <SplashScreen onComplete={() => setShowSplash(false)} />;
  }

  if (loading) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-bg text-text-main">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <Routes>
      <Route 
        path="/" 
        element={
          !user ? (
            <LandingPage />
          ) : !profile ? (
            <div className="h-screen w-screen flex items-center justify-center bg-bg text-text-main">
              <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
                <p className="font-bold tracking-tight">SETTING UP YOUR EXPERIENCE...</p>
              </div>
            </div>
          ) : (
            profile?.role === 'customer' ? <CustomerApp /> : <Navigate to={`/${profile?.role}`} />
          )
        } 
      />
      
      <Route path="/auth/*" element={!user ? <AuthFlow /> : <Navigate to="/" />} />
      
      {/* Protected Routes */}
      <Route
        path="/customer/*"
        element={
          user && profile?.role === 'customer' ? <CustomerApp /> : <Navigate to="/" />
        }
      />
      
      <Route
        path="/vendor/*"
        element={
          user && profile?.role === 'vendor' ? <VendorPortal /> : <Navigate to="/auth" />
        }
      />
      
      <Route
        path="/rider/*"
        element={
          user && profile?.role === 'rider' ? <RiderPanel /> : <Navigate to="/auth" />
        }
      />
      
      <Route
        path="/admin/*"
        element={
          user && profile?.role === 'admin' ? <AdminPortal /> : <Navigate to="/auth" />
        }
      />

      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}

export default function App() {
  return (
    <Router>
      <AuthProvider>
        <RootRouter />
      </AuthProvider>
    </Router>
  );
}
