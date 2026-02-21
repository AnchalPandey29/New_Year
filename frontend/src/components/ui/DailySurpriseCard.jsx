import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Gift, Sparkles, MessageCircle, Target, Lightbulb, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function DailySurpriseCard({ surprise, onClaim }) {
  const [isRevealed, setIsRevealed] = useState(false);
  const [isClaimed, setIsClaimed] = useState(surprise?.is_claimed || false);

  const typeConfig = {
    message: { icon: MessageCircle, color: 'rose', label: 'Sweet Message' },
    challenge: { icon: Target, color: 'amber', label: 'Fun Challenge' },
    hint: { icon: Lightbulb, color: 'purple', label: 'Treasure Hint' },
    reward: { icon: Star, color: 'teal', label: 'Bonus Reward' },
    memory: { icon: Sparkles, color: 'pink', label: 'Memory Spark' },
    question: { icon: MessageCircle, color: 'indigo', label: 'Question for You' },
  };

  const config = typeConfig[surprise?.type] || typeConfig.message;
  const Icon = config.icon;

  const handleReveal = () => {
    setIsRevealed(true);
  };

  const handleClaim = () => {
    setIsClaimed(true);
    onClaim?.(surprise);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-gradient-to-br from-amber-50 via-rose-50 to-purple-50 rounded-2xl p-6 border border-amber-100/50 relative overflow-hidden"
    >
      <motion.div
        className="absolute -top-10 -right-10 w-32 h-32 bg-amber-200/20 rounded-full blur-2xl"
        animate={{ scale: [1, 1.2, 1] }}
        transition={{ duration: 4, repeat: Infinity }}
      />
      
      <div className="relative">
        <div className="flex items-center gap-2 mb-4">
          <Gift className="w-5 h-5 text-amber-500" />
          <span className="text-sm font-medium text-amber-700">Today's Surprise</span>
        </div>

        <AnimatePresence mode="wait">
          {!isRevealed ? (
            <motion.div
              key="hidden"
              exit={{ opacity: 0, scale: 0.9 }}
              className="text-center py-6"
            >
              <motion.div
                animate={{ rotate: [0, 5, -5, 0], y: [0, -5, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="inline-block mb-4"
              >
                <div className="w-16 h-16 bg-gradient-to-br from-amber-200 to-rose-200 rounded-2xl flex items-center justify-center shadow-lg">
                  <Gift className="w-8 h-8 text-amber-700" />
                </div>
              </motion.div>
              <p className="text-stone-500 mb-4">Something special is waiting...</p>
              <Button
                onClick={handleReveal}
                className="bg-gradient-to-r from-amber-400 to-rose-400 hover:from-amber-500 hover:to-rose-500 text-white shadow-lg"
              >
                <Sparkles className="w-4 h-4 mr-2" />
                Reveal
              </Button>
            </motion.div>
          ) : (
            <motion.div
              key="revealed"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="py-4"
            >
              <div className="flex items-center gap-2 mb-3">
                <Icon className={`w-5 h-5 text-${config.color}-500`} />
                <span className={`text-sm font-medium text-${config.color}-600`}>{config.label}</span>
              </div>
              
              <p className="text-stone-700 leading-relaxed mb-4">
                {surprise?.content || "Every day with you is a gift. 💕"}
              </p>

              {surprise?.reward_coins > 0 && !isClaimed && (
                <Button
                  onClick={handleClaim}
                  variant="outline"
                  className="border-amber-300 text-amber-700 hover:bg-amber-50"
                >
                  Claim +{surprise.reward_coins} coins
                </Button>
              )}
              
              {isClaimed && (
                <span className="text-sm text-green-600">✓ Claimed!</span>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}