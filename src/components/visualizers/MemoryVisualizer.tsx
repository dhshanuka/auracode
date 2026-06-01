'use client';

import React, { useState } from 'react';
import Card from '../ui/Card';
import { ArrowRight, RotateCcw, ArrowDown } from 'lucide-react';

interface StackItem {
  name: string;
  value: string;
  isPointer?: boolean;
}

interface HeapItem {
  address: string;
  data: string;
}

interface Step {
  code: string;
  explanation: string;
  stack: StackItem[];
  heap: HeapItem[];
  highlightStack?: string[];
  highlightHeap?: string[];
}

export default function MemoryVisualizer() {
  const [currentStep, setCurrentStep] = useState(0);

  const steps: Step[] = [
    {
      code: '// Start of execution context\n// Memory is empty.',
      explanation: 'Function begins execution. A stack frame is created by the CPU to hold local variables.',
      stack: [],
      heap: [],
    },
    {
      code: 'let age = 25;',
      explanation: 'Since 25 is a primitive number, it has a fixed size and is stored directly in a Stack frame slot.',
      stack: [{ name: 'age', value: '25' }],
      heap: [],
      highlightStack: ['age'],
    },
    {
      code: 'let user = { name: "Bob", val: 5 };',
      explanation: 'An object has a dynamic size. The OS allocates a block of space in the Heap to store the object data, and pushes a memory pointer (0x8F0C) onto the Stack.',
      stack: [
        { name: 'age', value: '25' },
        { name: 'user', value: '0x8F0C', isPointer: true },
      ],
      heap: [{ address: '0x8F0C', data: '{ name: "Bob", val: 5 }' }],
      highlightStack: ['user'],
      highlightHeap: ['0x8F0C'],
    },
    {
      code: 'let admin = user;',
      explanation: 'Assigning "user" to "admin" copies the pointer reference (0x8F0C) from the Stack. It does NOT copy the actual object content in the Heap. Both point to the exact same memory!',
      stack: [
        { name: 'age', value: '25' },
        { name: 'user', value: '0x8F0C', isPointer: true },
        { name: 'admin', value: '0x8F0C', isPointer: true },
      ],
      heap: [{ address: '0x8F0C', data: '{ name: "Bob", val: 5 }' }],
      highlightStack: ['admin'],
    },
    {
      code: 'admin.val = 10;',
      explanation: 'Modifying "admin.val" dereferences the stack pointer and updates the shared object directly inside the Heap. Because both variables point here, "user.val" is now 10 as well!',
      stack: [
        { name: 'age', value: '25' },
        { name: 'user', value: '0x8F0C', isPointer: true },
        { name: 'admin', value: '0x8F0C', isPointer: true },
      ],
      heap: [{ address: '0x8F0C', data: '{ name: "Bob", val: 10 }' }],
      highlightHeap: ['0x8F0C'],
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
    <Card className="p-5 w-full flex flex-col gap-4 border border-brand-purple/20 bg-brand-dark/80" interactive={false}>
      <div className="flex justify-between items-center border-b border-white/5 pb-3">
        <h3 className="text-lg font-bold text-white flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-brand-purple animate-pulse"></span>
          Stack & Heap Memory Visualizer
        </h3>
        <button
          onClick={reset}
          className="text-xs text-slate-400 hover:text-white flex items-center gap-1 transition cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Reset
        </button>
      </div>

      {/* Code panel */}
      <div className="bg-black/40 border border-white/5 rounded-lg p-4 font-mono text-sm relative">
        <div className="absolute top-2 right-3 text-xs text-white/30">Code Simulator</div>
        <pre className="text-slate-300">
          {steps.map((s, idx) => {
            const isCurrent = idx === currentStep;
            return (
              <div
                key={idx}
                className={`transition-colors duration-300 px-2 py-0.5 rounded ${
                  isCurrent ? 'bg-brand-purple/20 text-white border-l-2 border-brand-purple' : 'opacity-40'
                }`}
              >
                {s.code}
              </div>
            );
          })}
        </pre>
      </div>

      {/* Explanation banner */}
      <div className="bg-brand-purple/10 border border-brand-purple/20 rounded-lg p-3 text-xs text-slate-300 min-h-[50px] flex items-center">
        {step.explanation}
      </div>

      {/* Stack & Heap Visualization Columns */}
      <div className="grid grid-cols-2 gap-4 my-2">
        {/* Stack Column */}
        <div className="flex flex-col gap-2 bg-black/25 border border-white/5 p-3 rounded-lg min-h-[220px]">
          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest text-center border-b border-white/5 pb-1">
            The Stack (RAM)
          </h4>
          <div className="flex flex-col-reverse gap-2 flex-grow justify-start">
            {step.stack.length === 0 ? (
              <div className="text-xs text-slate-500 italic text-center my-auto">Stack Frame Empty</div>
            ) : (
              step.stack.map((item, idx) => {
                const isHighlighted = step.highlightStack?.includes(item.name);
                return (
                  <div
                    key={idx}
                    className={`flex justify-between items-center p-2 rounded border text-xs transition-all duration-300 ${
                      isHighlighted
                        ? 'border-brand-purple bg-brand-purple/20 glow-purple text-white'
                        : 'border-white/5 bg-white/5 text-slate-300'
                    }`}
                  >
                    <span className="font-mono text-brand-purple font-semibold">{item.name}</span>
                    <span className="font-mono flex items-center gap-1">
                      {item.value}
                      {item.isPointer && <ArrowRight className="w-3 h-3 text-brand-cyan" />}
                    </span>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Heap Column */}
        <div className="flex flex-col gap-2 bg-black/25 border border-white/5 p-3 rounded-lg min-h-[220px]">
          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest text-center border-b border-white/5 pb-1">
            The Heap (RAM)
          </h4>
          <div className="flex flex-col gap-2 flex-grow justify-start pt-2">
            {step.heap.length === 0 ? (
              <div className="text-xs text-slate-500 italic text-center my-auto">Heap Empty (No Objects)</div>
            ) : (
              step.heap.map((item, idx) => {
                const isHighlighted = step.highlightHeap?.includes(item.address);
                return (
                  <div
                    key={idx}
                    className={`flex flex-col p-2 rounded border text-xs gap-1 transition-all duration-300 ${
                      isHighlighted
                        ? 'border-brand-cyan bg-brand-cyan/20 glow-cyan text-white'
                        : 'border-white/5 bg-white/5 text-slate-300'
                    }`}
                  >
                    <div className="font-mono text-brand-cyan text-[10px] tracking-wider">{item.address} (Ref Address)</div>
                    <div className="font-mono text-slate-200 pl-1">{item.data}</div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Control Buttons */}
      <div className="flex justify-between items-center pt-2">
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
          className="px-4 py-1.5 rounded-lg bg-brand-purple hover:bg-brand-purple/80 text-xs font-semibold text-white disabled:opacity-30 disabled:pointer-events-none transition flex items-center gap-1 shadow-lg cursor-pointer"
        >
          Next Step <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </Card>
  );
}
