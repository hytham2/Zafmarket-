import React, { useState, useEffect } from 'react';
import { 
  Bike, MapPin, ChevronRight, Phone, MessageSquare, 
  Check, X, AlertCircle, ShoppingBag, Clock, Navigation
} from 'lucide-react';
import { 
  collection, query, where, onSnapshot, 
  updateDoc, doc, limit 
} from 'firebase/firestore';
import { db } from '../../../lib/firebase';
import { useAuth } from '../../../contexts/AuthContext';
import { Order } from '../../../types';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../../../lib/utils';
import { useNavigate } from 'react-router-dom';

export default function RiderHome({ isOnline }: { isOnline: boolean }) {
  const { user } = useAuth();
  const [availableOrders, setAvailableOrders] = useState<Order[]>([]);
  const [activeOrder, setActiveOrder] = useState<Order | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!user || !isOnline) {
      setAvailableOrders([]);
      return;
    }

    // Orders ready for pickup and without a rider
    const q = query(
      collection(db, 'orders'),
      where('status', 'in', ['ready', 'accepted']),
      where('riderId', '==', null),
      limit(5)
    );

    const unsub = onSnapshot(q, (snap) => {
      setAvailableOrders(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Order)));
    });

    // Check for rider's own active order
    const q2 = query(
      collection(db, 'orders'),
      where('riderId', '==', user.uid),
      where('status', 'not-in', ['delivered', 'cancelled']),
      limit(1)
    );
    const unsub2 = onSnapshot(q2, (snap) => {
      if (!snap.empty) {
        setActiveOrder({ id: snap.docs[0].id, ...snap.docs[0].data() } as Order);
      } else {
        setActiveOrder(null);
      }
    });

    return () => { unsub(); unsub2(); };
  }, [user, isOnline]);

  const acceptOrder = async (orderId: string) => {
    if (!user) return;
    await updateDoc(doc(db, 'orders', orderId), {
      riderId: user.uid,
      riderName: user.displayName || 'Rider',
      status: 'picked_up',
      updatedAt: new Date()
    });
    navigate(`/rider/delivery/${orderId}`);
  };

  if (!isOnline) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center px-6">
        <div className="w-32 h-32 bg-slate-100 rounded-full flex items-center justify-center mb-8 relative">
          <Bike className="w-16 h-16 text-slate-300" />
          <div className="absolute -top-2 -right-2 bg-red-100 p-2 rounded-full border-4 border-white">
            <X className="w-6 h-6 text-red-500" />
          </div>
        </div>
        <h2 className="text-2xl font-display font-bold text-slate-800 mb-2">You are Offline</h2>
        <p className="text-slate-500 mb-8 max-w-xs">Switch to Online mode to start receiving new delivery requests from nearby vendors.</p>
        <div className="p-4 bg-primary/5 rounded-2xl border border-primary/10 flex items-start gap-4 text-left">
          <AlertCircle className="w-6 h-6 text-primary shrink-0" />
          <p className="text-xs text-primary font-medium leading-relaxed">Safety first! Wear your helmet and follow traffic rules while on duty. Your safety is our priority.</p>
        </div>
      </div>
    );
  }

  if (activeOrder) {
    return (
      <div className="space-y-6 animate-in fade-in duration-500">
        <div className="bg-primary p-6 rounded-3xl text-white shadow-xl shadow-primary/20">
          <h2 className="text-lg font-display font-bold mb-1">Active Delivery</h2>
          <p className="text-xs text-white/70 font-bold uppercase tracking-widest leading-none">ORDER #{activeOrder.id.slice(-4).toUpperCase()}</p>
        </div>
        
        <div 
          onClick={() => navigate(`/rider/delivery/${activeOrder.id}`)}
          className="bg-white p-6 rounded-3xl shadow-sm border-2 border-primary flex items-center justify-between group cursor-pointer"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary">
              <Navigation className="w-6 h-6" />
            </div>
            <div>
              <p className="font-bold text-slate-800">To: {activeOrder.customerName}</p>
              <p className="text-xs text-slate-400 font-medium">{activeOrder.deliveryAddress.address}</p>
            </div>
          </div>
          <ChevronRight className="w-6 h-6 text-primary animate-pulse" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-display font-bold">New Opportunities</h2>
        <span className="bg-green-100 text-green-600 text-[10px] font-bold px-2 py-1 rounded-full animate-pulse">SEARCHING...</span>
      </div>

      <div className="space-y-4">
        {availableOrders.length === 0 ? (
          <div className="bg-white py-20 rounded-[2.5rem] border border-dashed border-slate-200 text-center flex flex-col items-center">
             <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4">
               <Clock className="w-8 h-8 text-slate-200 animate-spin-slow" />
             </div>
             <p className="text-slate-400 font-bold uppercase tracking-widest text-xs italic">Waiting for requests...</p>
          </div>
        ) : availableOrders.map(order => (
          <motion.div 
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            key={order.id}
            className="bg-white p-6 rounded-3xl shadow-lg border border-slate-100 border-l-[6px] border-l-accent"
          >
            <div className="flex justify-between items-start mb-6">
              <div>
                <h3 className="font-display font-bold text-lg text-slate-800">{order.vendorName}</h3>
                <p className="text-slate-400 text-xs font-bold uppercase tracking-widest flex items-center gap-1 mt-1">
                  <MapPin className="w-3 h-3" /> Pickup Sinza
                </p>
              </div>
              <div className="bg-primary text-white px-3 py-1.5 rounded-xl font-display font-bold text-sm">
                TZS {(order.total * 0.1).toLocaleString()} <span className="text-[10px] font-sans opacity-60">EARN</span>
              </div>
            </div>

            <div className="bg-slate-50 p-4 rounded-2xl mb-6 relative">
               <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary/20 rounded-full" />
               <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 flex items-center gap-1">
                 <ShoppingBag className="w-3 h-3" /> Customer Details
               </p>
               <p className="font-bold text-slate-700">{order.customerName}</p>
               <p className="text-slate-500 text-xs font-medium mt-1 truncate">{order.deliveryAddress.address}</p>
            </div>

            <div className="flex gap-3">
              <button className="flex-1 bg-slate-100 text-slate-400 py-3 rounded-xl font-bold text-sm">Ignore</button>
              <button 
                onClick={() => acceptOrder(order.id)}
                className="flex-[2] bg-accent text-white py-3 rounded-xl font-bold text-sm shadow-lg shadow-accent/20 active:scale-95 transition"
              >
                Accept & Start
              </button>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
