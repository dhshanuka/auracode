'use client';

import React, { useState } from 'react';
import Card from './ui/Card';
import { Terminal, Code, Cpu, ArrowRight, Layers } from 'lucide-react';

interface DiagramItem {
  name: string;
  value: string;
  type: string;
  isPointer?: boolean;
}

interface HeapItem {
  address: string;
  data: string;
}

interface LanguageData {
  name: string;
  fileExt: string;
  code: string;
  description: string;
  stack: DiagramItem[];
  heap: HeapItem[];
}

export default function LanguagePlayground() {
  const [lang, setLang] = useState<'js' | 'py' | 'cpp'>('js');

  const languages: Record<'js' | 'py' | 'cpp', LanguageData> = {
    js: {
      name: 'JavaScript',
      fileExt: 'index.js',
      code: `let x = 42;\nlet user = { name: "Bob" };\nlet admin = user;`,
      description: 'JavaScript stores basic primitives (like 42) directly on the Stack. Objects (like { name: "Bob" }) are stored in the Heap, with a reference address (0x3A2B) pushed onto the Stack. Setting "admin = user" copies the pointer, meaning both reference the exact same heap memory!',
      stack: [
        { name: 'x', value: '42 (Primitive)', type: 'Number' },
        { name: 'user', value: '0x3A2B', type: 'Pointer', isPointer: true },
        { name: 'admin', value: '0x3A2B', type: 'Pointer', isPointer: true },
      ],
      heap: [{ address: '0x3A2B', data: '{ name: "Bob" }' }],
    },
    py: {
      name: 'Python',
      fileExt: 'main.py',
      code: `x = 42\nuser = {"name": "Bob"}\nadmin = user`,
      description: 'In Python, everything is a Heap object! Even simple integers like 42 are full object headers in the Heap. The Stack only holds variable labels containing references to these Heap objects. There are no raw primitives on the Stack!',
      stack: [
        { name: 'x', value: '0x1F4C', type: 'Reference', isPointer: true },
        { name: 'user', value: '0x8B2D', type: 'Reference', isPointer: true },
        { name: 'admin', value: '0x8B2D', type: 'Reference', isPointer: true },
      ],
      heap: [
        { address: '0x1F4C', data: 'Int Object: 42' },
        { address: '0x8B2D', data: 'Dict Object: {"name": "Bob"}' },
      ],
    },
    cpp: {
      name: 'C++',
      fileExt: 'main.cpp',
      code: `int x = 42;\nUser user("Bob"); // Stack object!\nUser* admin = new User("Alice"); // Heap!`,
      description: 'C++ gives you absolute control! You can instantiate full objects directly on the Stack (which is extremely fast and auto-cleaned), or allocate them on the Heap using the "new" keyword, which returns a raw memory address address pointer.',
      stack: [
        { name: 'x', value: '42', type: 'int' },
        { name: 'user', value: 'User("Bob")', type: 'Struct Object' },
        { name: 'admin', value: '0x5C9F', type: 'Pointer *', isPointer: true },
      ],
      heap: [{ address: '0x5C9F', data: 'User Object: "Alice"' }],
    },
  };

  const selected = languages[lang];

  return (
    <Card className="p-6 border border-brand-purple/20 bg-brand-dark/90" interactive={false}>
      {/* Visual Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-white/5 pb-4 mb-4 gap-3">
        <div>
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-brand-purple animate-pulse"></span>
            Multi-Language Memory Playground
          </h3>
          <p className="text-xs text-slate-400">Compare how different languages compile and map memory under the hood.</p>
        </div>

        {/* Tab switchers */}
        <div className="flex bg-white/5 p-1 rounded-lg border border-white/5 self-stretch sm:self-auto">
          {(['js', 'py', 'cpp'] as const).map((l) => (
            <button
              key={l}
              onClick={() => setLang(l)}
              className={`px-3 py-1 text-xs font-semibold rounded-md transition cursor-pointer ${
                lang === l ? 'bg-brand-purple text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              {languages[l].name}
            </button>
          ))}
        </div>
      </div>

      {/* Editor Mock + Diagram Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        
        {/* Mock IDE Editor */}
        <div className="flex flex-col border border-white/10 rounded-xl overflow-hidden bg-[#0a0522]">
          {/* Windows Header bar */}
          <div className="bg-black/35 px-4 py-2.5 flex justify-between items-center border-b border-white/5">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500/70"></span>
              <span className="w-2.5 h-2.5 rounded-full bg-yellow-500/70"></span>
              <span className="w-2.5 h-2.5 rounded-full bg-green-500/70"></span>
            </div>
            <span className="text-[10px] font-mono text-slate-400 flex items-center gap-1">
              <Code className="w-3.5 h-3.5 text-brand-purple" /> {selected.fileExt}
            </span>
          </div>

          {/* Code panel */}
          <div className="p-5 font-mono text-xs text-slate-300 leading-relaxed flex-grow flex items-center bg-black/20">
            <pre className="text-brand-cyan">
              {selected.code}
            </pre>
          </div>

          {/* Description banner */}
          <div className="bg-brand-purple/10 border-t border-white/5 p-4 text-xs text-slate-300 leading-relaxed">
            {selected.description}
          </div>
        </div>

        {/* Visual Memory Diagram */}
        <div className="flex flex-col gap-4 bg-black/25 border border-white/5 rounded-xl p-4 min-h-[300px]">
          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest text-center border-b border-white/5 pb-2 flex items-center justify-center gap-1">
            <Cpu className="w-3.5 h-3.5 text-brand-cyan" /> Memory Footprint (RAM)
          </h4>

          <div className="grid grid-cols-2 gap-4 flex-grow items-stretch">
            {/* The Stack */}
            <div className="flex flex-col gap-2 bg-white/5 p-3 rounded-lg border border-white/5">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider text-center border-b border-white/5 pb-1">
                The Stack
              </span>
              <div className="flex flex-col-reverse gap-2 flex-grow justify-start">
                {selected.stack.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex flex-col p-2 bg-black/30 border border-white/5 rounded text-[11px] gap-0.5"
                  >
                    <div className="flex justify-between font-mono">
                      <span className="text-brand-purple font-semibold">{item.name}</span>
                      <span className="text-[9px] text-slate-500 font-mono">{item.type}</span>
                    </div>
                    <div className="font-mono text-white flex items-center gap-1 justify-between">
                      <span className="truncate max-w-[80px]">{item.value}</span>
                      {item.isPointer && <ArrowRight className="w-3 h-3 text-brand-cyan shrink-0" />}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* The Heap */}
            <div className="flex flex-col gap-2 bg-white/5 p-3 rounded-lg border border-white/5">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider text-center border-b border-white/5 pb-1">
                The Heap
              </span>
              <div className="flex flex-col gap-2 flex-grow justify-start pt-1">
                {selected.heap.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex flex-col p-2 bg-black/30 border border-brand-cyan/20 rounded text-[11px] gap-0.5"
                  >
                    <div className="font-mono text-brand-cyan text-[8px]">{item.address}</div>
                    <div className="font-mono text-slate-200 truncate">{item.data}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

      </div>
    </Card>
  );
}
