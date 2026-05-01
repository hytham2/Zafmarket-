import React, { useState, useEffect } from 'react';
import { 
  Clock, Package, Check, X, Phone, MessageSquare, 
  MapPin, ShoppingBag, ChevronRight, AlertCircle
} from 'lucide-react';
import { 
  collection, query, where, onSnapshot, 
  updateDoc, doc, orderBy 
} from 'firebase/firestore';
import { db } from '../../../lib/firebase';
import { useAuth } from '../../../contexts/AuthContext';
import { Order } from '../../../types';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../../../lib/utils';

export default function VendorOrders() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'active' | 'completed' | 'cancelled'>('active');

  useEffect(() => {
    if (!user) return;
    const q = query(
      collection(db, 'orders'),
      where('vendorId', '==', user.uid),
      orderBy('createdAt', 'desc')
    );

    const unsub = onSnapshot(q, (snap) => {
      setOrders(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Order)));
      setLoading(false);
    });
    return () => unsub();
  }, [user]);

  const updateStatus = async (orderId: string, status: Order['status']) => {
    await updateDoc(doc(db, 'orders', orderId), { status, updatedAt: new Date() });
  };

  const handleWhatsApp = (order: Order) => {
    const text = encodeURIComponent(`Hello ${order.customerName}, this is ZAF Vendor. Your order #${order.id.slice(-4).toUpperCase()} is being prepared!`);
    window.open(`https://wa.me/${order.customerPhone}?text=${text}`, '_blank');
  };

  const activeOrders = orders.filter(o => !['delivered', 'cancelled'].includes(o.status));
  const completedOrders = orders.filter(o => o.status === 'delivered');
  const cancelledOrders = orders.filter(o => o.status === 'cancelled');

  const currentList = filter === 'active' ? activeOrders : filter === 'completed' ? completedOrders : cancelledOrders;

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-text-main">Order Management</h1>
          <p className="text-text-dim font-medium">Keep track of live orders and delivery status.</p>
        </div>
        
        <div className="bg-surface p-1 rounded-2xl shadow-sm border border-border flex self-start lg:self-center">
          {(['active', 'completed', 'cancelled'] as const).map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={cn(
                "px-6 py-2 rounded-xl text-sm font-bold capitalize transition",
                filter === f ? "bg-bg text-primary shadow-lg border border-border" : "text-text-dim hover:text-text-main"
              )}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {loading ? (
          Array(3).fill(0).map((_, i) => <div key={i} className="bg-surface h-48 rounded-[2.5rem] animate-pulse border border-border" />)
        ) : currentList.length === 0 ? (
          <div className="bg-surface rounded-[2.5rem] p-16 text-center shadow-sm border border-border italic text-text-dim/60 font-bold tracking-widest uppercase text-xs">
            No active nodes in {filter} state.
          </div>
        ) : currentList.map(order => (
          <motion.div 
            layout
            key={order.id}
            className="bg-surface rounded-[2.5rem] shadow-sm border border-border overflow-hidden group hover:border-primary/20 transition-all duration-300"
          >
            <div className="p-6 lg:p-8 flex flex-col lg:flex-row gap-8">
              {/* Order Info */}
              <div className="flex-1 space-y-6">
                <div className="flex items-center justify-between mb-4">
                   <div className="flex items-center gap-3">
                     <div className="bg-bg p-3 rounded-2xl text-primary font-display font-bold text-lg border border-border shadow-inner">
                       #{order.id.slice(-4).toUpperCase()}
                     </div>
                     <div>
                       <h3 className="font-bold text-xl text-text-main">{order.customerName}</h3>
                       <p className="text-text-dim text-[10px] font-bold uppercase tracking-[0.2em]">{new Date(order.createdAt?.toDate()).toLocaleString()}</p>
                     </div>
                   </div>
                   <div className={cn(
                     "px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border shadow-sm",
                     order.status === 'pending' ? "bg-yellow-500/10 text-yellow-500 border-yellow-500/20" :
                     order.status === 'delivered' ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20" :
                     "bg-blue-500/10 text-blue-400 border-blue-500/20"
                   )}>
                     {order.status.replace('_', ' ')}
                   </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-bg/40 p-6 rounded-3xl space-y-3 border border-border/50">
                    <h4 className="text-[10px] font-bold text-text-dim uppercase tracking-[0.2em] mb-2 flex items-center gap-2">
                       <ShoppingBag className="w-3 h-3 text-primary" />
                       Payload Details
                    </h4>
                    {order.items.map((item, idx) => (
                      <div key={idx} className="flex justify-between items-center text-sm">
                        <span className="text-text-main/80 font-medium"><span className="text-primary font-bold">{item.quantity}x</span> {item.name}</span>
                        <span className="font-bold text-text-main italic text-xs">TZS {(item.price * item.quantity).toLocaleString()}</span>
                      </div>
                    ))}
                    <div className="pt-4 border-t border-border flex justify-between items-center text-lg font-display font-bold mt-2">
                      <span className="text-text-dim text-xs uppercase tracking-widest">Total Value</span>
                      <span className="text-primary">TZS {order.total.toLocaleString()}</span>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="bg-bg/40 p-5 rounded-3xl border border-border/50">
                      <h4 className="text-[10px] font-bold text-text-dim uppercase tracking-[0.2em] mb-2 flex items-center gap-2">
                         <MapPin className="w-3 h-3 text-primary" />
                         Target Coordinates
                      </h4>
                      <p className="text-text-main/70 text-xs font-medium italic pl-5 leading-relaxed">{order.deliveryAddress.address}</p>
                    </div>
                    <div className="bg-bg/40 p-5 rounded-3xl border border-border/50">
                       <h4 className="text-[10px] font-bold text-text-dim uppercase tracking-[0.2em] mb-2">Transmission Logic</h4>
                       <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-text-main/60">{order.paymentMethod}</span>
                          <div className="bg-emerald-500/20 text-emerald-500 p-1.5 rounded-lg border border-emerald-500/20">
                            <Check className="w-3 h-3" />
                          </div>
                       </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Sidebar */}
              <div className="lg:w-72 flex flex-col gap-3 justify-center border-t lg:border-t-0 lg:border-l border-border pt-6 lg:pt-0 lg:pl-8">
                {filter === 'active' && (
                  <>
                    {order.status === 'pending' && (
                      <button 
                        onClick={() => updateStatus(order.id, 'accepted')}
                        className="w-full bg-primary text-white py-4 rounded-xl font-bold shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-95 transition flex items-center justify-center gap-2"
                      >
                        <Check className="w-5 h-5" />
                        Authorize Mission
                      </button>
                    )}
                    {order.status === 'accepted' && (
                      <button 
                         onClick={() => updateStatus(order.id, 'ready')}
                         className="w-full bg-emerald-600 text-white py-4 rounded-xl font-bold shadow-lg shadow-emerald-900/20 hover:scale-[1.02] active:scale-95 transition flex items-center justify-center gap-2"
                      >
                        <Package className="w-5 h-5" />
                        Execute Readiness
                      </button>
                    )}
                    <button 
                      onClick={() => handleWhatsApp(order)}
                      className="w-full bg-bg text-text-main py-4 rounded-xl font-bold border border-border flex items-center justify-center gap-2 hover:bg-white/5 transition"
                    >
                      <MessageSquare className="w-5 h-5 text-primary" />
                      Client Commlink
                    </button>
                    {order.status === 'pending' && (
                      <button 
                        onClick={() => updateStatus(order.id, 'cancelled')}
                        className="w-full bg-red-500/10 text-red-500 py-4 rounded-xl font-bold border border-red-500/20 flex items-center justify-center gap-2 hover:bg-red-500/20 transition"
                      >
                        <X className="w-5 h-5" />
                        Abort Node
                      </button>
                    )}
                  </>
                )}
                {filter !== 'active' && (
                   <div className="w-full bg-bg border border-border text-text-dim py-4 rounded-xl font-bold flex items-center justify-center gap-2 uppercase tracking-widest text-[10px]">
                     <Clock className="w-4 h-4" />
                     Archived Node
                   </div>
                )}
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
