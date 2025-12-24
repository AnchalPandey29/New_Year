import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Calendar, Heart, Smile, CloudRain, Sprout,
  Trophy, Gamepad2, Coins, Star, BookOpen, ChevronRight
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import moment from 'moment';

const COLORS = ['#f87171', '#fbbf24', '#a78bfa', '#34d399'];

export default function YearReview() {
  const queryClient = useQueryClient();
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [selectedReview, setSelectedReview] = useState(null);
  const [isWritingLetter, setIsWritingLetter] = useState(false);
  const [letterContent, setLetterContent] = useState('');

  const { data: reviews = [] } = useQuery({
    queryKey: ['year-reviews'],
    queryFn: () => base44.entities.YearReview.list('-year'),
  });

  const { data: memories = [] } = useQuery({
    queryKey: ['memories-for-review'],
    queryFn: () => base44.entities.Memory.list('-date'),
  });

  const { data: dreams = [] } = useQuery({
    queryKey: ['dreams-for-review'],
    queryFn: () => base44.entities.Dream.filter({ status: 'achieved' }),
  });

  const { data: gameSessions = [] } = useQuery({
    queryKey: ['games-for-review'],
    queryFn: () => base44.entities.GameSession.filter({ status: 'completed' }),
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.YearReview.create(data),
    onSuccess: () => queryClient.invalidateQueries(['year-reviews']),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.YearReview.update(id, data),
    onSuccess: () => queryClient.invalidateQueries(['year-reviews']),
  });

  // Generate review for a year
  const generateReview = async (year) => {
    const yearMemories = memories.filter(m => m.year === year);
    const yearDreams = dreams.filter(d => moment(d.completed_date).year() === year);
    const yearGames = gameSessions.filter(g => moment(g.completed_at).year() === year);

    const loveCount = yearMemories.filter(m => m.category === 'love').length;
    const funCount = yearMemories.filter(m => m.category === 'fun').length;
    const fightCount = yearMemories.filter(m => m.category === 'fight').length;
    const growthCount = yearMemories.filter(m => m.category === 'growth').length;

    const totalCoins = yearGames.reduce((sum, g) => sum + (g.coins_earned || 0), 0);

    // Get top quotes/reflections
    const topQuotes = yearMemories
      .filter(m => m.reflection)
      .slice(0, 5)
      .map(m => m.reflection);

    // Get highlights
    const highlights = yearMemories.slice(0, 5).map(m => ({
      memory_id: m.id,
      title: m.title,
      date: m.date,
    }));

    const reviewData = {
      year,
      love_memories_count: loveCount,
      fun_memories_count: funCount,
      fight_memories_count: fightCount,
      growth_memories_count: growthCount,
      top_quotes: topQuotes,
      dreams_achieved: yearDreams.map(d => d.title),
      games_played: yearGames.length,
      coins_earned: totalCoins,
      highlights,
      is_archived: false,
    };

    const existingReview = reviews.find(r => r.year === year);
    if (existingReview) {
      await updateMutation.mutateAsync({ id: existingReview.id, data: reviewData });
    } else {
      await createMutation.mutateAsync(reviewData);
    }
  };

  const currentReview = reviews.find(r => r.year === selectedYear) || {
    year: selectedYear,
    love_memories_count: 0,
    fun_memories_count: 0,
    fight_memories_count: 0,
    growth_memories_count: 0,
    top_quotes: [],
    dreams_achieved: [],
    games_played: 0,
    coins_earned: 0,
    highlights: [],
  };

  const pieData = [
    { name: 'Love', value: currentReview.love_memories_count, color: '#f87171' },
    { name: 'Fun', value: currentReview.fun_memories_count, color: '#fbbf24' },
    { name: 'Fights', value: currentReview.fight_memories_count, color: '#a78bfa' },
    { name: 'Growth', value: currentReview.growth_memories_count, color: '#34d399' },
  ].filter(d => d.value > 0);

  const barData = [
    { name: 'Love ❤️', count: currentReview.love_memories_count },
    { name: 'Fun 😂', count: currentReview.fun_memories_count },
    { name: 'Fights 🩹', count: currentReview.fight_memories_count },
    { name: 'Growth 🌱', count: currentReview.growth_memories_count },
  ];

  const availableYears = [...new Set([
    ...reviews.map(r => r.year),
    ...memories.map(m => m.year),
    new Date().getFullYear(),
  ])].sort((a, b) => b - a);

  const saveLetter = async () => {
    if (!letterContent.trim()) return;
    const existingReview = reviews.find(r => r.year === selectedYear);
    if (existingReview) {
      await updateMutation.mutateAsync({
        id: existingReview.id,
        data: { final_letter: letterContent },
      });
    }
    setIsWritingLetter(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-light text-stone-800">Year in Review</h1>
          <p className="text-stone-500 text-sm mt-1">Your journey, beautifully summarized</p>
        </div>
        
        <div className="flex items-center gap-3">
          <Select value={selectedYear.toString()} onValueChange={(v) => setSelectedYear(parseInt(v))}>
            <SelectTrigger className="w-32 border-stone-200">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {availableYears.map(year => (
                <SelectItem key={year} value={year.toString()}>{year}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          
          <Button
            onClick={() => generateReview(selectedYear)}
            className="bg-gradient-to-r from-rose-400 to-purple-400 hover:from-rose-500 hover:to-purple-500 text-white"
          >
            Generate Review
          </Button>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-br from-rose-50 to-rose-100 rounded-2xl p-6 border border-rose-200/50"
        >
          <Heart className="w-8 h-8 text-rose-400 mb-3" />
          <p className="text-3xl font-light text-rose-600">{currentReview.love_memories_count}</p>
          <p className="text-sm text-rose-500">Love Moments</p>
        </motion.div>
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-gradient-to-br from-amber-50 to-amber-100 rounded-2xl p-6 border border-amber-200/50"
        >
          <Smile className="w-8 h-8 text-amber-400 mb-3" />
          <p className="text-3xl font-light text-amber-600">{currentReview.fun_memories_count}</p>
          <p className="text-sm text-amber-500">Fun Times</p>
        </motion.div>
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-2xl p-6 border border-purple-200/50"
        >
          <CloudRain className="w-8 h-8 text-purple-400 mb-3" />
          <p className="text-3xl font-light text-purple-600">{currentReview.fight_memories_count}</p>
          <p className="text-sm text-purple-500">Stormy Days</p>
        </motion.div>
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-gradient-to-br from-teal-50 to-teal-100 rounded-2xl p-6 border border-teal-200/50"
        >
          <Sprout className="w-8 h-8 text-teal-400 mb-3" />
          <p className="text-3xl font-light text-teal-600">{currentReview.growth_memories_count}</p>
          <p className="text-sm text-teal-500">Growth Moments</p>
        </motion.div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-white rounded-2xl p-6 border border-stone-100"
        >
          <h3 className="text-lg font-medium text-stone-700 mb-4">Memory Distribution</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={barData}>
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="count" fill="#e879a0" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-white rounded-2xl p-6 border border-stone-100"
        >
          <h3 className="text-lg font-medium text-stone-700 mb-4">Year Balance</h3>
          {pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-64 flex items-center justify-center text-stone-400">
              No data for this year
            </div>
          )}
        </motion.div>
      </div>

      {/* Achievements & Quotes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Dreams Achieved */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-br from-green-50 to-teal-50 rounded-2xl p-6 border border-green-200/50"
        >
          <div className="flex items-center gap-2 mb-4">
            <Trophy className="w-5 h-5 text-green-500" />
            <h3 className="text-lg font-medium text-stone-700">Dreams Achieved</h3>
          </div>
          
          {currentReview.dreams_achieved?.length > 0 ? (
            <div className="space-y-2">
              {currentReview.dreams_achieved.map((dream, i) => (
                <div key={i} className="flex items-center gap-2 text-stone-600">
                  <Star className="w-4 h-4 text-amber-400" />
                  <span>{dream}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-stone-400">No dreams achieved yet this year</p>
          )}
        </motion.div>

        {/* Quotes */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-gradient-to-br from-purple-50 to-rose-50 rounded-2xl p-6 border border-purple-200/50"
        >
          <div className="flex items-center gap-2 mb-4">
            <BookOpen className="w-5 h-5 text-purple-500" />
            <h3 className="text-lg font-medium text-stone-700">Memorable Reflections</h3>
          </div>
          
          {currentReview.top_quotes?.length > 0 ? (
            <div className="space-y-3">
              {currentReview.top_quotes.slice(0, 3).map((quote, i) => (
                <p key={i} className="text-stone-600 italic text-sm">"{quote}"</p>
              ))}
            </div>
          ) : (
            <p className="text-stone-400">No reflections captured yet</p>
          )}
        </motion.div>
      </div>

      {/* Game Stats */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-2xl p-6 border border-stone-100"
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-medium text-stone-700">Play Stats</h3>
          <Gamepad2 className="w-5 h-5 text-purple-400" />
        </div>
        
        <div className="grid grid-cols-2 gap-6">
          <div className="text-center">
            <p className="text-4xl font-light text-purple-600">{currentReview.games_played}</p>
            <p className="text-sm text-stone-500">Games Played</p>
          </div>
          <div className="text-center">
            <p className="text-4xl font-light text-amber-600">{currentReview.coins_earned}</p>
            <p className="text-sm text-stone-500">Coins Earned</p>
          </div>
        </div>
      </motion.div>

      {/* Final Letter */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-br from-rose-50 via-white to-purple-50 rounded-2xl p-8 border border-rose-200/50"
      >
        <h3 className="text-lg font-medium text-stone-700 mb-4">Year-End Letter</h3>
        
        {currentReview.final_letter ? (
          <div className="bg-white/80 rounded-xl p-6">
            <p className="text-stone-700 whitespace-pre-wrap italic">{currentReview.final_letter}</p>
          </div>
        ) : (
          <div className="text-center py-6">
            <BookOpen className="w-12 h-12 text-stone-300 mx-auto mb-4" />
            <p className="text-stone-500 mb-4">Write a final letter reflecting on this year together</p>
            <Button onClick={() => setIsWritingLetter(true)} variant="outline">
              Write Letter
            </Button>
          </div>
        )}
      </motion.div>

      {/* Write Letter Modal */}
      <Dialog open={isWritingLetter} onOpenChange={setIsWritingLetter}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Year-End Letter for {selectedYear}</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4 mt-4">
            <Textarea
              placeholder="Dear us, looking back at this year..."
              value={letterContent}
              onChange={(e) => setLetterContent(e.target.value)}
              className="min-h-48 border-stone-200"
            />
            
            <div className="flex justify-end gap-3">
              <Button variant="outline" onClick={() => setIsWritingLetter(false)}>Cancel</Button>
              <Button
                onClick={saveLetter}
                disabled={!letterContent.trim()}
                className="bg-rose-500 hover:bg-rose-600 text-white"
              >
                Save Letter
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}