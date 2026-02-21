import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { TrendingUp, Flame, Trophy, Heart, Sparkles } from 'lucide-react';

export default function InteractiveStats({ profile, memories = [], games = [] }) {
  const [activeCard, setActiveCard] = useState(null);

  // Calculate dynamic streak
  const calculateStreak = () => {
    if (!profile?.last_active) return 0;
    const lastActive = new Date(profile.last_active);
    const today = new Date();
    const diffDays = Math.floor((today - lastActive) / (1000 * 60 * 60 * 24));
    return diffDays <= 1 ? (profile.streaks?.daily_visit || 1) : 0;
  };

  const stats = [
    {
      id: 'streak',
      icon: Flame,
      label: 'Day Streak',
      value: calculateStreak(),
      color: 'orange',
      gradient: 'from-orange-400 to-red-400',
      detail: 'Days in a row together',
    },
    {
      id: 'memories',
      icon: Heart,
      label: 'Memories',
      value: memories.length,
      color: 'rose',
      gradient: 'from-rose-400 to-pink-400',
      detail: 'Captured moments',
    },
    {
      id: 'coins',
      icon: Sparkles,
      label: 'Coins',
      value: profile?.coins || 0,
      color: 'amber',
      gradient: 'from-amber-400 to-yellow-400',
      detail: 'Total earned',
    },
    {
      id: 'games',
      icon: Trophy,
      label: 'Games',
      value: games.filter(g => g.status === 'completed').length,
      color: 'purple',
      gradient: 'from-purple-400 to-indigo-400',
      detail: 'Games played',
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {stats.map((stat, index) => (
        <motion.div
          key={stat.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 }}
          onHoverStart={() => setActiveCard(stat.id)}
          onHoverEnd={() => setActiveCard(null)}
          whileHover={{ scale: 1.05, y: -4 }}
          whileTap={{ scale: 0.98 }}
          className={`relative p-4 rounded-2xl bg-gradient-to-br ${stat.gradient} text-white shadow-lg overflow-hidden cursor-pointer`}
        >
          <motion.div
            className="absolute inset-0 bg-white/20"
            animate={{
              opacity: activeCard === stat.id ? [0.2, 0.4, 0.2] : 0.2,
            }}
            transition={{ duration: 1.5, repeat: Infinity }}
          />
          
          <div className="relative">
            <motion.div
              animate={{
                rotate: activeCard === stat.id ? 360 : 0,
                scale: activeCard === stat.id ? 1.2 : 1,
              }}
              transition={{ duration: 0.5 }}
            >
              <stat.icon className="w-6 h-6 mb-2" />
            </motion.div>
            
            <motion.div
              initial={{ scale: 1 }}
              animate={{ scale: activeCard === stat.id ? 1.1 : 1 }}
              className="text-2xl font-bold mb-1"
            >
              {stat.value}
            </motion.div>
            
            <p className="text-xs opacity-90">{stat.label}</p>
            
            <AnimatePresence>
              {activeCard === stat.id && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="absolute inset-0 bg-white/95 backdrop-blur-sm rounded-2xl flex items-center justify-center"
                >
                  <div className="text-center px-4">
                    <stat.icon className={`w-8 h-8 mx-auto mb-2 text-${stat.color}-500`} />
                    <p className={`text-sm font-medium text-${stat.color}-700`}>
                      {stat.detail}
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          
          <motion.div
            className="absolute bottom-0 right-0 w-20 h-20 rounded-full bg-white/10"
            animate={{
              scale: [1, 1.2, 1],
              opacity: [0.1, 0.2, 0.1],
            }}
            transition={{ duration: 3, repeat: Infinity }}
          />
        </motion.div>
      ))}
    </div>
  );
}