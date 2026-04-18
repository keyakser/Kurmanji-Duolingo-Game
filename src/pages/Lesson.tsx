import { useState, useEffect } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { useStore } from '../store';
import { Exercise } from '../types';
import { X, Heart, CheckCircle2, XCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import clsx from 'clsx';

export default function Lesson() {
  const { unitId, lessonId } = useParams();
  const [searchParams] = useSearchParams();
  const topic = searchParams.get('topic') || 'Basics';
  const level = searchParams.get('level') || 'A1';
  const navigate = useNavigate();
  const updateUserStats = useStore((state) => state.updateUserStats);

  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [xpEarned, setXpEarned] = useState(0);
  const [heartsLost, setHeartsLost] = useState(0);
  const [lessonComplete, setLessonComplete] = useState(false);

  useEffect(() => {
    async function fetchLesson() {
      try {
        const res = await fetch('/api/lessons/generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ topic, level }),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.details || data.error || 'Failed to generate lesson');
        }
        setExercises(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setLoading(false);
      }
    }
    fetchLesson();
  }, [topic, level]);

  const handleCheck = () => {
    if (!selectedAnswer) return;
    
    const currentExercise = exercises[currentIndex];
    const correct = selectedAnswer === currentExercise.correctAnswer;
    setIsCorrect(correct);
    
    if (correct) {
      setXpEarned((prev) => prev + 10);
    } else {
      setHeartsLost((prev) => prev + 1);
    }
  };

  const handleNext = () => {
    if (currentIndex < exercises.length - 1) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedAnswer(null);
      setIsCorrect(null);
    } else {
      // Finish lesson
      const totalXp = xpEarned + 20; // 20 XP completion bonus
      updateUserStats(totalXp, -heartsLost);
      setLessonComplete(true);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col justify-center items-center h-screen gap-4">
        <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-[#6C47FF]"></div>
        <p className="text-[#8888AA] font-medium tracking-wide">Generating AI Lesson...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col justify-center items-center h-screen gap-4">
        <p className="text-red-500 font-bold">{error}</p>
        <button onClick={() => navigate('/')} className="px-6 py-3 bg-[#252533] rounded-xl hover:bg-white/10 transition-colors">Go Back</button>
      </div>
    );
  }

  if (lessonComplete) {
    return (
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex flex-col justify-center items-center h-screen gap-8 text-center px-4"
      >
        <div className="w-32 h-32 rounded-full bg-gradient-to-br from-[#6C47FF] to-[#00D9A5] flex items-center justify-center shadow-[0_0_40px_rgba(108,71,255,0.4)]">
          <CheckCircle2 size={64} className="text-white" />
        </div>
        <div>
          <h1 className="text-4xl font-black mb-2 tracking-tight">Lesson Complete!</h1>
          <p className="text-[#8888AA] text-lg">You earned {xpEarned + 20} XP</p>
        </div>
        <button 
          onClick={() => navigate('/')} 
          className="w-full max-w-sm px-8 py-4 bg-[#6C47FF] text-white font-bold rounded-2xl hover:bg-[#5A3BE0] transition-colors border-b-4 border-[#4B2EBD] active:border-b-0 active:translate-y-1"
        >
          Continue
        </button>
      </motion.div>
    );
  }

  const currentExercise = exercises[currentIndex];
  const progress = ((currentIndex) / exercises.length) * 100;

  return (
    <div className="max-w-3xl mx-auto h-screen flex flex-col pt-4 pb-8 px-4">
      {/* Header */}
      <header className="flex items-center gap-4 mb-8">
        <button onClick={() => navigate('/')} className="text-[#8888AA] hover:text-white transition-colors">
          <X size={28} />
        </button>
        <div className="flex-1 h-4 bg-[#252533] rounded-full overflow-hidden">
          <motion.div 
            className="h-full bg-gradient-to-r from-[#6C47FF] to-[#00D9A5]"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.5 }}
          />
        </div>
        <div className="flex items-center gap-2 text-red-500 font-bold">
          <Heart size={24} className="fill-red-500" />
          <span>5</span> {/* Mock hearts for now */}
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 flex flex-col justify-center">
        <h2 className="text-3xl font-bold mb-8 tracking-tight">
          {currentExercise.type === 'translate' ? 'Translate this sentence' : 'Select the correct meaning'}
        </h2>
        
        <div className="bg-[#1A1A24] p-8 rounded-2xl border border-white/5 shadow-xl mb-12">
          <p className="text-2xl font-medium text-center">{currentExercise.question}</p>
        </div>

        {/* Options */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {currentExercise.options?.map((option, idx) => (
            <button
              key={idx}
              onClick={() => isCorrect === null && setSelectedAnswer(option)}
              disabled={isCorrect !== null}
              className={clsx(
                'p-6 rounded-2xl border-2 text-lg font-medium transition-all text-left',
                selectedAnswer === option 
                  ? 'border-[#6C47FF] bg-[#6C47FF]/10 text-[#6C47FF]' 
                  : 'border-[#252533] bg-[#1A1A24] hover:bg-[#252533] text-[#F0F0F8]',
                isCorrect !== null && option === currentExercise.correctAnswer && 'border-[#00D9A5] bg-[#00D9A5]/10 text-[#00D9A5]',
                isCorrect === false && selectedAnswer === option && 'border-red-500 bg-red-500/10 text-red-500'
              )}
            >
              {option}
            </button>
          ))}
          
          {/* Translate input (if no options) */}
          {!currentExercise.options && (
            <input 
              type="text"
              value={selectedAnswer || ''}
              onChange={(e) => isCorrect === null && setSelectedAnswer(e.target.value)}
              disabled={isCorrect !== null}
              placeholder="Type in Kurdish..."
              className="col-span-1 md:col-span-2 p-6 rounded-2xl border-2 border-[#252533] bg-[#1A1A24] text-lg font-medium text-white focus:outline-none focus:border-[#6C47FF] transition-colors"
            />
          )}
        </div>
      </main>

      {/* Footer / Action Area */}
      <div className="mt-auto pt-8 border-t border-white/10">
        <AnimatePresence>
          {isCorrect !== null && (
            <motion.div 
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className={clsx(
                "p-6 rounded-2xl mb-6 flex items-start gap-4",
                isCorrect ? "bg-[#00D9A5]/20 text-[#00D9A5]" : "bg-red-500/20 text-red-500"
              )}
            >
              <div className="mt-1">
                {isCorrect ? <CheckCircle2 size={28} /> : <XCircle size={28} />}
              </div>
              <div>
                <h3 className="text-xl font-bold mb-1">{isCorrect ? 'Excellent!' : 'Correct solution:'}</h3>
                {!isCorrect && <p className="text-lg font-medium text-white mb-2">{currentExercise.correctAnswer}</p>}
                {currentExercise.translation && <p className="opacity-80 text-sm">Meaning: {currentExercise.translation}</p>}
                {currentExercise.grammarNote && <p className="opacity-80 text-sm mt-1 italic">{currentExercise.grammarNote}</p>}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <button
          onClick={isCorrect === null ? handleCheck : handleNext}
          disabled={!selectedAnswer}
          className={clsx(
            "w-full py-4 rounded-2xl font-bold text-lg uppercase tracking-wider transition-all border-b-4 active:border-b-0 active:translate-y-1",
            !selectedAnswer 
              ? "bg-[#252533] text-[#8888AA] border-[#1A1A24] cursor-not-allowed" 
              : isCorrect === null
                ? "bg-[#6C47FF] text-white border-[#4B2EBD] hover:bg-[#5A3BE0]"
                : isCorrect
                  ? "bg-[#00D9A5] text-black border-[#00A880] hover:bg-[#00E6B0]"
                  : "bg-red-500 text-white border-red-700 hover:bg-red-600"
          )}
        >
          {isCorrect === null ? 'Check' : 'Continue'}
        </button>
      </div>
    </div>
  );
}
