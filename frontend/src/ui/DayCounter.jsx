import React from 'react';
import { motion } from 'framer-motion';
import { Heart } from 'lucide-react';
import moment from 'moment';

export default function DayCounter({ startDate }) {
  const start = moment(startDate);
  const now = moment();
  const days = now.diff(start, 'days');
  const years = Math.floor(days / 365);
  const months = Math.floor((days % 365) / 30);
  const remainingDays = days % 30;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-sm border border-rose-100"
    >
      <div className="flex items-center gap-2 mb-4">
        <motion.div
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ duration: 1.5, repeat: Infinity }}
        >
          <Heart className="w-5 h-5 text-rose-400 fill-rose-400" />
        </motion.div>
        <span className="text-sm text-stone-500 font-medium">Together for</span>
      </div>
      
      <div className="flex items-baseline gap-1">
        <span className="text-5xl font-light text-rose-500">{days.toLocaleString()}</span>
        <span className="text-lg text-stone-400">days</span>
      </div>
      
      <div className="mt-3 text-sm text-stone-500">
        {years > 0 && <span>{years} year{years > 1 ? 's' : ''}, </span>}
        {months > 0 && <span>{months} month{months > 1 ? 's' : ''}, </span>}
        <span>{remainingDays} day{remainingDays !== 1 ? 's' : ''}</span>
      </div>
      
      <div className="mt-4 pt-4 border-t border-rose-100">
        <p className="text-xs text-stone-400">
          Since {start.format('MMMM D, YYYY')}
        </p>
      </div>
    </motion.div>
  );
}