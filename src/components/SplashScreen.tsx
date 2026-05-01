import React, { useEffect } from 'react';
import { motion } from 'motion/react';
import { ShoppingBag } from 'lucide-react';

interface SplashScreenProps {
  onComplete: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onComplete }) => {
  useEffect(() => {
    const timer = setTimeout(onComplete, 2500);
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <div className="fixed inset-0 bg-black flex items-center justify-center z-[9999]">
      <div className="relative flex flex-col items-center">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1, ease: "easeOut" }}
          className="bg-white text-black p-6 rounded-3xl shadow-2xl mb-8"
        >
          <ShoppingBag size={64} strokeWidth={1.5} />
        </motion.div>
        
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.8 }}
          className="text-center"
        >
          <h1 className="text-white text-3xl font-display font-bold tracking-[0.2em] mb-2 uppercase">ZAF MARKET</h1>
          <div className="flex items-center justify-center gap-2">
            <div className="h-[2px] w-4 bg-primary"></div>
            <p className="text-white/40 text-[10px] font-black uppercase tracking-[0.3em]">Premium Marketplace</p>
            <div className="h-[2px] w-4 bg-primary"></div>
          </div>
        </motion.div>

        {/* Loading Bar */}
        <div className="absolute bottom-[-100px] w-48 h-[1px] bg-white/10 overflow-hidden">
          <motion.div 
            initial={{ left: "-100%" }}
            animate={{ left: "100%" }}
            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            className="absolute top-0 bottom-0 w-24 bg-primary"
          />
        </div>
      </div>
    </div>
  );
};
