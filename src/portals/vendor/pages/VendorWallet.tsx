import React, { useState } from 'react';
import { Wallet, ArrowUpRight, ArrowDownRight, History, PlayCircle, PlusCircle, Check, CreditCard, ChevronRight } from 'lucide-react';
import { useAuth } from '../../../contexts/AuthContext';
import { motion } from 'motion/react';
import { cn } from '../../../lib/utils';
import { BarChart, Bar, ResponsiveContainer, XAxis, YAxis, Tooltip } from 'recharts';

export default function VendorWallet() {
  const { profile } = useAuth();
  const [balance, setBalance] = useState(145000); // Dummy for now
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [withdrawing, setWithdrawing] = useState(false);

  const transactions = [
    { id: '1', date: 'May 01, 2026', type: 'order', amount: 19000, desc: 'Order #4A2B (Beef Shawarma x2)', status: 'completed' },
    { id: '2', date: 'Apr 30, 2026', type: 'withdrawal', amount: -60000, desc: 'Withdrawal to M-Pesa', status: 'pending' },
    { id: '3', date: 'Apr 29, 2026', type: 'order', amount: 28500, desc: 'Order #9F1E (Mega Platter)', status: 'completed' },
    { id: '4', date: 'Apr 29, 2026', type: 'order', amount: 9500, desc: 'Order #3D2C (Chips Kuku)', status: 'completed' },
  ];

  return (
    <div className="space-y-8 max-w-6xl">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Card */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-primary rounded-[3rem] p-10 text-white relative overflow-hidden shadow-2xl shadow-primary/20">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-20 -mt-20 blur-3xl opacity-50" />
            <div className="absolute bottom-0 left-0 w-48 h-48 bg-accent/20 rounded-full -ml-20 -mb-20 blur-2xl" />
            
            <div className="relative z-10">
              <div className="flex items-center gap-3 opacity-80 mb-4">
                <Wallet className="w-5 h-5" />
                <span className="text-[10px] font-black uppercase tracking-[0.3em]">Operational Liquidity</span>
              </div>
              <h2 className="text-5xl font-display font-bold mb-12 tracking-tight">TZS {balance.toLocaleString()}</h2>
              
              <div className="flex flex-wrap gap-4">
                <button 
                  onClick={() => setWithdrawing(true)}
                  className="bg-accent text-white px-8 py-4 rounded-2xl font-bold flex items-center gap-2 hover:scale-105 active:scale-95 transition shadow-xl shadow-accent/40"
                >
                   <ArrowUpRight className="w-5 h-5" />
                   Disburse Funds
                </button>
                <div className="bg-white/10 backdrop-blur-md px-6 py-4 rounded-2xl border border-white/20 flex flex-col justify-center">
                   <p className="text-[9px] font-black uppercase tracking-widest text-white/50 mb-0.5">Network Tax</p>
                   <p className="text-xs font-black italic">5% Fixed Access Fee</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-surface p-8 rounded-[2.5rem] shadow-sm border border-border">
             <div className="flex items-center justify-between mb-8">
                <h3 className="text-xl font-display font-bold text-text-main">Market Influx</h3>
                <div className="flex gap-2">
                   <div className="flex items-center gap-2 px-3 py-1 bg-bg rounded-full border border-border">
                      <div className="w-1.5 h-1.5 bg-primary rounded-full shadow-[0_0_8px_rgba(37,99,235,0.6)]" />
                      <span className="text-[10px] text-text-dim font-black uppercase tracking-tighter">Gross Delta</span>
                   </div>
                </div>
             </div>
             <div className="h-48 w-full italic text-center flex flex-col items-center justify-center text-text-dim/20">
                <div className="w-full h-2 bg-bg rounded-full overflow-hidden mb-2 max-w-xs relative border border-border/10">
                   <motion.div 
                     initial={{ width: 0 }}
                     animate={{ width: '70%' }}
                     className="absolute h-full bg-primary/40 rounded-full"
                   />
                </div>
                <p className="text-[10px] uppercase font-black tracking-widest">Compiling Visual Data Nodes...</p>
             </div>
          </div>
        </div>

        {/* Withdrawal Panel */}
        <div className="bg-surface p-8 rounded-[2.5rem] shadow-sm border border-border relative overflow-hidden">
           <div className="relative z-10">
             <h3 className="text-xl font-display font-bold mb-6 text-text-main">Transfer Protocol</h3>
             {withdrawing ? (
               <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-300">
                 <div className="space-y-4">
                   <div className="space-y-2">
                     <label className="text-[10px] font-black text-text-dim uppercase tracking-widest pl-2">Allocation Amount</label>
                     <div className="relative">
                       <input 
                         type="number" 
                         value={withdrawAmount}
                         onChange={(e) => setWithdrawAmount(e.target.value)}
                         placeholder="e.g. 50,000"
                         className="w-full bg-bg border border-border rounded-xl py-4 px-6 font-bold text-xl focus:ring-1 focus:ring-primary outline-none text-text-main placeholder:text-text-dim/20"
                       />
                       <span className="absolute right-4 top-1/2 -translate-y-1/2 text-text-dim/40 text-[10px] font-black uppercase">TZS</span>
                     </div>
                   </div>
                   <div className="p-4 bg-primary/5 rounded-2xl border border-primary/10 italic text-[10px] text-text-dim leading-relaxed">
                     <span className="text-primary font-black uppercase tracking-tighter mr-1 block mb-1">Target Account:</span> 
                     Registered M-Pesa node mapped to +255 {profile?.phone?.slice(-9)}
                   </div>
                 </div>
                 <div className="flex gap-2">
                   <button 
                     onClick={() => setWithdrawing(false)}
                     className="flex-1 bg-bg border border-border text-text-dim py-4 rounded-xl font-bold hover:text-text-main transition"
                   >
                     Cancel
                   </button>
                   <button 
                      disabled={!withdrawAmount}
                      className="flex-1 bg-primary text-white py-4 rounded-xl font-bold shadow-lg shadow-primary/20 disabled:opacity-30 disabled:scale-100 active:scale-95 transition"
                   >
                      Confirm
                   </button>
                 </div>
               </div>
             ) : (
               <div className="space-y-4">
                  <div className="p-6 bg-bg rounded-[2rem] border border-border shadow-inner">
                     <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center mb-4 border border-primary/10">
                        <CreditCard className="w-6 h-6 text-primary" />
                     </div>
                     <p className="font-bold text-text-main italic text-lg leading-tight">M-Pesa Gateway</p>
                     <p className="text-[10px] text-text-dim mt-2 leading-relaxed font-medium">Automatic execution for deltas &lt; 100k. Security review applied to legacy withdrawals.</p>
                  </div>
                  <button 
                    onClick={() => setWithdrawing(true)}
                    className="w-full bg-text-main text-bg py-4 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-white transition"
                  >
                     Initiate Extraction
                     <ChevronRight className="w-5 h-5" />
                  </button>
               </div>
             )}
           </div>
           
           <div className="absolute -bottom-10 -right-10 w-32 h-32 bg-primary/5 rounded-full blur-3xl" />
        </div>
      </div>

      {/* Transaction History */}
      <section>
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/10 rounded-xl border border-primary/10">
              <History className="w-5 h-5 text-primary" />
            </div>
            <h3 className="text-xl font-display font-bold text-text-main uppercase tracking-tight">Ledger Logs</h3>
          </div>
          <button className="text-primary font-bold text-[10px] uppercase tracking-widest border border-primary/20 px-4 py-2 rounded-full hover:bg-primary/5 transition">Export Manifest</button>
        </div>

        <div className="bg-surface rounded-[2.5rem] shadow-sm border border-border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-separate border-spacing-0">
              <thead>
                <tr className="bg-bg text-[10px] font-black text-text-dim uppercase tracking-[0.2em] border-b border-border">
                  <th className="px-8 py-6 font-black border-b border-border">Timestamp</th>
                  <th className="px-8 py-6 font-black border-b border-border">Descriptor</th>
                  <th className="px-8 py-6 text-right font-black border-b border-border">Magnitude</th>
                  <th className="px-8 py-6 text-right font-black border-b border-border">Verification</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((tx) => (
                  <tr key={tx.id} className="group hover:bg-white/2 transition cursor-pointer border-b border-border last:border-0">
                    <td className="px-8 py-6 border-b border-border/50 group-last:border-0">
                      <p className="font-bold text-text-dim whitespace-nowrap text-xs">{tx.date}</p>
                    </td>
                    <td className="px-8 py-6 border-b border-border/50 group-last:border-0">
                      <div className="flex items-center gap-3">
                        <div className={cn(
                          "w-10 h-10 rounded-xl flex items-center justify-center bg-bg border border-border shadow-inner transition group-hover:scale-110",
                          tx.amount > 0 ? "text-emerald-400" : "text-red-400"
                        )}>
                          {tx.amount > 0 ? <PlusCircle className="w-5 h-5" /> : <ArrowDownRight className="w-5 h-5" />}
                        </div>
                        <p className="text-text-main font-bold text-xs truncate max-w-xs">{tx.desc}</p>
                      </div>
                    </td>
                    <td className="px-8 py-6 text-right border-b border-border/50 group-last:border-0">
                      <span className={cn(
                        "font-bold text-lg tabular-nums",
                        tx.amount > 0 ? "text-emerald-500" : "text-white"
                      )}>
                        {tx.amount > 0 ? '+' : ''}{tx.amount.toLocaleString()}
                      </span>
                    </td>
                    <td className="px-8 py-6 text-right border-b border-border/50 group-last:border-0">
                       <span className={cn(
                         "px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest border",
                         tx.status === 'completed' ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" : "bg-yellow-500/10 text-yellow-500 border-yellow-500/20"
                       )}>
                         {tx.status}
                       </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}
