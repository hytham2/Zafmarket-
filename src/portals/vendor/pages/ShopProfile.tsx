import React, { useState, useEffect } from 'react';
import { 
  Store, User, Mail, Phone, Clock, MapPin, 
  Camera, Image, Save, Globe, Info, Search
} from 'lucide-react';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage } from '../../../lib/firebase';
import { useAuth } from '../../../contexts/AuthContext';
import { VendorProfile } from '../../../types';
import { cn } from '../../../lib/utils';
import { motion } from 'motion/react';

export default function ShopProfile() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<VendorProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Form State
  const [shopName, setShopName] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [description, setDescription] = useState('');
  const [hours, setHours] = useState('');
  const [address, setAddress] = useState('');

  useEffect(() => {
    if (!user) return;
    const fetchProfile = async () => {
      const snap = await getDoc(doc(db, 'vendors', user.uid));
      if (snap.exists()) {
        const data = snap.data() as VendorProfile;
        setProfile(data);
        setShopName(data.shopName);
        setOwnerName(data.ownerName);
        setEmail(data.email);
        setPhone(data.phone);
        setDescription(data.description || '');
        setHours(data.hours || '');
        setAddress(data.location?.address || '');
      }
      setLoading(false);
    };
    fetchProfile();
  }, [user]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>, type: 'logo' | 'banner') => {
    if (!user || !e.target.files?.[0]) return;
    const file = e.target.files[0];
    const fileRef = ref(storage, `shops/${user.uid}/${type}_${Date.now()}`);
    await uploadBytes(fileRef, file);
    const url = await getDownloadURL(fileRef);
    await updateDoc(doc(db, 'vendors', user.uid), {
      [type === 'logo' ? 'logoUrl' : 'bannerUrl']: url
    });
    setProfile(prev => prev ? { ...prev, [type === 'logo' ? 'logoUrl' : 'bannerUrl']: url } : null);
  };

  const handleSave = async () => {
    if (!user) return;
    setSaving(true);
    await updateDoc(doc(db, 'vendors', user.uid), {
      shopName,
      ownerName,
      email,
      phone,
      description,
      hours,
      'location.address': address
    });
    setSaving(false);
    alert('Profile updated successfully!');
  };

  if (loading) return <div className="animate-pulse flex flex-col gap-8"><div className="h-48 bg-white rounded-3xl" /><div className="h-96 bg-white rounded-3xl" /></div>;

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20">
      {/* Visual Identity */}
      <section className="relative">
        <div className="h-64 rounded-[3rem] overflow-hidden bg-bg shadow-inner group relative border border-border">
          <img src={profile?.bannerUrl || 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=1200&q=80'} className="w-full h-full object-cover opacity-80" />
          <div className="absolute inset-0 bg-gradient-to-t from-bg via-transparent to-transparent opacity-60" />
          <label className="absolute inset-0 bg-primary/20 opacity-0 group-hover:opacity-100 transition backdrop-blur-[2px] flex items-center justify-center cursor-pointer">
             <div className="bg-surface/80 p-4 rounded-full border border-white/20 shadow-2xl">
               <Camera className="w-10 h-10 text-primary" />
             </div>
             <input type="file" className="hidden" onChange={e => handleUpload(e, 'banner')} />
          </label>
        </div>
        
        <div className="absolute -bottom-16 left-12 group">
          <div className="w-32 h-32 bg-surface rounded-[2rem] p-1 shadow-2xl relative border border-border overflow-hidden">
            <img src={profile?.logoUrl || `https://ui-avatars.com/api/?name=${shopName}&background=18181b&color=2563EB`} className="w-full h-full object-cover rounded-[1.8rem]" />
            <label className="absolute inset-0 bg-primary/40 opacity-0 group-hover:opacity-100 transition rounded-2xl flex items-center justify-center cursor-pointer backdrop-blur-[2px]">
               <Camera className="w-8 h-8 text-white" />
               <input type="file" className="hidden" onChange={e => handleUpload(e, 'logo')} />
            </label>
          </div>
          <div className="bg-primary text-white text-[8px] font-black px-2.5 py-1 rounded-full absolute -top-1 -right-1 shadow-lg border border-surface uppercase tracking-[0.2em] z-10">Identity</div>
        </div>
      </section>

      <div className="pt-20 grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Basic Info */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-surface p-8 rounded-[2.5rem] shadow-sm border border-border">
             <h3 className="text-xl font-display font-bold mb-8 text-text-main">General Manifest</h3>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
               <div className="space-y-1">
                 <label className="text-[10px] font-black text-text-dim uppercase tracking-widest pl-2">Designation</label>
                 <div className="relative">
                   <Store className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-primary" />
                   <input value={shopName} onChange={e => setShopName(e.target.value)} className="w-full bg-bg border border-border rounded-xl py-4 pl-12 pr-6 font-bold text-text-main focus:ring-1 focus:ring-primary outline-none transition" />
                 </div>
               </div>
               <div className="space-y-1">
                 <label className="text-[10px] font-black text-text-dim uppercase tracking-widest pl-2">Executive In Charge</label>
                 <div className="relative">
                   <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-primary" />
                   <input value={ownerName} onChange={e => setOwnerName(e.target.value)} className="w-full bg-bg border border-border rounded-xl py-4 pl-12 pr-6 font-bold text-text-main focus:ring-1 focus:ring-primary outline-none transition" />
                 </div>
               </div>
               <div className="space-y-1">
                 <label className="text-[10px] font-black text-text-dim uppercase tracking-widest pl-2">Communication Link</label>
                 <div className="relative">
                   <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-primary" />
                   <input value={email} onChange={e => setEmail(e.target.value)} className="w-full bg-bg border border-border rounded-xl py-4 pl-12 pr-6 font-bold text-text-main focus:ring-1 focus:ring-primary outline-none transition" />
                 </div>
               </div>
               <div className="space-y-1">
                 <label className="text-[10px] font-black text-text-dim uppercase tracking-widest pl-2">Contact Signal</label>
                 <div className="relative">
                   <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-primary" />
                   <input value={phone} onChange={e => setPhone(e.target.value)} className="w-full bg-bg border border-border rounded-xl py-4 pl-12 pr-6 font-bold text-text-main focus:ring-1 focus:ring-primary outline-none transition" />
                 </div>
               </div>
             </div>
          </div>

          <div className="bg-surface p-8 rounded-[2.5rem] shadow-sm border border-border">
             <h3 className="text-xl font-display font-bold mb-4 text-text-main">Core Narrative</h3>
             <textarea 
               value={description} 
               onChange={e => setDescription(e.target.value)}
               placeholder="Write something special about your shop..."
               className="w-full bg-bg border border-border rounded-2xl py-5 px-7 font-medium text-text-main/80 focus:ring-1 focus:ring-primary outline-none min-h-[160px] resize-none leading-relaxed placeholder:text-text-dim/20"
             />
          </div>
        </div>

        {/* Operational Details */}
        <div className="space-y-6">
           <div className="bg-surface p-8 rounded-[2.5rem] shadow-sm border border-border">
             <h3 className="text-xl font-display font-bold mb-6 text-text-main">Execution Logistics</h3>
             <div className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-text-dim uppercase tracking-widest pl-2 flex items-center gap-2">
                    <Clock className="w-3 h-3 text-primary" />
                    Operational Window
                  </label>
                  <input value={hours} onChange={e => setHours(e.target.value)} placeholder="08:00 AM - 10:00 PM" className="w-full bg-bg border border-border rounded-xl py-4 px-6 font-bold text-text-main focus:ring-1 focus:ring-primary outline-none transition" />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-text-dim uppercase tracking-widest pl-2 flex items-center gap-2">
                    <MapPin className="w-3 h-3 text-primary" />
                    Spatial Coordinates
                  </label>
                  <div className="relative">
                     <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-primary" />
                     <input value={address} onChange={e => setAddress(e.target.value)} placeholder="Search location..." className="w-full bg-bg border border-border rounded-xl py-4 pl-12 pr-6 font-bold text-text-main focus:ring-1 focus:ring-primary outline-none transition" />
                  </div>
                </div>
             </div>
             <div className="mt-6 aspect-square bg-bg rounded-3xl relative overflow-hidden border border-border group shadow-inner">
                <div className="absolute inset-0 bg-[url('https://api.mapbox.com/styles/v1/mapbox/dark-v10/static/39.22,-6.78,13/400x400?access_token=pk.placeholder')] bg-cover opacity-50 grayscale group-hover:grayscale-0 transition-all duration-700" />
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
                   <div className="relative">
                      <div className="w-6 h-6 bg-primary/20 rounded-full animate-ping scale-150" />
                      <div className="w-4 h-4 bg-primary rounded-full border-2 border-white absolute inset-0 shadow-[0_0_15px_rgba(37,99,235,0.8)]" />
                   </div>
                </div>
                <div className="absolute inset-0 bg-gradient-to-b from-black/20 to-transparent" />
             </div>
           </div>

           <button 
             onClick={handleSave}
             disabled={saving}
             className="w-full bg-primary text-white py-6 rounded-[2rem] font-bold shadow-2xl shadow-primary/20 flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-95 transition disabled:opacity-50 group border border-white/5"
           >
             {saving ? 'Syncing Profile...' : <><Save className="w-6 h-6 group-hover:rotate-12 transition" /> Persist Metadata</>}
           </button>
        </div>
      </div>
    </div>
  );
}
