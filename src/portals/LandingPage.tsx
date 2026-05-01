import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ShoppingBag, ArrowRight, ShieldCheck, Zap, Bike, Store, ChevronDown, Share2, Download } from 'lucide-react';
import { Link } from 'react-router-dom';

const LandingPage = () => {
  const [showInstallPrompt, setShowInstallPrompt] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);

  useEffect(() => {
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setShowInstallPrompt(true);
    });
  }, []);

  const handleInstall = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setShowInstallPrompt(false);
      }
      setDeferredPrompt(null);
    }
  };

  const handleShare = async () => {
    const shareUrl = "https://ais-pre-wi5qqf4sjc6uwzuovf7bhj-737390800085.europe-west2.run.app";
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'ZAF MARKET',
          text: 'Check out ZAF MARKET - The future of local commerce in Tanzania!',
          url: shareUrl,
        });
      } catch (err) {
        console.log('Error sharing:', err);
      }
    } else {
      // Fallback: Copy to clipboard
      await navigator.clipboard.writeText(shareUrl);
      alert('Link copied to clipboard!');
    }
  };

  return (
    <div className="min-h-screen bg-bg">
      {/* Install Banner */}
      <AnimatePresence>
        {showInstallPrompt && (
          <motion.div 
            initial={{ y: -100 }}
            animate={{ y: 0 }}
            exit={{ y: -100 }}
            className="fixed top-0 w-full z-[100] bg-black text-white p-4 flex items-center justify-center gap-4 text-xs font-black tracking-widest uppercase border-b border-white/10"
          >
            <span>Install ZAF Market for a better experience</span>
            <button 
              onClick={handleInstall}
              className="bg-white text-black px-4 py-2 rounded-full hover:bg-primary hover:text-white transition"
            >
              INSTALL
            </button>
            <button onClick={() => setShowInstallPrompt(false)} className="opacity-50">CLOSE</button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 bg-white/80 backdrop-blur-md border-b border-border">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-primary text-white p-2 rounded-lg">
              <ShoppingBag size={24} />
            </div>
            <span className="text-2xl font-display font-bold tracking-tight">ZAF MARKET</span>
          </div>
          
          <div className="hidden md:flex items-center gap-10">
            <a href="#features" className="text-sm font-medium hover:text-primary transition">Features</a>
            <a href="#vendors" className="text-sm font-medium hover:text-primary transition">For Vendors</a>
            <a href="#riders" className="text-sm font-medium hover:text-primary transition">For Riders</a>
          </div>

          <div className="flex items-center gap-4">
            <button 
              onClick={handleShare}
              className="p-3 hover:bg-secondary rounded-full transition"
              title="Share Link"
            >
              <Share2 size={20} />
            </button>
            <Link to="/auth" className="text-sm font-bold px-6 py-2 hover:opacity-70 transition">LOGIN</Link>
            <Link to="/auth?mode=signup" className="bg-primary text-white text-sm font-bold px-8 py-3 rounded-full hover:shadow-xl transition-all active:scale-95">
              GET STARTED
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-40 pb-20 px-6">
        <div className="max-w-7xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <span className="inline-block bg-secondary px-4 py-1.5 rounded-full text-xs font-bold tracking-widest uppercase mb-6">
              The Future of Local Commerce
            </span>
            <h1 className="text-6xl md:text-8xl font-display font-bold tracking-tighter mb-8 leading-[0.9]">
              FRESHNESS <span className="text-primary italic font-light font-sans">Delivered</span> <br /> 
              AT LIGHT SPEED.
            </h1>
            <p className="max-w-2xl mx-auto text-xl text-text-dim mb-12 font-medium">
              ZAF Market connects local vendors with customers in Dar es Salaam for the fastest delivery experience in Tanzania.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link to="/auth?mode=signup" className="w-full sm:w-auto bg-primary text-white px-10 py-5 rounded-full font-bold text-lg flex items-center justify-center gap-2 hover:shadow-2xl transition">
                Start Shopping <ArrowRight size={20} />
              </Link>
              <button className="w-full sm:w-auto px-10 py-5 rounded-full font-bold text-lg border border-border hover:bg-secondary transition">
                Browse Marketplace
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats / Trust */}
      <section className="py-20 bg-secondary/50">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-12 text-center">
          <div>
            <div className="text-5xl font-display font-bold mb-2">500+</div>
            <div className="text-sm font-bold uppercase tracking-widest text-text-dim">Verified Vendors</div>
          </div>
          <div>
            <div className="text-5xl font-display font-bold mb-2">15m</div>
            <div className="text-sm font-bold uppercase tracking-widest text-text-dim">Avg. Delivery Time</div>
          </div>
          <div>
            <div className="text-5xl font-display font-bold mb-2">10k+</div>
            <div className="text-sm font-bold uppercase tracking-widest text-text-dim">Active Customers</div>
          </div>
        </div>
      </section>

      {/* Role Selection Blocks */}
      <section className="py-32 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Vendor Card */}
            <motion.div 
              whileHover={{ y: -10 }}
              className="bg-surface rounded-3xl p-12 overflow-hidden relative group"
            >
              <div className="relative z-10">
                <div className="bg-white p-4 rounded-2xl w-fit shadow-sm mb-8">
                  <Store className="text-primary" size={32} />
                </div>
                <h3 className="text-4xl font-display font-bold mb-4 italic">Sell on ZAF.</h3>
                <p className="text-text-dim text-lg mb-8 max-w-sm">
                  Reach thousands of customers. Manage your stock, track earnings, and grow your brand with ease.
                </p>
                <Link to="/auth?mode=signup&role=vendor" className="font-bold flex items-center gap-2 group">
                  Become a Vendor <ArrowRight className="group-hover:translate-x-1 transition" />
                </Link>
              </div>
              <div className="absolute right-[-10%] bottom-[-10%] opacity-5 group-hover:opacity-10 transition">
                <Store size={400} />
              </div>
            </motion.div>

            {/* Rider Card */}
            <motion.div 
              whileHover={{ y: -10 }}
              className="bg-primary text-white rounded-3xl p-12 overflow-hidden relative group"
            >
              <div className="relative z-10">
                <div className="bg-white/10 p-4 rounded-2xl w-fit mb-8">
                  <Bike size={32} />
                </div>
                <h3 className="text-4xl font-display font-bold mb-4 italic">Ride with us.</h3>
                <p className="text-white/70 text-lg mb-8 max-w-sm">
                  Be your own boss. Enjoy flexible hours and competitive earnings per delivery.
                </p>
                <Link to="/auth?mode=signup&role=rider" className="font-bold flex items-center gap-2 group">
                  Apply to Ride <ArrowRight className="group-hover:translate-x-1 transition" />
                </Link>
              </div>
              <div className="absolute right-[-10%] bottom-[-10%] opacity-10 group-hover:opacity-20 transition">
                <Bike size={400} />
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-20 border-t border-border mt-32">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex items-center gap-2">
            <div className="bg-primary text-white p-2 rounded-lg">
              <ShoppingBag size={20} />
            </div>
            <span className="text-xl font-display font-bold">ZAF MARKET</span>
          </div>
          <div className="flex gap-8 text-sm font-medium text-text-dim">
            <a href="#" className="hover:text-primary">Twitter</a>
            <a href="#" className="hover:text-primary">Instagram</a>
            <a href="#" className="hover:text-primary">Facebook</a>
            <a href="#" className="hover:text-primary">Contact</a>
          </div>
          <p className="text-xs text-text-dim font-bold tracking-widest uppercase">
            © 2026 ZAF MARKET CO. TZ
          </p>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
