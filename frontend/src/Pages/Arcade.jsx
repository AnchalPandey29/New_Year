import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import {
  Gamepad2, Pencil, Heart, HelpCircle, BookOpen,
  Brain, Puzzle, Zap, Sparkles, Users, User, Coins
} from 'lucide-react';
import CoinHeartDisplay from '@/components/ui/CoinHeartDisplay';

const games = [
  {
    id: 'draw_guess',
    name: 'Draw & Guess',
    description: 'Draw prompts based on your memories',
    icon: Pencil,
    color: 'amber',
    mood: 'fun',
    playerType: '2-player',
    page: 'GameDrawGuess',
  },
  {
    id: 'truth_choice',
    name: 'Truth or Choice',
    description: 'Deep and playful questions for both',
    icon: HelpCircle,
    color: 'rose',
    mood: 'deep',
    playerType: 'async',
    page: 'GameTruthChoice',
  },
  {
    id: 'love_maze',
    name: 'Love Maze',
    description: 'Navigate the maze together',
    icon: Heart,
    color: 'pink',
    mood: 'cozy',
    playerType: '2-player',
    page: 'GameLoveMaze',
  },
  {
    id: 'story_builder',
    name: 'Story Builder',
    description: 'Write stories together, turn by turn',
    icon: BookOpen,
    color: 'purple',
    mood: 'cozy',
    playerType: 'async',
    page: 'GameStoryBuilder',
  },
  {
    id: 'quiz_battle',
    name: 'Quiz Battle',
    description: 'How well do you know each other?',
    icon: Brain,
    color: 'indigo',
    mood: 'fun',
    playerType: 'async',
    page: 'GameQuizBattle',
  },
  {
    id: 'memory_match',
    name: 'Memory Match',
    description: 'Match cards to reveal memories',
    icon: Puzzle,
    color: 'teal',
    mood: 'cozy',
    playerType: 'solo',
    page: 'GameMemoryMatch',
  },
  {
    id: 'reaction_arcade',
    name: 'Reaction Arcade',
    description: 'Quick reflex mini-games',
    icon: Zap,
    color: 'orange',
    mood: 'chaotic',
    playerType: 'solo',
    page: 'GameReactionArcade',
  },
  {
    id: 'mood_mirror',
    name: 'Mood Mirror',
    description: 'Share and match your moods',
    icon: Sparkles,
    color: 'violet',
    mood: 'deep',
    playerType: '2-player',
    page: 'GameMoodMirror',
  },
];

const moodColors = {
  fun: 'bg-amber-100 text-amber-700',
  cozy: 'bg-rose-100 text-rose-700',
  deep: 'bg-purple-100 text-purple-700',
  chaotic: 'bg-orange-100 text-orange-700',
};

const playerTypeIcons = {
  '2-player': Users,
  'async': Users,
  'solo': User,
};

export default function Arcade() {
  const [selectedMood, setSelectedMood] = useState('all');

  const { data: profiles = [] } = useQuery({
    queryKey: ['user-profile'],
    queryFn: async () => {
      const user = await base44.auth.me();
      return base44.entities.UserProfile.filter({ created_by: user.email });
    },
  });

  const profile = profiles[0];

  const filteredGames = selectedMood === 'all' 
    ? games 
    : games.filter(g => g.mood === selectedMood);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="relative overflow-hidden bg-gradient-to-br from-purple-100 via-rose-50 to-amber-50 rounded-3xl p-8">
        <motion.div 
          className="absolute -top-20 -right-20 w-64 h-64 bg-purple-200/30 rounded-full blur-3xl"
          animate={{ scale: [1, 1.2, 1], rotate: [0, 180, 360] }}
          transition={{ duration: 20, repeat: Infinity }}
        />
        
        <div className="relative">
          <div className="flex items-center gap-3 mb-4">
            <motion.div
              animate={{ rotate: [0, 10, -10, 0] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              <Gamepad2 className="w-8 h-8 text-purple-500" />
            </motion.div>
            <h1 className="text-3xl font-light text-stone-800">Arcade</h1>
          </div>
          
          <p className="text-stone-600 mb-6">Play together, grow together</p>
          
          {profile && (
            <CoinHeartDisplay coins={profile.coins || 0} hearts={profile.hearts || 0} />
          )}
        </div>
      </div>

      {/* Mood Filter */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setSelectedMood('all')}
          className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
            selectedMood === 'all' ? 'bg-stone-800 text-white' : 'bg-white text-stone-600 hover:bg-stone-50 border border-stone-200'
          }`}
        >
          All Games
        </button>
        {['fun', 'cozy', 'deep', 'chaotic'].map(mood => (
          <button
            key={mood}
            onClick={() => setSelectedMood(mood)}
            className={`px-4 py-2 rounded-full text-sm font-medium capitalize transition-all ${
              selectedMood === mood 
                ? `${moodColors[mood]} border-2 border-current` 
                : 'bg-white text-stone-600 hover:bg-stone-50 border border-stone-200'
            }`}
          >
            {mood}
          </button>
        ))}
      </div>

      {/* Games Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filteredGames.map((game, index) => {
          const PlayerIcon = playerTypeIcons[game.playerType];
          
          return (
            <motion.div
              key={game.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              whileHover={{ y: -4, scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <Link
                to={createPageUrl(game.page)}
                className={`block bg-gradient-to-br from-${game.color}-50 to-${game.color}-100 rounded-2xl p-6 border border-${game.color}-200/50 h-full hover:shadow-lg transition-shadow`}
              >
                <div className="flex items-start justify-between mb-4">
                  <motion.div
                    whileHover={{ rotate: 10 }}
                    className={`w-12 h-12 rounded-xl bg-${game.color}-200/50 flex items-center justify-center`}
                  >
                    <game.icon className={`w-6 h-6 text-${game.color}-600`} />
                  </motion.div>
                  
                  <div className="flex items-center gap-1 text-xs text-stone-500">
                    <PlayerIcon className="w-3 h-3" />
                    <span className="capitalize">{game.playerType}</span>
                  </div>
                </div>
                
                <h3 className="font-medium text-stone-800 mb-1">{game.name}</h3>
                <p className="text-sm text-stone-500 mb-3">{game.description}</p>
                
                <span className={`inline-block px-2 py-0.5 rounded-full text-xs capitalize ${moodColors[game.mood]}`}>
                  {game.mood}
                </span>
              </Link>
            </motion.div>
          );
        })}
      </div>

      {/* Background Music Note */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="text-center text-sm text-stone-400 pt-8"
      >
        <p>🎵 Soft music plays in the background...</p>
      </motion.div>
    </div>
  );
}