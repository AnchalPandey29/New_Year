import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Gamepad2, Heart, Brain, Sparkles, Zap } from 'lucide-react';

const quickGames = [
  { name: 'Mood Mirror', page: 'GameMoodMirror', icon: Sparkles, color: 'violet', emoji: '✨' },
  { name: 'Love Maze', page: 'GameLoveMaze', icon: Heart, color: 'rose', emoji: '💕' },
  { name: 'Quiz Battle', page: 'GameQuizBattle', icon: Brain, color: 'indigo', emoji: '🎯' },
  { name: 'Reaction', page: 'GameReactionArcade', icon: Zap, color: 'amber', emoji: '⚡' },
];

export default function QuickGameLauncher() {
  return (
    <div className="grid grid-cols-2 gap-3">
      {quickGames.map((game, index) => (
        <Link key={game.page} to={createPageUrl(game.page)}>
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.1 }}
            whileHover={{ scale: 1.05, y: -4 }}
            whileTap={{ scale: 0.95 }}
            className={`relative p-4 rounded-2xl bg-gradient-to-br from-${game.color}-100 to-${game.color}-200 border border-${game.color}-300 overflow-hidden group cursor-pointer`}
          >
            <motion.div
              className="absolute inset-0 bg-gradient-to-br from-white/40 to-transparent"
              animate={{ rotate: [0, 360] }}
              transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
            />
            
            <div className="relative">
              <motion.div
                whileHover={{ rotate: 360 }}
                transition={{ duration: 0.5 }}
                className="text-3xl mb-2"
              >
                {game.emoji}
              </motion.div>
              <p className="text-sm font-medium text-stone-700">{game.name}</p>
              
              <motion.div
                className={`absolute top-0 right-0 w-8 h-8 rounded-full bg-${game.color}-300 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center`}
              >
                <Gamepad2 className="w-4 h-4 text-white" />
              </motion.div>
            </div>
          </motion.div>
        </Link>
      ))}
    </div>
  );
}