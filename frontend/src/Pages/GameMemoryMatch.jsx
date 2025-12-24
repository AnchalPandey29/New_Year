import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { ArrowLeft, Puzzle, RotateCcw, Heart, Sparkles, Trophy } from 'lucide-react';
import { BackendAPI } from '@/components/BackendConnector';

const defaultSymbols = ['💕', '🌟', '🎵', '🌺', '🦋', '🌙', '✨', '🍀'];

export default function GameMemoryMatch() {
  const [cards, setCards] = useState([]);
  const [flipped, setFlipped] = useState([]);
  const [matched, setMatched] = useState([]);
  const [moves, setMoves] = useState(0);
  const [gamePhase, setGamePhase] = useState('start'); // start, playing, complete
  const [revealedMemory, setRevealedMemory] = useState(null);

  const [user, setUser] = useState(null);
  
  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    const currentUser = await base44.auth.me();
    setUser(currentUser);
  };

  const { data: memories = [] } = useQuery({
    queryKey: ['memories-for-match'],
    queryFn: () => base44.entities.Memory.filter({ is_locked: false }),
  });

  const initGame = () => {
    const symbols = [...defaultSymbols];
    const deck = [...symbols, ...symbols]
      .sort(() => Math.random() - 0.5)
      .map((symbol, index) => ({
        id: index,
        symbol,
        memoryIndex: symbols.indexOf(symbol),
      }));
    
    setCards(deck);
    setFlipped([]);
    setMatched([]);
    setMoves(0);
    setRevealedMemory(null);
    setGamePhase('playing');
  };

  const flipCard = (index) => {
    if (flipped.length === 2 || flipped.includes(index) || matched.includes(index)) return;
    
    const newFlipped = [...flipped, index];
    setFlipped(newFlipped);

    if (newFlipped.length === 2) {
      setMoves(m => m + 1);
      
      const [first, second] = newFlipped;
      if (cards[first].symbol === cards[second].symbol) {
        setMatched(prev => [...prev, first, second]);
        setFlipped([]);
        
        // Reveal memory
        const memoryIdx = cards[first].memoryIndex;
        if (memories[memoryIdx]) {
          setRevealedMemory(memories[memoryIdx]);
        }
        
        // Check win
        if (matched.length + 2 === cards.length) {
          setTimeout(async () => {
            setGamePhase('complete');
            // Award rewards via backend
            if (user) {
              await BackendAPI.awardCoins(user.email, 15, 'memory_match');
              await BackendAPI.awardHearts(user.email, 1);
            }
          }, 500);
        }
      } else {
        setTimeout(() => setFlipped([]), 1000);
      }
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
          <div className="flex items-center gap-4">
            <span className="text-sm text-stone-500">Moves: {moves}</span>
            <Button variant="outline" size="sm" onClick={initGame}>
              <RotateCcw className="w-4 h-4" />
            </Button>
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
          {gamePhase === 'start' && (
            <motion.div
              key="start"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="p-12 text-center"
            >
              <motion.div
                animate={{ rotate: [0, 10, -10, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="w-20 h-20 bg-teal-100 rounded-2xl flex items-center justify-center mx-auto mb-6"
              >
                <Puzzle className="w-10 h-10 text-teal-500" />
              </motion.div>
              <h2 className="text-2xl font-medium text-stone-800 mb-3">Memory Match</h2>
              <p className="text-stone-500 mb-8 max-w-md mx-auto">
                Match the cards to reveal your memories together. Each match unlocks something special!
              </p>
              <Button
                onClick={initGame}
                size="lg"
                className="bg-gradient-to-r from-teal-400 to-emerald-400 hover:from-teal-500 hover:to-emerald-500 text-white"
              >
                <Sparkles className="w-5 h-5 mr-2" />
                Start Game
              </Button>
            </motion.div>
          )}

          {gamePhase === 'playing' && (
            <motion.div
              key="playing"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="p-6"
            >
              {/* Card Grid */}
              <div className="grid grid-cols-4 gap-3 mb-6">
                {cards.map((card, index) => {
                  const isFlipped = flipped.includes(index) || matched.includes(index);
                  const isMatched = matched.includes(index);
                  
                  return (
                    <motion.button
                      key={card.id}
                      onClick={() => flipCard(index)}
                      whileHover={!isFlipped ? { scale: 1.05 } : {}}
                      whileTap={!isFlipped ? { scale: 0.95 } : {}}
                      className={`aspect-square rounded-xl text-4xl flex items-center justify-center transition-all duration-300 ${
                        isFlipped 
                          ? isMatched 
                            ? 'bg-gradient-to-br from-teal-100 to-teal-200 border-2 border-teal-300' 
                            : 'bg-gradient-to-br from-rose-50 to-rose-100 border-2 border-rose-200'
                          : 'bg-gradient-to-br from-stone-100 to-stone-200 border-2 border-stone-300 cursor-pointer hover:from-rose-50 hover:to-rose-100'
                      }`}
                    >
                      <motion.span
                        initial={false}
                        animate={{ 
                          rotateY: isFlipped ? 0 : 180,
                          scale: isFlipped ? 1 : 0.8,
                        }}
                        transition={{ duration: 0.3 }}
                      >
                        {isFlipped ? card.symbol : '?'}
                      </motion.span>
                    </motion.button>
                  );
                })}
              </div>

              {/* Revealed Memory */}
              <AnimatePresence>
                {revealedMemory && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    className="bg-gradient-to-r from-rose-50 to-purple-50 rounded-xl p-4 border border-rose-100"
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <Heart className="w-4 h-4 text-rose-400" />
                      <span className="text-sm font-medium text-rose-600">Memory Unlocked!</span>
                    </div>
                    <p className="text-stone-700">{revealedMemory.title}</p>
                    {revealedMemory.description && (
                      <p className="text-sm text-stone-500 mt-1">{revealedMemory.description}</p>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}

          {gamePhase === 'complete' && (
            <motion.div
              key="complete"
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
              
              <h2 className="text-2xl font-medium text-stone-800 mb-2">You did it! 🎉</h2>
              <p className="text-stone-500 mb-2">Completed in {moves} moves</p>
              <p className="text-sm text-green-600 mb-8">+15 coins earned! 🪙</p>
              
              <div className="flex justify-center gap-4">
                <Button onClick={initGame} className="bg-teal-500 hover:bg-teal-600 text-white">
                  <RotateCcw className="w-4 h-4 mr-2" />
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