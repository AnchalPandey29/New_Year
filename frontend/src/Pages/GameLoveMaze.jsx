import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { ArrowLeft, Heart, RefreshCcw, Trophy, ArrowUp, ArrowDown, ArrowLeftIcon, ArrowRightIcon } from 'lucide-react';

const GRID_SIZE = 8;
const WALL_DENSITY = 0.25;

const generateMaze = () => {
  const maze = Array(GRID_SIZE).fill(null).map(() => 
    Array(GRID_SIZE).fill(0)
  );
  
  // Add random walls
  for (let i = 0; i < GRID_SIZE; i++) {
    for (let j = 0; j < GRID_SIZE; j++) {
      if (Math.random() < WALL_DENSITY) {
        maze[i][j] = 1;
      }
    }
  }
  
  // Clear start and end positions
  maze[0][0] = 0;
  maze[0][1] = 0;
  maze[1][0] = 0;
  maze[GRID_SIZE-1][GRID_SIZE-1] = 0;
  maze[GRID_SIZE-1][GRID_SIZE-2] = 0;
  maze[GRID_SIZE-2][GRID_SIZE-1] = 0;
  
  return maze;
};

export default function GameLoveMaze() {
  const [gamePhase, setGamePhase] = useState('start'); // start, playing, won
  const [maze, setMaze] = useState([]);
  const [player1, setPlayer1] = useState({ x: 0, y: 0 });
  const [player2, setPlayer2] = useState({ x: GRID_SIZE - 1, y: GRID_SIZE - 1 });
  const [moves, setMoves] = useState(0);
  const [activePlayer, setActivePlayer] = useState(1);

  const startGame = () => {
    setMaze(generateMaze());
    setPlayer1({ x: 0, y: 0 });
    setPlayer2({ x: GRID_SIZE - 1, y: GRID_SIZE - 1 });
    setMoves(0);
    setActivePlayer(1);
    setGamePhase('playing');
  };

  const isValidMove = (player, dx, dy) => {
    const newX = player.x + dx;
    const newY = player.y + dy;
    
    if (newX < 0 || newX >= GRID_SIZE || newY < 0 || newY >= GRID_SIZE) return false;
    if (maze[newY]?.[newX] === 1) return false;
    
    return true;
  };

  const movePlayer = (dx, dy) => {
    if (gamePhase !== 'playing') return;
    
    const currentPlayer = activePlayer === 1 ? player1 : player2;
    const setCurrentPlayer = activePlayer === 1 ? setPlayer1 : setPlayer2;
    
    if (!isValidMove(currentPlayer, dx, dy)) return;
    
    const newPos = { x: currentPlayer.x + dx, y: currentPlayer.y + dy };
    setCurrentPlayer(newPos);
    setMoves(m => m + 1);
    setActivePlayer(activePlayer === 1 ? 2 : 1);
  };

  // Check win condition
  useEffect(() => {
    if (gamePhase === 'playing') {
      const midX = Math.floor(GRID_SIZE / 2);
      const midY = Math.floor(GRID_SIZE / 2);
      
      const p1Near = Math.abs(player1.x - midX) <= 1 && Math.abs(player1.y - midY) <= 1;
      const p2Near = Math.abs(player2.x - midX) <= 1 && Math.abs(player2.y - midY) <= 1;
      
      if (p1Near && p2Near) {
        setGamePhase('won');
      }
    }
  }, [player1, player2, gamePhase]);

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (gamePhase !== 'playing') return;
      
      switch (e.key) {
        case 'ArrowUp': case 'w': case 'W': movePlayer(0, -1); break;
        case 'ArrowDown': case 's': case 'S': movePlayer(0, 1); break;
        case 'ArrowLeft': case 'a': case 'A': movePlayer(-1, 0); break;
        case 'ArrowRight': case 'd': case 'D': movePlayer(1, 0); break;
      }
    };
    
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gamePhase, activePlayer, player1, player2]);

  const midPoint = Math.floor(GRID_SIZE / 2);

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
          <span className="text-sm text-stone-500">Moves: {moves}</span>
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
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="w-20 h-20 bg-pink-100 rounded-2xl flex items-center justify-center mx-auto mb-6"
              >
                <Heart className="w-10 h-10 text-pink-500" />
              </motion.div>
              <h2 className="text-2xl font-medium text-stone-800 mb-3">Love Maze</h2>
              <p className="text-stone-500 mb-8 max-w-md mx-auto">
                Two hearts, one goal. Navigate towards each other and meet in the middle!
                Use arrow keys or WASD. Take turns moving.
              </p>
              <Button
                onClick={startGame}
                size="lg"
                className="bg-gradient-to-r from-pink-400 to-rose-400 hover:from-pink-500 hover:to-rose-500 text-white"
              >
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
              <div className="text-center mb-4">
                <span className={`inline-block px-4 py-2 rounded-full text-sm font-medium ${
                  activePlayer === 1 ? 'bg-rose-100 text-rose-600' : 'bg-purple-100 text-purple-600'
                }`}>
                  {activePlayer === 1 ? '❤️ Heart 1' : '💜 Heart 2'}'s turn
                </span>
              </div>

              {/* Maze Grid */}
              <div className="flex justify-center mb-6">
                <div className="grid gap-1 p-4 bg-stone-100 rounded-xl" 
                     style={{ gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)` }}>
                  {maze.map((row, y) =>
                    row.map((cell, x) => {
                      const isPlayer1 = player1.x === x && player1.y === y;
                      const isPlayer2 = player2.x === x && player2.y === y;
                      const isCenter = x === midPoint && y === midPoint;
                      const isWall = cell === 1;
                      
                      return (
                        <div
                          key={`${x}-${y}`}
                          className={`w-8 h-8 sm:w-10 sm:h-10 rounded flex items-center justify-center text-xl transition-colors ${
                            isWall
                              ? 'bg-stone-400'
                              : isCenter
                              ? 'bg-gradient-to-br from-amber-100 to-amber-200'
                              : 'bg-white'
                          }`}
                        >
                          {isPlayer1 && isPlayer2 ? (
                            <motion.span
                              animate={{ scale: [1, 1.2, 1] }}
                              transition={{ duration: 0.5, repeat: Infinity }}
                            >
                              💕
                            </motion.span>
                          ) : isPlayer1 ? (
                            <motion.span
                              initial={{ scale: 0 }}
                              animate={{ scale: 1 }}
                            >
                              ❤️
                            </motion.span>
                          ) : isPlayer2 ? (
                            <motion.span
                              initial={{ scale: 0 }}
                              animate={{ scale: 1 }}
                            >
                              💜
                            </motion.span>
                          ) : isCenter ? (
                            <span className="text-xs">⭐</span>
                          ) : null}
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Controls */}
              <div className="flex justify-center gap-1">
                <div className="grid grid-cols-3 gap-1">
                  <div />
                  <Button size="sm" variant="outline" onClick={() => movePlayer(0, -1)}>
                    <ArrowUp className="w-4 h-4" />
                  </Button>
                  <div />
                  <Button size="sm" variant="outline" onClick={() => movePlayer(-1, 0)}>
                    <ArrowLeftIcon className="w-4 h-4" />
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => movePlayer(0, 1)}>
                    <ArrowDown className="w-4 h-4" />
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => movePlayer(1, 0)}>
                    <ArrowRightIcon className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              <p className="text-center text-xs text-stone-400 mt-4">
                Use arrow keys or buttons to move
              </p>
            </motion.div>
          )}

          {gamePhase === 'won' && (
            <motion.div
              key="won"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="p-12 text-center"
            >
              <motion.div
                animate={{ scale: [1, 1.2, 1], rotate: [0, 10, -10, 0] }}
                transition={{ duration: 1, repeat: Infinity }}
                className="w-20 h-20 bg-gradient-to-br from-rose-100 to-purple-100 rounded-full flex items-center justify-center mx-auto mb-6"
              >
                <span className="text-4xl">💕</span>
              </motion.div>
              
              <h2 className="text-2xl font-medium text-stone-800 mb-2">You Found Each Other! 🎉</h2>
              <p className="text-stone-500 mb-2">Completed in {moves} moves</p>
              <p className="text-sm text-green-600 mb-8">+20 coins earned!</p>

              <Button onClick={startGame} className="bg-rose-500 hover:bg-rose-600 text-white">
                <RefreshCcw className="w-4 h-4 mr-2" />
                Play Again
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}