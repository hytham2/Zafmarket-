import React, { useState, useEffect } from 'react';
import { 
  Settings, Phone, Mail, MessageSquare, HelpCircle, 
  Save, AlertCircle, Trash2, Plus, Zap, Heart, Shield, Terminal 
} from 'lucide-react';
import { doc, getDoc, updateDoc, setDoc } from 'firebase/firestore';
import { db } from '../../../lib/firebase';
import { cn } from '../../../lib/utils';

export default function PlatformSettings() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  // Settings State
  const [supportTanzania, setSupportTanzania] = useState('+255774779126');
  const [supportInternational, setSupportInternational] = useState('+91756736712');
  const [companyEmail, setCompanyEmail] = useState('support@zafmarket.co.tz');
  const [tagline, setTagline] = useState('ZAF It.');
  const [commission, setCommission] = useState('5');

  useEffect(() => {
    const fetchSettings = async () => {
      const snap = await getDoc(doc(db, 'settings', 'global'));
      if (snap.exists()) {
        const data = snap.data();
        setSupportTanzania(data.supportWhatsAppTanzania || '+255774779126');
        setSupportInternational(data.supportWhatsAppInternational || '+91756736712');
        setCompanyEmail(data.companyEmail || 'support@zafmarket.co.tz');
        setTagline(data.tagline || 'ZAF It.');
        setCommission(data.commissionRate?.toString() || '5');
      }
      setLoading(false);
    };
    fetchSettings();
  }, []);

   const handleSave = async () => {
    setSaving(true);
    await setDoc(doc(db, 'settings', 'global'), {
      supportWhatsAppTanzania: supportTanzania,
      supportWhatsAppInternational: supportInternational,
      companyEmail,
      tagline,
      commissionRate: Number(commission),
      updatedAt: new Date()
    });
    setSaving(false);
    alert('Platform settings updated successfully!');
  };

  return (
    <div className="max-w-5xl space-y-10 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-surface p-10 rounded-[3rem] shadow-2xl relative overflow-hidden border border-border gap-6">
         <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-3xl opacity-50" />
         <div className="relative z-10">
            <h1 className="text-4xl font-display font-bold mb-2 tracking-tight text-text-main">Platform Core</h1>
            <p className="text-text-dim font-medium">Configure global mission constants and contact nodes.</p>
         </div>
         <div className="relative z-10 flex gap-4">
            <a 
              href="/admin/security"
              className="bg-bg text-text-main px-8 py-4 rounded-2xl font-bold flex items-center gap-2 hover:bg-surface transition border border-border shadow-xl shadow-black/5"
            >
              <Shield className="w-5 h-5 text-accent" />
              Security
            </a>
            <button 
              onClick={handleSave}
              disabled={saving}
              className="bg-accent text-white px-8 py-4 rounded-2xl font-bold flex items-center gap-2 hover:scale-105 active:scale-95 transition shadow-xl shadow-accent/20"
            >
              {saving ? 'Saving...' : <><Save className="w-6 h-6" /> Deploy Changes</>}
            </button>
         </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Contact Settings */}
        <section className="bg-surface p-10 rounded-[3rem] shadow-sm border border-border flex flex-col gap-6">
           <div className="flex items-center gap-3 mb-4">
              <Phone className="w-6 h-6 text-primary" />
              <h3 className="text-xl font-display font-bold text-text-main">Contact Configuration</h3>
           </div>
           
           <div className="space-y-4">
              <div className="space-y-1">
                 <label className="text-[10px] font-bold text-text-dim uppercase tracking-widest pl-4">WhatsApp (Tanzania)</label>
                 <div className="relative">
                   <MessageSquare className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-green-500" />
                   <input value={supportTanzania} onChange={e => setSupportTanzania(e.target.value)} className="w-full bg-bg border border-border rounded-xl py-4 pl-12 pr-6 font-bold text-text-main focus:ring-1 focus:ring-primary outline-none transition" />
                 </div>
              </div>
              <div className="space-y-1">
                 <label className="text-[10px] font-bold text-text-dim uppercase tracking-widest pl-4">WhatsApp (International)</label>
                 <div className="relative">
                   <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-blue-500" />
                   <input value={supportInternational} onChange={e => setSupportInternational(e.target.value)} className="w-full bg-bg border border-border rounded-xl py-4 pl-12 pr-6 font-bold text-text-main focus:ring-1 focus:ring-primary outline-none transition" />
                 </div>
              </div>
              <div className="space-y-1">
                 <label className="text-[10px] font-bold text-text-dim uppercase tracking-widest pl-4">Public Platform Email</label>
                 <div className="relative">
                   <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-primary" />
                   <input value={companyEmail} onChange={e => setCompanyEmail(e.target.value)} className="w-full bg-bg border border-border rounded-xl py-4 pl-12 pr-6 font-bold text-text-main focus:ring-1 focus:ring-primary outline-none transition" />
                 </div>
              </div>
           </div>
        </section>

        {/* Branding & Rates */}
        <section className="bg-surface p-10 rounded-[3rem] shadow-sm border border-border flex flex-col gap-6">
           <div className="flex items-center gap-3 mb-4">
              <Zap className="w-6 h-6 text-accent" />
              <h3 className="text-xl font-display font-bold">Branding & Logic</h3>
           </div>

           <div className="space-y-4">
              <div className="space-y-1">
                 <label className="text-[10px] font-bold text-text-dim uppercase tracking-widest pl-4">Platform Tagline</label>
                 <div className="relative">
                   <Heart className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-red-400" />
                   <input value={tagline} onChange={e => setTagline(e.target.value)} className="w-full bg-bg border border-border rounded-xl py-4 pl-12 pr-6 font-bold text-text-main focus:ring-1 focus:ring-primary outline-none transition" />
                 </div>
              </div>
              <div className="space-y-1">
                 <label className="text-[10px] font-bold text-text-dim uppercase tracking-widest pl-4">Global Commission Rate (%)</label>
                 <div className="relative">
                   <Zap className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-accent" />
                   <input 
                     type="number" 
                     value={commission} 
                     onChange={e => setCommission(e.target.value)} 
                     className="w-full bg-slate-50 rounded-2xl py-4 pl-12 pr-6 font-bold text-slate-800 focus:ring-2 focus:ring-primary outline-none" 
                   />
                 </div>
                 <p className="text-[9px] text-text-dim/40 font-bold px-4 mt-1">Note: This affects all vendor payouts platform-wide.</p>
              </div>
           </div>

           <div className="p-6 bg-primary/10 rounded-[2rem] border border-primary/20 mt-2">
              <div className="flex items-center gap-3 mb-2">
                 <Shield className="w-5 h-5 text-primary" />
                 <span className="text-xs font-bold text-primary italic uppercase tracking-widest">Admin Security Note</span>
              </div>
              <p className="text-[10px] text-primary/70 leading-relaxed font-medium">
                 Use the Admin Profile section in the sidebar to change your access credentials. Changing platform core values affects all user apps globally.
              </p>
           </div>
        </section>
      </div>

      {/* FAQ Management Placeholder */}
      <section className="bg-surface p-10 rounded-[3rem] shadow-sm border border-border italic">
         <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3 font-display font-bold">
               <HelpCircle className="w-6 h-6 text-text-main" />
               <h3 className="text-xl text-text-main">Content Library (FAQ)</h3>
            </div>
            <button className="bg-bg p-3 rounded-2xl hover:bg-white/5 transition border border-border">
               <Plus className="w-5 h-5 text-text-dim" />
            </button>
         </div>
         <div className="space-y-3">
            {[1,2,3].map(i => (
              <div key={i} className="p-5 bg-bg rounded-2xl border border-border flex items-center justify-between">
                <span className="text-sm font-bold text-text-dim italic">Dynamic Question Node #{i}</span>
                <div className="flex gap-2">
                   <div className="w-8 h-8 rounded-lg bg-surface border border-border flex items-center justify-center text-text-dim/40">
                      <Terminal className="w-4 h-4" />
                   </div>
                </div>
              </div>
            ))}
         </div>
      </section>
    </div>
  );
}
