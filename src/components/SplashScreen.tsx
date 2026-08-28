import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Heart, ShieldCheck, Sparkles, Zap, Flame, Trophy } from 'lucide-react';

interface SplashScreenProps {
  onComplete: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onComplete }) => {
  const [progress, setProgress] = useState(0);
  const [statusText, setStatusText] = useState('Veriler güvenle yükleniyor...');
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    // Progress interval
    const interval = setInterval(() => {
      setProgress((prev) => {
        const next = prev + Math.floor(Math.random() * 12) + 5;
        if (next >= 100) {
          clearInterval(interval);
          return 100;
        }
        return next;
      });
    }, 150);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (progress < 25) {
      setStatusText('Kişisel sağlık profiliniz yükleniyor...');
    } else if (progress < 55) {
      setStatusText('Günlük kalori ve makro hedefleriniz hesaplanıyor...');
    } else if (progress < 80) {
      setStatusText('Yapay Zeka Sağlık Koçunuz optimize ediliyor...');
    } else if (progress < 100) {
      setStatusText('Son detaylar yapılandırılıyor...');
    } else {
      setStatusText('Hazır! Sağlıklı yaşam başlasın.');
      const timeout = setTimeout(() => {
        setIsVisible(false);
        setTimeout(onComplete, 500); // Allow fade out animation to finish
      }, 600);
      return () => clearTimeout(timeout);
    }
  }, [progress, onComplete]);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          id="splash-screen-container"
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-linear-to-br from-slate-900 via-emerald-950 to-slate-950 text-white"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.5, ease: 'easeInOut' } }}
        >
          {/* Decorative glowing backdrops */}
          <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />

          {/* Core Content */}
          <div className="z-10 flex flex-col items-center text-center max-w-sm px-6">
            
            {/* Logo Area */}
            <motion.div
              className="relative mb-6"
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
            >
              {/* Outer double glowing ring */}
              <div className="absolute inset-0 bg-emerald-500/20 rounded-3xl blur-xl animate-pulse scale-110" />
              <div className="w-20 h-20 rounded-3xl bg-linear-to-tr from-emerald-500 to-teal-400 flex items-center justify-center text-white shadow-2xl shadow-emerald-500/30 relative">
                <Heart size={40} className="stroke-[2.5]" />
                
                {/* Micro accent badges orbiting */}
                <motion.div 
                  className="absolute -top-1 -right-1 bg-amber-400 text-slate-950 p-1 rounded-full text-[8px]"
                  animate={{ y: [0, -3, 0] }}
                  transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
                >
                  <Sparkles size={10} className="fill-amber-400" />
                </motion.div>
              </div>
            </motion.div>

            {/* Brand Title */}
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2, duration: 0.6 }}
            >
              <h1 className="text-4xl font-black tracking-tight font-display">
                Fit<span className="text-emerald-400">Takip</span>
              </h1>
              <p className="text-xs text-slate-400 mt-2 font-medium tracking-wider uppercase">
                Geleceğin Akıllı Sağlık ve Form Takipçisi
              </p>
            </motion.div>

            {/* Progress Container */}
            <div className="w-full mt-10 space-y-3">
              <div className="flex justify-between items-center text-xs text-slate-400 px-1 font-medium">
                <span className="truncate">{statusText}</span>
                <span className="font-mono font-bold text-emerald-400">{progress}%</span>
              </div>
              
              {/* Bar */}
              <div className="w-full bg-slate-800/80 backdrop-blur-xs h-2 rounded-full overflow-hidden border border-slate-700/30">
                <motion.div
                  className="h-full bg-linear-to-r from-emerald-500 to-teal-400 rounded-full"
                  initial={{ width: '0%' }}
                  animate={{ width: `${progress}%` }}
                  transition={{ ease: 'easeOut', duration: 0.2 }}
                />
              </div>
            </div>

            {/* Badges preview row for polish */}
            <motion.div 
              className="flex items-center gap-4 mt-12 text-[10px] text-slate-500 font-bold tracking-widest uppercase"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5, duration: 0.6 }}
            >
              <span className="flex items-center gap-1"><Flame size={12} className="text-orange-500" /> KALORİ</span>
              <span className="text-slate-700">•</span>
              <span className="flex items-center gap-1"><Zap size={12} className="text-blue-400" /> SU TAKİBİ</span>
              <span className="text-slate-700">•</span>
              <span className="flex items-center gap-1"><Trophy size={12} className="text-yellow-500" /> HEDEF</span>
            </motion.div>
          </div>

          {/* Legal and security footer */}
          <motion.div 
            className="absolute bottom-6 text-[10px] text-slate-600 font-medium flex items-center gap-1"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7 }}
          >
            <ShieldCheck size={12} className="text-emerald-500" />
            <span>%100 Güvenli & Yerel Veri Depolama</span>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
