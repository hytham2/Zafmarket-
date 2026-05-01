import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, MapPin, Phone, MessageSquare, 
  Check, Navigation, Info, ShoppingBag, Store, 
  ChevronRight, Bike, Package, CheckCircle
} from 'lucide-react';
import { doc, onSnapshot, updateDoc } from 'firebase/firestore';
import { db } from '../../../lib/firebase';
import { Order } from '../../../types';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../../../lib/utils';

const statusFlow = [
  { id: 'accepted', label: 'Accepted', icon: CheckCircle },
  { id: 'picked_up', label: 'Picked Up', icon: Package },
  { id: 'on_the_way', label: 'On The Way', icon: Bike },
  { id: 'delivered', label: 'Delivered', icon: CheckCircle },
];

export default function ActiveDelivery() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState<Order | null>(null);

  useEffect(() => {
    if (!orderId) return;
    const unsub = onSnapshot(doc(db, 'orders', orderId), (doc) => {
      if (doc.exists()) {
        const data = { id: doc.id, ...doc.data() } as Order;
        setOrder(data);
        if (data.status === 'delivered') {
          setTimeout(() => navigate('/rider'), 2000);
        }
      }
    });
    return () => unsub();
  }, [orderId]);

  const handleStatusUpdate = async () => {
    if (!order) return;
    let nextStatus: Order['status'] = 'delivered';
    
    if (order.status === 'accepted') nextStatus = 'picked_up';
    else if (order.status === 'picked_up') nextStatus = 'on_the_way';
    else if (order.status === 'on_the_way') nextStatus = 'delivered';

    await updateDoc(doc(db, 'orders', order.id), {
      status: nextStatus,
      updatedAt: new Date()
    });
  };

  const handleWhatsApp = (target: 'customer' | 'vendor' | 'admin') => {
    if (!order) return;
    const number = target === 'customer' ? order.customerPhone : target === 'vendor' ? '+255774779126' : '+255774779126';
    const text = encodeURIComponent(`Hello ZAF ${target}, I am the rider for Order #${order.id.slice(-4).toUpperCase()}.`);
    window.open(`https://wa.me/${number}?text=${text}`, '_blank');
  };

  if (!order) return <div className="h-screen flex items-center justify-center">Loading Order...</div>;

  const currentStep = statusFlow.find(s => s.id === order.status) || statusFlow[0];

  return (
    <div className="flex flex-col gap-6">
      {/* Map View */}
      <div className="h-80 -mt-8 -mx-4 relative overflow-hidden bg-slate-200">
        <div className="absolute inset-0 bg-[url('https://api.mapbox.com/styles/v1/mapbox/streets-v11/static/39.22,-6.78,14/1000x500?access_token=pk.placeholder')] bg-cover bg-center" />
        <div className="absolute inset-0 bg-white/20" />
        
        <button 
           onClick={() => navigate('/rider')}
           className="absolute top-12 left-6 bg-white p-2 rounded-xl shadow-lg z-10"
        >
          <ArrowLeft className="w-6 h-6" />
        </button>

        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-white px-6 py-3 rounded-full shadow-2xl border border-slate-100 flex items-center gap-3">
          <Navigation className="w-5 h-5 text-primary animate-pulse" />
          <span className="font-bold text-slate-800 whitespace-nowrap">Navigating to Sinza D</span>
        </div>
      </div>

      {/* Delivery Info */}
      <section className="bg-white p-8 rounded-[3rem] shadow-sm border border-slate-100 -mt-12 relative z-10 space-y-8">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-display font-bold">Sinza Block D</h2>
            <p className="text-slate-400 font-medium">Deliver to {order.customerName}</p>
          </div>
          <div className="bg-slate-50 p-4 rounded-3xl flex flex-col items-center border border-slate-100">
             <span className="text-xs font-bold text-slate-400 uppercase">Distance</span>
             <span className="text-lg font-display font-bold text-slate-800">1.2 KM</span>
          </div>
        </div>

        <div className="flex gap-3">
           <button 
             onClick={() => handleWhatsApp('customer')}
             className="flex-1 bg-green-50 text-green-600 py-3 rounded-2xl font-bold flex items-center justify-center gap-2 border border-green-100 transition active:scale-95"
           >
             <MessageSquare className="w-5 h-5" />
             Chat
           </button>
           <button 
             onClick={() => window.open(`tel:${order.customerPhone}`)}
             className="flex-1 bg-primary/5 text-primary py-3 rounded-2xl font-bold flex items-center justify-center gap-2 border border-primary/10 transition active:scale-95"
           >
             <Phone className="w-5 h-5" />
             Call
           </button>
        </div>

        <div className="p-6 bg-slate-50 rounded-3xl space-y-4">
           <div className="flex items-start gap-4">
             <div className="w-1.5 h-1.5 bg-primary rounded-full mt-2" />
             <div className="flex-1">
               <p className="text-[10px] uppercase tracking-widest font-bold text-slate-400">Pickup Location</p>
               <p className="font-bold text-slate-700">{order.vendorName}</p>
             </div>
           </div>
           <div className="flex items-start gap-4">
             <div className="w-1.5 h-1.5 bg-accent rounded-full mt-2" />
             <div className="flex-1">
               <p className="text-[10px] uppercase tracking-widest font-bold text-slate-400">Delivery Location</p>
               <p className="font-bold text-slate-700">{order.deliveryAddress.address}</p>
             </div>
           </div>
        </div>

        <div className="pt-4 space-y-4">
          <div className="flex justify-between items-center text-xs font-bold text-slate-400 uppercase tracking-widest px-2">
            <span>Status Transition</span>
            <span>Step {statusFlow.findIndex(s => s.id === order.status) + 1} of 4</span>
          </div>
          
          <button 
             onClick={handleStatusUpdate}
             disabled={order.status === 'delivered'}
             className="w-full bg-primary text-white py-5 rounded-[2rem] font-bold shadow-xl shadow-primary/20 flex flex-col items-center relative overflow-hidden active:scale-95 transition group"
          >
             <div className="absolute inset-0 bg-white/10 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000" />
             <span className="text-xs opacity-60 uppercase font-black tracking-widest mb-1">Slide to Update</span>
             {order.status === 'accepted' ? 'I have Picked Up Order' : 
              order.status === 'picked_up' ? 'I am On The Way' : 
              order.status === 'on_the_way' ? 'I have Delivered Order' : 
              'Delivery Completed!'}
          </button>
        </div>
      </section>

      <div className="bg-white p-6 rounded-3xl border border-slate-100 mb-8 flex justify-between items-center italic">
         <span className="text-sm font-bold text-slate-400">Delivery Earnings</span>
         <span className="text-lg font-display font-bold text-emerald-500">TZS {(order.total * 0.1).toLocaleString()}</span>
      </div>
    </div>
  );
}
