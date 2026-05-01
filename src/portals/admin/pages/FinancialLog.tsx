import React, { useState } from 'react';
import { 
  Wallet, DollarSign, TrendingUp, ArrowDownRight, 
  ArrowUpRight, Download, Filter, Search, Check, 
  X, AlertCircle, Calendar, CreditCard, ChevronRight,
  Store, Bike
} from 'lucide-react';
import { cn } from '../../../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

export default function FinancialLog() {
  const [activeTab, setActiveTab] = useState<'transactions' | 'withdrawals'>('transactions');

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-display font-bold text-text-main tracking-tight">Treasury & Settlements</h1>
          <p className="text-text-dim font-medium tracking-tight">Audit platform commerce and approve payouts to Vendors/Riders.</p>
        </div>
        <div className="flex bg-surface p-1 rounded-2xl shadow-sm border border-border">
          <button 
             onClick={() => setActiveTab('transactions')}
             className={cn("px-8 py-3 rounded-xl text-sm font-bold transition", activeTab === 'transactions' ? "bg-bg text-primary shadow-lg border border-border" : "text-text-dim hover:text-text-main")}
          >
            Transaction Logs
          </button>
          <button 
             onClick={() => setActiveTab('withdrawals')}
             className={cn("px-8 py-3 rounded-xl text-sm font-bold transition", activeTab === 'withdrawals' ? "bg-bg text-primary shadow-lg border border-border" : "text-text-dim hover:text-text-main")}
          >
            Payout Requests
          </button>
        </div>
      </div>

      {activeTab === 'transactions' ? (
        <div className="bg-surface rounded-2xl shadow-sm border border-border overflow-hidden">
           <div className="p-8 border-b border-border flex justify-between items-center bg-bg">
              <div className="flex items-center gap-4">
                 <div className="relative w-64 lg:w-96">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-text-dim/40" />
                    <input placeholder="Search by Entity or ID..." className="w-full bg-surface border border-border rounded-xl py-3 pl-12 pr-4 shadow-sm outline-none text-sm text-text-main focus:ring-1 focus:ring-primary transition" />
                 </div>
              </div>
              <button className="text-primary font-bold text-sm bg-primary/10 px-6 py-2.5 rounded-xl border border-primary/20 flex items-center gap-2 hover:bg-primary/20 transition">
                 <Download className="w-4 h-4" />
                 Export XLSX
              </button>
           </div>
           <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-bg text-[10px] font-black text-text-dim uppercase tracking-[0.2em] border-b border-border">
                    <th className="px-8 py-6">Reference ID</th>
                    <th className="px-8 py-6">Transaction Node</th>
                    <th className="px-8 py-6">Market Value</th>
                    <th className="px-8 py-6">ZAF Take (5%)</th>
                    <th className="px-8 py-6">Settlement</th>
                    <th className="px-8 py-6 text-right pr-12">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                   {[
                     { id: 'TX-8842', type: 'Order #4A2B', val: 20000, com: 1000, set: 19000, date: '11:45 AM' },
                     { id: 'TX-8841', type: 'Order #3B1C', val: 12000, com: 600, set: 11400, date: '11:32 AM' },
                     { id: 'TX-8840', type: 'Order #9F2E', val: 55000, com: 2750, set: 52250, date: '10:15 AM' },
                     { id: 'TX-8839', type: 'Order #1D2D', val: 8000, com: 400, set: 7600, date: '09:55 AM' },
                   ].map(tx => (
                     <tr key={tx.id} className="hover:bg-white/5 transition">
                       <td className="px-8 py-6"><span className="font-bold text-text-main italic">#{tx.id}</span></td>
                       <td className="px-8 py-6"><span className="text-sm font-medium text-text-dim">{tx.type}</span></td>
                       <td className="px-8 py-6 font-bold text-text-main italic">TZS {tx.val.toLocaleString()}</td>
                       <td className="px-8 py-6 font-bold text-accent italic">+ TZS {tx.com.toLocaleString()}</td>
                       <td className="px-8 py-6 font-bold text-primary italic">TZS {tx.set.toLocaleString()}</td>
                       <td className="px-8 py-6 text-right pr-12 text-xs font-bold text-text-dim/40">{tx.date}</td>
                     </tr>
                   ))}
                </tbody>
              </table>
           </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
           {[
             { name: 'Angiesnack', amount: 84000, method: 'M-Pesa Payout', date: '6 mins ago', type: 'vendor' },
             { name: 'Rider Juma', amount: 15600, method: 'M-Pesa Payout', date: '22 mins ago', type: 'rider' },
           ].map((req, i) => (
             <div key={i} className="bg-surface p-8 rounded-[3rem] shadow-sm border border-border flex flex-col justify-between">
                <div>
                   <div className="flex justify-between items-start mb-6">
                      <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary shadow-inner border border-primary/20">
                         {req.type === 'vendor' ? <Store className="w-6 h-6" /> : <Bike className="w-6 h-6" />}
                      </div>
                      <span className="text-[10px] font-black tracking-widest text-text-dim/40 uppercase bg-bg px-2 py-1 rounded border border-border">REQUEST</span>
                   </div>
                   <h3 className="text-xl font-display font-bold text-text-main mb-1">{req.name}</h3>
                   <p className="text-text-dim text-sm font-medium mb-4 italic">{req.method}</p>
                   <div className="text-3xl font-display font-bold text-primary tracking-tight mb-8">
                      TZS {req.amount.toLocaleString()}
                   </div>
                </div>
                <div className="space-y-3 pt-6 border-t border-border">
                   <div className="flex justify-between text-[10px] font-bold text-text-dim/40 uppercase tracking-widest mb-4">
                      <span>Submitted {req.date}</span>
                      <span>Verified KYC</span>
                   </div>
                   <div className="flex gap-3">
                      <button className="flex-1 bg-red-500/10 text-red-500 py-3 rounded-xl font-bold border border-red-500/20 hover:bg-red-500 hover:text-white transition">Reject</button>
                      <button className="flex-1 bg-primary text-white py-3 rounded-xl font-bold shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-95 transition">Approve</button>
                   </div>
                </div>
             </div>
           ))}
        </div>
      )}
    </div>
  );
}
