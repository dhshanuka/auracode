'use client';

import React, { useState } from 'react';
import Card from '../ui/Card';
import { ArrowUp, Play, Square, RotateCcw, HelpCircle } from 'lucide-react';

interface Frame {
  call: string;
  status: 'active' | 'waiting' | 'resolved';
  n: number;
  returnValue?: number;
}

interface Step {
  explanation: string;
  frames: Frame[];
  highlightCodeLine: number;
}

export default function RecursionVisualizer() {
  const [currentStep, setCurrentStep] = useState(0);

  const steps: Step[] = [
    {
      explanation: 'Initial call is made: factorial(4). A new stack frame is pushed onto the stack.',
      frames: [{ call: 'factorial(4)', status: 'active', n: 4 }],
      highlightCodeLine: 2,
    },
    {
      explanation: 'factorial(4) checks if 4 <= 1 (false). It suspends and triggers factorial(3) on top of the stack.',
      frames: [
        { call: 'factorial(4)', status: 'waiting', n: 4 },
        { call: 'factorial(3)', status: 'active', n: 3 },
      ],
      highlightCodeLine: 3,
    },
    {
      explanation: 'factorial(3) checks if 3 <= 1 (false). It suspends and triggers factorial(2) on top of the stack.',
      frames: [
        { call: 'factorial(4)', status: 'waiting', n: 4 },
        { call: 'factorial(3)', status: 'waiting', n: 3 },
        { call: 'factorial(2)', status: 'active', n: 2 },
      ],
      highlightCodeLine: 3,
    },
    {
      explanation: 'factorial(2) checks if 2 <= 1 (false). It suspends and triggers factorial(1) on top of the stack.',
      frames: [
        { call: 'factorial(4)', status: 'waiting', n: 4 },
        { call: 'factorial(3)', status: 'waiting', n: 3 },
        { call: 'factorial(2)', status: 'waiting', n: 2 },
        { call: 'factorial(1)', status: 'active', n: 1 },
      ],
      highlightCodeLine: 3,
    },
    {
      explanation: 'BASE CASE HIT! factorial(1) checks if 1 <= 1 (true). It returns 1 instantly without making more calls.',
      frames: [
        { call: 'factorial(4)', status: 'waiting', n: 4 },
        { call: 'factorial(3)', status: 'waiting', n: 3 },
        { call: 'factorial(2)', status: 'waiting', n: 2 },
        { call: 'factorial(1)', status: 'resolved', n: 1, returnValue: 1 },
      ],
      highlightCodeLine: 2,
    },
    {
      explanation: 'UNWINDING: factorial(1) returns 1 and is popped. factorial(2) resumes, calculates 2 * 1 = 2, and resolves.',
      frames: [
        { call: 'factorial(4)', status: 'waiting', n: 4 },
        { call: 'factorial(3)', status: 'waiting', n: 3 },
        { call: 'factorial(2)', status: 'resolved', n: 2, returnValue: 2 },
      ],
      highlightCodeLine: 3,
    },
    {
      explanation: 'UNWINDING: factorial(2) returns 2 and is popped. factorial(3) resumes, calculates 3 * 2 = 6, and resolves.',
      frames: [
        { call: 'factorial(4)', status: 'waiting', n: 4 },
        { call: 'factorial(3)', status: 'resolved', n: 3, returnValue: 6 },
      ],
      highlightCodeLine: 3,
    },
    {
      explanation: 'FINAL ANSWER: factorial(3) returns 6 and is popped. factorial(4) resumes, calculates 4 * 6 = 24, and returns the final value 24!',
      frames: [{ call: 'factorial(4)', status: 'resolved', n: 4, returnValue: 24 }],
      highlightCodeLine: 3,
    },
  ];

  const next = () => {
    if (currentStep < steps.length - 1) setCurrentStep(currentStep + 1);
  };

  const prev = () => {
    if (currentStep > 0) setCurrentStep(currentStep - 1);
  };

  const reset = () => {
    setCurrentStep(0);
  };

  const step = steps[currentStep];

  return (
    <Card className="p-5 w-full flex flex-col gap-4 border border-brand-pink/20 bg-brand-dark/80" interactive={false}>
      <div className="flex justify-between items-center border-b border-white/5 pb-3">
        <h3 className="text-lg font-bold text-white flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-brand-pink animate-pulse"></span>
          Recursion Call Stack Visualizer
        </h3>
        <button
          onClick={reset}
          className="text-xs text-slate-400 hover:text-white flex items-center gap-1 transition cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Reset
        </button>
      </div>

      {/* Code Snippet Column & Stack frame view side-by-side */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-1">
        {/* Code Snippet with Line Highlight */}
        <div className="flex flex-col gap-2">
          <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Recursive Function</h4>
          <div className="bg-black/30 border border-white/5 p-3 rounded-lg font-mono text-xs flex-grow flex flex-col justify-center">
            <div className={`px-2 py-0.5 rounded ${step.highlightCodeLine === 1 ? 'bg-brand-pink/20 text-white border-l-2 border-brand-pink' : 'text-slate-400'}`}>
              1: function factorial(n) &#123;
            </div>
            <div className={`px-2 py-0.5 rounded ${step.highlightCodeLine === 2 ? 'bg-brand-pink/20 text-white border-l-2 border-brand-pink font-semibold' : 'text-slate-400'}`}>
              2: &nbsp;&nbsp;if (n &lt;= 1) return 1;
            </div>
            <div className={`px-2 py-0.5 rounded ${step.highlightCodeLine === 3 ? 'bg-brand-pink/20 text-white border-l-2 border-brand-pink font-semibold' : 'text-slate-400'}`}>
              3: &nbsp;&nbsp;return n * factorial(n - 1);
            </div>
            <div className={`px-2 py-0.5 rounded ${step.highlightCodeLine === 4 ? 'bg-brand-pink/20 text-white border-l-2 border-brand-pink' : 'text-slate-400'}`}>
              4: &#125;
            </div>
          </div>
        </div>

        {/* Stack View */}
        <div className="flex flex-col gap-2 bg-black/20 border border-white/5 p-3 rounded-lg min-h-[220px]">
          <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider text-center border-b border-white/5 pb-1 flex items-center justify-center gap-1">
            <ArrowUp className="w-3.5 h-3.5 text-brand-pink" /> Call Stack Frame (LIFO)
          </h4>
          <div className="flex flex-col-reverse gap-2 flex-grow justify-start pt-2">
            {step.frames.map((frame, idx) => {
              const statusStyles = {
                active: 'border-brand-pink bg-brand-pink/15 glow-purple text-white font-bold',
                waiting: 'border-white/10 bg-white/5 text-slate-400',
                resolved: 'border-emerald-500 bg-emerald-500/10 text-emerald-300 font-bold',
              };

              return (
                <div
                  key={idx}
                  className={`flex justify-between items-center p-2 rounded border text-xs transition-all duration-300 ${statusStyles[frame.status]}`}
                >
                  <span className="font-mono">{frame.call}</span>
                  <span className="font-mono text-[10px] tracking-wide uppercase px-2 py-0.5 rounded bg-black/40 border border-white/5">
                    {frame.status === 'resolved' ? `Returns ${frame.returnValue}` : frame.status}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Explanation Banner */}
      <div className="bg-brand-pink/10 border border-brand-pink/20 rounded-lg p-3 text-xs text-slate-300 min-h-[50px] flex items-center">
        {step.explanation}
      </div>

      {/* Navigation Buttons */}
      <div className="flex justify-between items-center pt-1">
        <button
          onClick={prev}
          disabled={currentStep === 0}
          className="px-3 py-1.5 rounded-lg border border-white/10 hover:bg-white/5 text-xs text-slate-300 disabled:opacity-30 disabled:pointer-events-none transition cursor-pointer"
        >
          Previous Step
        </button>
        <div className="text-xs text-slate-400">
          Step {currentStep + 1} of {steps.length}
        </div>
        <button
          onClick={next}
          disabled={currentStep === steps.length - 1}
          className="px-4 py-1.5 rounded-lg bg-brand-pink hover:bg-brand-pink/80 text-xs font-semibold text-white disabled:opacity-30 disabled:pointer-events-none transition flex items-center gap-1 shadow-lg cursor-pointer"
        >
          Next Step <Play className="w-3.5 h-3.5 fill-white" />
        </button>
      </div>
    </Card>
  );
}
