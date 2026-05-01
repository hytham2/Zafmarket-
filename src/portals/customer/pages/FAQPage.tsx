import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ChevronDown, ChevronUp } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../../../lib/utils';

const initialFaqs = [
  { q: "How to place an order?", a: "To place an order, browse the vendor list on the home screen, select a vendor, add items to your cart, and proceed to checkout where you'll pick an address and payment method." },
  { q: "How does payment work?", a: "We support Tanzania's popular mobile money services like M-Pesa, Tigo Pesa, and Airtel Money via USSD or STK Push, along with Cash on Delivery." },
  { q: "How to track my order?", a: "Once an order is placed, you'll be redirected to the Order Tracker page where you can see the live status from 'Pending' to 'Delivered'." },
  { q: "How to become a vendor?", a: "Sign up via the Auth screen and select 'Vendor' as your role. You'll need to upload your business license and shop details for approval." },
  { q: "How to become a rider?", a: "Sign up via the Auth screen and select 'Rider' as your role. You'll need to upload your ID (NIDA) and vehicle information." },
  { q: "What if my order is late?", a: "If your order is taking longer than expected, use the WhatsApp Support button on the order tracker to contact our 24/7 support team." },
  { q: "How to cancel an order?", a: "Orders can be cancelled from the Order Tracker screen as long as the vendor hasn't accepted it yet. After acceptance, please contact support." },
  { q: "Payment failed, what to do?", a: "If a mobile money payment fails, ensure you have sufficient balance and didn't miss the STK push. If help is needed, contact support instantly." },
];

export default function FAQPage() {
  const navigate = useNavigate();
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="bg-white p-6 flex items-center gap-4 border-b border-slate-100 sticky top-0 z-20">
        <button onClick={() => navigate(-1)} className="p-2 bg-slate-100 rounded-xl">
          <ArrowLeft className="w-6 h-6" />
        </button>
        <h1 className="text-2xl font-display font-bold">Frequently Asked</h1>
      </header>

      <div className="flex-1 p-6 space-y-4">
        <div className="bg-primary/5 p-6 rounded-3xl border border-primary/10 mb-8">
          <p className="text-primary font-bold text-center">Most questions are answered below. For specific order issues, use personal support.</p>
        </div>

        {initialFaqs.map((faq, idx) => (
          <div 
            key={idx} 
            className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden transition-all"
          >
            <button 
              onClick={() => setOpenIndex(openIndex === idx ? null : idx)}
              className="w-full p-5 flex items-center justify-between text-left"
            >
              <span className="font-bold text-slate-800 pr-4">{idx + 1}. {faq.q}</span>
              {openIndex === idx ? <ChevronUp className="w-5 h-5 text-primary" /> : <ChevronDown className="w-5 h-5 text-slate-300" />}
            </button>
            <AnimatePresence>
              {openIndex === idx && (
                <motion.div 
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="px-5 pb-5 pt-1"
                >
                  <p className="text-slate-500 text-sm leading-relaxed border-t border-slate-50 pt-4">
                    {faq.a}
                  </p>
                  <div className="mt-4 flex gap-4">
                    <button className="text-[10px] font-bold text-primary uppercase tracking-widest bg-primary/5 px-2 py-1 rounded">English</button>
                    <button className="text-[10px] font-bold text-slate-400 uppercase tracking-widest bg-slate-50 px-2 py-1 rounded italic">Swahili (Coming soon)</button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
      </div>

      <div className="p-8 text-center bg-white border-t border-slate-100 mt-8">
        <button 
          onClick={() => navigate('/support')}
          className="text-primary font-bold flex items-center justify-center gap-2"
        >
          Still have questions? Chat with us
        </button>
      </div>
    </div>
  );
}
