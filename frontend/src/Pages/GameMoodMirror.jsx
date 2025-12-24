import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { ArrowLeft, Sparkles, Heart, Check, RefreshCw } from 'lucide-react';
import { BackendAPI } from '@/components/BackendConnector';

const moods = [
  { id: 'happy', emoji: '😊', label: 'Happy', color: 'amber' },
  { id: 'calm', emoji: '😌', label: 'Calm', color: 'teal' },
  { id: 'playful', emoji: '😜', label: 'Playful', color: 'pink' },
  { id: 'romantic', emoji: '🥰', label: 'Romantic', color: 'rose' },
  { id: 'reflective', emoji: '🤔', label: 'Reflective', color: 'purple' },
  { id: 'cozy', emoji: '🤗', label: 'Cozy', color: 'orange' },
  { id: 'excited', emoji: '🤩', label: 'Excited', color: 'yellow' },
  { id: 'tired', emoji: '😴', label: 'Tired', color: 'slate' },
];

const matchMessages = [
  "You're on the same wavelength! 💫",
  "Perfect sync! You two really get each other 💕",
  "Amazing! Your hearts are aligned ✨",
  "You're feeling the same vibe! 🌟",
];

const mismatchMessages = [
  "Different moods, same love 💕",
  "It's okay to feel different! That's what makes you unique 🌈",
  "Check in with each other and share what's on your mind 💭",
  "A little chat might bring you closer 🤍",
];

