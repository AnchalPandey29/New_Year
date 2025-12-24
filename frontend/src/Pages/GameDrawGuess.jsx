import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { base44 } from '@/api/base44Client';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { 
  Pencil, Eraser, Undo, RotateCcw, Check, X, 
  Clock, Palette, ArrowLeft, Save, Sparkles 
} from 'lucide-react';

const prompts = [
  "Our first date",
  "Your favorite memory together",
  "A place you want to visit",
  "Your partner's favorite food",
  "Something that makes you both laugh",
  "A shared inside joke",
  "Your dream home together",
  "A silly moment you shared",
  "Your partner when they're happy",
  "A gift you'd love to give them",
];

const colors = [
  '#1a1a1a', '#ef4444', '#f97316', '#eab308', '#22c55e',
  '#3b82f6', '#8b5cf6', '#ec4899', '#06b6d4', '#6b7280'
];

export default function GameDrawGuess() {
  const canvasRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [color, setColor] = useState('#1a1a1a');
  const [brushSize, setBrushSize] = useState(4);
  const [currentPrompt, setCurrentPrompt] = useState('');
  const [guess, setGuess] = useState('');
  const [isGuessing, setIsGuessing] = useState(false);
  const [gamePhase, setGamePhase] = useState('start'); // start, drawing, guessing, result
  const [timer, setTimer] = useState(60);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [result, setResult] = useState(null);
  const [drawingHistory, setDrawingHistory] = useState([]);
  const queryClient = useQueryClient();

  useEffect(() => {
    if (canvasRef.current && gamePhase === 'drawing') {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
  }, [gamePhase]);

  useEffect(() => {
    let interval;
    if (isTimerRunning && timer > 0) {
      interval = setInterval(() => {
        setTimer(t => t - 1);
      }, 1000);
    } else if (timer === 0 && gamePhase === 'drawing') {
      setGamePhase('guessing');
      setIsTimerRunning(false);
    }
    return () => clearInterval(interval);
  }, [isTimerRunning, timer, gamePhase]);

  const startDrawing = (e) => {
    setIsDrawing(true);
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX || e.touches?.[0]?.clientX) - rect.left;
    const y = (e.clientY || e.touches?.[0]?.clientY) - rect.top;
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const draw = (e) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX || e.touches?.[0]?.clientX) - rect.left;
    const y = (e.clientY || e.touches?.[0]?.clientY) - rect.top;
    ctx.lineTo(x, y);
    ctx.strokeStyle = color;
    ctx.lineWidth = brushSize;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();
  };

  const stopDrawing = () => {
    if (isDrawing && canvasRef.current) {
      setDrawingHistory(prev => [...prev, canvasRef.current.toDataURL()]);
    }
    setIsDrawing(false);
  };

  const undo = () => {
    if (drawingHistory.length > 0) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      const lastState = drawingHistory[drawingHistory.length - 2];
      
      if (lastState) {
        const img = new Image();
        img.onload = () => {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0);
        };
        img.src = lastState;
      } else {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
      
      setDrawingHistory(prev => prev.slice(0, -1));
    }
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    setDrawingHistory([]);
  };

  const startGame = () => {
    const randomPrompt = prompts[Math.floor(Math.random() * prompts.length)];
    setCurrentPrompt(randomPrompt);
    setGamePhase('drawing');
    setTimer(60);
    setIsTimerRunning(true);
  };

  const submitGuess = () => {
    const isCorrect = guess.toLowerCase().includes(currentPrompt.toLowerCase().split(' ')[0]);
    setResult({
      correct: isCorrect,
      guess,
      answer: currentPrompt,
    });
    setGamePhase('result');
  };

  const saveAsMemory = async () => {
    if (canvasRef.current) {
      const dataUrl = canvasRef.current.toDataURL('image/png');
      const blob = await (await fetch(dataUrl)).blob();
      const file = new File([blob], 'drawing.png', { type: 'image/png' });
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      
      await base44.entities.Memory.create({
        title: `Draw & Guess: ${currentPrompt}`,
        date: new Date().toISOString().split('T')[0],
        category: 'fun',
        description: `We played Draw & Guess! The prompt was "${currentPrompt}"`,
        media_url: file_url,
        media_type: 'image',
        year: new Date().getFullYear(),
      });
      
      queryClient.invalidateQueries(['memories']);
    }
  };

  const resetGame = () => {
    setGamePhase('start');
    setCurrentPrompt('');
    setGuess('');
    setResult(null);
    setTimer(60);
    setDrawingHistory([]);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <Link 
          to={createPageUrl('Arcade')} 
          className="flex items-center gap-2 text-stone-500 hover:text-stone-700"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Arcade</span>
        </Link>
        
        {gamePhase === 'drawing' && (
          <div className="flex items-center gap-2 bg-rose-100 px-4 py-2 rounded-full">
            <Clock className="w-4 h-4 text-rose-500" />
            <span className="font-mono font-medium text-rose-600">{timer}s</span>
          </div>
        )}
      </div>

      {/* Game Content */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-3xl shadow-lg border border-stone-100 overflow-hidden"
      >
        {gamePhase === 'start' && (
          <div className="p-12 text-center">
            <motion.div
              animate={{ rotate: [0, 10, -10, 0] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="w-20 h-20 bg-amber-100 rounded-2xl flex items-center justify-center mx-auto mb-6"
            >
              <Pencil className="w-10 h-10 text-amber-500" />
            </motion.div>
            <h2 className="text-2xl font-medium text-stone-800 mb-3">Draw & Guess</h2>
            <p className="text-stone-500 mb-8 max-w-md mx-auto">
              One person draws a prompt based on your memories, the other guesses what it is!
            </p>
            <Button
              onClick={startGame}
              size="lg"
              className="bg-gradient-to-r from-amber-400 to-rose-400 hover:from-amber-500 hover:to-rose-500 text-white"
            >
              <Sparkles className="w-5 h-5 mr-2" />
              Start Drawing
            </Button>
          </div>
        )}

        {gamePhase === 'drawing' && (
          <div className="p-6">
            <div className="bg-amber-50 rounded-xl p-4 mb-4 text-center">
              <p className="text-sm text-amber-600 mb-1">Your prompt:</p>
              <p className="text-lg font-medium text-amber-800">"{currentPrompt}"</p>
            </div>

            {/* Canvas */}
            <div className="relative bg-white border-2 border-stone-200 rounded-xl overflow-hidden mb-4">
              <canvas
                ref={canvasRef}
                width={700}
                height={400}
                className="w-full cursor-crosshair touch-none"
                onMouseDown={startDrawing}
                onMouseMove={draw}
                onMouseUp={stopDrawing}
                onMouseLeave={stopDrawing}
                onTouchStart={startDrawing}
                onTouchMove={draw}
                onTouchEnd={stopDrawing}
              />
            </div>

            {/* Tools */}
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                {colors.map(c => (
                  <button
                    key={c}
                    onClick={() => setColor(c)}
                    className={`w-8 h-8 rounded-full transition-transform ${color === c ? 'ring-2 ring-offset-2 ring-stone-400 scale-110' : ''}`}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
              
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" onClick={undo}>
                  <Undo className="w-4 h-4" />
                </Button>
                <Button variant="outline" size="sm" onClick={clearCanvas}>
                  <RotateCcw className="w-4 h-4" />
                </Button>
                <Button 
                  onClick={() => setGamePhase('guessing')}
                  className="bg-rose-500 hover:bg-rose-600 text-white"
                >
                  Done Drawing
                </Button>
              </div>
            </div>
          </div>
        )}

        {gamePhase === 'guessing' && (
          <div className="p-6">
            <div className="bg-stone-50 rounded-xl p-4 mb-6">
              {canvasRef.current && (
                <img 
                  src={canvasRef.current.toDataURL()} 
                  alt="Drawing"
                  className="w-full max-h-96 object-contain rounded-lg"
                />
              )}
            </div>
            
            <div className="max-w-md mx-auto space-y-4">
              <p className="text-center text-stone-600">What is this drawing?</p>
              <Input
                placeholder="Type your guess..."
                value={guess}
                onChange={(e) => setGuess(e.target.value)}
                className="text-center text-lg border-stone-200"
              />
              <Button
                onClick={submitGuess}
                disabled={!guess}
                className="w-full bg-rose-500 hover:bg-rose-600 text-white"
              >
                <Check className="w-4 h-4 mr-2" />
                Submit Guess
              </Button>
            </div>
          </div>
        )}

        {gamePhase === 'result' && (
          <div className="p-12 text-center">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', bounce: 0.5 }}
              className={`w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6 ${result?.correct ? 'bg-green-100' : 'bg-rose-100'}`}
            >
              {result?.correct ? (
                <Check className="w-10 h-10 text-green-500" />
              ) : (
                <X className="w-10 h-10 text-rose-500" />
              )}
            </motion.div>
            
            <h2 className="text-2xl font-medium text-stone-800 mb-2">
              {result?.correct ? 'Amazing! You got it! 🎉' : 'So close! 💕'}
            </h2>
            
            <p className="text-stone-500 mb-2">The answer was: <strong>"{result?.answer}"</strong></p>
            <p className="text-stone-400 mb-8">Your guess: "{result?.guess}"</p>
            
            <div className="flex justify-center gap-4">
              <Button onClick={saveAsMemory} variant="outline">
                <Save className="w-4 h-4 mr-2" />
                Save as Memory
              </Button>
              <Button onClick={resetGame} className="bg-rose-500 hover:bg-rose-600 text-white">
                Play Again
              </Button>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}