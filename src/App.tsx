/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Trophy, 
  BookOpen, 
  User, 
  GraduationCap, 
  Play, 
  RotateCcw, 
  CheckCircle2, 
  XCircle, 
  ChevronRight,
  History,
  Star
} from 'lucide-react';
import { QUESTIONS } from './data/questions';
import { Question, QuestionType, UserProfile, Difficulty } from './types';

const STORAGE_KEY = 'si_tu_luan_profile';
const USED_QUESTIONS_KEY = 'si_tu_luan_used_questions';

export default function App() {
  const [gameState, setGameState] = useState<'login' | 'playing' | 'result'>('login');
  const [user, setUser] = useState<UserProfile | null>(null);
  const [sessionQuestions, setSessionQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<string[]>([]);
  const [currentShortAnswer, setCurrentShortAnswer] = useState('');
  const [direction, setDirection] = useState(1);

  // Load data from local storage
  useEffect(() => {
    const savedProfile = localStorage.getItem(STORAGE_KEY);
    if (savedProfile) setUser(JSON.parse(savedProfile));
  }, []);

  const getUsedQuestionIds = (): string[] => {
    const saved = localStorage.getItem(USED_QUESTIONS_KEY);
    return saved ? JSON.parse(saved) : [];
  };

  const saveUsedQuestionIds = (ids: string[]) => {
    const used = getUsedQuestionIds();
    const updated = Array.from(new Set([...used, ...ids]));
    localStorage.setItem(USED_QUESTIONS_KEY, JSON.stringify(updated));
  };

  const startNewGame = () => {
    const shuffleArray = <T,>(array: T[]): T[] => {
      const newArr = [...array];
      for (let i = newArr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [newArr[i], newArr[j]] = [newArr[j], newArr[i]];
      }
      return newArr;
    };

    const usedIds = getUsedQuestionIds();
    
    // Lọc ra các câu chưa dùng
    let availableQuestions = QUESTIONS.filter(q => !usedIds.includes(q.id));

    // Nếu không còn đủ 10 câu chưa dùng, reset danh sách đã dùng
    if (availableQuestions.length < 10) {
      localStorage.setItem(USED_QUESTIONS_KEY, JSON.stringify([]));
      availableQuestions = [...QUESTIONS];
    }

    const shuffled = shuffleArray(availableQuestions);
    const selected = shuffled.slice(0, 10).map(q => {
      if (q.type === QuestionType.MULTIPLE_CHOICE && q.options) {
        return {
          ...q,
          options: shuffleArray(q.options)
        };
      }
      return q;
    });

    setSessionQuestions(selected);
    setCurrentIndex(0);
    setUserAnswers([]);
    setCurrentShortAnswer('');
    setGameState('playing');
  };

  const handleAnswer = (answer: string) => {
    const newAnswers = [...userAnswers, answer];
    setUserAnswers(newAnswers);
    
    if (sessionQuestions[currentIndex].type === QuestionType.MULTIPLE_CHOICE) {
      setTimeout(() => {
        if (currentIndex < 9) {
          setDirection(1);
          setCurrentIndex(currentIndex + 1);
        } else {
          finishGame(newAnswers);
        }
      }, 300);
    }
  };

  const submitShortAnswer = () => {
    if (!currentShortAnswer.trim()) return;
    const answer = currentShortAnswer.trim().toLowerCase();
    const newAnswers = [...userAnswers, answer];
    setUserAnswers(newAnswers);
    setCurrentShortAnswer('');
    
    if (currentIndex < 9) {
      setDirection(1);
      setCurrentIndex(currentIndex + 1);
    } else {
      finishGame(newAnswers);
    }
  };

  const slideVariants = {
    initial: (dir: number) => ({
      y: dir > 0 ? 50 : -50,
      opacity: 0
    }),
    animate: {
      y: 0,
      opacity: 1
    },
    exit: (dir: number) => ({
      y: dir > 0 ? -50 : 50,
      opacity: 0
    })
  };

  const finishGame = (finalAnswers: string[]) => {
    let score = 0;
    sessionQuestions.forEach((q, i) => {
      const uAns = finalAnswers[i]?.trim().toLowerCase();
      const cAns = q.correctAnswer.trim().toLowerCase();
      if (uAns === cAns) {
        score++;
      }
    });

    if (user) {
      const updatedUser = {
        ...user,
        totalScore: (user.totalScore || 0) + score
      };
      setUser(updatedUser);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedUser));
    }

    // Lưu danh sách câu hỏi đã làm để không lặp lại
    saveUsedQuestionIds(sessionQuestions.map(q => q.id));
    
    setGameState('result');
  };

  const sessionScore = useMemo(() => {
    let score = 0;
    sessionQuestions.forEach((q, i) => {
      const uAns = userAnswers[i]?.trim().toLowerCase();
      const cAns = q.correctAnswer.trim().toLowerCase();
      if (uAns === cAns) {
        score++;
      }
    });
    return score;
  }, [sessionQuestions, userAnswers]);

  const getTitle = (score: number) => {
    if (score >= 8) return { label: 'TRẠNG NGUYÊN (SSX)', color: 'text-heritage-red', icon: '🏆' };
    if (score >= 5) return { label: 'BẢNG NHÃN (SSX)', color: 'text-orange-500', icon: '🎖️' };
    return { label: 'HỌC NHIỀU VÀO', color: 'text-gray-500', icon: '📚' };
  };

  return (
    <div className="h-screen w-full flex flex-col overflow-hidden">
      {/* Header Navigation */}
      <nav className="h-20 bg-heritage-red border-b-4 border-heritage-gold flex items-center justify-between px-6 md:px-10 shadow-lg shrink-0">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 md:w-12 md:h-12 bg-heritage-gold rounded-full flex items-center justify-center border-2 border-white shadow-inner">
            <span className="text-xl md:text-2xl">🇻🇳</span>
          </div>
          <div>
            <h1 className="text-white font-serif text-xl md:text-2xl font-bold tracking-tight">SỸ PHU ĐẤT VIỆT</h1>
            <p className="text-heritage-gold text-[10px] md:text-xs uppercase tracking-widest font-semibold">Khám phá Ca dao - Tục ngữ</p>
          </div>
        </div>
        {user && (
          <div className="hidden md:flex gap-8 items-center text-white">
            <div className="text-right border-r border-white/20 pr-6">
              <div className="text-[10px] opacity-80 uppercase font-medium">Người chơi</div>
              <div className="font-bold text-base">{user.name || 'Sĩ tử'}</div>
            </div>
            <div className="text-right pr-6">
              <div className="text-[10px] opacity-80 uppercase font-medium">Lớp học</div>
              <div className="font-bold text-base">{user.className || 'Ẩn danh'}</div>
            </div>
            <div className="text-right">
              <div className="text-[10px] opacity-80 uppercase font-medium">Tổng điểm</div>
              <div className="font-bold text-base text-heritage-gold">{user.totalScore}</div>
            </div>
          </div>
        )}
      </nav>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col md:flex-row gap-6 p-4 md:p-8 overflow-hidden bg-heritage-paper">
        <AnimatePresence mode="wait">
          {gameState === 'login' && (
            <motion.div
              key="login"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="flex-1 flex items-center justify-center"
            >
              <div className="w-full max-w-[500px] heritage-quiz-card p-10 text-center relative">
                <div className="absolute top-0 right-0 w-32 h-32 bg-heritage-red opacity-5 -translate-y-16 translate-x-16 rounded-full" />
                
                <GraduationCap className="w-16 h-16 text-heritage-red mx-auto mb-6" />
                <h2 className="text-3xl font-serif font-bold text-heritage-ink mb-2">Đăng Ký Khoa Cử</h2>
                <p className="text-heritage-ink/60 mb-8 italic">"Muốn biết phải hỏi, muốn giỏi phải học"</p>

                <div className="space-y-6 text-left mb-10">
                  <div>
                    <label className="block text-xs uppercase font-bold text-heritage-ink/50 tracking-wider mb-2">Họ và Tên</label>
                    <input
                      type="text"
                      className="heritage-input text-lg"
                      placeholder="Nguyễn Văn An..."
                      value={user?.name || ''}
                      onChange={(e) => setUser(prev => ({ ...prev!, name: e.target.value }))}
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase font-bold text-heritage-ink/50 tracking-wider mb-2">Lớp / Khóa học</label>
                    <input
                      type="text"
                      className="heritage-input text-lg"
                      placeholder="12A1 - Chuyên Văn..."
                      value={user?.className || ''}
                      onChange={(e) => setUser(prev => ({ ...prev!, className: e.target.value }))}
                    />
                  </div>
                </div>

                <button
                  onClick={startNewGame}
                  disabled={!user?.name || !user?.className}
                  className="heritage-button-gold w-full flex items-center justify-center gap-3 py-4"
                >
                  <Play size={20} fill="currentColor" />
                  BẮT ĐẦU THỦ THÁCH
                </button>
              </div>
            </motion.div>
          )}

          {gameState === 'playing' && (
            <motion.div
              key="playing"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex-1 flex flex-col md:flex-row gap-6 h-full overflow-hidden"
            >
              {/* Sidebar: Progress & Stats */}
              <aside className="w-full md:w-72 flex flex-col gap-6 shrink-0 h-full overflow-y-auto pr-1">
                <div className="heritage-card p-6">
                  <h3 className="text-heritage-red font-bold uppercase text-xs mb-4 border-b pb-2 border-heritage-red/10 tracking-widest">Tiến độ thử thách</h3>
                  <div className="grid grid-cols-5 gap-3">
                    {[...Array(10)].map((_, i) => (
                      <div 
                        key={i} 
                        className={`progress-square ${
                          i < currentIndex ? 'progress-square-done' : 
                          i === currentIndex ? 'progress-square-active' : 'progress-square-todo'
                        }`}
                      >
                        {i + 1}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="heritage-card p-6 flex-1 hidden md:flex flex-col">
                  <h3 className="text-heritage-red font-bold uppercase text-xs mb-6 border-b pb-2 border-heritage-red/10 tracking-widest">Thống kê hiện tại</h3>
                  <div className="space-y-8">
                    <div className="text-center">
                      <div className="text-5xl font-serif font-black text-heritage-red">
                        {currentIndex.toString().padStart(2, '0')} <span className="text-2xl text-heritage-ink/20">/ 10</span>
                      </div>
                      <div className="text-[10px] text-gray-500 uppercase mt-2 tracking-[0.2em]">Đã hoàn thành</div>
                    </div>
                    
                    <div className="space-y-4 pt-4 border-t border-heritage-ink/5">
                      <div>
                        <div className="flex justify-between text-[10px] uppercase font-bold mb-2 text-heritage-ink/40">
                          <span>Độ khó</span>
                          <span className="text-heritage-red">{sessionQuestions[currentIndex].difficulty.toUpperCase()}</span>
                        </div>
                        <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                          <div 
                            className={`h-full transition-all duration-500 ${
                              sessionQuestions[currentIndex].difficulty === Difficulty.HARD ? 'bg-heritage-red w-full' :
                              sessionQuestions[currentIndex].difficulty === Difficulty.MEDIUM ? 'bg-heritage-gold w-2/3' : 'bg-green-500 w-1/3'
                            }`}
                          />
                        </div>
                      </div>
                      <div className="p-3 bg-heritage-paper rounded-lg">
                        <div className="flex items-center gap-2 text-xs font-bold text-heritage-ink/60">
                          <Star size={14} className="text-heritage-gold" />
                          <span>Chủ đề: {sessionQuestions[currentIndex].topic}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </aside>

              {/* Quiz Interface */}
              <section className="flex-1 flex flex-col h-full overflow-hidden">
                <div className="heritage-quiz-card p-6 md:p-10 flex-1 flex flex-col relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-heritage-red opacity-5 -translate-y-16 translate-x-16 rounded-full" />
                  
                  <AnimatePresence mode="wait" custom={direction}>
                    <motion.div
                      key={currentIndex}
                      custom={direction}
                      variants={slideVariants}
                      initial="initial"
                      animate="animate"
                      exit="exit"
                      transition={{ type: "spring", stiffness: 300, damping: 30 }}
                      className="flex-1 flex flex-col"
                    >
                      <div className="mb-8">
                        <span className="bg-heritage-red/10 text-heritage-red px-4 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-widest">CÂU HỎI THỨ {currentIndex + 1}</span>
                        <h2 className="text-2xl md:text-3xl font-serif leading-relaxed mt-4 text-[#1A1A1A]">
                          Hãy hoàn thiện câu sau:<br/>
                          <span className="italic font-medium border-b-2 border-dashed border-heritage-red/40 pb-1">
                            "{sessionQuestions[currentIndex].content}"
                          </span>
                        </h2>
                      </div>

                      <div className="flex-1 flex flex-col justify-center">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          {sessionQuestions[currentIndex].type === QuestionType.MULTIPLE_CHOICE ? (
                            sessionQuestions[currentIndex].options?.slice(0, 4).map((opt, i) => (
                              <button
                                key={i}
                                onClick={() => handleAnswer(opt)}
                                className="group option-button h-full"
                              >
                                <div className="option-index shrink-0">{String.fromCharCode(65 + i)}</div>
                                <span className="ml-4 font-medium text-base md:text-lg leading-tight">{opt}</span>
                              </button>
                            ))
                          ) : (
                            <div className="space-y-6">
                              <input
                                autoFocus
                                type="text"
                                className="heritage-input text-center text-2xl font-serif h-16"
                                placeholder="Nhập từ còn thiếu..."
                                value={currentShortAnswer}
                                onChange={(e) => setCurrentShortAnswer(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && submitShortAnswer()}
                              />
                              <button
                                onClick={submitShortAnswer}
                                className="heritage-button-gold w-full py-4"
                              >
                                XÁC NHẬN ĐÁP ÁN
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </div>

                {/* Action Bar */}
                <div className="h-20 flex items-center justify-between px-2 shrink-0">
                  <div className="text-xs text-gray-400 italic hidden md:block">
                    Mẹo: "Học một biết mười" - Tập trung từng câu để chiếm giải cao nhất!
                  </div>
                  <div className="flex gap-4 w-full md:w-auto">
                    <div className="flex-1 md:hidden" />
                    <button 
                      onClick={() => setGameState('login')}
                      className="px-6 py-2 rounded-xl border-2 border-gray-200 font-bold text-gray-400 hover:bg-gray-50 transition-colors"
                    >
                      THOÁT
                    </button>
                  </div>
                </div>
              </section>
            </motion.div>
          )}

          {gameState === 'result' && (
            <motion.div
              key="result"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex-1 flex items-center justify-center"
            >
              <div className="w-full max-w-[500px] heritage-quiz-card p-10 text-center relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-heritage-red opacity-10 -translate-y-16 translate-x-16 rounded-full" />
                <div className="absolute bottom-0 left-0 w-24 h-24 bg-heritage-gold opacity-10 translate-y-12 -translate-x-12 rounded-full" />

                <div className="mb-8">
                  <div className="text-6xl mb-6 flex justify-center animate-bounce">
                    {getTitle(sessionScore).icon}
                  </div>
                  <h2 className="text-4xl font-serif font-black text-heritage-ink mb-2">BẢNG VÀNG</h2>
                  <p className="text-heritage-ink/40 uppercase tracking-widest text-xs font-bold">Thành tích của sĩ tử</p>
                </div>

                <div className="bg-heritage-paper p-6 rounded-2xl border-2 border-[#E5E0D5] mb-8">
                  <div className="flex justify-around items-center">
                    <div className="text-center">
                      <div className="text-xs uppercase font-bold text-heritage-ink/40 mb-1">Điểm số</div>
                      <div className="text-5xl font-serif font-black text-heritage-red">{sessionScore}</div>
                    </div>
                    <div className="h-10 w-px bg-heritage-ink/10" />
                    <div className="text-center">
                      <div className="text-xs uppercase font-bold text-heritage-ink/40 mb-1">Tỷ lệ</div>
                      <div className="text-5xl font-serif font-black text-heritage-gold">{sessionScore * 10}%</div>
                    </div>
                  </div>
                </div>

                <div className="mb-10">
                  <div className="text-[10px] uppercase font-bold text-heritage-ink/40 mb-3 tracking-[0.2em]">Danh hiệu đạt được</div>
                  <div className={`text-3xl font-serif font-black px-6 py-3 rounded-full border-2 inline-block ${
                    sessionScore >= 5 ? 'bg-heritage-red/5 border-heritage-red text-heritage-red' : 'bg-gray-100 border-gray-300 text-gray-500'
                  }`}>
                    {getTitle(sessionScore).label}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <button
                    onClick={startNewGame}
                    className="heritage-button-gold flex items-center justify-center gap-2 py-4"
                  >
                    <RotateCcw size={18} /> THI LẠI
                  </button>
                  <button
                    onClick={() => setGameState('login')}
                    className="heritage-button-secondary flex items-center justify-center gap-2 py-4"
                  >
                    VỀ CỔNG
                  </button>
                </div>

                <p className="mt-8 text-xs text-heritage-ink/30 italic uppercase tracking-widest">
                  "Có chí thì nên"
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer Status Bar */}
      <footer className="h-10 bg-[#1A1A1A] flex items-center justify-between px-6 md:px-10 text-[10px] text-white/50 uppercase tracking-[0.2em] shrink-0">
        <div className="hidden sm:block">Ngân hàng câu hỏi: {QUESTIONS.length} sẵn sàng</div>
        <div>Sỹ Phu Đất Việt © 2024 - VH Việt Nam</div>
        <div className="hidden sm:block">Kết nối Server: Ổn định</div>
      </footer>
    </div>
  );
}