export default function GameMoodMirror() {
  const [selectedMood, setSelectedMood] = useState(null);
  const [gamePhase, setGamePhase] = useState('select'); // select, waiting, result
  const [user, setUser] = useState(null);
  const [partnerMood, setPartnerMood] = useState(null);
  const queryClient = useQueryClient();

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    const currentUser = await base44.auth.me();
    setUser(currentUser);
  };

  const { data: sessions = [] } = useQuery({
    queryKey: ['mood-sessions'],
    queryFn: () => base44.entities.GameSession.filter({ game_type: 'mood_mirror', status: 'in_progress' }),
    refetchInterval: gamePhase === 'waiting' ? 3000 : false,
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.GameSession.create(data),
    onSuccess: () => queryClient.invalidateQueries(['mood-sessions']),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.GameSession.update(id, data),
    onSuccess: () => queryClient.invalidateQueries(['mood-sessions']),
  });

  // Check for partner's submission
  useEffect(() => {
    if (gamePhase === 'waiting' && sessions.length > 0) {
      const currentSession = sessions[0];
      const otherMood = currentSession.game_data?.moods?.find(m => m.user !== user?.email);
      
      if (otherMood) {
        setPartnerMood(moods.find(m => m.id === otherMood.mood));
        setGamePhase('result');
        
        // Mark session complete
        updateMutation.mutate({
          id: currentSession.id,
          data: { status: 'completed', completed_at: new Date().toISOString() },
        });
      }
    }
  }, [sessions, gamePhase, user]);

  const submitMood = async (mood) => {
    setSelectedMood(mood);
    
    // Check for existing session
    let session = sessions[0];
    
    if (session) {
      // Add our mood to existing session
      const existingMoods = session.game_data?.moods || [];
      await updateMutation.mutateAsync({
        id: session.id,
        data: {
          game_data: {
            ...session.game_data,
            moods: [...existingMoods, { user: user.email, mood: mood.id }],
          },
        },
      });
      
      // Check if partner already submitted
      const partnerSubmission = existingMoods.find(m => m.user !== user.email);
      if (partnerSubmission) {
        setPartnerMood(moods.find(m => m.id === partnerSubmission.mood));
        setGamePhase('result');
        
        // Complete game and award rewards via backend
        const isMatch = mood.id === partnerSubmission.mood;
        await BackendAPI.completeGame(session.id, {
          perfect: isMatch,
          matched: isMatch,
          saved_content: { player1_mood: mood.id, player2_mood: partnerSubmission.mood },
        });
        
        return;
      }
    } else {
      // Create new session
      await createMutation.mutateAsync({
        game_type: 'mood_mirror',
        players: [user.email],
        status: 'in_progress',
        game_data: {
          moods: [{ user: user.email, mood: mood.id }],
        },
        started_at: new Date().toISOString(),
      });
    }
    
    setGamePhase('waiting');
  };

  const isMatch = selectedMood?.id === partnerMood?.id;

  const playAgain = () => {
    setSelectedMood(null);
    setPartnerMood(null);
    setGamePhase('select');
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <Link 
        to={createPageUrl('Arcade')} 
        className="flex items-center gap-2 text-stone-500 hover:text-stone-700"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Arcade</span>
      </Link>

      {/* Game Content */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-3xl shadow-lg border border-stone-100 overflow-hidden"
      >
        <AnimatePresence mode="wait">
          {gamePhase === 'select' && (
            <motion.div
              key="select"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="p-8"
            >
              <div className="text-center mb-8">
                <motion.div
                  animate={{ scale: [1, 1.1, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="w-16 h-16 bg-violet-100 rounded-2xl flex items-center justify-center mx-auto mb-4"
                >
                  <Sparkles className="w-8 h-8 text-violet-500" />
                </motion.div>
                <h2 className="text-2xl font-medium text-stone-800 mb-2">Mood Mirror</h2>
                <p className="text-stone-500">How are you feeling right now? Select secretly!</p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {moods.map((mood) => (
                  <motion.button
                    key={mood.id}
                    whileHover={{ scale: 1.05, y: -2 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => submitMood(mood)}
                    className={`p-4 rounded-2xl bg-gradient-to-br from-${mood.color}-50 to-${mood.color}-100 border border-${mood.color}-200/50 text-center hover:shadow-md transition-shadow`}
                  >
                    <span className="text-4xl block mb-2">{mood.emoji}</span>
                    <span className="text-sm text-stone-600">{mood.label}</span>
                  </motion.button>
                ))}
              </div>
            </motion.div>
          )}

          {gamePhase === 'waiting' && (
            <motion.div
              key="waiting"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="p-12 text-center"
            >
              <div className="mb-6">
                <span className="text-6xl">{selectedMood?.emoji}</span>
              </div>
              
              <h2 className="text-xl font-medium text-stone-800 mb-2">
                You're feeling {selectedMood?.label.toLowerCase()}
              </h2>
              
              <motion.div
                animate={{ opacity: [1, 0.5, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="text-stone-500 mb-8"
              >
                Waiting for your partner to share their mood...
              </motion.div>
              
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                className="w-8 h-8 border-2 border-rose-200 border-t-rose-500 rounded-full mx-auto"
              />
            </motion.div>
          )}

          {gamePhase === 'result' && (
            <motion.div
              key="result"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="p-8 text-center"
            >
              <div className="flex justify-center items-center gap-8 mb-6">
                <motion.div
                  initial={{ x: -50, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  className="text-center"
                >
                  <span className="text-6xl block mb-2">{selectedMood?.emoji}</span>
                  <span className="text-sm text-stone-500">You</span>
                </motion.div>
                
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.3 }}
                >
                  {isMatch ? (
                    <Heart className="w-10 h-10 text-rose-500 fill-rose-500" />
                  ) : (
                    <Heart className="w-10 h-10 text-rose-300" />
                  )}
                </motion.div>
                
                <motion.div
                  initial={{ x: 50, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  className="text-center"
                >
                  <span className="text-6xl block mb-2">{partnerMood?.emoji}</span>
                  <span className="text-sm text-stone-500">Partner</span>
                </motion.div>
              </div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className={`p-6 rounded-2xl mb-8 ${isMatch ? 'bg-gradient-to-r from-rose-50 to-purple-50' : 'bg-stone-50'}`}
              >
                <p className="text-lg text-stone-700">
                  {isMatch 
                    ? matchMessages[Math.floor(Math.random() * matchMessages.length)]
                    : mismatchMessages[Math.floor(Math.random() * mismatchMessages.length)]
                  }
                </p>
              </motion.div>

              {isMatch && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.7 }}
                  className="text-sm text-green-600 mb-6"
                >
                  +10 coins earned! 🪙
                </motion.div>
              )}

              <Button onClick={playAgain} className="bg-rose-500 hover:bg-rose-600 text-white">
                <RefreshCw className="w-4 h-4 mr-2" />
                Play Again
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}