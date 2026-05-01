import React, { useState, useEffect } from 'react';
import { 
  ShoppingCart, Search, Filter, Clock, MapPin, 
  ChevronRight, Bike, Store, Download, RefreshCw, 
  Info, AlertCircle, CheckCircle2 
} from 'lucide-react';
import { collection, query, onSnapshot, orderBy, limit } from 'firebase/firestore';
import { db } from '../../../lib/firebase';
import { Order } from '../../../types';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../../../lib/utils';

export default function OrderMonitor() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>('all');
  const [search, setSearch] = useState('');

  useEffect(() => {
    const q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'), limit(50));
    const unsub = onSnapshot(q, (snap) => {
      setOrders(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Order)));
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const filteredOrders = orders.filter(o => {
    const matchesSearch = o.id.toLowerCase().includes(search.toLowerCase()) || 
                         o.vendorName.toLowerCase().includes(search.toLowerCase()) ||
                         o.customerName.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = filter === 'all' || o.status === filter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-display font-bold text-text-main tracking-tight">Marketplace Pulse</h1>
          <p className="text-text-dim font-medium tracking-tight">Real-time status monitoring of all platform logistics.</p>
        </div>
        <div className="flex gap-3">
           <button className="bg-surface p-3 rounded-2xl border border-border shadow-sm hover:shadow transition">
             <Download className="w-5 h-5 text-text-dim" />
           </button>
           <button className="bg-primary text-white px-6 py-3 rounded-2xl font-bold flex items-center gap-2 shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-95 transition">
             <RefreshCw className="w-5 h-5" />
             Force Refresh
           </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <div className="relative flex-1 min-w-[300px]">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-text-dim" />
          <input 
             type="text" 
             placeholder="Search by Order ID, Vendor or Customer..."
             value={search}
             onChange={(e) => setSearch(e.target.value)}
             className="w-full bg-bg border border-border rounded-xl py-4 pl-12 pr-6 shadow-sm focus:ring-1 focus:ring-primary outline-none transition text-text-main"
          />
        </div>
        <div className="flex bg-surface p-1 rounded-2xl shadow-sm border border-border">
          {['all', 'pending', 'on_the_way', 'delivered'].map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={cn(
                "px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition",
                filter === f ? "bg-bg text-primary shadow-lg border border-border" : "text-text-dim hover:text-text-main"
              )}
            >
              {f.replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-surface rounded-[2.5rem] shadow-sm border border-border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-bg text-[10px] font-black text-text-dim uppercase tracking-[0.2em] border-b border-border">
                <th className="px-8 py-6">Order ID & Date</th>
                <th className="px-8 py-6">Customer & Dest.</th>
                <th className="px-8 py-6">Vendor Source</th>
                <th className="px-8 py-6 text-center">Rider Assignment</th>
                <th className="px-8 py-6 text-center">Current Status</th>
                <th className="px-8 py-6 text-right pr-12">Bill Total</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array(5).fill(0).map((_, i) => <tr key={i} className="animate-pulse bg-white/5"><td colSpan={6} className="p-8 h-20 border-b border-border" /></tr>)
              ) : filteredOrders.length === 0 ? (
                <tr><td colSpan={6} className="p-20 text-center text-text-dim italic text-sm">No orders found in the live feed.</td></tr>
              ) : filteredOrders.map(order => (
                <tr key={order.id} className="group hover:bg-white/5 transition border-b border-border">
                  <td className="px-8 py-6">
                    <div>
                      <p className="font-display font-bold text-text-main text-lg">#{order.id.slice(-4).toUpperCase()}</p>
                      <p className="text-[10px] font-bold text-text-dim uppercase tracking-widest mt-1">
                        {order.createdAt?.toDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • 01 MAY
                      </p>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-3">
                       <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-400 border border-blue-500/20">
                         <MapPin className="w-4 h-4" />
                       </div>
                       <div>
                         <p className="text-sm font-bold text-text-main">{order.customerName}</p>
                         <p className="text-[10px] text-text-dim font-medium truncate max-w-[150px] italic">{order.deliveryAddress.address}</p>
                       </div>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                     <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-orange-500/10 flex items-center justify-center text-orange-400 border border-orange-500/20">
                          <Store className="w-4 h-4" />
                        </div>
                        <p className="text-sm font-bold text-text-main">{order.vendorName}</p>
                     </div>
                  </td>
                  <td className="px-8 py-6 text-center">
                    {order.riderId ? (
                      <div className="inline-flex items-center gap-2 bg-emerald-500/10 text-emerald-400 px-3 py-1.5 rounded-xl border border-emerald-500/20">
                         <Bike className="w-3.5 h-3.5" />
                         <span className="text-[10px] font-black tracking-widest uppercase">DISPATCHED</span>
                      </div>
                    ) : (
                      <div className="inline-flex items-center gap-2 bg-yellow-500/10 text-yellow-400 px-3 py-1.5 rounded-xl border border-yellow-500/20">
                         <Clock className="w-3.5 h-3.5" />
                         <span className="text-[10px] font-black tracking-widest uppercase">WAITING</span>
                      </div>
                    )}
                  </td>
                  <td className="px-8 py-6 text-center">
                    <div className={cn(
                      "inline-flex items-center gap-2 px-4 py-2 rounded-2xl text-[10px] font-black tracking-[0.1em] uppercase",
                      order.status === 'pending' ? 'bg-bg text-text-dim border border-border' :
                      order.status === 'on_the_way' ? 'bg-primary text-white shadow-lg shadow-primary/20' :
                      order.status === 'delivered' ? 'bg-emerald-600 text-white' :
                      'bg-bg text-text-main border border-border'
                    )}>
                      {order.status === 'on_the_way' && <div className="w-1.5 h-1.5 bg-white rounded-full animate-ping" />}
                      {order.status.replace('_', ' ')}
                    </div>
                  </td>
                  <td className="px-8 py-6 text-right pr-12">
                     <p className="font-display font-bold text-text-main">TZS {order.total.toLocaleString()}</p>
                     <p className="text-[9px] font-bold text-text-dim uppercase tracking-widest mt-1">COD Pending</p>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
