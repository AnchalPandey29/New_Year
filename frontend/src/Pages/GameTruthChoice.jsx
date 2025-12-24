import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { base44 } from '@/api/base44Client';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { ArrowLeft, HelpCircle, Heart, Sparkles, RefreshCw, Send, ChevronRight } from 'lucide-react';

const questions = {
  fun: [
    "What's the most embarrassing thing you've done in front of me?",
    "If you could swap lives with me for a day, what would you do first?",
    "What's a weird habit of mine you secretly love?",
    "What's the funniest memory you have of us?",
    "If we had a theme song, what would it be?",
    "What's a ridiculous thing you'd love us to try together?",
  ],
  deep: [
    "What's something you've never told me but always wanted to?",
    "When do you feel most loved by me?",
    "What's your biggest fear about our future together?",
    "What's a moment when you fell in love with me all over again?",
    "What do you think is my greatest strength?",
    "Is there anything you wish we did more of together?",
  ],
  hypothetical: [
    "If we could live anywhere in the world, where would you choose and why?",
    "If you could relive one day with me, which would it be?",
    "If we won the lottery tomorrow, what's the first thing we'd do together?",
    "If we could have any superpower as a couple, what would you pick?",
    "If you could know one thing about our future, what would it be?",
  ],
};

export default function GameTruthChoice() {
  const [gamePhase, setGamePhase] = useState('start'); // start, question, answering, complete
  const [category, setCategory] = useState(null);
  const [currentQuestion, setCurrentQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [responses, setResponses] = useState([]);
  const [questionCount, setQuestionCount] = useState(0);
  const queryClient = useQueryClient();

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Memory.create(data),
    onSuccess: () => queryClient.invalidateQueries(['memories']),
  });

  const selectCategory = (cat) => {
    setCategory(cat);
    getNewQuestion(cat);
    setGamePhase('question');
  };

  const getNewQuestion = (cat = category) => {
    const categoryQuestions = questions[cat];
    const randomQ = categoryQuestions[Math.floor(Math.random() * categoryQuestions.length)];
    setCurrentQuestion(randomQ);
    setAnswer('');
  };

  const submitAnswer = () => {
    setResponses(prev => [...prev, { question: currentQuestion, answer, category }]);
    setQuestionCount(prev => prev + 1);
    
    if (questionCount >= 4) {
      setGamePhase('complete');
    } else {
      setGamePhase('question');
      getNewQuestion();
    }
  };

  const saveResponses = async () => {
    const responseText = responses.map((r, i) => 
      `Q${i + 1}: ${r.question}\nA: ${r.answer}`
    ).join('\n\n');

    await createMutation.mutateAsync({
      title: 'Truth or Choice Session',
      date: new Date().toISOString().split('T')[0],
      category: 'growth',
      description: responseText,
      reflection: 'A moment of honesty and connection through Truth or Choice.',
      year: new Date().getFullYear(),
    });
  };

  const resetGame = () => {
    setGamePhase('start');
    setCategory(null);
    setCurrentQuestion('');
    setAnswer('');
    setResponses([]);
    setQuestionCount(0);
  };

  const CategoryButton = ({ cat, label, icon: Icon, color }) => (
    <motion.button
      whileHover={{ scale: 1.02, y: -2 }}
      whileTap={{ scale: 0.98 }}
      onClick={() => selectCategory(cat)}
      className={`p-6 rounded-2xl bg-gradient-to-br ${color} border border-white/50 text-left`}
    >
      <Icon className="w-8 h-8 text-white/90 mb-3" />
      <h3 className="text-lg font-medium text-white">{label}</h3>
      <p className="text-sm text-white/70 mt-1">{questions[cat].length} questions</p>
    </motion.button>
  );

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <Link 
          to={createPageUrl('Arcade')} 
          className="flex items-center gap-2 text-stone-500 hover:text-stone-700"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Arcade</span>
        </Link>
        
        {gamePhase !== 'start' && gamePhase !== 'complete' && (
          <span className="text-sm text-stone-400">{questionCount + 1} / 5</span>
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
              className="p-8"
            >
              <div className="text-center mb-8">
                <motion.div
                  animate={{ rotate: [0, 10, -10, 0] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="w-16 h-16 bg-rose-100 rounded-2xl flex items-center justify-center mx-auto mb-4"
                >
                  <HelpCircle className="w-8 h-8 text-rose-500" />
                </motion.div>
                <h2 className="text-2xl font-medium text-stone-800 mb-2">Truth or Choice</h2>
                <p className="text-stone-500">Choose a category and answer honestly</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <CategoryButton 
                  cat="fun" 
                  label="Fun" 
                  icon={Sparkles} 
                  color="from-amber-400 to-orange-400" 
                />
                <CategoryButton 
                  cat="deep" 
                  label="Deep" 
                  icon={Heart} 
                  color="from-rose-400 to-pink-500" 
                />
                <CategoryButton 
                  cat="hypothetical" 
                  label="What If..." 
                  icon={HelpCircle} 
                  color="from-purple-400 to-indigo-500" 
                />
              </div>
            </motion.div>
          )}

          {gamePhase === 'question' && (
            <motion.div
              key="question"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              className="p-8"
            >
              <div className="bg-gradient-to-br from-rose-50 to-purple-50 rounded-2xl p-6 mb-6">
                <p className="text-xl text-stone-700 leading-relaxed text-center">
                  {currentQuestion}
                </p>
              </div>

              <Textarea
                placeholder="Share your honest answer..."
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                className="min-h-32 border-stone-200 mb-4"
              />

              <div className="flex justify-between">
                <Button 
                  variant="outline" 
                  onClick={() => getNewQuestion()}
                  className="border-stone-200"
                >
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Skip
                </Button>
                <Button
                  onClick={submitAnswer}
                  disabled={!answer.trim()}
                  className="bg-rose-500 hover:bg-rose-600 text-white"
                >
                  <Send className="w-4 h-4 mr-2" />
                  Submit
                </Button>
              </div>
            </motion.div>
          )}

          {gamePhase === 'complete' && (
            <motion.div
              key="complete"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="p-8 text-center"
            >
              <motion.div
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="w-20 h-20 bg-gradient-to-br from-rose-100 to-purple-100 rounded-full flex items-center justify-center mx-auto mb-6"
              >
                <Heart className="w-10 h-10 text-rose-500 fill-rose-500" />
              </motion.div>
              
              <h2 className="text-2xl font-medium text-stone-800 mb-2">Beautiful honesty 💕</h2>
              <p className="text-stone-500 mb-8">You answered {responses.length} questions together</p>

              {/* Response Summary */}
              <div className="text-left bg-stone-50 rounded-xl p-4 mb-6 max-h-64 overflow-y-auto">
                {responses.map((r, i) => (
                  <div key={i} className="mb-4 last:mb-0">
                    <p className="text-sm text-stone-500">{r.question}</p>
                    <p className="text-stone-700 mt-1">"{r.answer}"</p>
                  </div>
                ))}
              </div>

              <div className="flex justify-center gap-4">
                <Button onClick={saveResponses} variant="outline" disabled={createMutation.isPending}>
                  {createMutation.isPending ? 'Saving...' : 'Save to Memories'}
                </Button>
                <Button onClick={resetGame} className="bg-rose-500 hover:bg-rose-600 text-white">
                  Play Again
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}