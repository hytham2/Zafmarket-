import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, Clock, ShoppingBag, MapPin, Phone, MessageSquare, 
  CheckCircle, Truck, Package, Bike, Store, Info
} from 'lucide-react';
import { motion } from 'motion/react';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '../../../lib/firebase';
import { Order } from '../../../types';
import { cn } from '../../../lib/utils';

const statusSteps = [
  { id: 'pending', label: 'Pending', icon: Clock, color: 'bg-yellow-500' },
  { id: 'accepted', label: 'Accepted', icon: CheckCircle, color: 'bg-blue-500' },
  { id: 'ready', label: 'Ready', icon: Store, color: 'bg-purple-500' },
  { id: 'picked_up', label: 'Picked Up', icon: Package, color: 'bg-orange-500' },
  { id: 'on_the_way', label: 'On The Way', icon: Bike, color: 'bg-primary' },
  { id: 'delivered', label: 'Delivered', icon: CheckCircle, color: 'bg-green-500' },
];

export default function OrderTracker() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState<Order | null>(null);

  useEffect(() => {
    if (!orderId) return;
    const unsub = onSnapshot(doc(db, 'orders', orderId), (doc) => {
      if (doc.exists()) {
        setOrder({ id: doc.id, ...doc.data() } as Order);
      }
    });
    return () => unsub();
  }, [orderId]);

  if (!order) return (
    <div className="h-screen flex items-center justify-center">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
    </div>
  );

  const currentStepIndex = statusSteps.findIndex(s => s.id === order.status);

  const handleWhatsAppSupport = () => {
    const text = encodeURIComponent(`Hello ZAF MARKET Support, I need help with Order #${order.id}`);
    window.open(`https://wa.me/255774779126?text=${text}`, '_blank');
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-24">
      {/* Map Header */}
      <div className="h-64 relative overflow-hidden bg-slate-200">
        <div className="absolute inset-0 bg-[url('https://api.mapbox.com/styles/v1/mapbox/streets-v11/static/39.22,-6.78,14/1000x500?access_token=pk.placeholder')] bg-cover bg-center" />
        <div className="absolute inset-0 bg-white/20" />
        
        <button 
          onClick={() => navigate('/')} 
          className="absolute top-4 left-4 bg-white p-2 rounded-xl shadow-lg z-10"
        >
          <ArrowLeft className="w-6 h-6" />
        </button>

        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-white px-6 py-3 rounded-full shadow-2xl border border-slate-100 flex items-center gap-3">
          <Truck className="w-5 h-5 text-primary animate-bounce" />
          <span className="font-bold text-slate-800 whitespace-nowrap">Rider is {order.status.replace('_', ' ')}</span>
        </div>
      </div>

      <div className="p-6 -mt-8 relative z-10 bg-slate-50 rounded-t-[3rem]">
        {/* Status Tracker */}
        <section className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 mb-6">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h2 className="text-2xl font-display font-bold">Estimated Time</h2>
              <p className="text-slate-400 font-medium">Arriving in 15-25 mins</p>
            </div>
            <div className="bg-primary/10 p-4 rounded-3xl">
              <span className="text-3xl font-display font-bold text-primary">25</span>
              <span className="text-xs font-bold text-primary/60 block uppercase">Min</span>
            </div>
          </div>

          <div className="relative flex justify-between items-start">
            <div className="absolute top-5 left-0 right-0 h-1 bg-slate-100 -z-10 rounded-full overflow-hidden">
               <motion.div 
                 initial={{ width: 0 }}
                 animate={{ width: `${(currentStepIndex / (statusSteps.length - 1)) * 100}%` }}
                 className="h-full bg-primary"
               />
            </div>

            {statusSteps.map((step, idx) => {
              const Icon = step.icon;
              const isPast = idx < currentStepIndex;
              const isCurrent = idx === currentStepIndex;
              return (
                <div key={step.id} className="flex flex-col items-center gap-3">
                  <div className={cn(
                    "w-10 h-10 rounded-full flex items-center justify-center transition-all duration-500",
                    isPast || isCurrent ? "bg-primary text-white shadow-lg shadow-primary/20 scale-110" : "bg-white text-slate-300 border-2 border-slate-100"
                  )}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className={cn(
                    "text-[10px] font-bold uppercase tracking-tight text-center max-w-[50px]",
                    isPast || isCurrent ? "text-primary" : "text-slate-300"
                  )}>
                    {step.label}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        {/* Order Details */}
        <section className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 space-y-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center">
              <Store className="w-8 h-8 text-primary" />
            </div>
            <div className="flex-1">
              <h3 className="font-bold text-lg">{order.vendorName}</h3>
              <p className="text-slate-400 text-sm">{order.items.length} items • TZS {order.total.toLocaleString()}</p>
            </div>
            <button 
              onClick={() => window.open(`tel:${order.customerPhone}`)} 
              className="bg-primary/5 p-3 rounded-2xl text-primary"
            >
              <Phone className="w-5 h-5" />
            </button>
          </div>

          <hr className="border-slate-50" />

          <div>
             <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Order Details</h4>
             <div className="space-y-3">
               {order.items.map(item => (
                 <div key={item.id} className="flex justify-between text-sm">
                   <p className="text-slate-600 font-medium"><span className="text-primary font-bold">{item.quantity}x</span> {item.name}</p>
                   <p className="text-slate-800 font-bold">TZS {(item.price * item.quantity).toLocaleString()}</p>
                 </div>
               ))}
             </div>
          </div>

          <div className="pt-4 border-t border-slate-50 flex justify-between items-center">
             <span className="font-bold text-slate-400">Total Paid</span>
             <span className="text-xl font-display font-bold text-primary">TZS {order.total.toLocaleString()}</span>
          </div>
        </section>

        <button 
          onClick={handleWhatsAppSupport}
          className="w-full mt-6 bg-slate-100 text-slate-800 py-5 rounded-[2rem] font-bold flex items-center justify-center gap-3 border border-slate-200 transition active:scale-95"
        >
          <MessageSquare className="w-5 h-5 text-green-500" />
          Need help? Chat with Support
        </button>
      </div>
    </div>
  );
}
