import React, { useState, useEffect } from 'react';
import { 
  DollarSign, ShoppingCart, Users, TrendingUp, 
  Map as MapIcon, Globe, ArrowUpRight, ArrowDownRight, 
  Activity, Zap, Target, MousePointer2 
} from 'lucide-react';
import { motion } from 'motion/react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, AreaChart, Area, PieChart, Pie, Cell 
} from 'recharts';
import { cn } from '../../../lib/utils';
import { collection, query, where, getDocs, onSnapshot } from 'firebase/firestore';
import { db } from '../../../lib/firebase';

const COLORS = ['#2563EB', '#F97316', '#10B981', '#6366F1'];

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    totalRevenue: 24500000,
    totalOrders: 1840,
    activeUsers: 856,
    commission: 1225000,
    gmv: 24500000,
    aov: 13315
  });

  const [activeDeliveries, setActiveDeliveries] = useState(12);

  return (
    <div className="space-y-10 animate-in fade-in duration-700">
      {/* High Level Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: "Total GMV", value: `TZS ${(stats.gmv / 1000000).toFixed(1)}M`, icon: Target, color: "bg-blue-600", trend: "+14%" },
          { label: "ZAF Commission (5%)", value: `TZS ${(stats.commission / 1000).toFixed(0)}k`, icon: Zap, color: "bg-orange-500", trend: "+8.2%" },
          { label: "Total Orders", value: stats.totalOrders.toLocaleString(), icon: ShoppingCart, color: "bg-emerald-500", trend: "+22%" },
          { label: "Active Marketplace Users", value: stats.activeUsers.toLocaleString(), icon: Users, color: "bg-indigo-600", trend: "+5%" },
        ].map((stat, i) => (
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: i * 0.1 }}
            key={stat.label} 
            className="bg-surface p-8 rounded-[2.5rem] shadow-sm border border-border relative group overflow-hidden"
          >
            <div className="absolute -right-4 -bottom-4 opacity-[0.03] group-hover:opacity-[0.08] transition-opacity duration-500">
               <stat.icon className="w-32 h-32" />
            </div>
            <div className="flex justify-between items-start mb-6 relative z-10">
              <div className={cn("p-4 rounded-2xl text-white shadow-xl group-hover:scale-110 transition-transform duration-500", stat.color)}>
                <stat.icon className="w-6 h-6" />
              </div>
              <div className="bg-bg/50 backdrop-blur-md text-text-dim text-[10px] font-black px-3 py-1 rounded-full border border-border shadow-inner">
                {stat.trend}
              </div>
            </div>
            <p className="text-text-dim text-xs font-bold uppercase tracking-widest mb-1 relative z-10">{stat.label}</p>
            <h3 className="text-3xl font-display font-bold text-text-main relative z-10 tracking-tight">{stat.value}</h3>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Chart */}
        <div className="lg:col-span-2 bg-surface p-10 rounded-[3rem] shadow-sm border border-border">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-10">
            <div>
              <h3 className="text-2xl font-display font-bold text-text-main">Financial Growth</h3>
              <p className="text-text-dim text-sm font-medium">Daily platform revenue and commission performance.</p>
            </div>
            <div className="flex bg-bg p-1.5 rounded-2xl border border-border self-start sm:self-center">
              {['1W', '1M', '1Y', 'ALL'].map(t => (
                <button key={t} className={cn("px-4 py-2 rounded-xl text-xs font-bold transition", t === '1W' ? "bg-surface shadow text-primary border border-border" : "text-text-dim")}>
                  {t}
                </button>
              ))}
            </div>
          </div>
          <div className="h-96 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={[
                { name: 'Mon', gmv: 4000, com: 200 },
                { name: 'Tue', gmv: 3000, com: 150 },
                { name: 'Wed', gmv: 5000, com: 250 },
                { name: 'Thu', gmv: 4500, com: 225 },
                { name: 'Fri', gmv: 6000, com: 300 },
                { name: 'Sat', gmv: 8500, com: 425 },
                { name: 'Sun', gmv: 7000, com: 350 },
              ]}>
                <defs>
                  <linearGradient id="colorGmv" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563EB" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#2563EB" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#27272a" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#a1a1aa', fontSize: 12, fontWeight: 600 }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#a1a1aa', fontSize: 12, fontWeight: 600 }} />
                <Tooltip 
                   contentStyle={{ backgroundColor: '#18181b', borderRadius: '16px', border: '1px solid #27272a', boxShadow: '0 20px 50px rgba(0,0,0,0.3)', padding: '16px' }}
                   itemStyle={{ color: '#fafafa' }}
                />
                <Area type="monotone" dataKey="gmv" stroke="#2563EB" strokeWidth={4} fillOpacity={1} fill="url(#colorGmv)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Deliveries Map Preview */}
        <div className="bg-surface rounded-[3rem] p-10 text-text-main relative overflow-hidden shadow-2xl border border-border">
           <div className="flex items-center justify-between mb-8 relative z-10">
              <div>
                <h3 className="text-xl font-display font-bold">Live Logistics</h3>
                <p className="text-text-dim text-[10px] font-bold uppercase tracking-widest mt-1">Satellite Delta · DSM</p>
              </div>
              <div className="bg-primary p-3 rounded-2xl shadow-lg animate-bounce text-white">
                 <MapIcon className="w-5 h-5" />
              </div>
           </div>

           <div className="aspect-[4/5] bg-bg rounded-[2.5rem] relative overflow-hidden border-4 border-border shadow-inner group">
              <div className="absolute inset-0 bg-[url('https://api.mapbox.com/styles/v1/mapbox/dark-v11/static/39.22,-6.78,13/500x600?access_token=pk.placeholder')] bg-cover opacity-30 grayscale group-hover:opacity-60 transition-all duration-1000" />
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
                {/* Active Rider Dots */}
                {[...Array(5)].map((_, i) => (
                  <div 
                    key={i}
                    className="absolute w-3 h-3 bg-primary rounded-full border-2 border-white shadow-[0_0_15px_rgba(37,99,235,0.6)] animate-pulse"
                    style={{ 
                      top: `${Math.random() * 200 - 100}px`, 
                      left: `${Math.random() * 200 - 100}px`,
                      animationDelay: `${i * 0.5}s`
                    }}
                  />
                ))}
                <div className="w-12 h-12 bg-accent rounded-full border-4 border-bg shadow-2xl flex items-center justify-center animate-ping duration-[3000ms] opacity-50">
                  <Activity className="w-6 h-6 text-white" />
                </div>
              </div>
           </div>

           <div className="mt-8 flex justify-between items-center relative z-10 px-2">
              <div>
                <p className="text-5xl font-display font-bold tabular-nums">{activeDeliveries}</p>
                <p className="text-text-dim text-[10px] font-black uppercase tracking-widest mt-2">Active Frequency</p>
              </div>
              <button className="bg-bg hover:bg-white/5 p-4 rounded-3xl transition border border-border group">
                <ChevronRight className="w-6 h-6 text-primary group-hover:translate-x-1 group-hover:-translate-y-1 transition" />
              </button>
           </div>
           <div className="absolute -top-20 -right-20 w-64 h-64 bg-primary/5 rounded-full blur-3xl" />
        </div>
      </div>

      {/* Secondary Metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
         <div className="bg-surface p-8 rounded-[2.5rem] shadow-sm border border-border">
            <h4 className="text-xs font-bold text-text-dim uppercase tracking-widest mb-6">User Distribution</h4>
            <div className="h-64 flex items-center justify-center">
               <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie 
                      data={[
                        { name: 'Customers', value: 650 },
                        { name: 'Vendors', value: 120 },
                        { name: 'Riders', value: 86 },
                      ]}
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {COLORS.map((color, index) => (
                        <Cell key={index} fill={color} />
                      ))}
                    </Pie>
                    <Tooltip 
                       contentStyle={{ backgroundColor: '#18181b', borderRadius: '16px', border: '1px solid #27272a', boxShadow: '0 20px 50px rgba(0,0,0,0.3)' }}
                       itemStyle={{ color: '#fafafa' }}
                    />
                  </PieChart>
               </ResponsiveContainer>
            </div>
            <div className="space-y-3 mt-4">
               {[
                 { label: 'Customers', val: '75%', color: 'bg-blue-600' },
                 { label: 'Vendors', val: '15%', color: 'bg-orange-500' },
                 { label: 'Riders', val: '10%', color: 'bg-emerald-500' },
               ].map(u => (
                 <div key={u.label} className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                       <div className={cn("w-2 h-2 rounded-full", u.color)} />
                       <span className="text-xs font-bold text-text-dim">{u.label}</span>
                    </div>
                    <span className="text-xs font-bold text-text-dim/60">{u.val}</span>
                 </div>
               ))}
            </div>
         </div>

         <div className="lg:col-span-2 bg-surface p-8 rounded-[2.5rem] shadow-sm border border-border flex flex-col justify-between">
            <div>
              <h4 className="text-xs font-bold text-text-dim uppercase tracking-widest mb-6 px-2">Top Performing Segments</h4>
              <div className="grid grid-cols-2 gap-4">
                 <div className="bg-bg p-6 rounded-3xl border border-border">
                    <TrendingUp className="w-6 h-6 text-emerald-500 mb-3" />
                    <p className="text-2xl font-display font-bold text-text-main">TZS {stats.aov.toLocaleString()}</p>
                    <p className="text-[10px] font-bold text-text-dim uppercase tracking-widest mt-1">Average Order Value</p>
                 </div>
                 <div className="bg-bg p-6 rounded-3xl border border-border">
                    <Users className="w-6 h-6 text-primary mb-3" />
                    <p className="text-2xl font-display font-bold text-text-main">88%</p>
                    <p className="text-[10px] font-bold text-text-dim uppercase tracking-widest mt-1">Customer Retention Rate</p>
                 </div>
              </div>
            </div>
            <div className="mt-8 pt-8 border-t border-border flex justify-between items-center px-4">
               <div className="flex -space-x-3">
                 {[1,2,3,4,5].map(i => (
                   <div key={i} className="w-10 h-10 rounded-full bg-surface border-2 border-bg flex items-center justify-center overflow-hidden">
                      <img src={`https://i.pravatar.cc/100?u=${i}`} alt="User" />
                   </div>
                 ))}
                 <div className="w-10 h-10 rounded-full bg-primary border-2 border-bg flex items-center justify-center text-[10px] font-bold text-white">
                    +40
                 </div>
               </div>
               <button className="text-primary font-bold text-sm flex items-center gap-1 group">
                  See Full Analytics <ArrowUpRight className="w-4 h-4 group-hover:translate-x-1 group-hover:-translate-y-1 transition" />
               </button>
            </div>
         </div>
      </div>
    </div>
  );
}

function ChevronRight({ className }: { className?: string }) {
  return <ArrowUpRight className={className} />;
}
