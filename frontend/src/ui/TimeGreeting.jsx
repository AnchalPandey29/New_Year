import React from 'react';
import { motion } from 'framer-motion';
import { Sun, Moon, Sunrise, Sunset } from 'lucide-react';

export default function TimeGreeting({ userName }) {
  const hour = new Date().getHours();
  
  const getGreeting = () => {
    if (hour >= 5 && hour < 12) {
      return { text: 'Good morning', icon: Sunrise, gradient: 'from-amber-100 to-orange-50' };
    } else if (hour >= 12 && hour < 17) {
      return { text: 'Good afternoon', icon: Sun, gradient: 'from-yellow-50 to-amber-50' };
    } else if (hour >= 17 && hour < 21) {
      return { text: 'Good evening', icon: Sunset, gradient: 'from-rose-100 to-purple-50' };
    } else {
      return { text: 'Sweet dreams', icon: Moon, gradient: 'from-indigo-100 to-purple-100' };
    }
  };

  const { text, icon: Icon, gradient } = getGreeting();

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`bg-gradient-to-r ${gradient} rounded-2xl p-6 mb-6`}
    >
      <div className="flex items-center gap-3">
        <motion.div
          animate={{ rotate: [0, 10, -10, 0] }}
          transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
        >
          <Icon className="w-8 h-8 text-amber-600" />
        </motion.div>
        <div>
          <h2 className="text-2xl font-light text-stone-700">{text},</h2>
          <h1 className="text-3xl font-medium text-stone-800">{userName || 'my love'}</h1>
        </div>
      </div>
    </motion.div>
  );
}