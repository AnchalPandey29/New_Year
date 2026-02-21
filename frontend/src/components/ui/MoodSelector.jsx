import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { base44 } from '@/api/base44Client';
import { Sparkles } from 'lucide-react';

const moods = [
  { id: 'happy', emoji: '😊', label: 'Happy', color: 'from-yellow-400 to-orange-400' },
  { id: 'calm', emoji: '😌', label: 'Calm', color: 'from-blue-400 to-cyan-400' },
  { id: 'playful', emoji: '😄', label: 'Playful', color: 'from-pink-400 to-purple-400' },
  { id: 'romantic', emoji: '🥰', label: 'Romantic', color: 'from-rose-400 to-red-400' },
  { id: 'reflective', emoji: '🤔', label: 'Reflective', color: 'from-indigo-400 to-purple-400' },
  { id: 'cozy', emoji: '☕', label: 'Cozy', color: 'from-amber-400 to-orange-400' },
];

export default function MoodSelector({ currentMood, onMoodChange, profile }) {
  const [showMoods, setShowMoods] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    if (profile?.current_mood && profile.current_mood !== currentMood) {
      onMoodChange(profile.current_mood);
    }
  }, [profile?.current_mood]);

  const selectedMood = moods.find(m => m.id === currentMood) || moods[0];

  const handleMoodSelect = async (mood) => {
    setIsUpdating(true);
    try {
      await base44.entities.UserProfile.update(profile.id, {
        current_mood: mood.id,
      });
      onMoodChange(mood.id);
      setShowMoods(false);
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="relative">
      <motion.button
        onClick={() => setShowMoods(!showMoods)}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className={`relative px-6 py-3 rounded-2xl bg-gradient-to-r ${selectedMood.color} text-white shadow-lg overflow-hidden`}
      >
        <motion.div
          className="absolute inset-0 bg-white/20"
          animate={{ x: ['-100%', '100%'] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
        />
        <div className="relative flex items-center gap-3">
          <motion.span
            className="text-2xl"
            animate={{ rotate: [0, 10, -10, 0] }}
            transition={{ duration: 0.5 }}
          >
            {selectedMood.emoji}
          </motion.span>
          <div className="text-left">
            <p className="text-xs opacity-80">Feeling</p>
            <p className="font-medium">{selectedMood.label}</p>
          </div>
          <Sparkles className="w-4 h-4 ml-2" />
        </div>
      </motion.button>

      <AnimatePresence>
        {showMoods && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.9 }}
            className="absolute top-full mt-2 left-0 right-0 bg-white/95 backdrop-blur-xl rounded-2xl shadow-2xl border border-stone-200 p-3 z-50"
          >
            <div className="grid grid-cols-3 gap-2">
              {moods.map((mood, index) => (
                <motion.button
                  key={mood.id}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.05 }}
                  whileHover={{ scale: 1.1, rotate: 5 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => handleMoodSelect(mood)}
                  disabled={isUpdating}
                  className={`p-3 rounded-xl text-center transition-all ${
                    mood.id === currentMood
                      ? 'bg-gradient-to-br ' + mood.color + ' text-white shadow-md'
                      : 'bg-stone-50 hover:bg-stone-100'
                  }`}
                >
                  <div className="text-2xl mb-1">{mood.emoji}</div>
                  <div className="text-xs font-medium">{mood.label}</div>
                </motion.button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}