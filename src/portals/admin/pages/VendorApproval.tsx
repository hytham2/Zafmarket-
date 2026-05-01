import React, { useState, useEffect } from 'react';
import { Store, Check, X, FileText, Phone, Mail, User, Search, MapPin, ExternalLink, Calendar, Bike, ShieldCheck } from 'lucide-react';
import { 
  collection, query, where, onSnapshot, 
  updateDoc, doc, getDocs, limit 
} from 'firebase/firestore';
import { db } from '../../../lib/firebase';
import { VendorProfile } from '../../../types';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../../../lib/utils';

export default function VendorApproval() {
  const [vendors, setVendors] = useState<any[]>([]);
  const [riders, setRiders] = useState<any[]>([]);
  const [tab, setTab] = useState<'vendors' | 'riders'>('vendors');
  const [loading, setLoading] = useState(true);
  const [selectedEntity, setSelectedEntity] = useState<any | null>(null);

  useEffect(() => {
    const qVendors = query(collection(db, 'vendors'), where('approved', '==', false));
    const unsubVendors = onSnapshot(qVendors, (snap) => {
      setVendors(snap.docs.map(doc => ({ id: doc.id, type: 'vendor', ...doc.data() })));
    });

    const qRiders = query(collection(db, 'riders'), where('approved', '==', false));
    const unsubRiders = onSnapshot(qRiders, (snap) => {
      setRiders(snap.docs.map(doc => ({ id: doc.id, type: 'rider', ...doc.data() })));
      setLoading(false);
    });

    return () => {
      unsubVendors();
      unsubRiders();
    };
  }, []);

  const handleAction = async (id: string, type: 'vendor' | 'rider', approve: boolean) => {
    const coll = type === 'vendor' ? 'vendors' : 'riders';
    await updateDoc(doc(db, coll, id), { approved: approve });
    // Also update user status
    await updateDoc(doc(db, 'users', id), { status: approve ? 'active' : 'rejected' });
    setSelectedEntity(null);
  };

  const currentList = tab === 'vendors' ? vendors : riders;

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-display font-bold text-text-main tracking-tight">Security Nexus</h1>
          <p className="text-text-dim font-medium">Verify credentials for Businesses and Field Operatives.</p>
        </div>
        
        <div className="flex bg-surface p-1 rounded-2xl border border-border shadow-sm">
          <button 
            onClick={() => setTab('vendors')}
            className={cn(
              "px-6 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2",
              tab === 'vendors' ? "bg-bg text-primary shadow-lg border border-border" : "text-text-dim hover:text-text-main"
            )}
          >
            <Store className="w-4 h-4" />
            Vendors ({vendors.length})
          </button>
          <button 
            onClick={() => setTab('riders')}
            className={cn(
              "px-6 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2",
              tab === 'riders' ? "bg-bg text-primary shadow-lg border border-border" : "text-text-dim hover:text-text-main"
            )}
          >
            <Bike className="w-4 h-4" />
            Riders ({riders.length})
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        <div className="space-y-4">
           {loading ? (
             Array(3).fill(0).map((_, i) => <div key={i} className="bg-surface h-40 rounded-[2.5rem] animate-pulse" />)
           ) : currentList.length === 0 ? (
             <div className="bg-surface p-20 rounded-[3rem] border border-dashed border-border text-center flex flex-col items-center">
                <ShieldCheck className="w-12 h-12 text-text-dim/20 mb-4" />
                <p className="text-text-dim font-bold uppercase tracking-widest text-xs italic">All {tab} authorized!</p>
             </div>
           ) : currentList.map(entity => (
             <div 
               key={entity.id}
               onClick={() => setSelectedEntity(entity)}
               className={cn(
                 "bg-surface p-6 rounded-[2.5rem] shadow-sm border-2 transition-all cursor-pointer group flex items-start gap-6",
                 selectedEntity?.id === entity.id ? "border-primary bg-primary/10" : "border-surface hover:border-border"
               )}
             >
               <div className="w-20 h-20 bg-bg rounded-3xl overflow-hidden border border-border shrink-0">
                  <img src={`https://ui-avatars.com/api/?name=${entity.shopName || entity.fullName}&background=2563EB&color=fff`} alt={entity.shopName || entity.fullName} />
               </div>
               <div className="flex-1 py-1">
                 <div className="flex justify-between items-start">
                   <h3 className="font-display font-bold text-xl text-text-main">{entity.shopName || entity.fullName}</h3>
                   <span className="text-[10px] font-black tracking-widest text-primary uppercase bg-primary/10 px-2 py-1 rounded">Pending</span>
                 </div>
                 <p className="text-text-dim text-sm font-medium mt-1">
                   {entity.type === 'vendor' ? `Owner: ${entity.ownerName}` : `Email: ${entity.email}`}
                 </p>
                 <div className="flex items-center gap-4 mt-4">
                     <div className="flex items-center gap-1.5 text-[10px] font-bold text-text-dim uppercase tracking-widest">
                        <MapPin className="w-3 h-3 text-primary" /> {entity.type === 'vendor' ? 'Sinza, DSM' : 'Field Ready'}
                     </div>
                     <div className="flex items-center gap-1.5 text-[10px] font-bold text-text-dim uppercase tracking-widest">
                        <FileText className="w-3 h-3 text-primary" /> DOCUMENT ATTACHED
                     </div>
                 </div>
               </div>
               <div className="self-center">
                 <ChevronRight className={cn(
                   "w-6 h-6 transition-transform",
                   selectedEntity?.id === entity.id ? "text-primary translate-x-2" : "text-text-dim/20"
                 )} />
               </div>
             </div>
           ))}
        </div>

        {/* Details Panel */}
        <AnimatePresence mode="wait">
          {selectedEntity ? (
            <motion.div 
              key={selectedEntity.id}
              initial={{ x: 20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 20, opacity: 0 }}
              className="bg-surface p-10 rounded-[3rem] shadow-2xl border border-border sticky top-32"
            >
              <div className="flex flex-col items-center text-center mb-10">
                 <div className="w-24 h-24 bg-primary text-white rounded-[2rem] flex items-center justify-center text-4xl font-display font-bold shadow-2xl shadow-primary/20 mb-4 border-4 border-bg relative overflow-hidden">
                    {selectedEntity.licenseUrl ? (
                      <img src={selectedEntity.licenseUrl} className="w-full h-full object-cover" />
                    ) : (
                      (selectedEntity.shopName || selectedEntity.fullName).charAt(0).toUpperCase()
                    )}
                 </div>
                 <h2 className="text-2xl font-display font-bold text-text-main">{selectedEntity.shopName || selectedEntity.fullName}</h2>
                 <p className="text-text-dim font-medium uppercase text-[10px] tracking-widest mt-1">Verification Phase 1</p>
              </div>

              <div className="grid grid-cols-2 gap-6 mb-10">
                 <div className="space-y-4">
                    <div className="flex items-start gap-3">
                       <User className="w-4 h-4 text-primary mt-1" />
                       <div>
                         <p className="text-[10px] font-bold text-text-dim/40 uppercase tracking-widest">Account Holder</p>
                         <p className="text-sm font-bold text-text-main">{selectedEntity.ownerName || selectedEntity.fullName}</p>
                       </div>
                    </div>
                    <div className="flex items-start gap-3">
                       <Mail className="w-4 h-4 text-primary mt-1" />
                       <div>
                         <p className="text-[10px] font-bold text-text-dim/40 uppercase tracking-widest">Email Signal</p>
                         <p className="text-sm font-bold text-text-main">{selectedEntity.email}</p>
                       </div>
                    </div>
                 </div>
                 <div className="space-y-4">
                    <div className="flex items-start gap-3">
                       <Phone className="w-4 h-4 text-primary mt-1" />
                       <div>
                         <p className="text-[10px] font-bold text-text-dim/40 uppercase tracking-widest">Contact Vector</p>
                         <p className="text-sm font-bold text-text-main">{selectedEntity.phone}</p>
                       </div>
                    </div>
                    <div className="flex items-start gap-3">
                       <MapPin className="w-4 h-4 text-primary mt-1" />
                       <div>
                         <p className="text-[10px] font-bold text-text-dim/40 uppercase tracking-widest">Assigned Sector</p>
                         <p className="text-sm font-bold text-text-main">DSM - Central</p>
                       </div>
                    </div>
                 </div>
              </div>

              {selectedEntity.licenseUrl && (
                <div className="mb-10">
                  <p className="text-[10px] font-bold text-text-dim uppercase tracking-widest mb-3">Verification Document</p>
                  <a 
                    href={selectedEntity.licenseUrl} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="block bg-bg p-6 rounded-3xl border border-border group cursor-pointer hover:bg-white/5 transition"
                  >
                    <div className="flex justify-between items-center">
                       <div className="flex items-center gap-4">
                          <div className="bg-surface p-3 rounded-2xl shadow-sm border border-border text-primary">
                             <FileText className="w-6 h-6" />
                          </div>
                          <div>
                            <p className="font-bold text-text-main italic">Authentication Node</p>
                            <p className="text-xs text-text-dim">Inspect high-res scan</p>
                          </div>
                       </div>
                       <ExternalLink className="w-5 h-5 text-text-dim/40 group-hover:text-primary transition" />
                    </div>
                  </a>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                 <button 
                    onClick={() => handleAction(selectedEntity.id, selectedEntity.type, false)}
                    className="flex-1 bg-red-500/10 text-red-500 py-5 rounded-2xl font-bold border border-red-500/20 flex items-center justify-center gap-2 hover:bg-red-500 hover:text-white transition group"
                 >
                   <X className="w-5 h-5 group-hover:scale-110 transition" />
                   Abort
                 </button>
                 <button 
                    onClick={() => handleAction(selectedEntity.id, selectedEntity.type, true)}
                    className="flex-1 bg-primary text-white py-5 rounded-2xl font-bold shadow-xl shadow-primary/20 flex items-center justify-center gap-2 hover:scale-[1.02] transition active:scale-95 group"
                 >
                   <Check className="w-5 h-5 group-hover:scale-110 transition" />
                   Authorize
                 </button>
              </div>
            </motion.div>
          ) : (
            <div className="h-full min-h-[500px] flex flex-col items-center justify-center p-12 bg-bg rounded-[3rem] border border-dashed border-border text-center text-text-dim italic">
               <div className="w-20 h-20 bg-surface rounded-full flex items-center justify-center mb-6 shadow-sm border border-border">
                  <ShieldCheck className="w-10 h-10 text-text-dim/20" />
               </div>
               Select an operative node to review authentication data.
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function ChevronRight({ className }: { className?: string }) {
  return (
    <svg className={className} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 18l6-6-6-6" />
    </svg>
  );
}
