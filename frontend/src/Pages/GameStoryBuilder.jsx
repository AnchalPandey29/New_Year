import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { ArrowLeft, BookOpen, Send, RefreshCw, Save, Sparkles, User } from 'lucide-react';
import moment from 'moment';

const prompts = [
  "Once upon a time, in a cozy little house...",
  "The adventure began on a rainy afternoon when...",
  "They looked into each other's eyes and knew that...",
  "In a world where love was magic, two hearts...",
  "The letter arrived unexpectedly, and it read...",
  "Years from now, when they look back at this moment...",
];

export default function GameStoryBuilder() {
  const queryClient = useQueryClient();
  const [gamePhase, setGamePhase] = useState('start'); // start, writing, waiting, complete
  const [storyContent, setStoryContent] = useState('');
  const [myContribution, setMyContribution] = useState('');
  const [user, setUser] = useState(null);
  const [currentSession, setCurrentSession] = useState(null);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    const currentUser = await base44.auth.me();
    setUser(currentUser);
  };

  const { data: sessions = [] } = useQuery({
    queryKey: ['story-sessions'],
    queryFn: () => base44.entities.GameSession.filter({ game_type: 'story_builder' }),
    refetchInterval: gamePhase === 'waiting' ? 3000 : false,
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.GameSession.create(data),
    onSuccess: (data) => {
      queryClient.invalidateQueries(['story-sessions']);
      setCurrentSession(data);
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.GameSession.update(id, data),
    onSuccess: () => queryClient.invalidateQueries(['story-sessions']),
  });

  // Check for existing sessions or partner contributions
  useEffect(() => {
    if (gamePhase === 'waiting' && currentSession) {
      const updatedSession = sessions.find(s => s.id === currentSession.id);
      if (updatedSession) {
        const storyParts = updatedSession.game_data?.story_parts || [];
        const partnerPart = storyParts.find(p => p.user !== user?.email);
        
        if (partnerPart && storyParts.length > currentSession.game_data?.story_parts?.length) {
          setCurrentSession(updatedSession);
          setStoryContent(storyParts.map(p => p.text).join('\n\n'));
          setGamePhase('writing');
        }
      }
    }
  }, [sessions, gamePhase, currentSession, user]);

  const startGame = async () => {
    // Check for existing in-progress session
    const existingSession = sessions.find(s => s.status === 'in_progress');
    
    if (existingSession) {
      setCurrentSession(existingSession);
      const parts = existingSession.game_data?.story_parts || [];
      setStoryContent(parts.map(p => p.text).join('\n\n'));
      setGamePhase('writing');
    } else {
      // Create new session with random prompt
      const prompt = prompts[Math.floor(Math.random() * prompts.length)];
      const session = await createMutation.mutateAsync({
        game_type: 'story_builder',
        players: [user.email],
        status: 'in_progress',
        game_data: {
          prompt,
          story_parts: [{ user: 'system', text: prompt }],
          turn_count: 0,
        },
        started_at: new Date().toISOString(),
      });
      setStoryContent(prompt);
      setGamePhase('writing');
    }
  };

  const submitContribution = async () => {
    if (!myContribution.trim() || !currentSession) return;
    
    const storyParts = [
      ...(currentSession.game_data?.story_parts || []),
      { user: user.email, text: myContribution, timestamp: new Date().toISOString() },
    ];
    
    const turnCount = (currentSession.game_data?.turn_count || 0) + 1;
    const isComplete = turnCount >= 8; // 4 turns each
    
    await updateMutation.mutateAsync({
      id: currentSession.id,
      data: {
        game_data: {
          ...currentSession.game_data,
          story_parts: storyParts,
          turn_count: turnCount,
        },
        current_turn: user.email,
        status: isComplete ? 'completed' : 'in_progress',
        completed_at: isComplete ? new Date().toISOString() : null,
        coins_earned: isComplete ? 25 : 0,
      },
    });

    setCurrentSession(prev => ({
      ...prev,
      game_data: { ...prev.game_data, story_parts: storyParts, turn_count: turnCount },
    }));
    
    setStoryContent(storyParts.map(p => p.text).join('\n\n'));
    setMyContribution('');
    
    if (isComplete) {
      setGamePhase('complete');
    } else {
      setGamePhase('waiting');
    }
  };

  const saveAsMemory = async () => {
    await base44.entities.Memory.create({
      title: 'Our Collaborative Story',
      date: new Date().toISOString().split('T')[0],
      category: 'fun',
      description: storyContent,
      reflection: 'A story we built together, word by word.',
      year: new Date().getFullYear(),
    });
    queryClient.invalidateQueries(['memories']);
  };

  const resetGame = () => {
    setGamePhase('start');
    setStoryContent('');
    setMyContribution('');
    setCurrentSession(null);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <Link 
          to={createPageUrl('Arcade')} 
          className="flex items-center gap-2 text-stone-500 hover:text-stone-700"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Arcade</span>
        </Link>
        
        {currentSession && gamePhase !== 'start' && gamePhase !== 'complete' && (
          <span className="text-sm text-stone-400">
            Turn {currentSession.game_data?.turn_count || 0} / 8
          </span>
        )}
      </div>

      {/* Game Content */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-3xl shadow-lg border border-stone-100 overflow-hidden"
      >
        <AnimatePresence mode="wait">
          {gamePhase === 'start' && (
            <motion.div
              key="start"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="p-12 text-center"
            >
              <motion.div
                animate={{ rotate: [0, 5, -5, 0] }}
                transition={{ duration: 3, repeat: Infinity }}
                className="w-20 h-20 bg-purple-100 rounded-2xl flex items-center justify-center mx-auto mb-6"
              >
                <BookOpen className="w-10 h-10 text-purple-500" />
              </motion.div>
              <h2 className="text-2xl font-medium text-stone-800 mb-3">Story Builder</h2>
              <p className="text-stone-500 mb-8 max-w-md mx-auto">
                Create a story together, one paragraph at a time. Take turns and see where your imagination leads!
              </p>
              <Button
                onClick={startGame}
                size="lg"
                className="bg-gradient-to-r from-purple-400 to-rose-400 hover:from-purple-500 hover:to-rose-500 text-white"
              >
                <Sparkles className="w-5 h-5 mr-2" />
                Start Writing
              </Button>
            </motion.div>
          )}

          {gamePhase === 'writing' && (
            <motion.div
              key="writing"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="p-6"
            >
              {/* Story So Far */}
              <div className="bg-gradient-to-r from-purple-50 to-rose-50 rounded-xl p-6 mb-6 max-h-64 overflow-y-auto">
                <h3 className="text-sm font-medium text-purple-600 mb-3">Story so far...</h3>
                <div className="prose prose-sm prose-stone">
                  {currentSession?.game_data?.story_parts?.map((part, i) => (
                    <p key={i} className={`text-stone-700 ${part.user === 'system' ? 'italic' : ''}`}>
                      {part.user !== 'system' && (
                        <span className="text-xs text-purple-400 mr-2">
                          [{part.user === user?.email ? 'You' : 'Partner'}]
                        </span>
                      )}
                      {part.text}
                    </p>
                  ))}
                </div>
              </div>

              {/* Your Turn */}
              <div className="space-y-4">
                <p className="text-sm text-stone-500 text-center">Your turn to continue the story...</p>
                <Textarea
                  placeholder="Continue the story..."
                  value={myContribution}
                  onChange={(e) => setMyContribution(e.target.value)}
                  className="min-h-32 border-stone-200"
                  maxLength={500}
                />
                <div className="flex justify-between items-center">
                  <span className="text-xs text-stone-400">{myContribution.length}/500</span>
                  <Button
                    onClick={submitContribution}
                    disabled={!myContribution.trim() || updateMutation.isPending}
                    className="bg-purple-500 hover:bg-purple-600 text-white"
                  >
                    <Send className="w-4 h-4 mr-2" />
                    {updateMutation.isPending ? 'Sending...' : 'Submit'}
                  </Button>
                </div>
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
              <motion.div
                animate={{ opacity: [1, 0.5, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-6"
              >
                <User className="w-8 h-8 text-purple-500" />
              </motion.div>
              
              <h2 className="text-xl font-medium text-stone-800 mb-2">
                Waiting for your partner...
              </h2>
              <p className="text-stone-500 mb-6">
                They're crafting the next part of your story
              </p>
              
              <div className="bg-stone-50 rounded-xl p-4 max-w-md mx-auto">
                <p className="text-sm text-stone-600 italic">
                  "{myContribution?.substring(0, 100)}..."
                </p>
                <p className="text-xs text-stone-400 mt-2">Your last contribution</p>
              </div>
            </motion.div>
          )}

          {gamePhase === 'complete' && (
            <motion.div
              key="complete"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="p-6"
            >
              <div className="text-center mb-6">
                <motion.div
                  animate={{ scale: [1, 1.1, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="w-16 h-16 bg-gradient-to-br from-purple-100 to-rose-100 rounded-full flex items-center justify-center mx-auto mb-4"
                >
                  <BookOpen className="w-8 h-8 text-purple-500" />
                </motion.div>
                <h2 className="text-xl font-medium text-stone-800 mb-2">Story Complete! 📖</h2>
                <p className="text-sm text-green-600">+25 coins earned!</p>
              </div>

              <div className="bg-gradient-to-r from-purple-50 to-rose-50 rounded-xl p-6 mb-6 max-h-80 overflow-y-auto">
                <div className="prose prose-sm prose-stone">
                  {currentSession?.game_data?.story_parts?.map((part, i) => (
                    <p key={i} className="text-stone-700">
                      {part.text}
                    </p>
                  ))}
                </div>
              </div>

              <div className="flex justify-center gap-4">
                <Button onClick={saveAsMemory} variant="outline">
                  <Save className="w-4 h-4 mr-2" />
                  Save to Memories
                </Button>
                <Button onClick={resetGame} className="bg-purple-500 hover:bg-purple-600 text-white">
                  <RefreshCw className="w-4 h-4 mr-2" />
                  New Story
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}