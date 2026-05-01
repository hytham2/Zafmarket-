import React, { useState, useEffect } from 'react';
import { 
  Image as ImageIcon, Plus, Trash2, Calendar, 
  Link as LinkIcon, Eye, Save, X, Check, 
  AlertCircle, Layout 
} from 'lucide-react';
import { 
  collection, onSnapshot, addDoc, deleteDoc, 
  doc, updateDoc, query, orderBy 
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage } from '../../../lib/firebase';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../../../lib/utils';

interface Banner {
  id: string;
  imageUrl: string;
  linkType: 'vendor' | 'promo' | 'external';
  linkId?: string;
  startDate: any;
  expiryDate: any;
  enabled: boolean;
  priority: number;
}

export default function AdBannerManager() {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setModalOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  // Form State
  const [linkType, setLinkType] = useState<'vendor' | 'promo' | 'external'>('promo');
  const [linkId, setLinkId] = useState('');
  const [priority, setPriority] = useState('1');

  useEffect(() => {
    const q = query(collection(db, 'banners'), orderBy('priority', 'desc'));
    const unsub = onSnapshot(q, (snap) => {
      setBanners(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Banner)));
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) return;
    setUploading(true);

    try {
      const fileRef = ref(storage, `banners/${Date.now()}_${selectedFile.name}`);
      await uploadBytes(fileRef, selectedFile);
      const imageUrl = await getDownloadURL(fileRef);

      await addDoc(collection(db, 'banners'), {
        imageUrl,
        linkType,
        linkId,
        priority: Number(priority),
        enabled: true,
        startDate: new Date(),
        expiryDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days
      });

      setModalOpen(false);
      setSelectedFile(null);
      setLinkId('');
    } catch (err) {
      console.error(err);
      alert('Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const toggleStatus = async (banner: Banner) => {
    await updateDoc(doc(db, 'banners', banner.id), { enabled: !banner.enabled });
  };

  const deleteBanner = async (id: string) => {
    if (window.confirm('Delete this banner?')) {
      await deleteDoc(doc(db, 'banners', id));
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-display font-bold text-text-main tracking-tight">Campaign Manager</h1>
          <p className="text-text-dim font-medium tracking-tight">Control high-impact visual banners on the Customer Home screen.</p>
        </div>
        <button 
           onClick={() => setModalOpen(true)}
           className="bg-primary text-white px-8 py-4 rounded-[2rem] font-bold shadow-xl shadow-primary/20 hover:scale-[1.02] active:scale-95 transition flex items-center justify-center gap-2"
        >
          <Plus className="w-5 h-5" />
          Deploy New Campaign
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {loading ? (
          Array(2).fill(0).map((_, i) => <div key={i} className="h-64 bg-surface rounded-[3rem] animate-pulse" />)
        ) : banners.length === 0 ? (
          <div className="col-span-full bg-surface p-20 rounded-[3rem] border border-dashed border-border text-center flex flex-col items-center">
             <Layout className="w-16 h-16 text-text-dim/20 mb-4" />
             <p className="text-text-dim font-bold uppercase tracking-widest text-xs italic">No active banner campaigns found.</p>
          </div>
        ) : banners.map(banner => (
          <div 
            key={banner.id}
             className={cn(
               "bg-surface rounded-[3rem] overflow-hidden shadow-sm border border-border flex flex-col transition-all group",
               !banner.enabled && "opacity-60 grayscale-[0.5]"
             )}
          >
            <div className="h-44 relative bg-bg overflow-hidden">
               <img src={banner.imageUrl} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" alt="Campaign" />
               <div className="absolute top-4 right-4 flex gap-2">
                  <button 
                    onClick={() => toggleStatus(banner)}
                    className={cn(
                      "p-2.5 rounded-xl shadow-lg transition active:scale-90",
                      banner.enabled ? "bg-emerald-500 text-white" : "bg-bg text-text-dim border border-border"
                    )}
                  >
                    {banner.enabled ? <Eye className="w-4 h-4" /> : <X className="w-4 h-4" />}
                  </button>
                  <button 
                    onClick={() => deleteBanner(banner.id)}
                    className="p-2.5 bg-red-500 text-white rounded-xl shadow-lg transition active:scale-90"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
               </div>
               {!banner.enabled && (
                 <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px] flex items-center justify-center">
                    <span className="bg-red-500 text-white px-4 py-1 rounded-full text-[10px] font-black tracking-[0.2em]">DISABLED</span>
                 </div>
               )}
            </div>
            
            <div className="p-8 space-y-6">
              <div className="flex justify-between items-start">
                 <div>
                    <p className="text-[10px] font-bold text-text-dim uppercase tracking-widest mb-1">Campaign Link</p>
                    <div className="flex items-center gap-2 text-text-main font-bold">
                       <LinkIcon className="w-4 h-4 text-primary" />
                       <span className="capitalize">{banner.linkType}</span>
                       {banner.linkId && <span className="text-text-dim/40 font-medium">/{banner.linkId}</span>}
                    </div>
                 </div>
                 <div className="text-right">
                    <p className="text-[10px] font-bold text-text-dim uppercase tracking-widest mb-1 text-right">Priority</p>
                    <span className="bg-primary/10 text-primary px-3 py-1 rounded-lg font-display font-bold">{banner.priority}</span>
                 </div>
              </div>

              <div className="pt-6 border-t border-border flex items-center justify-between text-[11px] font-bold text-text-dim">
                 <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    <span>Expires in 28 days</span>
                 </div>
                 <button className="text-primary hover:underline">Edit Configuration</button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Upload Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
             <motion.div
               initial={{ scale: 0.9, opacity: 0 }}
               animate={{ scale: 1, opacity: 1 }}
               exit={{ scale: 0.9, opacity: 0 }}
               className="bg-surface w-full max-w-lg rounded-[3rem] shadow-2xl overflow-hidden border border-border"
               onClick={e => e.stopPropagation()}
             >
                <div className="bg-bg p-8 text-white flex justify-between items-center border-b border-border">
                   <h2 className="text-2xl font-display font-bold">New Display Campaign</h2>
                   <button onClick={() => setModalOpen(false)} className="p-2 bg-white/10 rounded-xl hover:bg-white/20 transition">
                      <X className="w-6 h-6" />
                   </button>
                </div>

                <form onSubmit={handleSave} className="p-10 space-y-6">
                   <div 
                     className="h-48 bg-bg rounded-[2.5rem] border-2 border-dashed border-border relative group cursor-pointer overflow-hidden transition hover:border-primary/40"
                     onClick={() => document.getElementById('banner-upload')?.click()}
                   >
                      {selectedFile ? (
                        <img src={URL.createObjectURL(selectedFile)} className="w-full h-full object-cover" alt="Preview" />
                      ) : (
                        <div className="flex flex-col items-center justify-center h-full">
                           <div className="w-16 h-16 bg-surface rounded-full flex items-center justify-center mb-4 shadow-sm border border-border">
                             <ImageIcon className="w-8 h-8 text-text-dim/40" />
                           </div>
                           <p className="text-sm font-bold text-text-dim italic">Click to upload banner (16:9 recommended)</p>
                        </div>
                      )}
                      <input id="banner-upload" type="file" className="hidden" onChange={e => setSelectedFile(e.target.files?.[0] || null)} />
                   </div>

                   <div className="grid grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="text-[10px] font-bold text-text-dim uppercase tracking-widest pl-4">Targeting Type</label>
                        <select 
                          value={linkType}
                          onChange={e => setLinkType(e.target.value as any)}
                          className="w-full bg-bg border border-border rounded-xl py-4 px-6 font-bold text-text-main outline-none focus:ring-1 focus:ring-primary appearance-none cursor-pointer"
                        >
                           <option value="promo">Promo Code</option>
                           <option value="vendor">Go to Vendor</option>
                           <option value="external">External Link</option>
                        </select>
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-bold text-text-dim uppercase tracking-widest pl-4">Priority (1-10)</label>
                        <input 
                           type="number" 
                           value={priority}
                           onChange={e => setPriority(e.target.value)}
                           className="w-full bg-bg border border-border rounded-xl py-4 px-6 font-bold text-text-main outline-none focus:ring-1 focus:ring-primary"
                        />
                      </div>
                   </div>

                   <div className="space-y-2">
                      <label className="text-[10px] font-bold text-text-dim uppercase tracking-widest pl-4">Action Destination ID/URL</label>
                      <div className="relative">
                        <LinkIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-text-dim/40" />
                        <input 
                          type="text" 
                          value={linkId}
                          onChange={e => setLinkId(e.target.value)}
                          placeholder="e.g. angiesnack-sinza"
                          className="w-full bg-bg border border-border rounded-xl py-4 pl-12 pr-6 font-bold text-text-main outline-none focus:ring-1 focus:ring-primary placeholder:text-text-dim/20"
                        />
                      </div>
                   </div>

                   <button 
                     disabled={uploading || !selectedFile}
                     className="w-full bg-primary text-white py-5 rounded-2xl font-bold shadow-xl shadow-primary/20 flex items-center justify-center gap-3 transition active:scale-95 disabled:opacity-50"
                   >
                     {uploading ? 'Processing Campaign...' : 'Ready to Launch'}
                     <Check className="w-6 h-6" />
                   </button>
                </form>
             </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
