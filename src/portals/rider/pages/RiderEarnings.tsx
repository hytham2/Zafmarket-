import React, { useState } from 'react';
import { 
  Wallet, TrendingUp, History, ArrowUpRight, 
  CreditCard, Calendar, BarChart2, ChevronRight 
} from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '../../../lib/utils';

export default function RiderEarnings() {
  const [balance, setBalance] = useState(42500);

  const earningsData = [
    { label: 'Today', amount: 12500 },
    { label: 'Week', amount: 84000 },
    { label: 'Month', amount: 320000 },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="bg-slate-900 rounded-[3rem] p-10 text-white shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/20 rounded-full blur-3xl -mr-20 -mt-20" />
        
        <div className="relative z-10">
          <div className="flex items-center gap-3 opacity-60 mb-4">
            <Wallet className="w-6 h-6" />
             <span className="text-xs font-bold uppercase tracking-[0.2em]">Net Earnings</span>
          </div>
          <h2 className="text-5xl font-display font-bold mb-10 tracking-tight">TZS {balance.toLocaleString()}</h2>
          <button className="w-full bg-primary text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 shadow-lg shadow-primary/20 active:scale-95 transition">
             <ArrowUpRight className="w-5 h-5" />
             Request Payout
          </button>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {earningsData.map(stat => (
          <div key={stat.label} className="bg-white p-5 rounded-3xl shadow-sm border border-slate-100 flex flex-col items-center">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">{stat.label}</p>
            <p className="text-sm font-display font-bold text-slate-800">TZS {stat.amount.toLocaleString()}</p>
          </div>
        ))}
      </div>

      <section className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 italic">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-display font-bold">Payout Options</h3>
        </div>
        <div className="space-y-4">
           <div className="flex items-center justify-between p-5 bg-slate-50 rounded-3xl border border-slate-100">
              <div className="flex items-center gap-4">
                 <div className="bg-green-500 text-white p-2 rounded-xl">
                   <CreditCard className="w-5 h-5" />
                 </div>
                 <div>
                   <p className="font-bold text-slate-800">M-Pesa</p>
                   <p className="text-xs text-slate-400">07XX XXX XXX</p>
                 </div>
              </div>
              <ChevronRight className="w-5 h-5 text-slate-300" />
           </div>
        </div>
      </section>

      <section>
        <div className="flex items-center justify-between mb-6 px-4">
           <h3 className="text-lg font-display font-bold">Recent Payouts</h3>
           <button className="text-primary text-sm font-bold">History</button>
        </div>
        <div className="space-y-4">
          {[
            { date: 'May 01', amount: 25000, status: 'Pending' },
            { date: 'Apr 28', amount: 45000, status: 'Completed' },
            { date: 'Apr 24', amount: 30000, status: 'Completed' },
          ].map((tx, idx) => (
            <div key={idx} className="bg-white p-6 rounded-[2rem] shadow-sm border border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center font-bold text-[10px] text-slate-400">
                  {tx.date.toUpperCase()}
                </div>
                <div className="text-left font-bold text-slate-800">
                  Withdrawal
                </div>
              </div>
              <div className="text-right">
                <p className="font-bold text-slate-800">TZS {tx.amount.toLocaleString()}</p>
                <p className={cn(
                  "text-[10px] font-bold uppercase tracking-widest",
                  tx.status === 'Completed' ? "text-green-500" : "text-yellow-500"
                )}>{tx.status}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
