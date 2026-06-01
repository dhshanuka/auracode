'use client';

import React, { useState } from 'react';
import Card from '../ui/Card';
import { Sliders, HelpCircle, AlertTriangle } from 'lucide-react';

export default function BigOVisualizer() {
  const [inputSize, setInputSize] = useState(16);

  // Math conversions
  const o1 = 1;
  const oLogN = Math.max(1, Math.round(Math.log2(inputSize)));
  const oN = inputSize;
  const oN2 = inputSize * inputSize;

  const maxVal = 2500; // Cap visual bar size for O(N^2)

  const getPercent = (val: number) => {
    return Math.min(100, (val / maxVal) * 100);
  };

  return (
    <Card className="p-5 w-full flex flex-col gap-4 border border-brand-cyan/20 bg-brand-dark/80" interactive={false}>
      <div className="flex justify-between items-center border-b border-white/5 pb-3">
        <h3 className="text-lg font-bold text-white flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-brand-cyan animate-pulse"></span>
          Time Complexity (Big O) Simulator
        </h3>
      </div>

      <p className="text-xs text-slate-300">
        Adjust the input size (<span className="text-brand-cyan font-bold font-mono">N</span>) below to see how the number of computational operations scales across different Big O complexity classes!
      </p>

      {/* Input Slider */}
      <div className="bg-black/30 p-4 border border-white/5 rounded-lg flex flex-col gap-3">
        <div className="flex justify-between items-center text-xs">
          <span className="text-slate-400 flex items-center gap-1 font-semibold">
            <Sliders className="w-3.5 h-3.5 text-brand-cyan" /> Input Size (N)
          </span>
          <span className="text-white font-mono text-sm bg-brand-cyan/20 px-2 py-0.5 rounded border border-brand-cyan/30">
            N = {inputSize} elements
          </span>
        </div>
        <input
          type="range"
          min="2"
          max="80"
          value={inputSize}
          onChange={(e) => setInputSize(parseInt(e.target.value))}
          className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-brand-cyan"
        />
        <div className="flex justify-between text-[10px] text-slate-500 font-mono">
          <span>N = 2</span>
          <span>N = 40</span>
          <span>N = 80</span>
        </div>
      </div>

      {/* Visual representation */}
      <div className="flex flex-col gap-4">
        {/* O(1) */}
        <div className="flex flex-col gap-1">
          <div className="flex justify-between text-xs font-mono">
            <span className="text-emerald-400 font-semibold">O(1) - Constant Time</span>
            <span className="text-slate-400">{o1} operation</span>
          </div>
          <div className="w-full h-3 bg-white/5 rounded-full overflow-hidden border border-white/5">
            <div className="h-full bg-emerald-500 rounded-full transition-all duration-300" style={{ width: `${getPercent(o1)}%` }}></div>
          </div>
        </div>

        {/* O(log N) */}
        <div className="flex flex-col gap-1">
          <div className="flex justify-between text-xs font-mono">
            <span className="text-teal-400 font-semibold">O(log N) - Logarithmic Time</span>
            <span className="text-slate-400">{oLogN} operations</span>
          </div>
          <div className="w-full h-3 bg-white/5 rounded-full overflow-hidden border border-white/5">
            <div className="h-full bg-teal-500 rounded-full transition-all duration-300" style={{ width: `${getPercent(oLogN)}%` }}></div>
          </div>
        </div>

        {/* O(N) */}
        <div className="flex flex-col gap-1">
          <div className="flex justify-between text-xs font-mono">
            <span className="text-brand-indigo font-semibold">O(N) - Linear Time</span>
            <span className="text-slate-400">{oN} operations</span>
          </div>
          <div className="w-full h-3 bg-white/5 rounded-full overflow-hidden border border-white/5">
            <div className="h-full bg-brand-indigo rounded-full transition-all duration-300" style={{ width: `${getPercent(oN)}%` }}></div>
          </div>
        </div>

        {/* O(N^2) */}
        <div className="flex flex-col gap-1">
          <div className="flex justify-between text-xs font-mono">
            <span className="text-brand-pink font-semibold">O(N²) - Quadratic Time</span>
            <span className="text-brand-pink font-bold">{oN2.toLocaleString()} operations</span>
          </div>
          <div className="w-full h-3 bg-white/5 rounded-full overflow-hidden border border-white/5">
            <div className="h-full bg-brand-pink rounded-full transition-all duration-300" style={{ width: `${getPercent(oN2)}%` }}></div>
          </div>
        </div>
      </div>

      {/* Warning Callout */}
      {inputSize > 40 && (
        <div className="bg-brand-pink/10 border border-brand-pink/20 text-[11px] p-3 rounded-lg flex gap-2 items-start text-brand-pink animate-pulse-glow">
          <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
          <div>
            <span className="font-bold">Performance Alert:</span> At <span className="font-mono">N = {inputSize}</span>, an quadratic algorithm executing <span className="font-mono">O(N²)</span> runs <span className="font-bold">{oN2.toLocaleString()} operations</span>, whereas linear <span className="font-mono">O(N)</span> runs only <span className="font-mono">{oN}</span>! Nested loops scale poorly and will freeze applications on large datasets.
          </div>
        </div>
      )}
    </Card>
  );
}
