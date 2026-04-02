/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Star, 
  Heart, 
  Smile, 
  Candy, 
  CloudRain, 
  Play, 
  ArrowLeft, 
  RotateCcw, 
  CheckCircle2, 
  XCircle, 
  Timer, 
  Trophy, 
  ChevronRight, 
  Eye, 
  Home,
  Plus,
  Minus,
  ArrowUpDown,
  BookOpen,
  Hash,
  ListOrdered,
  LayoutGrid
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { Category, Question, UserInfo, QuizResult } from './types';
import { generateQuestions } from './utils';

// --- Sound Utility ---
const playSound = (type: 'correct' | 'wrong' | 'click' | 'win') => {
  const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
  const oscillator = audioCtx.createOscillator();
  const gainNode = audioCtx.createGain();

  oscillator.connect(gainNode);
  gainNode.connect(audioCtx.destination);

  const now = audioCtx.currentTime;

  if (type === 'correct') {
    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(523.25, now); // C5
    oscillator.frequency.exponentialRampToValueAtTime(1046.50, now + 0.1); // C6
    gainNode.gain.setValueAtTime(0.1, now);
    gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
    oscillator.start(now);
    oscillator.stop(now + 0.3);
  } else if (type === 'wrong') {
    oscillator.type = 'sawtooth';
    oscillator.frequency.setValueAtTime(150, now);
    oscillator.frequency.linearRampToValueAtTime(100, now + 0.2);
    gainNode.gain.setValueAtTime(0.1, now);
    gainNode.gain.linearRampToValueAtTime(0.01, now + 0.3);
    oscillator.start(now);
    oscillator.stop(now + 0.3);
  } else if (type === 'click') {
    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(800, now);
    gainNode.gain.setValueAtTime(0.05, now);
    gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
    oscillator.start(now);
    oscillator.stop(now + 0.1);
  } else if (type === 'win') {
    // Arpeggio
    [523.25, 659.25, 783.99, 1046.50].forEach((freq, i) => {
      const osc = audioCtx.createOscillator();
      const gn = audioCtx.createGain();
      osc.connect(gn);
      gn.connect(audioCtx.destination);
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.1);
      gn.gain.setValueAtTime(0.1, now + i * 0.1);
      gn.gain.exponentialRampToValueAtTime(0.01, now + i * 0.1 + 0.4);
      osc.start(now + i * 0.1);
      osc.stop(now + i * 0.1 + 0.5);
    });
  }
};

// --- Components ---

const Sticker = ({ type, className }: { type: string; className?: string }) => {
  switch (type) {
    case 'star': return <Star className={`text-yellow-400 fill-yellow-400 ${className}`} />;
    case 'heart': return <Heart className={`text-pink-400 fill-pink-400 ${className}`} />;
    case 'smile': return <Smile className={`text-orange-400 ${className}`} />;
    case 'candy': return <Candy className={`text-purple-400 ${className}`} />;
    case 'rainbow': return <CloudRain className={`text-blue-400 ${className}`} />;
    default: return null;
  }
};

