import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, ShoppingCart, Star, Wallet, 
  ArrowUpRight, ArrowDownRight, Clock, Users, ArrowRight 
} from 'lucide-react';
import { collection, query, where, getDocs, limit, orderBy } from 'firebase/firestore';
import { db } from '../../../lib/firebase';
import { useAuth } from '../../../contexts/AuthContext';
import { Order } from '../../../types';
import { motion } from 'motion/react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';

const dummyChartData = [
  { name: 'Mon', revenue: 45000 },
  { name: 'Tue', revenue: 52000 },
  { name: 'Wed', revenue: 38000 },
  { name: 'Thu', revenue: 65000 },
  { name: 'Fri', revenue: 84000 },
  { name: 'Sat', revenue: 120000 },
  { name: 'Sun', revenue: 95000 },
];

export default function VendorDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    todayOrders: 12,
    todayRevenue: 145000,
    rating: 4.8,
    pendingPayouts: 24000
  });
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);

  useEffect(() => {
    if (!user) return;
    const fetchRecentOrders = async () => {
      const q = query(
        collection(db, 'orders'),
        where('vendorId', '==', user.uid),
        orderBy('createdAt', 'desc'),
        limit(5)
      );
      const snap = await getDocs(q);
      setRecentOrders(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Order)));
    };
    fetchRecentOrders();
  }, [user]);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Top Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: "Today's Orders", value: stats.todayOrders, icon: ShoppingCart, color: "bg-blue-500/20 text-blue-400", trend: "+20%", trendUp: true },
          { label: "Today's Revenue", value: `TZS ${stats.todayRevenue.toLocaleString()}`, icon: TrendingUp, color: "bg-emerald-500/20 text-emerald-400", trend: "+12.5%", trendUp: true },
          { label: "Shop Rating", value: stats.rating, icon: Star, color: "bg-yellow-500/20 text-yellow-400", trend: "Perfect", trendUp: true },
          { label: "Wallet Balance", value: `TZS ${stats.pendingPayouts.toLocaleString()}`, icon: Wallet, color: "bg-purple-500/20 text-purple-400", trend: "Ready", trendUp: true },
        ].map((stat, i) => (
          <motion.div 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: i * 0.1 }}
            key={stat.label} 
            className="bg-surface p-6 rounded-[2rem] shadow-sm border border-border group hover:border-primary/30 transition-all"
          >
            <div className="flex justify-between items-start mb-4">
              <div className={cn("p-3 rounded-2xl border border-white/5 shadow-inner", stat.color)}>
                <stat.icon className="w-6 h-6" />
              </div>
              <div className={cn(
                "flex items-center gap-1 text-[10px] font-black px-2 py-1 rounded-lg uppercase tracking-tighter",
                stat.trendUp ? "bg-emerald-500/10 text-emerald-400" : "bg-red-500/10 text-red-400"
              )}>
                {stat.trendUp ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                {stat.trend}
              </div>
            </div>
            <p className="text-text-dim text-[10px] font-bold uppercase tracking-widest mb-1">{stat.label}</p>
            <h3 className="text-2xl font-display font-bold text-text-main">{stat.value}</h3>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Revenue Chart */}
        <div className="lg:col-span-2 bg-surface p-8 rounded-[2.5rem] shadow-sm border border-border">
          <div className="flex justify-between items-center mb-8">
            <h3 className="text-xl font-display font-bold text-text-main">Revenue Overview</h3>
            <select className="bg-bg border border-border rounded-xl text-xs font-bold text-text-dim py-2 px-4 focus:ring-1 focus:ring-primary outline-none transition cursor-pointer">
              <option>Last 7 Days</option>
              <option>Last 30 Days</option>
            </select>
          </div>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dummyChartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#27272a" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#71717a', fontSize: 10, fontWeight: 700 }}
                  dy={10}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#71717a', fontSize: 10, fontWeight: 700 }}
                  tickFormatter={(val) => `TZS ${val / 1000}k`}
                />
                <Tooltip 
                  cursor={{ fill: 'rgba(255,255,255,0.02)' }}
                  contentStyle={{ 
                    backgroundColor: '#18181b', 
                    borderRadius: '20px', 
                    border: '1px solid #27272a', 
                    boxShadow: '0 20px 40px rgba(0,0,0,0.4)',
                    padding: '12px'
                  }}
                  labelStyle={{ fontWeight: 'bold', color: '#f4f4f5', marginBottom: '4px' }}
                />
                <Bar 
                  dataKey="revenue" 
                  fill="#2563EB" 
                  radius={[8, 8, 8, 8]} 
                  barSize={32}
                  animationDuration={1500}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Live Orders Feed */}
        <div className="bg-surface p-8 rounded-[2.5rem] shadow-sm border border-border overflow-hidden relative">
          <div className="flex justify-between items-center mb-6 relative z-10">
            <h3 className="text-xl font-display font-bold text-text-main">Recent Activity</h3>
            <button className="text-primary font-bold text-xs uppercase tracking-widest hover:underline decoration-2 underline-offset-4">View All</button>
          </div>
          <div className="space-y-3 relative z-10">
            {recentOrders.length === 0 ? (
              <div className="text-center py-16">
                <div className="w-16 h-16 bg-bg rounded-3xl border border-border flex items-center justify-center mx-auto mb-4 text-text-dim/20">
                  <Clock className="w-8 h-8" />
                </div>
                <p className="text-text-dim text-sm font-bold italic">No active frequency detected</p>
              </div>
            ) : recentOrders.map(order => (
              <div key={order.id} className="flex items-center gap-4 p-4 bg-bg/50 rounded-2xl border border-border hover:border-primary/20 transition group">
                <div className="shrink-0 w-12 h-12 bg-bg rounded-xl border border-border flex items-center justify-center font-bold text-primary text-xs tracking-tighter">
                  #{order.id.slice(-4).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-text-main truncate">{order.customerName}</p>
                  <p className="text-[10px] text-text-dim uppercase font-black tracking-widest">{order.status}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-primary text-sm whitespace-nowrap">TZS {order.total.toLocaleString()}</p>
                  <ArrowRight className="w-4 h-4 text-text-dim/20 ml-auto mt-1 group-hover:text-primary transition group-hover:translate-x-1" />
                </div>
              </div>
            ))}
          </div>

          <button className="w-full mt-8 bg-bg border border-border text-text-main py-4 rounded-2xl font-bold hover:bg-white/5 transition flex items-center justify-center gap-2 relative z-10">
            <ShoppingCart className="w-5 h-5 text-primary" />
            Orders Nexus
          </button>
          
          <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-3xl" />
        </div>
      </div>
    </div>
  );
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}
