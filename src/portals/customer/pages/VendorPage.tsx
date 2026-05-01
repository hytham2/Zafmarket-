import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Star, Clock, Info, Plus, Minus, ShoppingBag } from 'lucide-react';
import { motion } from 'motion/react';
import { doc, getDoc, collection, getDocs, query, orderBy } from 'firebase/firestore';
import { db } from '../../../lib/firebase';
import { VendorProfile, MenuItem } from '../../../types';
import { useCart } from '../../../contexts/CartContext';
import { cn } from '../../../lib/utils';

export default function VendorPage() {
  const { vendorId } = useParams();
  const navigate = useNavigate();
  const { cart, addToCart, updateQuantity } = useCart();
  const [vendor, setVendor] = useState<VendorProfile | null>(null);
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      if (!vendorId) return;
      
      const vendorDoc = await getDoc(doc(db, 'vendors', vendorId));
      if (vendorDoc.exists()) {
        setVendor({ id: vendorDoc.id, ...vendorDoc.data() } as VendorProfile);
      } else if (vendorId === 'angiesnack-sinza') {
        setVendor({
          id: 'angiesnack-sinza',
          shopName: 'Angiesnack',
          ownerName: 'Angie',
          email: 'angiesnack@zafmarket.co.tz',
          phone: '0700000000',
          rating: 4.8,
          walletBalance: 0,
          approved: true,
          category: 'Shawarma',
          description: 'The best shawarma and chips in Sinza!',
          location: { lat: -6.78, lng: 39.22, address: 'Sinza, Dar es Salaam' }
        });
      }

      const menuSnap = await getDocs(query(collection(db, `vendors/${vendorId}/menu`), orderBy('name')));
      const menuData = menuSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as MenuItem));
      
      if (menuData.length === 0 && vendorId === 'angiesnack-sinza') {
        const angieMenu: MenuItem[] = [
          { id: '1', vendorId, name: 'Shawarma Beef', price: 12000, description: 'Spiced beef in pita bread', photoUrl: '', outOfStock: false, category: 'Shawarma' },
          { id: '2', vendorId, name: 'Shawarma Chicken', price: 12000, description: 'Spiced chicken in pita bread', photoUrl: '', outOfStock: false, category: 'Shawarma' },
          { id: '3', vendorId, name: 'Chips Plain', price: 5000, description: 'Golden fried potato chips', photoUrl: '', outOfStock: false, category: 'Chips' },
          { id: '4', vendorId, name: 'Chips Masala', price: 6000, description: 'Chips with masala sauce', photoUrl: '', outOfStock: false, category: 'Chips' },
          { id: '5', vendorId, name: 'Chips Kuku', price: 10000, description: 'Chips with fried chicken', photoUrl: '', outOfStock: false, category: 'Chips' },
          { id: '6', vendorId, name: 'Mshkaki 1 stick', price: 2000, description: 'Grilled meat skewer', photoUrl: '', outOfStock: false, category: 'Mshkaki' },
          { id: '7', vendorId, name: 'Mshkaki 3 sticks', price: 5000, description: 'Three grilled meat skewers', photoUrl: '', outOfStock: false, category: 'Mshkaki' },
          { id: '8', vendorId, name: 'Samosa 1pc', price: 1000, description: 'Crispy pastry with meat/veg', photoUrl: '', outOfStock: false, category: 'Snacks' },
          { id: '9', vendorId, name: 'Samosa 3pcs', price: 2500, description: 'Three crispy pastries', photoUrl: '', outOfStock: false, category: 'Snacks' },
          { id: '10', vendorId, name: 'Kachori 1pc', price: 1500, description: 'Spicy potato ball', photoUrl: '', outOfStock: false, category: 'Snacks' },
          { id: '11', vendorId, name: 'Juice Fresh Passion', price: 3000, description: 'Fresh passion fruit juice', photoUrl: '', outOfStock: false, category: 'Drinks' },
          { id: '12', vendorId, name: 'Juice Fresh Mango', price: 3000, description: 'Fresh mango juice', photoUrl: '', outOfStock: false, category: 'Drinks' },
          { id: '13', vendorId, name: 'Soda 300ml', price: 1000, description: 'Chilled soda bottle', photoUrl: '', outOfStock: false, category: 'Drinks' },
          { id: '14', vendorId, name: 'Water 500ml', price: 1000, description: 'Mineral water', photoUrl: '', outOfStock: false, category: 'Drinks' },
          { id: '15', vendorId, name: 'Burger Beef', price: 8000, description: 'Beef patty with veggies', photoUrl: '', outOfStock: false, category: 'Burgers' },
          { id: '16', vendorId, name: 'Burger Chicken', price: 8000, description: 'Chicken patty with veggies', photoUrl: '', outOfStock: false, category: 'Burgers' },
          { id: '17', vendorId, name: 'Pizza Slice', price: 4000, description: 'A single slice of pizza', photoUrl: '', outOfStock: false, category: 'Pizza' },
          { id: '18', vendorId, name: 'Pizza Medium', price: 15000, description: 'Medium sized pizza', photoUrl: '', outOfStock: false, category: 'Pizza' },
          { id: '19', vendorId, name: 'Ugali Nyama', price: 7000, description: 'Traditional ugali with beef stew', photoUrl: '', outOfStock: false, category: 'Local' },
          { id: '20', vendorId, name: 'Wali Maharage', price: 5000, description: 'Rice with beans', photoUrl: '', outOfStock: false, category: 'Local' },
        ];
        setMenu(angieMenu);
      } else {
        setMenu(menuData);
      }
      setLoading(false);
    };
    fetchData();
  }, [vendorId]);

  if (loading) return (
    <div className="h-screen flex items-center justify-center">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
    </div>
  );

  if (!vendor) return <div className="p-10 text-center">Vendor not found</div>;

  return (
    <div className="flex flex-col">
      {/* Header Image */}
      <div className="relative h-64 bg-slate-200">
        <img 
          src={vendor.bannerUrl || 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=1000&q=80'} 
          className="w-full h-full object-cover"
          alt={vendor.shopName}
        />
        <button 
          onClick={() => navigate(-1)}
          className="absolute top-4 left-4 bg-white p-2 rounded-full shadow-lg"
        >
          <ArrowLeft className="w-6 h-6 text-slate-800" />
        </button>
      </div>

      {/* Shop Info */}
      <div className="bg-white rounded-t-[3rem] -mt-12 p-8 relative z-10 shadow-xl">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h1 className="text-3xl font-display font-bold mb-1">{vendor.shopName}</h1>
            <p className="text-slate-500 font-medium">{vendor.category} • {vendor.location?.address}</p>
          </div>
          <div className="bg-primary text-white p-3 rounded-2xl flex flex-col items-center">
            <span className="text-lg font-bold">{vendor.rating.toFixed(1)}</span>
            <Star className="w-3 h-3 fill-white" />
          </div>
        </div>

        <div className="flex gap-6 mb-8 mt-2 overflow-x-auto pb-2 scrollbar-hide">
          <div className="flex items-center gap-2 text-slate-600 bg-slate-50 px-4 py-2 rounded-xl border border-slate-100 whitespace-nowrap">
            <Clock className="w-4 h-4 text-primary" />
            <span className="text-sm font-bold">20-30 min</span>
          </div>
          <div className="flex items-center gap-2 text-slate-600 bg-slate-50 px-4 py-2 rounded-xl border border-slate-100 whitespace-nowrap">
            <ShoppingBag className="w-4 h-4 text-accent" />
            <span className="text-sm font-bold">TZS 2,500 delivery</span>
          </div>
          <div className="flex items-center gap-2 text-slate-600 bg-slate-50 px-4 py-2 rounded-xl border border-slate-100 whitespace-nowrap">
            <Info className="w-4 h-4 text-blue-400" />
            <span className="text-sm font-bold">Info</span>
          </div>
        </div>

        <hr className="border-slate-100 mb-8" />

        {/* Menu Sections */}
        <div className="flex flex-col gap-8">
          <h2 className="text-xl font-display font-bold">Full Menu</h2>
          <div className="grid grid-cols-1 gap-6">
            {menu.map((item) => {
              const cartItem = cart.find(i => i.id === item.id);
              return (
                <div key={item.id} className="flex gap-4 items-center border-b border-slate-50 pb-6">
                  <div className="flex-1">
                    <h3 className="font-bold text-lg mb-1">{item.name}</h3>
                    <p className="text-slate-400 text-sm mb-3 line-clamp-2">{item.description}</p>
                    <div className="flex items-center justify-between">
                      <span className="text-primary font-bold text-lg">TZS {item.price.toLocaleString()}</span>
                      
                      {cartItem ? (
                        <div className="flex items-center gap-3 bg-primary/10 rounded-full p-1 border border-primary/20">
                          <button 
                            onClick={() => updateQuantity(item.id, -1)}
                            className="bg-white text-primary p-1 rounded-full shadow-sm"
                          >
                            <Minus className="w-4 h-4" />
                          </button>
                          <span className="font-bold text-primary min-w-[20px] text-center">{cartItem.quantity}</span>
                          <button 
                            onClick={() => updateQuantity(item.id, 1)}
                            className="bg-primary text-white p-1 rounded-full shadow-sm"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>
                      ) : (
                        <button 
                          onClick={() => addToCart(item)}
                          className="bg-slate-100 text-slate-800 p-2 rounded-full hover:bg-primary hover:text-white transition shadow-sm active:scale-90"
                        >
                          <Plus className="w-6 h-6" />
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="w-24 h-24 rounded-2xl overflow-hidden bg-slate-100 shrink-0 border border-slate-100 shadow-sm">
                    {item.photoUrl ? (
                      <img src={item.photoUrl} className="w-full h-full object-cover" alt={item.name} />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-slate-200">
                        <ShoppingBag className="w-8 h-8 text-slate-400" />
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Floating Cart Button (if cart has items from THIS vendor) */}
      {cart.length > 0 && (
        <motion.div 
          initial={{ y: 100 }}
          animate={{ y: 0 }}
          className="fixed bottom-24 left-0 right-0 px-4 z-40"
        >
          <button 
            onClick={() => navigate('/cart')}
            className="w-full bg-primary text-white py-4 px-6 rounded-2xl shadow-xl flex justify-between items-center group active:scale-95 transition"
          >
            <div className="flex items-center gap-3">
              <div className="bg-white/20 px-2 py-1 rounded-lg text-sm font-bold">
                {cart.reduce((acc, i) => acc + i.quantity, 0)}
              </div>
              <span className="font-bold">View your cart</span>
            </div>
            <span className="font-display font-bold text-lg">
              TZS {cart.reduce((acc, i) => acc + (i.price * i.quantity), 0).toLocaleString()}
            </span>
          </button>
        </motion.div>
      )}
    </div>
  );
}
