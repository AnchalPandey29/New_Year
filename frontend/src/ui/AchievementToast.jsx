import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, X } from 'lucide-react';

// Store for achievements to display
let achievementQueue = [];
let listeners = [];

export const showAchievement = (achievement) => {
  achievementQueue.push(achievement);
  listeners.forEach(listener => listener([...achievementQueue]));
};

const achievementLabels = {
  first_memory: { title: 'First Memory!', desc: 'Created your first shared memory', emoji: '📸' },
  memory_collector: { title: 'Memory Collector', desc: '10 memories captured!', emoji: '🎯' },
  memory_master: { title: 'Memory Master', desc: '50 memories! Amazing!', emoji: '🏆' },
  first_game: { title: 'First Game!', desc: 'Played your first game together', emoji: '🎮' },
  game_enthusiast: { title: 'Game Enthusiast', desc: '25 games completed!', emoji: '🎪' },
  week_streak: { title: 'Week Streak!', desc: '7 days in a row!', emoji: '🔥' },
  month_streak: { title: 'Month Streak!', desc: '30 days strong!', emoji: '⭐' },
  welcome: { title: 'Welcome!', desc: 'Your journey begins', emoji: '💕' },
};

export default function AchievementToast() {
  const [achievements, setAchievements] = useState([]);

  useEffect(() => {
    const listener = (queue) => setAchievements(queue);
    listeners.push(listener);
    return () => {
      listeners = listeners.filter(l => l !== listener);
    };
  }, []);

  const removeAchievement = (index) => {
    achievementQueue = achievementQueue.filter((_, i) => i !== index);
    setAchievements([...achievementQueue]);
  };

  // Auto-remove after 5 seconds
  useEffect(() => {
    if (achievements.length > 0) {
      const timer = setTimeout(() => {
        removeAchievement(0);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [achievements]);

  return (
    <div className="fixed top-20 right-4 z-50 space-y-3">
      <AnimatePresence>
        {achievements.map((ach, index) => {
          const config = achievementLabels[ach] || { 
            title: 'Achievement!', 
            desc: ach, 
            emoji: '✨' 
          };
          
          return (
            <motion.div
              key={`${ach}-${index}`}
              initial={{ opacity: 0, x: 100, scale: 0.8 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 100, scale: 0.8 }}
              className="bg-gradient-to-r from-amber-50 to-amber-100 border border-amber-200 rounded-2xl p-4 shadow-xl max-w-sm"
            >
              <div className="flex items-start gap-3">
                <motion.div
                  animate={{ rotate: [0, 10, -10, 0], scale: [1, 1.1, 1] }}
                  transition={{ duration: 0.5 }}
                  className="w-12 h-12 bg-amber-200 rounded-xl flex items-center justify-center flex-shrink-0"
                >
                  <span className="text-2xl">{config.emoji}</span>
                </motion.div>
                
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <Trophy className="w-4 h-4 text-amber-600" />
                    <h3 className="font-medium text-amber-900">{config.title}</h3>
                  </div>
                  <p className="text-sm text-amber-700">{config.desc}</p>
                </div>
                
                <button
                  onClick={() => removeAchievement(index)}
                  className="text-amber-400 hover:text-amber-600 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}