import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { ArrowLeft, Zap, Heart, Star, Target, RefreshCw, Trophy } from 'lucide-react';
import { BackendAPI } from '@/components/BackendConnector';

const games = [
  { id: 'tap', name: 'Heart Catcher', icon: Heart, color: 'rose', description: 'Tap the hearts!' },
  { id: 'dodge', name: 'Star Dodge', icon: Star, color: 'amber', description: 'Avoid the obstacles!' },
  { id: 'target', name: 'Quick Aim', icon: Target, color: 'blue', description: 'Hit the targets!' },
];

export default function GameReactionArcade() {
  const [selectedGame, setSelectedGame] = useState(null);
  const [gamePhase, setGamePhase] = useState('select'); // select, playing, result
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);
  const [targets, setTargets] = useState([]);
  const gameAreaRef = useRef(null);

  useEffect(() => {
    let interval;
    if (gamePhase === 'playing' && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(t => t - 1);
      }, 1000);
    } else if (timeLeft === 0 && gamePhase === 'playing') {
      setGamePhase('result');
    }
    return () => clearInterval(interval);
  }, [gamePhase, timeLeft]);

  useEffect(() => {
    let spawnInterval;
    if (gamePhase === 'playing') {
      spawnInterval = setInterval(() => {
        spawnTarget();
      }, 800);
    }
    return () => clearInterval(spawnInterval);
  }, [gamePhase, selectedGame]);

  const startGame = (game) => {
    setSelectedGame(game);
    setScore(0);
    setTimeLeft(30);
    setTargets([]);
    setGamePhase('playing');
  };

  const spawnTarget = () => {
    if (!gameAreaRef.current) return;
    
    const rect = gameAreaRef.current.getBoundingClientRect();
    const newTarget = {
      id: Date.now(),
      x: Math.random() * (rect.width - 60),
      y: Math.random() * (rect.height - 60),
      type: selectedGame?.id === 'dodge' ? (Math.random() > 0.3 ? 'good' : 'bad') : 'good',
      createdAt: Date.now(),
    };
    
    setTargets(prev => [...prev.slice(-10), newTarget]);
    
    // Auto-remove after 2 seconds
    setTimeout(() => {
      setTargets(prev => prev.filter(t => t.id !== newTarget.id));
    }, 2000);
  };

  const hitTarget = (target) => {
    if (target.type === 'good') {
      setScore(s => s + 10);
    } else {
      setScore(s => Math.max(0, s - 5));
    }
    setTargets(prev => prev.filter(t => t.id !== target.id));
  };

  const resetGame = () => {
    setGamePhase('select');
    setSelectedGame(null);
    setScore(0);
    setTimeLeft(30);
    setTargets([]);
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
        
        {gamePhase === 'playing' && (
          <div className="flex items-center gap-4">
            <span className="text-sm text-stone-500">Score: {score}</span>
            <span className={`text-sm font-medium ${timeLeft <= 10 ? 'text-rose-500' : 'text-stone-500'}`}>
              {timeLeft}s
            </span>
          </div>
        )}
      </div>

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
              className="p-12"
            >
              <div className="text-center mb-8">
                <motion.div
                  animate={{ rotate: [0, 10, -10, 0] }}
                  transition={{ duration: 1, repeat: Infinity }}
                  className="w-20 h-20 bg-orange-100 rounded-2xl flex items-center justify-center mx-auto mb-6"
                >
                  <Zap className="w-10 h-10 text-orange-500" />
                </motion.div>
                <h2 className="text-2xl font-medium text-stone-800 mb-3">Reaction Arcade</h2>
                <p className="text-stone-500">Quick reflexes, stress relief!</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {games.map((game) => (
                  <motion.button
                    key={game.id}
                    whileHover={{ scale: 1.02, y: -2 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => startGame(game)}
                    className={`p-6 rounded-2xl bg-gradient-to-br from-${game.color}-50 to-${game.color}-100 border border-${game.color}-200/50 text-center`}
                  >
                    <game.icon className={`w-10 h-10 text-${game.color}-500 mx-auto mb-3`} />
                    <h3 className="font-medium text-stone-700">{game.name}</h3>
                    <p className="text-xs text-stone-500 mt-1">{game.description}</p>
                  </motion.button>
                ))}
              </div>
            </motion.div>
          )}

          {gamePhase === 'playing' && (
            <motion.div
              key="playing"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="p-4"
            >
              <div 
                ref={gameAreaRef}
                className="relative h-96 bg-gradient-to-br from-stone-50 to-stone-100 rounded-xl overflow-hidden"
              >
                <AnimatePresence>
                  {targets.map((target) => (
                    <motion.button
                      key={target.id}
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0, opacity: 0 }}
                      onClick={() => hitTarget(target)}
                      className="absolute"
                      style={{ left: target.x, top: target.y }}
                    >
                      {target.type === 'good' ? (
                        <motion.div
                          animate={{ scale: [1, 1.1, 1] }}
                          transition={{ duration: 0.5, repeat: Infinity }}
                          className={`w-14 h-14 rounded-full bg-gradient-to-br from-${selectedGame?.color || 'rose'}-400 to-${selectedGame?.color || 'rose'}-500 flex items-center justify-center shadow-lg`}
                        >
                          {React.createElement(selectedGame?.icon || Heart, {
                            className: "w-7 h-7 text-white"
                          })}
                        </motion.div>
                      ) : (
                        <motion.div
                          animate={{ rotate: [0, 10, -10, 0] }}
                          transition={{ duration: 0.3, repeat: Infinity }}
                          className="w-14 h-14 rounded-full bg-gradient-to-br from-stone-400 to-stone-500 flex items-center justify-center shadow-lg"
                        >
                          <span className="text-2xl">💥</span>
                        </motion.div>
                      )}
                    </motion.button>
                  ))}
                </AnimatePresence>

                {/* Instructions */}
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-center">
                  <p className="text-sm text-stone-400">
                    {selectedGame?.id === 'dodge' 
                      ? 'Tap hearts ❤️, avoid bombs 💥!' 
                      : 'Tap as many as you can!'}
                  </p>
                </div>
              </div>
            </motion.div>
          )}

          {gamePhase === 'result' && (
            <motion.div
              key="result"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="p-12 text-center"
            >
              <motion.div
                initial={{ y: 20 }}
                animate={{ y: 0 }}
                className="w-20 h-20 bg-gradient-to-br from-amber-100 to-amber-200 rounded-full flex items-center justify-center mx-auto mb-6"
              >
                <Trophy className="w-10 h-10 text-amber-500" />
              </motion.div>
              
              <h2 className="text-2xl font-medium text-stone-800 mb-2">Time's Up! ⚡</h2>
              <p className="text-4xl font-light text-orange-600 my-4">{score} points</p>
              <p className="text-sm text-green-600 mb-8">+{Math.floor(score / 5)} coins earned!</p>

              <div className="flex justify-center gap-4">
                <Button onClick={() => startGame(selectedGame)} variant="outline">
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Play Again
                </Button>
                <Button onClick={resetGame} className="bg-orange-500 hover:bg-orange-600 text-white">
                  Try Another
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}