"use client";
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Network, HelpCircle, Zap, CheckCircle, AlertCircle, Play, ToggleLeft, ToggleRight } from 'lucide-react';

interface GateChallenge {
  id: string;
  title: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  description: string;
  truthTable: { a: boolean; b: boolean; output: boolean }[];
  correctGate: 'AND' | 'OR' | 'XOR' | 'NAND';
  points: number;
  explanation: string;
}

const GATE_CHALLENGES: GateChallenge[] = [
  {
    id: "logic-and",
    title: "1. Synergistic Drug Combination (AND)",
    difficulty: "Beginner",
    description: "In synergy modeling, therapeutic output is active (True) ONLY if drug A AND drug B are BOTH administered at high concentrations. Select the gate that models this behavior.",
    truthTable: [
      { a: false, b: false, output: false },
      { a: true,  b: false, output: false },
      { a: false, b: true,  output: false },
      { a: true,  b: true,  output: true  }
    ],
    correctGate: "AND",
    points: 150,
    explanation: "An AND gate outputs True only when all of its inputs are True. This models drug synergy where both compound pathways must be active simultaneously to trigger the therapeutic outcome."
  },
  {
    id: "logic-or",
    title: "2. Replicated Receptor Activation (OR)",
    difficulty: "Beginner",
    description: "A cell receptor fires an action potential (True) if EITHER the primary agonist neurotransmitter (A) OR a synthetic mimetic drug (B) is bound. Select the gate representing this molecular logic.",
    truthTable: [
      { a: false, b: false, output: false },
      { a: true,  b: false, output: true  },
      { a: false, b: true,  output: true  },
      { a: true,  b: true,  output: true  }
    ],
    correctGate: "OR",
    points: 200,
    explanation: "An OR gate outputs True if any of its inputs are True. In pharmacodynamics, this models redundant receptor pathways where multiple distinct ligands can trigger the same cellular response."
  },
  {
    id: "logic-xor",
    title: "3. Competitive Allosteric Inhibition (XOR)",
    difficulty: "Intermediate",
    description: "An enzyme is active ONLY when either Drug A or Drug B is bound, but if BOTH bind at once, they compete allosterically and fully shut down activation (False). Find the matching logic gate.",
    truthTable: [
      { a: false, b: false, output: false },
      { a: true,  b: false, output: true  },
      { a: false, b: true,  output: true  },
      { a: true,  b: true,  output: false }
    ],
    correctGate: "XOR",
    points: 250,
    explanation: "An XOR (Exclusive OR) gate outputs True only when the inputs are different. It is famous in neural networks as a non-linear classifier that simple single-layer perceptrons cannot solve, requiring multi-layer neural depth!"
  },
  {
    id: "logic-nand",
    title: "4. Toxicity Guard Mechanism (NAND)",
    difficulty: "Advanced",
    description: "A patient's physiological safety is maintained (True) in all states EXCEPT when both metabolic toxins (A and B) accumulate simultaneously (False). Select the gate representing this metabolic safeguard.",
    truthTable: [
      { a: false, b: false, output: true  },
      { a: true,  b: false, output: true  },
      { a: false, b: true,  output: true  },
      { a: true,  b: true,  output: false }
    ],
    correctGate: "NAND",
    points: 300,
    explanation: "A NAND (Not-AND) gate is the inverse of AND. NAND gates are universal gates in computing, meaning any logical system can be built entirely using NAND connections, representing base-level universal neural nodes."
  }
];

interface LogicGateMatchingProps {
  onAddXp: (xp: number) => void;
  onGameComplete: () => void;
}

