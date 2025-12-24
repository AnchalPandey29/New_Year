import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';

export default function ConnectionMeter({ level = 80 }) {
  const getMessage = () => {
    if (level >= 90) return "You two are glowing ✨";
    if (level >= 70) return "Feeling close today 💕";
    if (level >= 50) return "Growing together 🌱";
    if (level >= 30) return "Time for some play? 🎮";
    return "Let's reconnect 💭";
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-gradient-to-br from-rose-50 to-purple-50 rounded-2xl p-5 border border-rose-100"
    >
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm font-medium text-stone-600">Connection</span>
        <Sparkles className="w-4 h-4 text-rose-400" />
      </div>
      
      <div className="relative h-3 bg-white/60 rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${level}%` }}
          transition={{ duration: 1.5, ease: "easeOut" }}
          className="absolute inset-y-0 left-0 bg-gradient-to-r from-rose-300 via-rose-400 to-purple-400 rounded-full"
        />
        <motion.div
          animate={{ x: [0, 5, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="absolute inset-y-0 left-0 bg-white/30 rounded-full"
          style={{ width: `${level}%` }}
        />
      </div>
      
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="mt-3 text-sm text-stone-500 text-center"
      >
        {getMessage()}
      </motion.p>
    </motion.div>
  );
}