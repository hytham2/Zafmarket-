import React from 'react';
import { 
  MessageSquare, Phone, Shield, HelpCircle, 
  ChevronRight, ArrowRight, Zap 
} from 'lucide-react';

export default function RiderSupport() {
  const handleWA = () => {
    const text = encodeURIComponent('Hello ZAF Rider Support, I need help with my dispatch.');
    window.open(`https://wa.me/255774779126?text=${text}`, '_blank');
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="bg-primary p-10 rounded-[3rem] text-white shadow-2xl relative overflow-hidden group">
         <Zap className="absolute top-4 right-4 w-12 h-12 text-accent opacity-20 scale-150 group-hover:scale-110 transition duration-1000" />
         <h2 className="text-3xl font-display font-bold mb-2">Dispatcher Hub</h2>
         <p className="opacity-70 text-sm leading-relaxed max-w-[200px]">Connected directly to the mission control center.</p>
      </div>

      <section className="space-y-4">
        <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] px-4 font-display">Fast Lane Support</h3>
        
        <button 
          onClick={handleWA}
          className="w-full bg-white p-6 rounded-[2.5rem] shadow-sm border border-slate-100 flex items-center justify-between group active:scale-95 transition"
        >
          <div className="flex items-center gap-4">
            <div className="bg-green-500 text-white p-3 rounded-2xl shadow-lg shadow-green-100">
              <MessageSquare className="w-6 h-6" />
            </div>
            <div className="text-left">
              <p className="font-bold text-slate-800">WhatsApp Dispatch</p>
              <p className="text-xs text-slate-400">Response in &lt; 2 mins</p>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-slate-200 group-hover:text-primary transition" />
        </button>

        <button 
          className="w-full bg-white p-6 rounded-[2.5rem] shadow-sm border border-slate-100 flex items-center justify-between group active:scale-95 transition"
        >
          <div className="flex items-center gap-4">
            <div className="bg-blue-500 text-white p-3 rounded-2xl shadow-lg shadow-blue-100">
              <Phone className="w-6 h-6" />
            </div>
            <div className="text-left">
              <p className="font-bold text-slate-800">Support Hotline</p>
              <p className="text-xs text-slate-400">Voice support for and emergencies</p>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-slate-200 group-hover:text-primary transition" />
        </button>
      </section>

      <div className="p-8 bg-slate-900 rounded-[2.5rem] text-white">
         <div className="flex items-center gap-3 mb-4">
            <Shield className="w-6 h-6 text-accent" />
            <span className="font-display font-bold">Rider Safety Guideline</span>
         </div>
         <p className="text-xs text-white/50 leading-loose">
           Always verify the customer's identity before handing over the food. If you feel unsafe, park in a lit area and contact Dispatch immediately.
         </p>
         <button className="flex items-center gap-2 mt-6 text-accent text-sm font-bold border-b border-accent/20 pb-1">
           Read Full Policy <ArrowRight className="w-4 h-4" />
         </button>
      </div>
    </div>
  );
}