export default function LogicGateMatching({ onAddXp, onGameComplete }: LogicGateMatchingProps) {
  const [levelIdx, setLevelIdx] = useState(0);
  const [selectedGate, setSelectedGate] = useState<'AND' | 'OR' | 'XOR' | 'NAND' | null>(null);
  
  // Active Interactive Live State
  const [inputA, setInputA] = useState(true);
  const [inputB, setInputB] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; feedback: string } | null>(null);

  const challenge = GATE_CHALLENGES[levelIdx];

  // Live gate output calculator based on active inputs
  const computeLiveOutput = (a: boolean, b: boolean, gate: typeof selectedGate) => {
    if (!gate) return false;
    switch (gate) {
      case 'AND': return a && b;
      case 'OR': return a || b;
      case 'XOR': return a !== b;
      case 'NAND': return !(a && b);
      default: return false;
    }
  };

  const liveOutput = computeLiveOutput(inputA, inputB, selectedGate);

  const selectGateType = (gate: 'AND' | 'OR' | 'XOR' | 'NAND') => {
    if (testing) return;
    setSelectedGate(gate);
    setTestResult(null);
  };

  const verifyCircuit = () => {
    if (!selectedGate) return;
    setTesting(true);
    setTestResult(null);

    setTimeout(() => {
      setTesting(false);
      
      // Validate selected gate against all rows in the challenge truth table
      let passed = true;
      challenge.truthTable.forEach(row => {
        const out = computeLiveOutput(row.a, row.b, selectedGate);
        if (out !== row.output) {
          passed = false;
        }
      });

      if (passed) {
        setTestResult({
          success: true,
          feedback: `Circuit Synapse Connected! Your logic gate successfully satisfied the cellular truth table. ${challenge.explanation}`
        });
        onAddXp(challenge.points);
      } else {
        setTestResult({
          success: false,
          feedback: "Incompatible Synapse Logic! The configured gate does not match the biochemical truth table output requirements. Analyze output states and try another gate."
        });
      }
    }, 1200);
  };

  const resetLevel = () => {
    setSelectedGate(null);
    setTestResult(null);
    setInputA(true);
    setInputB(false);
  };

  const nextLevel = () => {
    if (levelIdx < GATE_CHALLENGES.length - 1) {
      setLevelIdx(levelIdx + 1);
      resetLevel();
    } else {
      onGameComplete();
    }
  };

  return (
    <div id="logic-gate-root" className="grid grid-cols-1 lg:grid-cols-12 gap-6 bg-slate-900/50 p-6 rounded-2xl border border-slate-800 backdrop-blur-md">
      
      {/* Target Criteria and Instructions */}
      <div id="logic-specs-panel" className="lg:col-span-4 flex flex-col justify-between space-y-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="px-2.5 py-1 text-xs font-semibold bg-blue-500/10 text-blue-400 rounded-full border border-blue-500/20">
              Activity 3: Logic Gate Matching
            </span>
            <span className="text-xs text-slate-400 font-mono">
              Level {levelIdx + 1}/{GATE_CHALLENGES.length}
            </span>
          </div>

          <h2 id="logic-title" className="text-xl font-bold text-white flex items-center gap-2">
            <Network className="text-blue-400 h-5 w-5" />
            {challenge.title}
          </h2>
          <p id="logic-difficulty" className={`text-[10px] uppercase tracking-wider font-bold mt-1 ${
            challenge.difficulty === 'Beginner' ? 'text-blue-400' :
            challenge.difficulty === 'Intermediate' ? 'text-amber-400' : 'text-rose-400'
          }`}>
            Difficulty: {challenge.difficulty} (+{challenge.points} XP)
          </p>
          <p id="logic-desc" className="text-slate-300 text-sm mt-3 leading-relaxed">
            {challenge.description}
          </p>

          {/* Truth Table Requirements */}
          <div className="mt-5 p-3.5 bg-slate-950/60 rounded-xl border border-slate-800/80">
            <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1">
              Required Biochemical Truth Table
            </h4>
            <div className="overflow-x-auto text-xs">
              <table className="w-full text-left font-mono">
                <thead>
                  <tr className="border-b border-slate-800/80 text-slate-500">
                    <th className="pb-1.5 font-semibold">Toxin/Drug A</th>
                    <th className="pb-1.5 font-semibold">Toxin/Drug B</th>
                    <th className="pb-1.5 font-semibold text-blue-400">Target Output</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-900">
                  {challenge.truthTable.map((row, idx) => (
                    <tr key={idx} className="hover:bg-slate-900/30">
                      <td className="py-1.5 text-slate-300">{row.a ? '1 (Active)' : '0 (Inactive)'}</td>
                      <td className="py-1.5 text-slate-300">{row.b ? '1 (Active)' : '0 (Inactive)'}</td>
                      <td className="py-1.5 font-bold text-blue-400">{row.output ? '1 (Active)' : '0 (Inactive)'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Gate Options Selection */}
        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
            Select Logic Operator Node
          </label>
          <div className="grid grid-cols-2 gap-2">
            {(['AND', 'OR', 'XOR', 'NAND'] as const).map((gate) => (
              <button
                id={`gate-btn-${gate}`}
                key={gate}
                disabled={testing || (testResult?.success)}
                onClick={() => selectGateType(gate)}
                className={`p-3 rounded-xl border font-bold text-xs transition flex flex-col items-center justify-center gap-1 ${
                  selectedGate === gate
                    ? 'bg-blue-500/10 border-blue-500 text-white shadow-lg'
                    : 'bg-slate-950/40 border-slate-800/80 hover:bg-slate-900 text-slate-400 hover:text-white'
                }`}
              >
                <span className="text-sm">{gate}</span>
                <span className="text-[9px] text-slate-500 font-normal">
                  {gate === 'AND' && 'All inputs true'}
                  {gate === 'OR' && 'Any input true'}
                  {gate === 'XOR' && 'Inputs differ'}
                  {gate === 'NAND' && 'Not all true'}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Logic circuit diagram canvas */}
      <div id="logic-diagram-view" className="lg:col-span-8 flex flex-col bg-slate-950 border border-slate-800/80 rounded-xl overflow-hidden shadow-2xl justify-between min-h-[400px]">
        
        {/* Interactive workspace title bar */}
        <div className="bg-slate-900/60 px-4 py-3 border-b border-slate-800 flex items-center justify-between">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
            <Zap className="h-4 w-4 text-blue-400" />
            Live Circuit Signal Sandbox
          </span>
          <span className="text-[10px] text-slate-500 italic">Toggle inputs to test custom signals</span>
        </div>

        {/* Visual Circuit Diagram Area */}
        <div id="logic-circuit-sandbox" className="relative p-6 flex-grow flex flex-col md:flex-row items-center justify-center gap-8 md:gap-12 bg-slate-950/40">
          
          {/* Inputs A and B */}
          <div className="flex flex-col gap-6 w-full md:w-auto">
            
            {/* Input Node A */}
            <div id="node-input-a" className="bg-slate-900/90 border border-slate-800 p-3.5 rounded-xl flex items-center justify-between gap-4 md:w-48 shadow-lg shadow-black/40">
              <div>
                <span className="text-[10px] text-slate-500 uppercase font-bold block mb-0.5">Input A</span>
                <span className="text-xs font-bold text-slate-300">Biomarker Alpha</span>
              </div>
              <button
                id="toggle-input-a"
                onClick={() => setInputA(!inputA)}
                className={`p-1.5 rounded-lg flex items-center gap-1 text-xs transition font-mono font-bold ${
                  inputA ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20' : 'bg-slate-950 text-slate-500 border border-slate-800'
                }`}
              >
                {inputA ? <ToggleRight className="h-5 w-5" /> : <ToggleLeft className="h-5 w-5" />}
                <span>{inputA ? '1' : '0'}</span>
              </button>
            </div>

            {/* Input Node B */}
            <div id="node-input-b" className="bg-slate-900/90 border border-slate-800 p-3.5 rounded-xl flex items-center justify-between gap-4 md:w-48 shadow-lg shadow-black/40">
              <div>
                <span className="text-[10px] text-slate-500 uppercase font-bold block mb-0.5">Input B</span>
                <span className="text-xs font-bold text-slate-300">Biomarker Beta</span>
              </div>
              <button
                id="toggle-input-b"
                onClick={() => setInputB(!inputB)}
                className={`p-1.5 rounded-lg flex items-center gap-1 text-xs transition font-mono font-bold ${
                  inputB ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20' : 'bg-slate-950 text-slate-500 border border-slate-800'
                }`}
              >
                {inputB ? <ToggleRight className="h-5 w-5" /> : <ToggleLeft className="h-5 w-5" />}
                <span>{inputB ? '1' : '0'}</span>
              </button>
            </div>

          </div>

          {/* Logic Gate Block */}
          <div className="relative">
            {/* Input-to-gate connection lines */}
            <div className="absolute right-full top-1/2 -translate-y-1/2 h-16 w-8 md:w-12 pointer-events-none hidden md:block">
              <svg className="w-full h-full">
                <line x1="0" y1="15%" x2="100%" y2="50%" stroke={inputA ? '#10b981' : '#334155'} strokeWidth="2.5" className="transition-all" />
                <line x1="0" y1="85%" x2="100%" y2="50%" stroke={inputB ? '#10b981' : '#334155'} strokeWidth="2.5" className="transition-all" />
              </svg>
            </div>

            {/* Gate Module Card */}
            <div id="gate-module-card" className={`w-32 h-32 rounded-2xl flex flex-col items-center justify-center shadow-2xl border transition-all duration-300 ${
              selectedGate 
                ? 'bg-slate-900 border-blue-500/40 text-blue-400 ring-2 ring-blue-500/10' 
                : 'bg-slate-900/40 border-dashed border-slate-800 text-slate-600'
            }`}>
              <span className="text-[9px] font-bold uppercase text-slate-500 tracking-widest mb-1">Gate Node</span>
              {selectedGate ? (
                <motion.span
                  id="gate-text-display"
                  key={selectedGate}
                  initial={{ scale: 0.8 }}
                  animate={{ scale: 1 }}
                  className="text-2xl font-black font-mono tracking-wider"
                >
                  {selectedGate}
                </motion.span>
              ) : (
                <span className="text-xs text-center px-3 italic font-semibold">Select Operator</span>
              )}
              {selectedGate && (
                <span className="text-[9px] text-slate-400 font-semibold mt-1">
                  Output: {liveOutput ? 'Active (1)' : 'Inactive (0)'}
                </span>
              )}
            </div>

            {/* Gate-to-output connection line */}
            <div className="absolute left-full top-1/2 -translate-y-1/2 h-4 w-8 md:w-12 pointer-events-none hidden md:block">
              <svg className="w-full h-full">
                <line x1="0" y1="50%" x2="100%" y2="50%" stroke={selectedGate && liveOutput ? '#10b981' : '#334155'} strokeWidth="2.5" />
              </svg>
            </div>
          </div>

          {/* Output Node */}
          <div id="node-output-cell" className={`p-4 rounded-xl border flex flex-col justify-center items-center w-full md:w-44 shadow-2xl transition duration-300 ${
            selectedGate && liveOutput
              ? 'bg-blue-500/10 border-blue-500 text-blue-400 shadow-blue-500/5' 
              : 'bg-slate-900 border-slate-800 text-slate-500'
          }`}>
            <span className="text-[9px] font-bold uppercase tracking-wider block mb-1">Synaptic Result</span>
            <span className="text-sm font-bold text-slate-200">Receptor Potential</span>
            <div className={`mt-2 font-mono font-black text-lg px-4 py-1.5 rounded-lg border ${
              selectedGate && liveOutput
                ? 'bg-blue-500/20 border-blue-400 text-white'
                : 'bg-slate-950 border-slate-850 text-slate-500'
            }`}>
              {selectedGate ? (liveOutput ? '1 (ACTIVE)' : '0 (INACTIVE)') : 'N/A'}
            </div>
          </div>

        </div>

        {/* Action Controls & Result Alert */}
        <div className="p-4 bg-slate-900/60 border-t border-slate-800/80 space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="text-xs text-slate-400">
              <strong className="text-slate-300">Gate configuration:</strong> {selectedGate || 'None selected'}
            </div>
            
            <button
              id="verify-circuit-btn"
              disabled={testing || !selectedGate}
              onClick={verifyCircuit}
              className="px-5 py-2.5 bg-blue-500 text-slate-950 font-bold rounded-lg hover:bg-blue-400 transition flex items-center gap-2 text-sm disabled:opacity-40 disabled:cursor-not-allowed shadow-lg"
            >
              {testing ? (
                <>
                  <Network className="h-4 w-4 animate-spin" />
                  Testing All Input States...
                </>
              ) : (
                <>
                  <Play className="h-4 w-4 fill-current" />
                  Verify Logical Truth Table
                </>
              )}
            </button>
          </div>

          <AnimatePresence>
            {testResult && (
              <motion.div
                id="circuit-verification-result"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className={`p-4 rounded-lg border ${
                  testResult.success 
                    ? 'bg-blue-500/10 border-blue-500/30' 
                    : 'bg-rose-500/10 border-rose-500/30'
                }`}
              >
                <div className="flex items-start gap-3">
                  {testResult.success ? (
                    <CheckCircle className="h-5 w-5 text-blue-400 shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle className="h-5 w-5 text-rose-400 shrink-0 mt-0.5" />
                  )}
                  
                  <div className="flex-grow space-y-1">
                    <h4 className={`text-sm font-bold ${testResult.success ? 'text-blue-400' : 'text-rose-400'}`}>
                      {testResult.success ? 'Synapse Matching PASSED!' : 'Logical Verification FAILED'}
                    </h4>
                    <p className="text-xs text-slate-300 leading-normal">
                      {testResult.feedback}
                    </p>

                    {testResult.success && (
                      <div className="flex justify-end pt-2">
                        <button
                          id="circuit-next-btn"
                          onClick={nextLevel}
                          className="px-4 py-2 bg-blue-500 hover:bg-blue-400 text-slate-950 font-bold rounded text-xs transition"
                        >
                          {levelIdx < GATE_CHALLENGES.length - 1 ? 'Next Circuit Challenge' : 'Complete Activity'}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
