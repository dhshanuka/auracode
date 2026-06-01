'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Card from '@/components/ui/Card';
import Header from '@/components/Header';
import MemoryVisualizer from '@/components/visualizers/MemoryVisualizer';
import BigOVisualizer from '@/components/visualizers/BigOVisualizer';
import RecursionVisualizer from '@/components/visualizers/RecursionVisualizer';
import { ArrowLeft, CheckCircle2, ChevronRight, Award, MessageSquare, AlertCircle, ArrowRight, BookOpen } from 'lucide-react';
import confetti from 'canvas-confetti';

interface QuizItem {
  id: string;
  question: string;
  options: string; // JSON string of array
  correctAnswer: number;
  explanation: string;
}

interface LessonData {
  id: string;
  title: string;
  slug: string;
  content: string;
  xpReward: number;
  path: {
    title: string;
    slug: string;
  };
  quizzes: QuizItem[];
}

export default function LessonClient({
  lesson,
  isInitiallyCompleted,
}: {
  lesson: LessonData;
  isInitiallyCompleted: boolean;
}) {
  const [activeTab, setActiveTab] = useState<'content' | 'visualizer'>('content');
  const [currentQuizIdx, setCurrentQuizIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [xpAwarded, setXpAwarded] = useState(0);
  const [isLevelUp, setIsLevelUp] = useState(false);
  const [quizScore, setQuizScore] = useState(0);
  const [completed, setCompleted] = useState(isInitiallyCompleted);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const quizzes = lesson.quizzes;
  const hasQuizzes = quizzes.length > 0;
  const currentQuiz = quizzes[currentQuizIdx];

  // Parse options
  const optionsList: string[] = currentQuiz ? JSON.parse(currentQuiz.options) : [];

  const handleOptionSelect = (idx: number) => {
    if (isAnswered) return;
    setSelectedOption(idx);
  };

  const checkAnswer = () => {
    if (selectedOption === null || isAnswered) return;
    
    setIsAnswered(true);
    const correct = selectedOption === currentQuiz.correctAnswer;
    
    if (correct) {
      setQuizScore(quizScore + 1);
    }
  };

  const handleNextQuiz = async () => {
    if (currentQuizIdx < quizzes.length - 1) {
      // Step to next quiz
      setCurrentQuizIdx(currentQuizIdx + 1);
      setSelectedOption(null);
      setIsAnswered(false);
    } else {
      // Finished all quizzes, trigger completion
      setLoading(true);
      try {
        const res = await fetch('/api/progress', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ lessonId: lesson.id }),
        });

        const data = await res.json();
        
        if (res.ok) {
          setCompleted(true);
          setXpAwarded(data.xpAwarded);
          setIsLevelUp(data.levelUp);

          // Celebratory Confetti!
          confetti({
            particleCount: 150,
            spread: 80,
            origin: { y: 0.6 },
          });
        }
      } catch (err) {
        console.error('Error saving progress:', err);
      } finally {
        setLoading(false);
      }
    }
  };

  // Maps corresponding active visualizer
  const renderVisualizer = () => {
    if (lesson.slug === 'variables-and-memory') {
      return <MemoryVisualizer />;
    }
    if (lesson.slug === 'big-o-notation') {
      return <BigOVisualizer />;
    }
    if (lesson.slug === 'recursion-deep-dive') {
      return <RecursionVisualizer />;
    }
    // Fallback: visual memory preview
    return <MemoryVisualizer />;
  };

  return (
    <div className="flex flex-col min-h-screen bg-brand-dark">
      <Header />

      {/* Main Container */}
      <main className="flex-grow flex flex-col lg:flex-row relative z-10">
        
        {/* Left Column: Lesson Content */}
        <section className="w-full lg:w-1/2 border-r border-white/5 flex flex-col h-auto lg:h-[calc(100vh-57px)] overflow-y-auto px-6 py-8">
          <Link
            href={`/paths/${lesson.path.slug}`}
            className="text-xs text-slate-400 hover:text-white flex items-center gap-1 self-start mb-6 transition cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to {lesson.path.title}
          </Link>

          <div className="flex flex-col gap-4">
            <span className="text-[10px] text-brand-purple font-mono uppercase tracking-widest font-bold">
              {lesson.path.title} Overview
            </span>
            <h1 className="text-2xl md:text-3xl font-extrabold text-white leading-tight">
              {lesson.title}
            </h1>
            <div className="w-full h-[1px] bg-white/5 my-2"></div>

            {/* Custom Lesson Body Content */}
            <article className="prose prose-invert prose-sm max-w-none text-slate-300 leading-relaxed flex flex-col gap-4">
              {lesson.content.split('\n\n').map((para, idx) => {
                // Formatting headers
                if (para.startsWith('## ')) {
                  return (
                    <h2 key={idx} className="text-xl font-bold text-white mt-6 mb-2 border-l-2 border-brand-purple pl-2">
                      {para.replace('## ', '')}
                    </h2>
                  );
                }
                if (para.startsWith('### ')) {
                  return (
                    <h3 key={idx} className="text-base font-bold text-slate-200 mt-4 mb-1">
                      {para.replace('### ', '')}
                    </h3>
                  );
                }

                // Formatting lists
                if (para.startsWith('* ')) {
                  return (
                    <ul key={idx} className="list-disc pl-5 flex flex-col gap-1.5 text-xs text-slate-300 my-2">
                      {para.split('\n').map((li, lIdx) => (
                        <li key={lIdx}>{li.replace('* ', '')}</li>
                      ))}
                    </ul>
                  );
                }

                // Formatting code blocks
                if (para.startsWith('```')) {
                  const lines = para.split('\n');
                  const code = lines.slice(1, -1).join('\n');
                  return (
                    <pre key={idx} className="bg-black/40 border border-white/5 p-4 rounded-xl font-mono text-xs text-brand-cyan my-3 overflow-x-auto">
                      <code>{code}</code>
                    </pre>
                  );
                }

                return (
                  <p key={idx} className="text-xs text-slate-300">
                    {para}
                  </p>
                );
              })}
            </article>
          </div>
        </section>

        {/* Right Column: Visualizer & Quizzes */}
        <section className="w-full lg:w-1/2 flex flex-col h-auto lg:h-[calc(100vh-57px)] overflow-y-auto px-6 py-8 gap-6 bg-brand-dark/50">
          
          {/* Top visualizer panel */}
          <div className="flex flex-col gap-3">
            <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
              <BookOpen className="w-4 h-4 text-brand-cyan" /> Interactive Visualization
            </h4>
            {renderVisualizer()}
          </div>

          {/* Bottom quiz panel */}
          {hasQuizzes && (
            <div className="flex flex-col gap-3">
              <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-widest flex items-center gap-1.5 border-t border-white/5 pt-6">
                <Award className="w-4 h-4 text-brand-pink" /> Concept Validation Check
              </h4>

              {/* Completion Rewards Overlay */}
              {completed && xpAwarded > 0 ? (
                <Card className="p-6 border border-emerald-500/20 bg-emerald-950/20 flex flex-col items-center text-center gap-3 animate-float-slow" interactive={false}>
                  <div className="w-12 h-12 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
                    <CheckCircle2 className="w-6 h-6 text-emerald-400" />
                  </div>
                  <h3 className="text-lg font-bold text-white">Lesson Mastered!</h3>
                  <p className="text-xs text-slate-400">
                    You have successfully analyzed this module and solved the multiple choice validations.
                  </p>
                  <div className="flex items-center gap-4 bg-black/40 border border-white/5 rounded-full px-4 py-1 text-xs mt-2">
                    <span className="text-brand-cyan font-bold font-mono">+{xpAwarded} XP Awarded</span>
                    {isLevelUp && (
                      <span className="text-yellow-400 font-extrabold uppercase tracking-wide animate-bounce">
                        ★ LEVEL UP! ★
                      </span>
                    )}
                  </div>
                  <Link
                    href={`/paths/${lesson.path.slug}`}
                    className="mt-3 px-5 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs transition flex items-center gap-1 cursor-pointer"
                  >
                    Return to Path <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </Card>
              ) : completed ? (
                <Card className="p-5 border border-emerald-500/10 bg-emerald-500/5 flex items-center justify-between" interactive={false}>
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                    <span className="text-xs text-slate-300 font-semibold">You already mastered this lesson!</span>
                  </div>
                  <Link
                    href={`/paths/${lesson.path.slug}`}
                    className="text-xs text-brand-purple hover:underline font-bold flex items-center gap-0.5 cursor-pointer"
                  >
                    Go Back <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
                </Card>
              ) : (
                /* Interactive Quiz Card */
                <Card className="p-6 border border-white/5 bg-brand-dark/80 flex flex-col gap-4" interactive={false}>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-400 font-mono">Question {currentQuizIdx + 1} of {quizzes.length}</span>
                    <span className="text-brand-pink font-semibold uppercase tracking-wider font-mono">+{lesson.xpReward} XP</span>
                  </div>

                  <h3 className="text-sm font-bold text-white leading-snug">
                    {currentQuiz.question}
                  </h3>

                  {/* Options List */}
                  <div className="flex flex-col gap-2.5 my-1">
                    {optionsList.map((opt, idx) => {
                      const isSelected = selectedOption === idx;
                      const isCorrect = idx === currentQuiz.correctAnswer;
                      
                      let optionStyles = 'border-white/5 bg-white/5 text-slate-300 hover:bg-white/10 hover:border-white/10';
                      if (isSelected && !isAnswered) {
                        optionStyles = 'border-brand-purple bg-brand-purple/15 text-white shadow-[0_0_15px_rgba(139,92,246,0.1)]';
                      }
                      if (isAnswered) {
                        if (isCorrect) {
                          optionStyles = 'border-emerald-500 bg-emerald-500/15 text-emerald-300 shadow-[0_0_15px_rgba(16,185,129,0.15)] font-semibold';
                        } else if (isSelected) {
                          optionStyles = 'border-red-500 bg-red-500/15 text-red-300';
                        } else {
                          optionStyles = 'border-white/5 bg-white/5 text-slate-500 opacity-60';
                        }
                      }

                      return (
                        <button
                          key={idx}
                          disabled={isAnswered}
                          onClick={() => handleOptionSelect(idx)}
                          className={`w-full text-left p-3 rounded-lg border text-xs transition duration-200 cursor-pointer ${optionStyles}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>

                  {/* Actions & Explanations */}
                  <div className="flex flex-col gap-4 border-t border-white/5 pt-4">
                    {/* Explanation */}
                    {isAnswered && (
                      <div className="bg-white/5 border border-white/5 p-3 rounded-lg text-xs text-slate-300 flex items-start gap-2 animate-pulse-glow">
                        <MessageSquare className="w-4 h-4 text-brand-cyan flex-shrink-0 mt-0.5" />
                        <div>
                          <span className="font-bold text-white block mb-0.5">Explanation:</span>
                          {currentQuiz.explanation}
                        </div>
                      </div>
                    )}

                    {/* Navigation buttons */}
                    <div className="flex justify-end">
                      {!isAnswered ? (
                        <button
                          onClick={checkAnswer}
                          disabled={selectedOption === null}
                          className="px-5 py-2 rounded-lg bg-brand-purple hover:bg-brand-purple/80 text-white font-bold text-xs disabled:opacity-30 disabled:pointer-events-none transition cursor-pointer"
                        >
                          Submit Answer
                        </button>
                      ) : (
                        <button
                          onClick={handleNextQuiz}
                          disabled={loading}
                          className="px-5 py-2 rounded-lg bg-brand-pink hover:bg-brand-pink/80 text-white font-bold text-xs transition flex items-center gap-1 cursor-pointer"
                        >
                          {loading ? 'Submitting...' : currentQuizIdx === quizzes.length - 1 ? 'Finish & Claim XP' : 'Next Question'}
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </Card>
              )}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
