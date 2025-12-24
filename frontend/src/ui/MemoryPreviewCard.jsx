import React from 'react';
import { motion } from 'framer-motion';
import { Lock, Calendar, Heart } from 'lucide-react';
import moment from 'moment';

export default function MemoryPreviewCard({ memory, isLocked = false, onClick }) {
  const categoryColors = {
    love: 'bg-rose-100 text-rose-600',
    fun: 'bg-amber-100 text-amber-600',
    fight: 'bg-purple-100 text-purple-600',
    growth: 'bg-teal-100 text-teal-600',
  };

  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className={`relative bg-white rounded-2xl overflow-hidden shadow-sm border border-stone-100 cursor-pointer group ${isLocked ? 'opacity-80' : ''}`}
    >
      {memory?.media_url && memory.media_type === 'image' && (
        <div className="h-32 overflow-hidden">
          <img
            src={memory.media_url}
            alt={memory.title}
            className={`w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 ${isLocked ? 'blur-md' : ''}`}
          />
        </div>
      )}
      
      {!memory?.media_url && (
        <div className="h-32 bg-gradient-to-br from-rose-50 to-purple-50 flex items-center justify-center">
          <Heart className="w-8 h-8 text-rose-300" />
        </div>
      )}

      {isLocked && (
        <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
          <motion.div
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <Lock className="w-8 h-8 text-white drop-shadow-lg" />
          </motion.div>
        </div>
      )}

      <div className="p-4">
        <div className="flex items-center gap-2 mb-2">
          <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${categoryColors[memory?.category] || 'bg-stone-100 text-stone-600'}`}>
            {memory?.category || 'memory'}
          </span>
        </div>
        
        <h3 className="font-medium text-stone-800 truncate">
          {isLocked ? '✨ Locked Memory' : memory?.title}
        </h3>
        
        <div className="flex items-center gap-1 mt-2 text-xs text-stone-400">
          <Calendar className="w-3 h-3" />
          <span>{memory?.date ? moment(memory.date).format('MMM D, YYYY') : 'Soon...'}</span>
        </div>
      </div>
    </motion.div>
  );
}