export default function App() {
  const [screen, setScreen] = useState<'welcome' | 'info' | 'menu' | 'quiz' | 'result' | 'review'>('welcome');
  const [userInfo, setUserInfo] = useState<UserInfo>({ name: '', age: '', grade: '' });
  const [category, setCategory] = useState<Category | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [userAnswers, setUserAnswers] = useState<Record<string, string>>({});
  const [timer, setTimer] = useState(0);
  const [isQuizActive, setIsQuizActive] = useState(false);
  const [results, setResults] = useState<QuizResult | null>(null);
  const [history, setHistory] = useState<QuizResult[]>([]);

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const savedHistory = localStorage.getItem('math_history');
    if (savedHistory) setHistory(JSON.parse(savedHistory));
  }, []);

  useEffect(() => {
    if (isQuizActive) {
      timerRef.current = setInterval(() => {
        setTimer(prev => prev + 1);
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [isQuizActive]);

  const startQuiz = (cat: Category) => {
    playSound('click');
    setCategory(cat);
    setQuestions(generateQuestions(cat));
    setCurrentQuestionIdx(0);
    setUserAnswers({});
    setTimer(0);
    setIsQuizActive(true);
    setScreen('quiz');
  };

  const handleAnswer = (answer: string) => {
    const currentQ = questions[currentQuestionIdx];
    const isCorrect = answer === currentQ.correctAnswer;
    playSound(isCorrect ? 'correct' : 'wrong');
    
    setUserAnswers(prev => ({ ...prev, [currentQ.id]: answer }));
    
    if (currentQuestionIdx < questions.length - 1) {
      setTimeout(() => {
        setCurrentQuestionIdx(prev => prev + 1);
      }, 500);
    }
  };

  const submitQuiz = () => {
    playSound('win');
    setIsQuizActive(false);
    const score = questions.reduce((acc, q) => {
      return acc + (userAnswers[q.id] === q.correctAnswer ? 1 : 0);
    }, 0);

    const result: QuizResult = {
      score,
      total: questions.length,
      timeTaken: timer,
      date: new Date().toISOString(),
      category: category!,
      answers: questions.map(q => ({
        questionId: q.id,
        selected: userAnswers[q.id] || '',
        isCorrect: userAnswers[q.id] === q.correctAnswer
      }))
    };

    setResults(result);
    const newHistory = [result, ...history].slice(0, 10);
    setHistory(newHistory);
    localStorage.setItem('math_history', JSON.stringify(newHistory));
    
    if (score / questions.length >= 0.8) {
      confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#FFD700', '#FF69B4', '#00BFFF', '#32CD32']
      });
    }
    
    setScreen('result');
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getRating = (score: number, total: number) => {
    const ratio = score / total;
    if (ratio >= 0.9) return { label: 'Xuất sắc', color: 'text-yellow-500', praise: 'Giỏi quá! Con là thiên tài toán học!' };
    if (ratio >= 0.7) return { label: 'Giỏi', color: 'text-green-500', praise: 'Con làm rất tốt! Tiếp tục phát huy nhé!' };
    return { label: 'Cố gắng', color: 'text-orange-500', praise: 'Không sao, thử lại nhé! Con sẽ làm được mà!' };
  };

  // --- Screens ---

  const WelcomeScreen = () => (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center min-h-screen p-6 text-center bg-blue-50"
    >
      <div className="relative mb-8">
        <motion.div
          animate={{ rotate: [0, 10, -10, 0] }}
          transition={{ repeat: Infinity, duration: 4 }}
        >
          <LayoutGrid size={120} className="text-blue-500" />
        </motion.div>
        <Sticker type="star" className="absolute -top-4 -right-4 w-12 h-12" />
        <Sticker type="rainbow" className="absolute -bottom-4 -left-4 w-12 h-12" />
      </div>
      
      <h1 className="mb-4 text-5xl font-bold text-blue-600 font-sans tracking-tight">
        Bé Học Toán Lớp 1
      </h1>
      <p className="mb-12 text-xl text-gray-600 max-w-md">
        Chào mừng bé đến với thế giới toán học vui nhộn! Cùng nhau khám phá những con số đáng yêu nhé.
      </p>
      
      <button 
        onClick={() => { playSound('click'); setScreen('info'); }}
        className="px-12 py-4 text-2xl font-bold cartoon-button-pink rounded-3xl flex items-center gap-3"
      >
        Bắt đầu thôi <Play fill="white" />
      </button>
    </motion.div>
  );

  const InfoScreen = () => (
    <motion.div 
      initial={{ opacity: 0, x: 50 }}
      animate={{ opacity: 1, x: 0 }}
      className="flex flex-col items-center justify-center min-h-screen p-6 bg-yellow-50"
    >
      <div className="w-full max-w-md p-8 bg-white rounded-3xl shadow-xl border-4 border-yellow-200">
        <h2 className="mb-8 text-3xl font-bold text-center text-yellow-600">Bé tên là gì nhỉ?</h2>
        <div className="space-y-6">
          <div>
            <label className="block mb-2 text-lg font-medium text-gray-700">Tên của bé:</label>
            <input 
              type="text" 
              value={userInfo.name}
              onChange={e => setUserInfo({ ...userInfo, name: e.target.value })}
              className="w-full p-4 text-xl border-2 border-yellow-100 rounded-2xl focus:border-yellow-400 focus:outline-none"
              placeholder="Ví dụ: Bảo Nam"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block mb-2 text-lg font-medium text-gray-700">Tuổi:</label>
              <input 
                type="number" 
                value={userInfo.age}
                onChange={e => setUserInfo({ ...userInfo, age: e.target.value })}
                className="w-full p-4 text-xl border-2 border-yellow-100 rounded-2xl focus:border-yellow-400 focus:outline-none"
                placeholder="6"
              />
            </div>
            <div>
              <label className="block mb-2 text-lg font-medium text-gray-700">Lớp:</label>
              <input 
                type="text" 
                value={userInfo.grade}
                onChange={e => setUserInfo({ ...userInfo, grade: e.target.value })}
                className="w-full p-4 text-xl border-2 border-yellow-100 rounded-2xl focus:border-yellow-400 focus:outline-none"
                placeholder="1A"
              />
            </div>
          </div>
          <button 
            disabled={!userInfo.name}
            onClick={() => { playSound('click'); setScreen('menu'); }}
            className="w-full py-4 text-xl font-bold cartoon-button-orange rounded-2xl disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Tiếp tục
          </button>
        </div>
      </div>
    </motion.div>
  );

  const MainMenu = () => {
    const categories: { id: Category; label: string; icon: any; color: string }[] = [
      { id: 'addition', label: 'Phép cộng trong phạm vi 100', icon: Plus, color: 'bg-green-400' },
      { id: 'subtraction', label: 'Phép trừ trong phạm vi 100', icon: Minus, color: 'bg-red-400' },
      { id: 'comparison', label: 'So sánh số (>, <, =)', icon: ArrowUpDown, color: 'bg-blue-400' },
      { id: 'word_problems', label: 'Toán có lời văn đơn giản', icon: BookOpen, color: 'bg-purple-400' },
      { id: 'counting', label: 'Nhận biết số và đếm số', icon: Hash, color: 'bg-yellow-400' },
      { id: 'missing_number', label: 'Điền số còn thiếu', icon: LayoutGrid, color: 'bg-pink-400' },
      { id: 'sorting', label: 'Sắp xếp số theo thứ tự', icon: ListOrdered, color: 'bg-orange-400' },
    ];

    return (
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="min-h-screen p-6 bg-blue-50"
      >
        <header className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold text-blue-600">Chào bé {userInfo.name}!</h2>
            <p className="text-gray-500">Hôm nay bé muốn học gì nào?</p>
          </div>
          <div className="flex gap-2">
            <Sticker type="star" className="w-8 h-8" />
            <span className="text-xl font-bold text-yellow-600">{history.length * 10}</span>
          </div>
        </header>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat, idx) => (
            <motion.button
              key={cat.id}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              onClick={() => startQuiz(cat.id)}
              className={`${cat.color} p-6 rounded-3xl shadow-lg text-white text-left flex flex-col justify-between h-48 relative overflow-hidden`}
            >
              <cat.icon size={48} className="opacity-50" />
              <span className="text-xl font-bold leading-tight z-10">{cat.label}</span>
              <div className="absolute top-2 right-2 opacity-20">
                <Sticker type={['star', 'heart', 'smile', 'candy', 'rainbow'][idx % 5]} className="w-24 h-24" />
              </div>
            </motion.button>
          ))}
        </div>
      </motion.div>
    );
  };

  const QuizScreen = () => {
    const currentQ = questions[currentQuestionIdx];
    if (!currentQ) return null;

    const progress = ((currentQuestionIdx + 1) / questions.length) * 100;

    return (
      <div className="min-h-screen p-6 bg-white flex flex-col">
        <header className="flex items-center justify-between mb-6">
          <button 
            onClick={() => { playSound('click'); setIsQuizActive(false); setScreen('menu'); }}
            className="p-2 text-gray-400 hover:text-gray-600"
          >
            <ArrowLeft size={32} />
          </button>
          <div className="flex items-center gap-2 px-4 py-2 bg-blue-100 rounded-full text-blue-600 font-bold">
            <Timer size={20} />
            {formatTime(timer)}
          </div>
          <div className="text-lg font-bold text-gray-500">
            Câu {currentQuestionIdx + 1}/{questions.length}
          </div>
        </header>

        <div className="w-full h-4 bg-gray-100 rounded-full mb-12 overflow-hidden">
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            className="h-full bg-green-400"
          />
        </div>

        <div className="flex-1 flex flex-col items-center justify-center max-w-2xl mx-auto w-full">
          <motion.div 
            key={currentQuestionIdx}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="text-center mb-12"
          >
            <div className="text-4xl font-bold text-gray-800 mb-8 whitespace-pre-line leading-relaxed">
              {currentQ.text}
            </div>
            {currentQ.illustration && (
              <div className="text-6xl mb-8">{currentQ.illustration}</div>
            )}
          </motion.div>

          <div className="grid grid-cols-2 gap-4 w-full">
            {currentQ.options.map((option, idx) => (
              <motion.button
                key={idx}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleAnswer(option)}
                className={`p-6 text-2xl font-bold rounded-2xl border-4 transition-all ${
                  userAnswers[currentQ.id] === option 
                    ? (option === currentQ.correctAnswer ? 'bg-green-100 border-green-500 text-green-700' : 'bg-red-100 border-red-500 text-red-700')
                    : 'bg-white border-gray-100 hover:border-blue-300 text-gray-700 shadow-sm'
                }`}
              >
                {option}
              </motion.button>
            ))}
          </div>
        </div>

        <footer className="mt-12 flex justify-between items-center max-w-2xl mx-auto w-full">
          <button 
            onClick={() => { playSound('click'); startQuiz(category!); }}
            className="flex items-center gap-2 text-gray-500 font-bold hover:text-gray-700"
          >
            <RotateCcw size={20} /> Làm lại
          </button>
          
          <button 
            onClick={() => { playSound('click'); submitQuiz(); }}
            className="px-8 py-4 cartoon-button-blue rounded-2xl font-bold"
          >
            Nộp bài
          </button>
        </footer>
      </div>
    );
  };

  const ResultScreen = () => {
    if (!results) return null;
    const rating = getRating(results.score, results.total);

    return (
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="min-h-screen p-6 bg-pink-50 flex flex-col items-center justify-center text-center"
      >
        <div className="bg-white p-8 rounded-3xl shadow-2xl border-8 border-pink-200 max-w-md w-full relative">
          <div className="absolute -top-12 left-1/2 -translate-x-1/2">
            <div className="bg-yellow-400 p-4 rounded-full shadow-lg">
              <Trophy size={64} className="text-white" />
            </div>
          </div>

          <h2 className="mt-8 text-4xl font-bold text-gray-800 mb-2">Kết quả của bé</h2>
          <div className={`text-3xl font-black mb-6 ${rating.label === 'Xuất sắc' ? 'flex items-center justify-center gap-2' : ''} ${rating.color}`}>
            {rating.label}
            {rating.label === 'Xuất sắc' && <Star className="fill-yellow-400 text-yellow-400 animate-bounce" />}
          </div>
          
          <div className="text-6xl font-black text-blue-600 mb-4">
            {results.score}/{results.total}
          </div>
          
          <p className="text-xl text-gray-600 mb-8 italic">"{rating.praise}"</p>

          <div className="flex justify-center gap-4 mb-8">
            {Array.from({ length: Math.min(5, Math.ceil(results.score / 6)) }).map((_, i) => (
              <motion.div
                key={i}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: i * 0.1 }}
              >
                <Sticker type={['star', 'heart', 'smile', 'candy', 'rainbow'][i % 5]} className="w-10 h-10" />
              </motion.div>
            ))}
          </div>

          <div className="space-y-6">
            <button 
              onClick={() => { playSound('click'); setScreen('review'); }}
              className="w-full py-4 cartoon-button-blue rounded-2xl flex items-center justify-center gap-2"
            >
              <Eye size={24} /> Xem lại bài
            </button>
            <div className="grid grid-cols-2 gap-4">
              <button 
                onClick={() => { playSound('click'); startQuiz(category!); }}
                className="py-4 cartoon-button-green rounded-2xl flex items-center justify-center gap-2"
              >
                <RotateCcw size={24} /> Làm mới
              </button>
              <button 
                onClick={() => { playSound('click'); setScreen('menu'); }}
                className="py-4 cartoon-button-orange rounded-2xl flex items-center justify-center gap-2"
              >
                <Home size={24} /> Trang chủ
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    );
  };

  const ReviewScreen = () => {
    if (!results) return null;

    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <header className="flex items-center gap-4 mb-8 max-w-3xl mx-auto">
          <button 
            onClick={() => { playSound('click'); setScreen('result'); }}
            className="p-2 bg-white rounded-full shadow-sm"
          >
            <ArrowLeft size={24} />
          </button>
          <h2 className="text-2xl font-bold text-gray-800">Xem lại bài làm</h2>
        </header>

        <div className="max-w-3xl mx-auto space-y-6">
          {questions.map((q, idx) => {
            const answer = results.answers.find(a => a.questionId === q.id);
            const isCorrect = answer?.isCorrect;

            return (
              <motion.div 
                key={q.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                className={`p-6 rounded-2xl bg-white shadow-sm border-l-8 ${isCorrect ? 'border-green-400' : 'border-red-400'}`}
              >
                <div className="flex justify-between items-start mb-4">
                  <div className="text-lg font-bold text-gray-400">Câu {idx + 1}</div>
                  {isCorrect ? (
                    <CheckCircle2 className="text-green-500" />
                  ) : (
                    <XCircle className="text-red-500" />
                  )}
                </div>
                
                <div className="text-xl font-bold text-gray-800 mb-4">{q.text}</div>
                
                <div className="grid grid-cols-2 gap-2 mb-4">
                  {q.options.map((opt, i) => (
                    <div 
                      key={i}
                      className={`p-3 rounded-xl text-center font-bold border-2 ${
                        opt === q.correctAnswer 
                          ? 'bg-green-50 border-green-200 text-green-700' 
                          : (opt === answer?.selected && !isCorrect ? 'bg-red-50 border-red-200 text-red-700' : 'bg-gray-50 border-transparent text-gray-400')
                      }`}
                    >
                      {opt}
                    </div>
                  ))}
                </div>

                {!isCorrect && (
                  <div className="bg-blue-50 p-4 rounded-xl text-blue-700">
                    <div className="font-bold flex items-center gap-2 mb-1">
                      <Smile size={18} /> Giải thích:
                    </div>
                    {q.explanation}
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>

        <div className="mt-12 flex justify-center pb-12">
          <button 
            onClick={() => { playSound('click'); setScreen('menu'); }}
            className="px-12 py-4 bg-blue-500 text-white font-bold rounded-2xl shadow-lg hover:bg-blue-600"
          >
            Xong rồi!
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="font-sans selection:bg-blue-200">
      <AnimatePresence mode="wait">
        {screen === 'welcome' && <WelcomeScreen key="welcome" />}
        {screen === 'info' && <InfoScreen key="info" />}
        {screen === 'menu' && <MainMenu key="menu" />}
        {screen === 'quiz' && <QuizScreen key="quiz" />}
        {screen === 'result' && <ResultScreen key="result" />}
        {screen === 'review' && <ReviewScreen key="review" />}
      </AnimatePresence>
    </div>
  );
}
