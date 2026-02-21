import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';

export default function QuickActionTile({ icon: Icon, label, page, color = 'rose', delay = 0 }) {
  const colorClasses = {
    rose: 'bg-rose-50 hover:bg-rose-100 text-rose-600 border-rose-200',
    purple: 'bg-purple-50 hover:bg-purple-100 text-purple-600 border-purple-200',
    amber: 'bg-amber-50 hover:bg-amber-100 text-amber-600 border-amber-200',
    teal: 'bg-teal-50 hover:bg-teal-100 text-teal-600 border-teal-200',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      whileHover={{ scale: 1.02, y: -2 }}
      whileTap={{ scale: 0.98 }}
    >
      <Link
        to={createPageUrl(page)}
        className={`block p-5 rounded-2xl border transition-all duration-300 ${colorClasses[color]}`}
      >
        <Icon className="w-6 h-6 mb-3" />
        <span className="text-sm font-medium">{label}</span>
      </Link>
    </motion.div>
  );
}