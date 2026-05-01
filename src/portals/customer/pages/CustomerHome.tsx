import React, { useState, useEffect } from 'react';
import { Search, MapPin, ChevronRight, Star } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { collection, query, where, getDocs, limit } from 'firebase/firestore';
import { db } from '../../../lib/firebase';
import { VendorProfile } from '../../../types';
import { cn } from '../../../lib/utils';

const categories = [
  { id: 'chips', label: 'Chips', icon: '🍟' },
  { id: 'shawarma', label: 'Shawarma', icon: '🌯' },
  { id: 'drinks', label: 'Drinks', icon: '🥤' },
  { id: 'ugali', label: 'Ugali', icon: '🍲' },
  { id: 'pizza', label: 'Pizza', icon: '🍕' },
  { id: 'local', label: 'Local', icon: '🍱' },
  { id: 'fast', label: 'Fast Food', icon: '🍔' },
];

export default function CustomerHome() {
  const [banners, setBanners] = useState([
    { id: 1, image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=1000&q=80', title: 'Delicious Deals' },
    { id: 2, image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=1000&q=80', title: 'Pizza Night' },
    { id: 3, image: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=1000&q=80', title: 'Street Food King' },
  ]);
  const [currentBanner, setCurrentBanner] = useState(0);
  const [vendors, setVendors] = useState<VendorProfile[]>([]);
  const [search, setSearch] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentBanner(prev => (prev + 1) % banners.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [banners.length]);

  useEffect(() => {
    const fetchVendors = async () => {
      const q = query(collection(db, 'vendors'), limit(10));
      const snap = await getDocs(q);
      const data = snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as VendorProfile));
      
      // If no vendors, Add Angiesnack placeholder if needed or just use dummy for now
      if (data.length === 0) {
        setVendors([
          {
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
          }
        ]);
      } else {
        setVendors(data);
      }
    };
    fetchVendors();
  }, []);

  return (
    <div className="flex flex-col gap-6 p-4">
      {/* Header */}
      <header className="flex justify-between items-center">
        <div>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Delivering to</p>
          <div className="flex items-center gap-1 text-primary font-bold">
            <MapPin className="w-4 h-4" />
            <span>Sinza, Dar es Salaam</span>
          </div>
        </div>
        <div className="w-10 h-10 bg-white rounded-full shadow-sm flex items-center justify-center">
          🔔
        </div>
      </header>

      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
        <input 
          type="text" 
          placeholder="Search for food or vendors..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-white border-none rounded-2xl py-4 pl-12 pr-4 shadow-sm focus:ring-2 focus:ring-primary outline-none transition"
        />
      </div>

      {/* Banner Carousel */}
      <div className="relative h-44 rounded-3xl overflow-hidden shadow-lg">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentBanner}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="absolute inset-0"
          >
            <img 
              src={banners[currentBanner].image} 
              alt={banners[currentBanner].title}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex flex-col justify-end p-6">
              <h3 className="text-white text-xl font-display font-bold">{banners[currentBanner].title}</h3>
              <p className="text-white/80 text-sm">Order now and get fast delivery</p>
            </div>
          </motion.div>
        </AnimatePresence>
        {/* Indicators */}
        <div className="absolute bottom-4 right-6 flex gap-1.5">
          {banners.map((_, i) => (
            <div 
              key={i} 
              className={cn(
                "w-2 h-2 rounded-full transition-all",
                currentBanner === i ? "bg-accent w-6" : "bg-white/40"
              )} 
            />
          ))}
        </div>
      </div>

      {/* Categories */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-display font-bold">Categories</h2>
          <button className="text-primary text-sm font-bold flex items-center">
            See All <ChevronRight className="w-4 h-4" />
          </button>
        </div>
        <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
          {categories.map((cat) => (
            <button 
              key={cat.id}
              className="flex flex-col items-center gap-2 min-w-[70px]"
            >
              <div className="w-16 h-16 bg-white rounded-2xl shadow-sm flex items-center justify-center text-2xl">
                {cat.icon}
              </div>
              <span className="text-xs font-bold text-slate-600 uppercase tracking-tighter">{cat.label}</span>
            </button>
          ))}
        </div>
      </section>

      {/* Vendors Grid */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-display font-bold">Popular Vendors</h2>
          <button className="text-primary text-sm font-bold flex items-center">
            View Map <MapPin className="w-4 h-4 ml-1" />
          </button>
        </div>
        <div className="grid grid-cols-1 gap-4">
          {vendors.map((vendor) => (
            <motion.div
              whileTap={{ scale: 0.98 }}
              key={vendor.id}
              onClick={() => navigate(`/vendor/${vendor.id}`)}
              className="bg-white rounded-3xl overflow-hidden shadow-sm border border-slate-100 flex gap-4 p-3"
            >
              <img 
                src={vendor.logoUrl || `https://ui-avatars.com/api/?name=${vendor.shopName}&background=2563EB&color=fff`} 
                alt={vendor.shopName}
                className="w-24 h-24 rounded-2xl object-cover bg-slate-100"
              />
              <div className="flex-1 py-1 flex flex-col justify-between">
                <div>
                  <h3 className="font-display font-bold text-lg">{vendor.shopName}</h3>
                  <p className="text-slate-400 text-xs font-medium">{vendor.category || 'Restaurant'} • 15-25 min</p>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1 bg-yellow-400/10 px-2 py-1 rounded-lg">
                    <Star className="w-3 h-3 text-yellow-500 fill-yellow-500" />
                    <span className="text-xs font-bold text-yellow-700">{vendor.rating.toFixed(1)}</span>
                  </div>
                  <span className="text-primary font-bold text-sm">TZS 2,500 delivery</span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  );
}
