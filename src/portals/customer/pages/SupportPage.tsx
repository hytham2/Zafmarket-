import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, MessageSquare, Phone, Globe, HelpCircle, ChevronRight } from 'lucide-react';

export default function SupportPage() {
  const navigate = useNavigate();

  const handleWhatsApp = (number: string) => {
    const text = encodeURIComponent('Hello ZAF MARKET Support, I need help with my application.');
    window.open(`https://wa.me/${number}?text=${text}`, '_blank');
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="bg-white p-6 flex items-center gap-4 border-b border-slate-100 italic sticky top-0 z-20">
        <button onClick={() => navigate(-1)} className="p-2 bg-slate-100 rounded-xl">
          <ArrowLeft className="w-6 h-6" />
        </button>
        <h1 className="text-2xl font-display font-bold">Support</h1>
      </header>

      <div className="flex-1 p-6 space-y-8">
        <div className="text-center py-8 px-4 bg-primary text-white rounded-[3rem] shadow-xl shadow-primary/20">
          <MessageSquare className="w-16 h-16 mx-auto mb-4 text-accent animate-pulse" />
          <h2 className="text-2xl font-display font-bold mb-2">How can we help?</h2>
          <p className="opacity-80 text-sm max-w-xs mx-auto">Expert ZAF support is available 24/7. Connect with us instantly on WhatsApp.</p>
        </div>

        <section className="space-y-4">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest px-4">Instant Support</h3>
          
          <button 
            onClick={() => handleWhatsApp('255774779126')}
            className="w-full bg-white p-6 rounded-[2.5rem] shadow-sm border border-slate-100 flex items-center justify-between group active:scale-95 transition"
          >
            <div className="flex items-center gap-4">
              <div className="bg-green-500 p-3 rounded-2xl text-white shadow-lg shadow-green-100">
                <Phone className="w-6 h-6" />
              </div>
              <div className="text-left">
                <p className="font-bold text-slate-800">Tanzania Support</p>
                <p className="text-slate-400 text-xs">+255 774 779 126</p>
              </div>
            </div>
            <ChevronRight className="w-6 h-6 text-slate-200 group-hover:text-primary transition" />
          </button>

          <button 
            onClick={() => handleWhatsApp('91756736712')}
            className="w-full bg-white p-6 rounded-[2.5rem] shadow-sm border border-slate-100 flex items-center justify-between group active:scale-95 transition"
          >
            <div className="flex items-center gap-4">
              <div className="bg-blue-500 p-3 rounded-2xl text-white shadow-lg shadow-blue-100">
                <Globe className="w-6 h-6" />
              </div>
              <div className="text-left">
                <p className="font-bold text-slate-800">International Support</p>
                <p className="text-slate-400 text-xs">+91 75673 6712</p>
              </div>
            </div>
            <ChevronRight className="w-6 h-6 text-slate-200 group-hover:text-primary transition" />
          </button>
        </section>

        <section className="space-y-4">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest px-4">Self Help</h3>
          <button 
            onClick={() => navigate('/faq')}
            className="w-full bg-white p-6 rounded-[2.5rem] shadow-sm border border-slate-100 flex items-center justify-between active:scale-95 transition"
          >
            <div className="flex items-center gap-4">
              <div className="bg-slate-100 p-3 rounded-2xl text-slate-600">
                <HelpCircle className="w-6 h-6" />
              </div>
              <div className="text-left">
                <p className="font-bold text-slate-800">Browse FAQ</p>
                <p className="text-slate-400 text-xs">Find answers quickly</p>
              </div>
            </div>
            <ChevronRight className="w-6 h-6 text-slate-200" />
          </button>
        </section>
      </div>

      <div className="p-8 text-center bg-white border-t border-slate-100 mt-auto">
         <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mb-1">Company Email</p>
         <p className="text-slate-800 font-bold">support@zafmarket.co.tz</p>
      </div>
    </div>
  );
}
