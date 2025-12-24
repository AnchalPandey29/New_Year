import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { base44 } from '@/api/base44Client';
import { useMutation } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Heart, Sparkles, Calendar, User, ArrowRight } from 'lucide-react';

export default function Setup() {
  const [step, setStep] = useState(1);
  const [user, setUser] = useState(null);
  const [setupData, setSetupData] = useState({
    display_name: '',
    relationship_start_date: '2023-08-14',
    partner_email: '',
  });

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const currentUser = await base44.auth.me();
      setUser(currentUser);
      
      // Check if profile already exists
      const profiles = await base44.entities.UserProfile.filter({ 
        created_by: currentUser.email 
      });
      
      if (profiles.length > 0) {
        // Already set up, redirect to home
        window.location.href = createPageUrl('Home');
      }
    } catch (e) {
      console.log('User not logged in');
    }
  };

  const createMutation = useMutation({
    mutationFn: async (data) => {
      return await base44.entities.UserProfile.create({
        ...data,
        coins: 100, // Starting bonus
        hearts: 10,
        games_played: 0,
        memories_created: 0,
        streaks: {
          daily_visit: 1,
          game_together: 0,
        },
        achievements: ['welcome'],
      });
    },
    onSuccess: () => {
      window.location.href = createPageUrl('Home');
    },
  });

  const handleSubmit = () => {
    if (!setupData.display_name || !setupData.relationship_start_date) {
      alert('Please fill in all required fields');
      return;
    }
    
    createMutation.mutate(setupData);
  };

  const nextStep = () => {
    if (step === 1 && !setupData.display_name) {
      alert('Please enter your name');
      return;
    }
    if (step === 2 && !setupData.relationship_start_date) {
      alert('Please select your relationship start date');
      return;
    }
    setStep(step + 1);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-100 via-purple-50 to-pink-100 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md"
      >
        <div className="bg-white/90 backdrop-blur-xl rounded-3xl shadow-2xl p-8 border border-rose-200/50">
          {/* Logo */}
          <div className="text-center mb-8">
            <motion.div
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="w-20 h-20 bg-gradient-to-br from-rose-200 to-purple-200 rounded-full flex items-center justify-center mx-auto mb-4"
            >
              <Heart className="w-10 h-10 text-rose-500 fill-rose-500" />
            </motion.div>
            <h1 className="text-3xl font-light text-stone-800 mb-2">Welcome to Our Space</h1>
            <p className="text-stone-500">Let's set up your shared world</p>
          </div>

          {/* Progress */}
          <div className="flex justify-center gap-2 mb-8">
            {[1, 2, 3].map(i => (
              <div
                key={i}
                className={`h-1.5 rounded-full transition-all ${
                  i <= step ? 'bg-rose-400 w-12' : 'bg-stone-200 w-8'
                }`}
              />
            ))}
          </div>

          {/* Step Content */}
          <div className="min-h-64">
            {step === 1 && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-6"
              >
                <div className="text-center">
                  <User className="w-12 h-12 text-rose-400 mx-auto mb-4" />
                  <h2 className="text-xl font-medium text-stone-800 mb-2">What should we call you?</h2>
                  <p className="text-sm text-stone-500">Choose a name for this space</p>
                </div>
                
                <Input
                  placeholder="Your name or nickname"
                  value={setupData.display_name}
                  onChange={(e) => setSetupData(prev => ({ ...prev, display_name: e.target.value }))}
                  className="text-center text-lg border-stone-200"
                  autoFocus
                />
                
                <Button
                  onClick={nextStep}
                  className="w-full bg-gradient-to-r from-rose-400 to-purple-400 hover:from-rose-500 hover:to-purple-500 text-white"
                >
                  Continue <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-6"
              >
                <div className="text-center">
                  <Calendar className="w-12 h-12 text-rose-400 mx-auto mb-4" />
                  <h2 className="text-xl font-medium text-stone-800 mb-2">When did your story begin?</h2>
                  <p className="text-sm text-stone-500">Your relationship start date</p>
                </div>
                
                <Input
                  type="date"
                  value={setupData.relationship_start_date}
                  onChange={(e) => setSetupData(prev => ({ ...prev, relationship_start_date: e.target.value }))}
                  className="text-center border-stone-200"
                />
                
                <div className="flex gap-3">
                  <Button
                    variant="outline"
                    onClick={() => setStep(1)}
                    className="flex-1"
                  >
                    Back
                  </Button>
                  <Button
                    onClick={nextStep}
                    className="flex-1 bg-gradient-to-r from-rose-400 to-purple-400 hover:from-rose-500 hover:to-purple-500 text-white"
                  >
                    Continue <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </div>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-6"
              >
                <div className="text-center">
                  <Sparkles className="w-12 h-12 text-rose-400 mx-auto mb-4" />
                  <h2 className="text-xl font-medium text-stone-800 mb-2">Almost there!</h2>
                  <p className="text-sm text-stone-500">Partner's email (optional)</p>
                </div>
                
                <Input
                  type="email"
                  placeholder="partner@example.com"
                  value={setupData.partner_email}
                  onChange={(e) => setSetupData(prev => ({ ...prev, partner_email: e.target.value }))}
                  className="text-center border-stone-200"
                />
                
                <div className="bg-amber-50 rounded-xl p-4 text-center">
                  <p className="text-sm text-amber-700">
                    🎁 Starting bonus: 100 coins + 10 hearts!
                  </p>
                </div>
                
                <div className="flex gap-3">
                  <Button
                    variant="outline"
                    onClick={() => setStep(2)}
                    className="flex-1"
                  >
                    Back
                  </Button>
                  <Button
                    onClick={handleSubmit}
                    disabled={createMutation.isPending}
                    className="flex-1 bg-gradient-to-r from-rose-400 to-purple-400 hover:from-rose-500 hover:to-purple-500 text-white"
                  >
                    {createMutation.isPending ? 'Creating...' : 'Enter Our Space'} ✨
                  </Button>
                </div>
              </motion.div>
            )}
          </div>

          {/* Footer */}
          <div className="mt-8 pt-6 border-t border-stone-200 text-center">
            <p className="text-xs text-stone-400">
              A private space for two 💕
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}