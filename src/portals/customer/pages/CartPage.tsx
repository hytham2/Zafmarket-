import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Trash2, Plus, Minus, ShoppingBag, Receipt, MapPin } from 'lucide-react';
import { motion } from 'motion/react';
import { useCart } from '../../../contexts/CartContext';
import { cn } from '../../../lib/utils';

export default function CartPage() {
  const { cart, updateQuantity, removeFromCart, subtotal, deliveryFee, commission, total } = useCart();
  const navigate = useNavigate();

  if (cart.length === 0) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-8 text-center bg-white">
        <div className="w-48 h-48 bg-slate-50 rounded-full flex items-center justify-center mb-8">
          <ShoppingBag className="w-20 h-20 text-slate-300" />
        </div>
        <h1 className="text-2xl font-display font-bold mb-2">Your cart is empty</h1>
        <p className="text-slate-500 mb-8 max-w-xs">Look around and see what's delicious in Dar es Salaam today.</p>
        <button 
          onClick={() => navigate('/')}
          className="bg-primary text-white py-4 px-12 rounded-2xl font-bold shadow-lg shadow-primary/20 hover:scale-105 active:scale-95 transition"
        >
          Explore Vendors
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Header */}
      <header className="bg-white p-6 flex items-center gap-4 border-b border-slate-100 sticky top-0 z-20">
        <button 
          onClick={() => navigate(-1)}
          className="p-2 bg-slate-100 rounded-xl hover:bg-white hover:shadow transition"
        >
          <ArrowLeft className="w-6 h-6" />
        </button>
        <h1 className="text-2xl font-display font-bold">Your Cart</h1>
      </header>

      {/* Cart Items */}
      <div className="flex-1 p-4 flex flex-col gap-4">
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 italic text-slate-400 text-sm mb-2">
          Ordering from <span className="text-primary font-bold">{cart[0].vendorId === 'angiesnack-sinza' ? 'Angiesnack' : 'Vendor'}</span>
        </div>

        {cart.map((item) => (
          <motion.div 
            layout
            key={item.id} 
            className="bg-white rounded-3xl p-4 shadow-sm border border-slate-100 flex gap-4 items-center"
          >
            <div className="w-16 h-16 bg-slate-50 rounded-2xl overflow-hidden shrink-0">
              {item.photoUrl ? (
                <img src={item.photoUrl} className="w-full h-full object-cover" alt={item.name} />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <ShoppingBag className="w-6 h-6 text-slate-300" />
                </div>
              )}
            </div>
            
            <div className="flex-1">
              <h3 className="font-bold text-slate-800">{item.name}</h3>
              <p className="text-slate-400 text-sm">TZS {item.price.toLocaleString()}</p>
            </div>

            <div className="flex items-center gap-3 bg-slate-50 rounded-2xl p-1 px-2 border border-slate-100">
              <button 
                onClick={() => updateQuantity(item.id, -1)}
                className={cn(
                  "p-1 rounded-lg transition",
                  item.quantity === 1 ? "text-red-500 hover:bg-red-50" : "text-slate-600 hover:bg-white"
                )}
              >
                {item.quantity === 1 ? <Trash2 className="w-4 h-4" /> : <Minus className="w-4 h-4" />}
              </button>
              <span className="font-bold text-slate-800 text-sm min-w-[20px] text-center">{item.quantity}</span>
              <button 
                onClick={() => updateQuantity(item.id, 1)}
                className="p-1 rounded-lg text-slate-600 hover:bg-white transition"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Bill Details */}
      <div className="bg-white rounded-t-[3rem] p-8 shadow-[0_-10px_40px_rgba(0,0,0,0.05)] border-t border-slate-100">
        <div className="flex items-center gap-2 mb-6">
          <Receipt className="w-5 h-5 text-primary" />
          <h2 className="text-xl font-display font-bold tracking-tight">Order Summary</h2>
        </div>

        <div className="space-y-3 mb-8">
          <div className="flex justify-between items-center text-slate-500 font-medium">
            <span>Subtotal</span>
            <span>TZS {subtotal.toLocaleString()}</span>
          </div>
          <div className="flex justify-between items-center text-slate-500 font-medium pb-3 border-b border-slate-50">
            <span>Delivery Fee</span>
            <span className="text-primary">+ TZS {deliveryFee.toLocaleString()}</span>
          </div>
          <div className="bg-primary/5 p-3 rounded-xl border border-primary/10 flex items-start gap-3">
             <div className="bg-primary text-white p-1 rounded-md">
               <Info className="w-3 h-3" />
             </div>
             <p className="text-[10px] leading-relaxed font-bold text-primary/70 uppercase tracking-wider">
               A 5% ZAF service commission is already included in vendor pricing. Total transparency.
             </p>
          </div>
          <div className="flex justify-between items-center pt-2">
            <span className="text-xl font-display font-bold">Total Amount</span>
            <span className="text-2xl font-display font-bold text-primary">TZS {total.toLocaleString()}</span>
          </div>
        </div>

        <button 
          onClick={() => navigate('/checkout')}
          className="w-full bg-primary text-white py-4 rounded-2xl font-bold flex justify-center items-center gap-3 shadow-xl shadow-primary/20 hover:-translate-y-1 active:scale-95 transition"
        >
          Continue to Checkout
          <ArrowLeft className="w-5 h-5 rotate-180" />
        </button>
      </div>
    </div>
  );
}

const Info = ({ className }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);
