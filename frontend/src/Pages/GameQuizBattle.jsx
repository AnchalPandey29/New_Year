import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { base44 } from '@/api/base44Client';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { ArrowLeft, Brain, Check, X, Trophy, RefreshCw, Sparkles } from 'lucide-react';

const questions = {
  easy: [
    { q: "What's your partner's favorite color?", type: "open" },
    { q: "What does your partner order at their favorite restaurant?", type: "open" },
    { q: "What's your partner's favorite movie genre?", type: "open" },
    { q: "What side of the bed does your partner prefer?", type: "open" },
    { q: "What's your partner's go-to comfort food?", type: "open" },
  ],
  medium: [
    { q: "What was your partner wearing when you first met?", type: "open" },
    { q: "What's your partner's biggest fear?", type: "open" },
    { q: "What makes your partner feel most loved?", type: "open" },
    { q: "What's your partner's dream vacation destination?", type: "open" },
    { q: "What does your partner do when they're stressed?", type: "open" },
  ],
  hard: [
    { q: "What's a childhood memory your partner often talks about?", type: "open" },
    { q: "What would your partner's dream day look like?", type: "open" },
    { q: "What's something your partner wishes they were better at?", type: "open" },
    { q: "What's your partner's love language?", type: "open" },
    { q: "What does your partner value most in relationships?", type: "open" },
  ],
};

export default function GameQuizBattle() {
  const [gamePhase, setGamePhase] = useState('start'); // start, playing, result
  const [difficulty, setDifficulty] = useState('easy');
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [currentAnswer, setCurrentAnswer] = useState('');
  const [score, setScore] = useState(0);
  const queryClient = useQueryClient();

  const currentQuestions = questions[difficulty];
  const currentQuestion = currentQuestions[currentQuestionIndex];

  const startGame = (diff) => {
    setDifficulty(diff);
    setCurrentQuestionIndex(0);
    setAnswers([]);
    setCurrentAnswer('');
    setScore(0);
    setGamePhase('playing');
  };

  const submitAnswer = () => {
    setAnswers(prev => [...prev, { 
      question: currentQuestion.q, 
      answer: currentAnswer,
      questionIndex: currentQuestionIndex,
    }]);
    
    // For now, every answer gets points (in a real game, partner would verify)
    setScore(prev => prev + 10);
    
    if (currentQuestionIndex < currentQuestions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
      setCurrentAnswer('');
    } else {
      setGamePhase('result');
    }
  };

  const resetGame = () => {
    setGamePhase('start');
    setCurrentQuestionIndex(0);
    setAnswers([]);
    setCurrentAnswer('');
    setScore(0);
  };

  const getDifficultyColor = (diff) => {
    switch (diff) {
      case 'easy': return 'from-green-400 to-emerald-400';
      case 'medium': return 'from-amber-400 to-orange-400';
      case 'hard': return 'from-rose-400 to-red-400';
      default: return 'from-purple-400 to-rose-400';
    }
  };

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
        
        {gamePhase === 'playing' && (
          <span className="text-sm text-stone-400">
            {currentQuestionIndex + 1} / {currentQuestions.length}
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
              className="p-12"
            >
              <div className="text-center mb-8">
                <motion.div
                  animate={{ rotate: [0, 10, -10, 0] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="w-20 h-20 bg-indigo-100 rounded-2xl flex items-center justify-center mx-auto mb-6"
                >
                  <Brain className="w-10 h-10 text-indigo-500" />
                </motion.div>
                <h2 className="text-2xl font-medium text-stone-800 mb-3">Quiz Battle</h2>
                <p className="text-stone-500">How well do you know each other?</p>
              </div>

              <div className="space-y-3">
                <p className="text-sm text-stone-500 text-center mb-4">Choose difficulty:</p>
                
                {['easy', 'medium', 'hard'].map((diff) => (
                  <motion.button
                    key={diff}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => startGame(diff)}
                    className={`w-full p-4 rounded-xl bg-gradient-to-r ${getDifficultyColor(diff)} text-white font-medium capitalize shadow-lg`}
                  >
                    {diff}
                    <span className="text-white/70 ml-2 text-sm">
                      ({diff === 'easy' ? '10' : diff === 'medium' ? '15' : '20'} pts each)
                    </span>
                  </motion.button>
                ))}
              </div>
            </motion.div>
          )}

          {gamePhase === 'playing' && (
            <motion.div
              key="playing"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              className="p-8"
            >
              {/* Progress */}
              <div className="mb-6">
                <div className="flex justify-between text-sm text-stone-500 mb-2">
                  <span>Question {currentQuestionIndex + 1}</span>
                  <span>Score: {score}</span>
                </div>
                <div className="h-2 bg-stone-100 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${((currentQuestionIndex + 1) / currentQuestions.length) * 100}%` }}
                    className={`h-full bg-gradient-to-r ${getDifficultyColor(difficulty)}`}
                  />
                </div>
              </div>

              {/* Question */}
              <div className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-xl p-6 mb-6 text-center">
                <p className="text-lg text-stone-700">{currentQuestion.q}</p>
              </div>

              {/* Answer */}
              <div className="space-y-4">
                <Input
                  placeholder="Your answer..."
                  value={currentAnswer}
                  onChange={(e) => setCurrentAnswer(e.target.value)}
                  className="text-center border-stone-200"
                  onKeyDown={(e) => e.key === 'Enter' && currentAnswer && submitAnswer()}
                />
                <Button
                  onClick={submitAnswer}
                  disabled={!currentAnswer.trim()}
                  className={`w-full bg-gradient-to-r ${getDifficultyColor(difficulty)} text-white`}
                >
                  {currentQuestionIndex < currentQuestions.length - 1 ? 'Next Question' : 'Finish Quiz'}
                </Button>
              </div>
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
              <motion.div
                initial={{ y: 20 }}
                animate={{ y: 0 }}
                className="w-20 h-20 bg-gradient-to-br from-amber-100 to-amber-200 rounded-full flex items-center justify-center mx-auto mb-6"
              >
                <Trophy className="w-10 h-10 text-amber-500" />
              </motion.div>
              
              <h2 className="text-2xl font-medium text-stone-800 mb-2">Quiz Complete! 🎉</h2>
              <p className="text-4xl font-light text-indigo-600 my-4">{score} points</p>
              <p className="text-sm text-green-600 mb-6">+{Math.floor(score / 10)} coins earned!</p>

              {/* Answers Review */}
              <div className="bg-stone-50 rounded-xl p-4 mb-6 text-left max-h-48 overflow-y-auto">
                <h4 className="text-sm font-medium text-stone-600 mb-3">Your Answers:</h4>
                {answers.map((a, i) => (
                  <div key={i} className="mb-3 last:mb-0">
                    <p className="text-xs text-stone-500">{a.question}</p>
                    <p className="text-stone-700">{a.answer}</p>
                  </div>
                ))}
              </div>

              <div className="flex justify-center gap-4">
                <Button onClick={resetGame} className="bg-indigo-500 hover:bg-indigo-600 text-white">
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Play Again
                </Button>
              </div>

              <p className="text-sm text-stone-400 mt-6">
                💡 Share your answers with your partner to see how well you did!
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}