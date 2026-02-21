import React from 'react';
import { motion } from 'framer-motion';
import { Clock, Heart, Camera, Gamepad2, Trophy } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

const activityIcons = {
  memory: Camera,
  game: Gamepad2,
  achievement: Trophy,
  default: Heart,
};

export default function LiveActivityFeed({ activities = [] }) {
  if (!activities || activities.length === 0) {
    return (
      <div className="text-center py-8 text-stone-400">
        <Clock className="w-8 h-8 mx-auto mb-2 opacity-50" />
        <p className="text-sm">No recent activity</p>
      </div>
    );
  }

  return (
    <div className="space-y-2 max-h-64 overflow-y-auto">
      {activities.slice(0, 5).map((activity, index) => {
        const Icon = activityIcons[activity.type] || activityIcons.default;
        
        return (
          <motion.div
            key={activity.id || index}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            whileHover={{ scale: 1.02, x: 4 }}
            className="flex items-start gap-3 p-3 rounded-xl bg-gradient-to-r from-stone-50 to-transparent hover:from-rose-50 transition-all cursor-pointer"
          >
            <motion.div
              animate={{ rotate: [0, 360] }}
              transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
              className="w-8 h-8 rounded-full bg-gradient-to-br from-rose-200 to-purple-200 flex items-center justify-center flex-shrink-0"
            >
              <Icon className="w-4 h-4 text-rose-600" />
            </motion.div>
            
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-stone-700 truncate">
                {activity.title}
              </p>
              <p className="text-xs text-stone-500">
                {formatDistanceToNow(new Date(activity.created_date), { addSuffix: true })}
              </p>
            </div>
            
            {activity.reward && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="text-xs font-medium text-amber-600 bg-amber-50 px-2 py-1 rounded-full"
              >
                +{activity.reward}
              </motion.div>
            )}
          </motion.div>
        );
      })}
    </div>
  );
}