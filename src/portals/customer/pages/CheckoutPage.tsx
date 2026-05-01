import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, MapPin, CreditCard, Phone, Check, ChevronRight } from 'lucide-react';
import { motion } from 'motion/react';
import { useCart } from '../../../contexts/CartContext';
import { useAuth } from '../../../contexts/AuthContext';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../../../lib/firebase';
import { cn } from '../../../lib/utils';

type PaymentMethod = 'MPESA' | 'TIGO' | 'AIRTEL' | 'COD';

export default function CheckoutPage() {
  const { cart, subtotal, deliveryFee, commission, total, clearCart } = useCart();
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('MPESA');
  const [loading, setLoading] = useState(false);
  const [address, setAddress] = useState('Sinza Street, Dar es Salaam');

  const handlePlaceOrder = async () => {
    if (!user || !profile) return;
    setLoading(true);
    try {
      const orderData = {
        customerId: user.uid,
        customerName: profile.fullName,
        customerPhone: profile.phone,
        vendorId: cart[0].vendorId,
        vendorName: cart[0].vendorId === 'angiesnack-sinza' ? 'Angiesnack' : 'Vendor',
        items: cart,
        status: 'pending',
        subtotal,
        deliveryFee,
        commission,
        total,
        paymentMethod,
        deliveryAddress: {
          lat: -6.78,
          lng: 39.22,
          address: address
        },
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      const docRef = await addDoc(collection(db, 'orders'), orderData);
      clearCart();
      navigate(`/order/${docRef.id}`);
    } catch (error) {
      console.error(error);
      alert('Order failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="bg-white p-6 flex items-center gap-4 border-b border-slate-100 sticky top-0 z-20">
        <button onClick={() => navigate(-1)} className="p-2 bg-slate-100 rounded-xl">
          <ArrowLeft className="w-6 h-6" />
        </button>
        <h1 className="text-2xl font-display font-bold">Checkout</h1>
      </header>

      <div className="flex-1 p-6 space-y-6">
        {/* Address Picker Section */}
        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-xs font-bold text-slate-400 uppercase tracking-widest px-2">Delivery Address</h2>
            <button className="text-primary text-xs font-bold px-2 py-1 bg-primary/5 rounded-lg">Change</button>
          </div>
          <div className="bg-white p-5 rounded-3xl shadow-sm border border-slate-100 flex items-start gap-4">
            <div className="bg-primary/10 p-3 rounded-2xl">
              <MapPin className="w-6 h-6 text-primary" />
            </div>
            <div className="flex-1">
              <p className="font-bold text-slate-800">{address}</p>
              <p className="text-slate-400 text-sm mt-1">Dar es Salaam, Tanzania</p>
            </div>
          </div>
          {/* Map Preview Placeholder */}
          <div className="mt-4 h-40 bg-slate-200 rounded-3xl overflow-hidden border border-slate-100 shadow-inner relative group">
            <div className="absolute inset-0 bg-[url('https://api.mapbox.com/styles/v1/mapbox/light-v10/static/39.22,-6.78,13/800x400?access_token=pk.placeholder')] bg-cover bg-center" />
            <div className="absolute inset-0 bg-black/5" />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
              <div className="w-8 h-8 bg-primary rounded-full border-4 border-white shadow-lg animate-pulse" />
            </div>
          </div>
        </section>

        {/* Payment Methods */}
        <section>
          <h2 className="text-xs font-bold text-slate-400 uppercase tracking-widest px-2 mb-3">Payment Method</h2>
          <div className="grid grid-cols-1 gap-3">
            {[
              { id: 'MPESA', label: 'M-Pesa STK Push', icon: '📱', color: 'bg-green-500' },
              { id: 'TIGO', label: 'Tigo Pesa', icon: '🌊', color: 'bg-blue-600' },
              { id: 'AIRTEL', label: 'Airtel Money', icon: '🔴', color: 'bg-red-600' },
              { id: 'COD', label: 'Cash on Delivery', icon: '💵', color: 'bg-slate-400' },
            ].map((method) => (
              <button
                key={method.id}
                onClick={() => setPaymentMethod(method.id as PaymentMethod)}
                className={cn(
                  "p-5 rounded-3xl flex items-center justify-between border-2 transition",
                  paymentMethod === method.id 
                    ? "border-primary bg-primary/5 shadow-md" 
                    : "border-white bg-white shadow-sm"
                )}
              >
                <div className="flex items-center gap-4">
                  <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center text-xl shadow-lg", method.color)}>
                    {method.icon}
                  </div>
                  <div className="text-left">
                    <span className="font-bold text-slate-800 block">{method.label}</span>
                    <span className="text-slate-400 text-xs font-medium">Safe & Secure</span>
                  </div>
                </div>
                {paymentMethod === method.id ? (
                  <div className="bg-primary text-white p-1 rounded-full">
                    <Check className="w-4 h-4" />
                  </div>
                ) : (
                  <div className="w-6 h-6 border-2 border-slate-100 rounded-full" />
                )}
              </button>
            ))}
          </div>
        </section>

        {/* Order Details Brief */}
        <section className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
           <div className="flex justify-between items-center pb-4 border-b border-slate-50 mb-4">
             <span className="font-bold text-slate-800">Final Total</span>
             <span className="text-2xl font-display font-bold text-primary">TZS {total.toLocaleString()}</span>
           </div>
           <p className="text-[10px] text-slate-400 font-medium leading-relaxed">
             By placing this order, you agree to ZAF MARKET's Terms of Service and Privacy Policy. All payments are encrypted.
           </p>
        </section>
      </div>

      {/* Place Order CTA */}
      <div className="p-6 bg-white border-t border-slate-100 pb-24">
        <button
          disabled={loading}
          onClick={handlePlaceOrder}
          className="w-full bg-primary text-white py-5 rounded-2xl font-bold text-lg shadow-xl shadow-primary/20 flex items-center justify-center gap-3 transition active:scale-95 disabled:opacity-50"
        >
          {loading ? "Processing..." : `Place Order • TZS ${total.toLocaleString()}`}
          {!loading && <ChevronRight className="w-6 h-6" />}
        </button>
      </div>
    </div>
  );
}
