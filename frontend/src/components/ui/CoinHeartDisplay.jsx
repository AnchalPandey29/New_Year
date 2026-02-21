import React from 'react';
import { motion } from 'framer-motion';
import { Coins, Heart } from 'lucide-react';

export default function CoinHeartDisplay({ coins = 0, hearts = 0, compact = false }) {
  return (
    <div className={`flex items-center gap-${compact ? '3' : '4'}`}>
      <motion.div
        whileHover={{ scale: 1.05 }}
        className="flex items-center gap-1.5 bg-amber-50 px-3 py-1.5 rounded-full border border-amber-200"
      >
        <motion.div
          animate={{ rotate: [0, 10, -10, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <Coins className="w-4 h-4 text-amber-500" />
        </motion.div>
        <span className="text-sm font-medium text-amber-700">{coins}</span>
      </motion.div>
      
      <motion.div
        whileHover={{ scale: 1.05 }}
        className="flex items-center gap-1.5 bg-rose-50 px-3 py-1.5 rounded-full border border-rose-200"
      >
        <motion.div
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ duration: 1, repeat: Infinity }}
        >
          <Heart className="w-4 h-4 text-rose-400 fill-rose-400" />
        </motion.div>
        <span className="text-sm font-medium text-rose-600">{hearts}</span>
      </motion.div>
    </div>
  );
}