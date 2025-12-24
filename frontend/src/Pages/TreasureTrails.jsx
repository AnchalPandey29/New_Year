import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import {
  Map, Compass, Lock, Unlock, Star, Gift,
  HelpCircle, Gamepad2, Brain, Heart, Check, X, ChevronRight
} from 'lucide-react';
import moment from 'moment';

const stepIcons = {
  riddle: HelpCircle,
  game: Gamepad2,
  question: Brain,
  reflection: Heart,
};

export default function TreasureTrails() {
  const queryClient = useQueryClient();
  const [selectedTrail, setSelectedTrail] = useState(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [answer, setAnswer] = useState('');
  const [showResult, setShowResult] = useState(null);
  const [user, setUser] = useState(null);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    const currentUser = await base44.auth.me();
    setUser(currentUser);
  };

  const { data: trails = [] } = useQuery({
    queryKey: ['treasure-trails'],
    queryFn: () => base44.entities.TreasureTrail.list('-created_date'),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.TreasureTrail.update(id, data),
    onSuccess: () => queryClient.invalidateQueries(['treasure-trails']),
  });

  const startTrail = (trail) => {
    // Find first incomplete step
    const firstIncomplete = trail.steps?.findIndex(s => !s.is_completed) ?? 0;
    setCurrentStep(firstIncomplete >= 0 ? firstIncomplete : 0);
    setSelectedTrail(trail);
    setAnswer('');
    setShowResult(null);
  };

  const checkAnswer = () => {
    if (!selectedTrail) return;
    
    const step = selectedTrail.steps[currentStep];
    const isCorrect = answer.toLowerCase().trim() === step.answer.toLowerCase().trim();
    
    setShowResult(isCorrect);
    
    if (isCorrect) {
      // Mark step complete
      const updatedSteps = [...selectedTrail.steps];
      updatedSteps[currentStep] = { ...updatedSteps[currentStep], is_completed: true };
      
      const allComplete = updatedSteps.every(s => s.is_completed);
      
      updateMutation.mutate({
        id: selectedTrail.id,
        data: {
          steps: updatedSteps,
          is_completed: allComplete,
          completed_by: allComplete 
            ? [...(selectedTrail.completed_by || []), user?.email]
            : selectedTrail.completed_by,
        },
      });
      
      setSelectedTrail(prev => ({ ...prev, steps: updatedSteps, is_completed: allComplete }));
    }
  };

  const nextStep = () => {
    if (currentStep < selectedTrail.steps.length - 1) {
      setCurrentStep(prev => prev + 1);
      setAnswer('');
      setShowResult(null);
    }
  };

  const activeTrails = trails.filter(t => !t.is_completed);
  const completedTrails = trails.filter(t => t.is_completed);

  const difficultyColors = {
    easy: 'bg-green-100 text-green-700',
    medium: 'bg-amber-100 text-amber-700',
    hard: 'bg-rose-100 text-rose-700',
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="relative overflow-hidden bg-gradient-to-br from-teal-100 via-emerald-50 to-green-100 rounded-3xl p-8">
        <motion.div 
          className="absolute -top-20 -right-20 w-64 h-64 bg-teal-200/30 rounded-full blur-3xl"
          animate={{ rotate: 360 }}
          transition={{ duration: 30, repeat: Infinity, ease: 'linear' }}
        />
        
        <div className="relative">
          <div className="flex items-center gap-3 mb-4">
            <motion.div
              animate={{ rotate: [0, 15, -15, 0] }}
              transition={{ duration: 3, repeat: Infinity }}
            >
              <Map className="w-8 h-8 text-teal-600" />
            </motion.div>
            <h1 className="text-2xl font-light text-stone-800">Treasure Trails</h1>
          </div>
          
          <p className="text-stone-600 max-w-md">
            Embark on discovery journeys together. Solve riddles, play mini-games, and unlock special rewards!
          </p>
        </div>
      </div>

      {/* Active Trails */}
      <div>
        <h2 className="text-lg font-medium text-stone-700 mb-4">Active Trails</h2>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {activeTrails.map((trail, index) => {
            const completedSteps = trail.steps?.filter(s => s.is_completed).length || 0;
            const totalSteps = trail.steps?.length || 0;
            const progress = totalSteps > 0 ? (completedSteps / totalSteps) * 100 : 0;
            
            return (
              <motion.div
                key={trail.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                onClick={() => startTrail(trail)}
                className="bg-white rounded-2xl p-6 border border-stone-100 cursor-pointer hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 rounded-xl bg-teal-100 flex items-center justify-center">
                    <Compass className="w-6 h-6 text-teal-600" />
                  </div>
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${difficultyColors[trail.difficulty] || 'bg-stone-100 text-stone-600'}`}>
                    {trail.difficulty || 'medium'}
                  </span>
                </div>
                
                <h3 className="font-medium text-stone-800 mb-2">{trail.title}</h3>
                <p className="text-sm text-stone-500 line-clamp-2 mb-4">{trail.description}</p>
                
                {/* Progress */}
                <div className="space-y-2">
                  <div className="flex justify-between text-xs text-stone-400">
                    <span>{completedSteps} of {totalSteps} steps</span>
                    <span>{Math.round(progress)}%</span>
                  </div>
                  <div className="h-2 bg-stone-100 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${progress}%` }}
                      className="h-full bg-gradient-to-r from-teal-400 to-emerald-400"
                    />
                  </div>
                </div>
                
                {/* Reward Preview */}
                <div className="flex items-center gap-2 mt-4 text-sm text-amber-600">
                  <Gift className="w-4 h-4" />
                  <span>
                    {trail.reward_type === 'coins' 
                      ? `${trail.reward_amount} coins`
                      : trail.reward_type === 'letter'
                      ? 'Special letter'
                      : 'Mystery reward'}
                  </span>
                </div>
              </motion.div>
            );
          })}
          
          {activeTrails.length === 0 && (
            <div className="col-span-full text-center py-12">
              <Map className="w-12 h-12 text-stone-300 mx-auto mb-4" />
              <p className="text-stone-500">No active trails</p>
              <p className="text-sm text-stone-400 mt-1">New adventures coming soon!</p>
            </div>
          )}
        </div>
      </div>

      {/* Completed Trails */}
      {completedTrails.length > 0 && (
        <div>
          <h2 className="text-lg font-medium text-stone-700 mb-4">Completed Adventures</h2>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {completedTrails.map((trail, index) => (
              <motion.div
                key={trail.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="bg-gradient-to-br from-green-50 to-teal-50 rounded-2xl p-6 border border-green-200/50"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 rounded-xl bg-green-100 flex items-center justify-center">
                    <Check className="w-6 h-6 text-green-600" />
                  </div>
                  <Star className="w-5 h-5 text-amber-500" />
                </div>
                
                <h3 className="font-medium text-stone-800 mb-2">{trail.title}</h3>
                <p className="text-sm text-green-600">Completed! 🎉</p>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Trail Play Modal */}
      <Dialog open={!!selectedTrail} onOpenChange={() => setSelectedTrail(null)}>
        <DialogContent className="max-w-lg">
          {selectedTrail && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <Compass className="w-5 h-5 text-teal-500" />
                  {selectedTrail.title}
                </DialogTitle>
              </DialogHeader>

              {/* Progress Steps */}
              <div className="flex items-center justify-center gap-2 py-4">
                {selectedTrail.steps?.map((step, i) => {
                  const Icon = stepIcons[step.type] || HelpCircle;
                  return (
                    <div key={i} className="flex items-center">
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center ${
                          step.is_completed
                            ? 'bg-green-100 text-green-600'
                            : i === currentStep
                            ? 'bg-teal-100 text-teal-600 ring-2 ring-teal-400'
                            : 'bg-stone-100 text-stone-400'
                        }`}
                      >
                        {step.is_completed ? (
                          <Check className="w-5 h-5" />
                        ) : (
                          <Icon className="w-5 h-5" />
                        )}
                      </div>
                      {i < selectedTrail.steps.length - 1 && (
                        <div className={`w-8 h-0.5 ${step.is_completed ? 'bg-green-300' : 'bg-stone-200'}`} />
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Current Step Content */}
              {selectedTrail.is_completed ? (
                <div className="text-center py-8">
                  <motion.div
                    animate={{ scale: [1, 1.1, 1], rotate: [0, 5, -5, 0] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="w-20 h-20 bg-gradient-to-br from-amber-100 to-amber-200 rounded-full flex items-center justify-center mx-auto mb-4"
                  >
                    <Gift className="w-10 h-10 text-amber-600" />
                  </motion.div>
                  <h3 className="text-xl font-medium text-stone-800 mb-2">Trail Complete! 🎉</h3>
                  <p className="text-stone-500 mb-4">
                    You've completed this treasure trail!
                  </p>
                  <p className="text-amber-600 font-medium">
                    +{selectedTrail.reward_amount || 20} coins earned!
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {selectedTrail.steps?.[currentStep] && (
                    <>
                      <div className="bg-gradient-to-r from-teal-50 to-emerald-50 rounded-xl p-6 text-center">
                        <p className="text-sm text-teal-600 mb-2 capitalize">
                          {selectedTrail.steps[currentStep].type}
                        </p>
                        <p className="text-lg text-stone-700">
                          {selectedTrail.steps[currentStep].content}
                        </p>
                      </div>

                      <AnimatePresence mode="wait">
                        {showResult === null ? (
                          <motion.div
                            key="input"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="space-y-3"
                          >
                            <Input
                              placeholder="Your answer..."
                              value={answer}
                              onChange={(e) => setAnswer(e.target.value)}
                              className="text-center border-stone-200"
                            />
                            <Button
                              onClick={checkAnswer}
                              disabled={!answer.trim()}
                              className="w-full bg-teal-500 hover:bg-teal-600 text-white"
                            >
                              Submit Answer
                            </Button>
                            {selectedTrail.steps[currentStep].hint && (
                              <p className="text-xs text-center text-stone-400">
                                Hint: {selectedTrail.steps[currentStep].hint}
                              </p>
                            )}
                          </motion.div>
                        ) : showResult ? (
                          <motion.div
                            key="correct"
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0 }}
                            className="text-center py-4"
                          >
                            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                              <Check className="w-8 h-8 text-green-600" />
                            </div>
                            <p className="text-green-600 font-medium mb-4">Correct! 🎉</p>
                            {currentStep < selectedTrail.steps.length - 1 ? (
                              <Button onClick={nextStep} className="bg-teal-500 hover:bg-teal-600 text-white">
                                Next Step <ChevronRight className="w-4 h-4 ml-1" />
                              </Button>
                            ) : (
                              <Button onClick={() => setSelectedTrail({ ...selectedTrail, is_completed: true })}>
                                Claim Reward
                              </Button>
                            )}
                          </motion.div>
                        ) : (
                          <motion.div
                            key="incorrect"
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0 }}
                            className="text-center py-4"
                          >
                            <div className="w-16 h-16 bg-rose-100 rounded-full flex items-center justify-center mx-auto mb-3">
                              <X className="w-8 h-8 text-rose-600" />
                            </div>
                            <p className="text-rose-600 font-medium mb-4">Not quite right, try again!</p>
                            <Button
                              onClick={() => { setShowResult(null); setAnswer(''); }}
                              variant="outline"
                            >
                              Try Again
                            </Button>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </>
                  )}
                </div>
              )}
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}