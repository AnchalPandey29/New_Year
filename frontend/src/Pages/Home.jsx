import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Gamepad2, Lock, Plus, Camera, Compass, Play, Music } from 'lucide-react';
import { BackendAPI } from '@/components/BackendConnector';

import TimeGreeting from '@/components/ui/TimeGreeting';
import DayCounter from '@/components/ui/DayCounter';
import ConnectionMeter from '@/components/ui/ConnectionMeter';
import QuickActionTile from '@/components/ui/QuickActionTile';
import MemoryPreviewCard from '@/components/ui/MemoryPreviewCard';
import DailySurpriseCard from '@/components/ui/DailySurpriseCard';
import MoodSelector from '@/components/ui/MoodSelector';
import LiveActivityFeed from '@/components/ui/LiveActivityFeed';
import QuickGameLauncher from '@/components/ui/QuickGameLauncher';
import InteractiveStats from '@/components/ui/InteractiveStats';
import FloatingParticles from '@/components/ui/FloatingParticles';

export default function Home() {
  const [profile, setProfile] = useState(null);
  const [user, setUser] = useState(null);
  const [currentMood, setCurrentMood] = useState('happy');

  useEffect(() => {
    loadUserAndProfile();
  }, []);

  const loadUserAndProfile = async () => {
    try {
      const currentUser = await base44.auth.me();
      setUser(currentUser);
      
      const profiles = await base44.entities.UserProfile.filter({ created_by: currentUser.email });
      if (profiles.length > 0) {
        setProfile(profiles[0]);
      }
    } catch (e) {
      console.log('Error loading profile');
    }
  };

  const { data: memories = [] } = useQuery({
    queryKey: ['memories-preview'],
    queryFn: () => base44.entities.Memory.list('-created_date', 5),
  });

  const { data: mediaItems = [] } = useQuery({
    queryKey: ['media-preview'],
    queryFn: () => base44.entities.MediaItem.list('-created_date', 3),
  });

  const { data: surprises = [] } = useQuery({
    queryKey: ['daily-surprise'],
    queryFn: async () => {
      const today = new Date().toISOString().split('T')[0];
      return base44.entities.DailySurprise.filter({ date: today });
    },
  });

  const { data: gameSessions = [] } = useQuery({
    queryKey: ['game-sessions-recent'],
    queryFn: () => base44.entities.GameSession.list('-created_date', 5),
  });

  // Build activity feed
  const recentActivities = [
    ...memories.slice(0, 3).map(m => ({
      id: m.id,
      type: 'memory',
      title: m.title,
      created_date: m.created_date,
      reward: 5,
    })),
    ...gameSessions.filter(g => g.status === 'completed').slice(0, 2).map(g => ({
      id: g.id,
      type: 'game',
      title: `Played ${g.game_type.replace('_', ' ')}`,
      created_date: g.completed_at || g.created_date,
      reward: g.coins_earned,
    })),
  ].sort((a, b) => new Date(b.created_date) - new Date(a.created_date));

  const handleSurpriseClaim = async (surprise) => {
    if (profile && surprise.reward_coins > 0) {
      // Award coins through backend
      await BackendAPI.awardCoins(user.email, surprise.reward_coins, 'daily_surprise');
      
      await base44.entities.DailySurprise.update(surprise.id, {
        is_claimed: true,
        claimed_by: [...(surprise.claimed_by || []), user?.email]
      });
      
      // Check for new achievements
      await BackendAPI.checkMilestones(user.email);
      
      loadUserAndProfile();
    }
  };

  const latestMemory = memories.find(m => !m.is_locked);
  const lockedMemory = memories.find(m => m.is_locked);
  const featuredMedia = mediaItems[0];

  const { data: connectionData } = useQuery({
    queryKey: ['connection-score', user?.email],
    queryFn: async () => {
      if (!user) return { score: 75 };
      return await BackendAPI.getConnectionScore(user.email);
    },
    enabled: !!user,
  });

  const calculateConnectionLevel = () => {
    return connectionData?.score || 75;
  };



  return (
    <div className="relative space-y-6">
      <FloatingParticles count={6} />
      
      {/* Header with Greeting and Mood */}
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
        <TimeGreeting userName={profile?.display_name || user?.full_name} />
        {profile && (
          <MoodSelector
            currentMood={currentMood}
            onMoodChange={setCurrentMood}
            profile={profile}
          />
        )}
      </div>

      {/* Interactive Stats */}
      {profile && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <InteractiveStats
            profile={profile}
            memories={memories}
            games={gameSessions}
          />
        </motion.div>
      )}

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Day Counter & Connection */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <DayCounter startDate={profile?.relationship_start_date || '2023-08-14'} />
            <ConnectionMeter level={calculateConnectionLevel()} />
          </div>

          {/* Memory Capsule Preview */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-stone-100"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-medium text-stone-700">Memory Capsule</h3>
              <Camera className="w-5 h-5 text-rose-400" />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              {latestMemory && (
                <MemoryPreviewCard memory={latestMemory} />
              )}
              {lockedMemory ? (
                <MemoryPreviewCard memory={lockedMemory} isLocked />
              ) : (
                <div className="bg-gradient-to-br from-rose-50 to-purple-50 rounded-2xl p-6 flex flex-col items-center justify-center border border-dashed border-rose-200 text-center">
                  <Plus className="w-8 h-8 text-rose-300 mb-2" />
                  <p className="text-sm text-stone-500">Add a memory</p>
                </div>
              )}
            </div>
          </motion.div>

          {/* Featured Media */}
          {featuredMedia && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-gradient-to-br from-purple-50 to-rose-50 rounded-2xl p-6 border border-purple-100"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-stone-700">Featured Sound</h3>
                <Music className="w-5 h-5 text-purple-400" />
              </div>
              
              <div className="flex items-center gap-4 bg-white/80 rounded-xl p-4">
                <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-purple-200 to-rose-200 flex items-center justify-center">
                  <Play className="w-6 h-6 text-purple-600" />
                </div>
                <div className="flex-1">
                  <p className="font-medium text-stone-700">{featuredMedia.title}</p>
                  <p className="text-sm text-stone-500 capitalize">{featuredMedia.category?.replace('_', ' ')}</p>
                </div>
              </div>
            </motion.div>
          )}
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {/* Daily Surprise */}
          <DailySurpriseCard 
            surprise={surprises[0]} 
            onClaim={handleSurpriseClaim}
          />

          {/* Quick Game Launcher */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="bg-white/80 backdrop-blur-sm rounded-2xl p-5 border border-stone-100"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-medium text-stone-500">Quick Play</h3>
              <Gamepad2 className="w-4 h-4 text-purple-400" />
            </div>
            <QuickGameLauncher />
          </motion.div>

          {/* Live Activity Feed */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="bg-white/80 backdrop-blur-sm rounded-2xl p-5 border border-stone-100"
          >
            <h3 className="text-sm font-medium text-stone-500 mb-4">Recent Activity</h3>
            <LiveActivityFeed activities={recentActivities} />
          </motion.div>


        </div>
      </div>
    </div>
  );
}