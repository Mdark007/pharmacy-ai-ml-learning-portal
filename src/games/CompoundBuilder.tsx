"use client";
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Atom, HelpCircle, RefreshCw, Zap, CheckCircle, AlertCircle, Play } from 'lucide-react';

interface GridAtom {
  id: string;
  type: 'C' | 'H' | 'O' | 'N' | 'S';
  row: number;
  col: number;
}

interface GridBond {
  id: string;
  fromId: string;
  toId: string;
  type: 'single' | 'double' | 'triple';
}

interface TargetMolecule {
  name: string;
  formula: string;
  description: string;
  points: number;
  requiredAtoms: { type: 'C' | 'H' | 'O' | 'N' | 'S'; count: number }[];
  requiredBonds: number;
  hint: string;
}

const TARGETS: TargetMolecule[] = [
  {
    name: "Water",
    formula: "H2O",
    description: "The universal pharmaceutical solvent and medium.",
    points: 150,
    requiredAtoms: [
      { type: 'O', count: 1 },
      { type: 'H', count: 2 }
    ],
    requiredBonds: 2,
    hint: "Place 1 Oxygen atom (O) in the center and connect 2 Hydrogen atoms (H) to it."
  },
  {
    name: "Ethanol",
    formula: "C2H5OH",
    description: "A common antiseptic agent and organic solvent used in liquid formulations.",
    points: 250,
    requiredAtoms: [
      { type: 'C', count: 2 },
      { type: 'H', count: 6 },
      { type: 'O', count: 1 }
    ],
    requiredBonds: 8,
    hint: "Connect two Carbons (C-C), attach the Oxygen (O) to one of them, and saturate the rest with Hydrogens (H)."
  },
  {
    name: "Formaldehyde",
    formula: "CH2O",
    description: "A preservative agent with a carbonyl functional group. Test your double bond drawing!",
    points: 300,
    requiredAtoms: [
      { type: 'C', count: 1 },
      { type: 'H', count: 2 },
      { type: 'O', count: 1 }
    ],
    requiredBonds: 3,
    hint: "The Carbon atom should have a double bond to the Oxygen, and single bonds to the two Hydrogen atoms."
  },
  {
    name: "Metformin (Simplified Skeleton)",
    formula: "C2H7N5",
    description: "First-line medication for the treatment of type 2 diabetes. Rich in nitrogen atoms.",
    points: 400,
    requiredAtoms: [
      { type: 'C', count: 2 },
      { type: 'N', count: 5 },
      { type: 'H', count: 7 }
    ],
    requiredBonds: 13,
    hint: "Build a chain of C and N, then saturate with H. Biguanides rely on high nitrogen content."
  }
];

const ATOM_COLORS = {
  C: 'bg-zinc-800 text-white ring-2 ring-zinc-700',
  H: 'bg-slate-100 text-zinc-900 ring-2 ring-slate-300',
  O: 'bg-rose-600 text-white ring-2 ring-rose-500',
  N: 'bg-blue-600 text-white ring-2 ring-blue-500',
  S: 'bg-amber-500 text-zinc-900 ring-2 ring-amber-400'
};

interface CompoundBuilderProps {
  onAddXp: (xp: number) => void;
  onGameComplete: () => void;
}

export default function CompoundBuilder({ onAddXp, onGameComplete }: CompoundBuilderProps) {
  const [currentTargetIndex, setCurrentTargetIndex] = useState(0);
  const [selectedAtomType, setSelectedAtomType] = useState<'C' | 'H' | 'O' | 'N' | 'S'>('C');
  const [atoms, setAtoms] = useState<GridAtom[]>([]);
  const [bonds, setBonds] = useState<GridBond[]>([]);
  const [mode, setMode] = useState<'place' | 'bond' | 'delete'>('place');
  const [activeBondStartId, setActiveBondStartId] = useState<string | null>(null);
  
  // Game analysis state
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<{
    success: boolean;
    feedback: string;
    logP?: number;
    toxicity?: 'Low' | 'Medium' | 'High';
    dockingScore?: number;
    predictions?: { label: string; value: string; desc: string }[];
  } | null>(null);

  const target = TARGETS[currentTargetIndex];
  const gridRows = 5;
  const gridCols = 5;

  const handleCellClick = (row: number, col: number) => {
    if (mode === 'place') {
      // Check if atom already exists here
      const existing = atoms.find(a => a.row === row && a.col === col);
      if (existing) {
        // Change type of existing atom
        setAtoms(atoms.map(a => a.id === existing.id ? { ...a, type: selectedAtomType } : a));
      } else {
        const newAtom: GridAtom = {
          id: `atom-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
          type: selectedAtomType,
          row,
          col
        };
        setAtoms([...atoms, newAtom]);
      }
      setAnalysisResult(null);
    }
  };

  const handleAtomClick = (atomId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (mode === 'delete') {
      // Delete atom and all its bonds
      setAtoms(atoms.filter(a => a.id !== atomId));
      setBonds(bonds.filter(b => b.fromId !== atomId && b.toId !== atomId));
      setAnalysisResult(null);
    } else if (mode === 'bond') {
      if (!activeBondStartId) {
        setActiveBondStartId(atomId);
      } else {
        if (activeBondStartId === atomId) {
          // Clicked same atom, cancel
          setActiveBondStartId(null);
        } else {
          // Check if bond already exists between these two
          const existingBondIndex = bonds.findIndex(
            b => (b.fromId === activeBondStartId && b.toId === atomId) || 
                 (b.fromId === atomId && b.toId === activeBondStartId)
          );

          if (existingBondIndex !== -1) {
            // Cycle bond type: single -> double -> triple -> remove
            const existingBond = bonds[existingBondIndex];
            if (existingBond.type === 'single') {
              const updated = [...bonds];
              updated[existingBondIndex] = { ...existingBond, type: 'double' };
              setBonds(updated);
            } else if (existingBond.type === 'double') {
              const updated = [...bonds];
              updated[existingBondIndex] = { ...existingBond, type: 'triple' };
              setBonds(updated);
            } else {
              // Delete
              setBonds(bonds.filter((_, idx) => idx !== existingBondIndex));
            }
          } else {
            // Create single bond
            const newBond: GridBond = {
              id: `bond-${Date.now()}`,
              fromId: activeBondStartId,
              toId: atomId,
              type: 'single'
            };
            setBonds([...bonds, newBond]);
          }
          setActiveBondStartId(null);
          setAnalysisResult(null);
        }
      }
    }
  };

  const handleBondClick = (bondId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (mode === 'delete') {
      setBonds(bonds.filter(b => b.id !== bondId));
      setAnalysisResult(null);
    }
  };

  const resetWorkspace = () => {
    setAtoms([]);
    setBonds([]);
    setActiveBondStartId(null);
    setAnalysisResult(null);
  };

  const runGnnPrediction = () => {
    if (atoms.length === 0) {
      setAnalysisResult({
        success: false,
        feedback: "Your chemical workspace is completely empty! Add some atoms and construct a molecule first."
      });
      return;
    }

    setAnalyzing(true);
    setAnalysisResult(null);

    // AI Simulation duration
    setTimeout(() => {
      setAnalyzing(false);

      // Verify atoms count
      const counts: Record<string, number> = { C: 0, H: 0, O: 0, N: 0, S: 0 };
      atoms.forEach(a => { counts[a.type] += 1; });

      let isFormulaCorrect = true;
      target.requiredAtoms.forEach(req => {
        if (counts[req.type] !== req.count) {
          isFormulaCorrect = false;
        }
      });

      // Simple graph validation
      const hasUnconnectedAtoms = atoms.some(atom => {
        const isConnected = bonds.some(b => b.fromId === atom.id || b.toId === atom.id);
        return !isConnected;
      });

      if (!isFormulaCorrect) {
        // Find mismatch
        const missingOrExtra = target.requiredAtoms
          .map(req => {
            const current = counts[req.type];
            if (current < req.count) {
              return `Needs ${req.count - current} more ${req.type} atom(s).`;
            } else if (current > req.count) {
              return `Has ${current - req.count} too many ${req.type} atom(s).`;
            }
            return null;
          })
          .filter(Boolean)
          .join(" ");

        setAnalysisResult({
          success: false,
          feedback: `Formula Mismatch! The GNN model predicted a molecular formula of C${counts.C > 0 ? counts.C : ''}H${counts.H > 0 ? counts.H : ''}O${counts.O > 0 ? counts.O : ''}N${counts.N > 0 ? counts.N : ''}S${counts.S > 0 ? counts.S : ''} instead of ${target.formula}. ${missingOrExtra}`,
          logP: parseFloat((Math.random() * 5 - 1).toFixed(2)),
          toxicity: Math.random() > 0.5 ? 'Medium' : 'High',
          dockingScore: parseFloat((Math.random() * -4 - 2).toFixed(1))
        });
        return;
      }

      if (hasUnconnectedAtoms && atoms.length > 1) {
        setAnalysisResult({
          success: false,
          feedback: "Disconnected Structure! Your GNN model detected unbonded islands. Real compounds are continuous molecular graphs. Connect all atoms together!"
        });
        return;
      }

      // Check bonds count (approximate validity helper)
      const expectedTotalBonds = target.requiredBonds;
      const currentBondsWeight = bonds.reduce((acc, b) => {
        if (b.type === 'triple') return acc + 3;
        if (b.type === 'double') return acc + 2;
        return acc + 1;
      }, 0);

      if (currentBondsWeight !== expectedTotalBonds) {
        setAnalysisResult({
          success: false,
          feedback: `Structural isomer or valence error! The total number of shared electron bonds (valence) is ${currentBondsWeight}, but the correct target formula ${target.formula} requires a valence bond equivalence of ${expectedTotalBonds}. Check double/triple bond configurations.`,
          logP: parseFloat((Math.random() * 3).toFixed(2)),
          toxicity: 'Medium',
          dockingScore: parseFloat((Math.random() * -5 - 1).toFixed(1))
        });
        return;
      }

      // SUCCESS!
      let logP = 0;
      let dockingScore = -8.5; // highly negative is good
      let toxicity: 'Low' | 'Medium' | 'High' = 'Low';

      if (target.name === 'Water') {
        logP = -0.49;
        dockingScore = -1.2;
        toxicity = 'Low';
      } else if (target.name === 'Ethanol') {
        logP = -0.31;
        dockingScore = -3.4;
        toxicity = 'Low';
      } else if (target.name === 'Formaldehyde') {
        logP = 0.35;
        dockingScore = -4.1;
        toxicity = 'High';
      } else {
        logP = -1.43;
        dockingScore = -7.9;
        toxicity = 'Low';
      }

      setAnalysisResult({
        success: true,
        feedback: `Excellent! You successfully built ${target.name} (${target.formula})! The Graph Neural Network (GNN) model fully matched the structure and confirmed high pharmaceutical relevance.`,
        logP,
        toxicity,
        dockingScore,
        predictions: [
          { label: 'Partition Coefficient (LogP)', value: `${logP}`, desc: 'Indicates hydrophobicity; essential for blood-brain barrier and absorption predictions.' },
          { label: 'Target Binding (ΔG)', value: `${dockingScore} kcal/mol`, desc: 'Predicted binding affinity against disease receptor. Values below -6 kcal/mol show therapeutic activity!' },
          { label: 'Toxicity Class', value: toxicity, desc: 'Predicted mutagenic and acute safety using deep-learning binary classifiers.' }
        ]
      });

      onAddXp(target.points);
    }, 1800);
  };

  const nextChallenge = () => {
    if (currentTargetIndex < TARGETS.length - 1) {
      setCurrentTargetIndex(currentTargetIndex + 1);
      resetWorkspace();
    } else {
      onGameComplete();
    }
  };

  // Helper to draw bonds on grid
  const getAtomCoordinates = (atomId: string) => {
    const atom = atoms.find(a => a.id === atomId);
    if (!atom) return { x: 0, y: 0 };
    // Get absolute/percentage placement
    const x = (atom.col + 0.5) * (100 / gridCols);
    const y = (atom.row + 0.5) * (100 / gridRows);
    return { x, y };
  };

  return (
    <div id="compound-builder-root" className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 bg-slate-900/50 p-3.5 sm:p-6 rounded-2xl border border-slate-800 backdrop-blur-md">
      
      {/* Sidebar instructions & target selection */}
      <div id="builder-sidebar" className="lg:col-span-4 flex flex-col justify-between space-y-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="px-2.5 py-1 text-xs font-semibold bg-blue-500/10 text-blue-400 rounded-full border border-blue-500/20">
              Activity 1: Compound Architect
            </span>
            <span className="text-xs text-slate-400 font-mono">
              Challenge {currentTargetIndex + 1}/{TARGETS.length}
            </span>
          </div>

          <h2 id="target-name" className="text-2xl font-bold text-white flex items-center gap-2">
            <Atom className="text-blue-400 h-6 w-6 animate-spin-slow" />
            Assemble {target.name}
          </h2>
          <p id="target-formula" className="text-blue-400 font-mono text-sm font-semibold mb-3">
            Target Formula: {target.formula} ({target.points} XP)
          </p>
          <p id="target-desc" className="text-slate-300 text-sm mb-4 leading-relaxed">
            {target.description}
          </p>

          <div className="p-4 bg-slate-950/60 rounded-xl border border-slate-800/80 mb-4">
            <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <HelpCircle className="h-4 w-4 text-blue-400" />
              Structural Formula Requirements
            </h4>
            <div className="flex flex-wrap gap-2 mb-3">
              {target.requiredAtoms.map((req, i) => (
                <span key={i} className="px-2 py-1 text-xs bg-slate-900 rounded-md border border-slate-800 text-slate-200">
                  <strong className="text-blue-400">{req.type}</strong>: {req.count}
                </span>
              ))}
              <span className="px-2 py-1 text-xs bg-slate-900 rounded-md border border-slate-800 text-slate-200">
                <strong className="text-blue-400">Total Valence</strong>: {target.requiredBonds}
              </span>
            </div>
            <p id="target-hint" className="text-xs text-slate-400 leading-normal italic">
              <strong>Hint:</strong> {target.hint}
            </p>
          </div>
        </div>

        {/* Dynamic target list */}
        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Select Compound</label>
          <div className="grid grid-cols-2 gap-2">
            {TARGETS.map((t, idx) => (
              <button
                id={`target-select-${idx}`}
                key={idx}
                onClick={() => {
                  setCurrentTargetIndex(idx);
                  resetWorkspace();
                }}
                className={`text-left p-2.5 rounded-lg text-xs transition duration-200 border ${
                  idx === currentTargetIndex
                    ? 'bg-blue-500/10 border-blue-500 text-white'
                    : 'bg-slate-950/40 border-slate-800/80 hover:bg-slate-900 hover:text-white text-slate-400'
                }`}
              >
                <div className="font-semibold truncate">{t.name}</div>
                <div className="text-slate-500 font-mono mt-0.5">{t.formula}</div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Chemical Canvas Editor */}
      <div id="builder-editor-canvas" className="lg:col-span-8 flex flex-col bg-slate-950/80 border border-slate-800/80 rounded-xl overflow-hidden shadow-2xl">
        
        {/* Editor Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 p-4 bg-slate-900/60 border-b border-slate-800/80">
          
          {/* Action Modes */}
          <div className="flex items-center bg-slate-950 p-1 rounded-lg border border-slate-800 gap-1">
            <button
              id="mode-place"
              onClick={() => { setMode('place'); setActiveBondStartId(null); }}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition ${
                mode === 'place' ? 'bg-blue-500 text-slate-950' : 'text-slate-400 hover:text-white'
              }`}
            >
              Add Atoms
            </button>
            <button
              id="mode-bond"
              onClick={() => setMode('bond')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition ${
                mode === 'bond' ? 'bg-blue-500 text-slate-950' : 'text-slate-400 hover:text-white'
              }`}
            >
              Draw Bonds
            </button>
            <button
              id="mode-delete"
              onClick={() => { setMode('delete'); setActiveBondStartId(null); }}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition ${
                mode === 'delete' ? 'bg-rose-500 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              Eraser
            </button>
          </div>

          {/* Atom Selector */}
          {mode === 'place' && (
            <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800">
              {(['C', 'H', 'O', 'N', 'S'] as const).map(atom => (
                <button
                  id={`atom-select-${atom}`}
                  key={atom}
                  onClick={() => setSelectedAtomType(atom)}
                  className={`w-8 h-8 rounded-md font-bold text-sm transition flex items-center justify-center ${
                    selectedAtomType === atom 
                      ? 'bg-blue-500 text-slate-950 scale-105 shadow-md' 
                      : 'text-slate-400 hover:text-white hover:bg-slate-900'
                  }`}
                >
                  {atom}
                </button>
              ))}
            </div>
          )}

          {/* Reset Workspace button */}
          <button
            id="reset-workspace"
            onClick={resetWorkspace}
            className="p-2 bg-slate-950 hover:bg-slate-900 text-slate-400 hover:text-rose-400 rounded-lg border border-slate-800 transition flex items-center gap-1.5 text-xs font-semibold"
          >
            <RefreshCw className="h-4 w-4" />
            Reset
          </button>
        </div>

        {/* Chemical Grid Area */}
        <div 
          id="chemical-grid-area"
          className="relative flex-grow h-[350px] bg-slate-950/40 border border-slate-800/40 m-4 rounded-xl overflow-hidden cursor-crosshair"
          onClick={() => {
            if (mode === 'bond') {
              setActiveBondStartId(null);
            }
          }}
        >
          {/* Status Message */}
          <div className="absolute top-3 left-3 px-3 py-1 bg-slate-900/90 text-xs font-mono text-slate-400 rounded-md border border-slate-800/50 backdrop-blur pointer-events-none">
            {mode === 'place' && `Click grid to place ${selectedAtomType} atoms`}
            {mode === 'bond' && (activeBondStartId ? 'Click target atom to finish bond' : 'Click atom, then click another to bind')}
            {mode === 'delete' && 'Click an atom or bond to delete'}
          </div>

          {/* Clickable Grid Cells */}
          <div className="absolute inset-0 grid grid-rows-5 grid-cols-5 p-2">
            {Array.from({ length: gridRows }).map((_, r) => (
              <div key={r} className="contents">
                {Array.from({ length: gridCols }).map((_, c) => (
                  <div
                    id={`cell-${r}-${c}`}
                    key={`${r}-${c}`}
                    onClick={() => handleCellClick(r, c)}
                    className="border border-slate-900/20 hover:bg-blue-500/5 rounded transition duration-150"
                  />
                ))}
              </div>
            ))}
          </div>

          {/* Svg Canvas for Bonds */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none">
            {bonds.map(bond => {
              const from = getAtomCoordinates(bond.fromId);
              const to = getAtomCoordinates(bond.toId);
              const isDouble = bond.type === 'double' || bond.type === 'triple';
              const isTriple = bond.type === 'triple';

              return (
                <g key={bond.id} className="cursor-pointer pointer-events-auto" onClick={(e) => handleBondClick(bond.id, e)}>
                  {/* Outer glowing path for interaction */}
                  <line
                    x1={`${from.x}%`}
                    y1={`${from.y}%`}
                    x2={`${to.x}%`}
                    y2={`${to.y}%`}
                    stroke="transparent"
                    strokeWidth="14"
                    className="hover:stroke-rose-500/10"
                  />
                  {/* Central bond line */}
                  <line
                    x1={`${from.x}%`}
                    y1={`${from.y}%`}
                    x2={`${to.x}%`}
                    y2={`${to.y}%`}
                    stroke={mode === 'delete' ? '#f43f5e' : '#10b981'}
                    strokeWidth={bond.type === 'triple' ? "6" : bond.type === 'double' ? "4" : "2"}
                    strokeDasharray={bond.type === 'double' ? '3, 3' : undefined}
                    className="transition duration-150"
                  />
                  {/* Additional rendering offsets for double/triple bonds */}
                  {isDouble && (
                    <line
                      x1={`${from.x + 1}%`}
                      y1={`${from.y + 1}%`}
                      x2={`${to.x + 1}%`}
                      y2={`${to.y + 1}%`}
                      stroke="#10b981"
                      strokeWidth="1.5"
                    />
                  )}
                  {isTriple && (
                    <line
                      x1={`${from.x - 1}%`}
                      y1={`${from.y - 1}%`}
                      x2={`${to.x - 1}%`}
                      y2={`${to.y - 1}%`}
                      stroke="#10b981"
                      strokeWidth="1.5"
                    />
                  )}
                </g>
              );
            })}

            {/* Live feedback drawing bond line */}
            {activeBondStartId && (() => {
              const startCoords = getAtomCoordinates(activeBondStartId);
              return (
                <line
                  x1={`${startCoords.x}%`}
                  y1={`${startCoords.y}%`}
                  x2={`${startCoords.x}%`}
                  y2={`${startCoords.y}%`}
                  stroke="#3b82f6"
                  strokeWidth="2"
                  strokeDasharray="4, 4"
                  className="animate-pulse"
                />
              );
            })()}
          </svg>

          {/* Atom Nodes */}
          {atoms.map(atom => {
            const x = (atom.col + 0.5) * (100 / gridCols);
            const y = (atom.row + 0.5) * (100 / gridRows);
            const isSelectedForBond = activeBondStartId === atom.id;

            return (
              <motion.button
                id={`placed-atom-${atom.id}`}
                key={atom.id}
                onClick={(e) => handleAtomClick(atom.id, e)}
                style={{
                  left: `${x}%`,
                  top: `${y}%`,
                  transform: 'translate(-50%, -50%)'
                }}
                className={`absolute w-12 h-12 rounded-full flex items-center justify-center font-bold text-base transition-all duration-150 shadow-lg z-10 hover:scale-110 active:scale-95 ${
                  ATOM_COLORS[atom.type]
                } ${isSelectedForBond ? 'ring-4 ring-blue-500 animate-pulse' : ''} ${
                  mode === 'delete' ? 'hover:bg-rose-500 hover:ring-rose-400' : ''
                }`}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0 }}
              >
                {atom.type}
              </motion.button>
            );
          })}
        </div>

        {/* Prediction Results & Controls footer */}
        <div className="p-4 bg-slate-900/60 border-t border-slate-800/80 flex flex-col space-y-4">
          <div className="flex items-center justify-between">
            <div className="text-xs text-slate-400">
              <strong className="text-slate-300">Atoms placed:</strong> {atoms.length} | <strong className="text-slate-300">Bonds:</strong> {bonds.length}
            </div>
            
            <button
              id="btn-predict-gnn"
              disabled={analyzing}
              onClick={runGnnPrediction}
              className="px-5 py-2.5 bg-blue-500 text-slate-950 font-bold rounded-lg hover:bg-blue-400 transition flex items-center gap-2 text-sm shadow-lg shadow-blue-500/10 disabled:opacity-50"
            >
              {analyzing ? (
                <>
                  <RefreshCw className="h-4 w-4 animate-spin" />
                  Running Graph Neural Network...
                </>
              ) : (
                <>
                  <Play className="h-4 w-4" />
                  AI Structure Property Predictor
                </>
              )}
            </button>
          </div>

          <AnimatePresence>
            {analysisResult && (
              <motion.div
                id="prediction-result"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className={`p-4 rounded-lg border ${
                  analysisResult.success 
                    ? 'bg-blue-500/10 border-blue-500/30' 
                    : 'bg-rose-500/10 border-rose-500/30'
                }`}
              >
                <div className="flex items-start gap-3">
                  {analysisResult.success ? (
                    <CheckCircle className="h-5 w-5 text-blue-400 shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle className="h-5 w-5 text-rose-400 shrink-0 mt-0.5" />
                  )}
                  
                  <div className="flex-grow space-y-2">
                    <h4 className={`text-sm font-bold ${analysisResult.success ? 'text-blue-400' : 'text-rose-400'}`}>
                      {analysisResult.success ? 'Structure Validation Successful!' : 'Structure Verification Failed'}
                    </h4>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      {analysisResult.feedback}
                    </p>

                    {analysisResult.success && analysisResult.predictions && (
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-3 mt-3 border-t border-blue-500/20">
                        {analysisResult.predictions.map((p, i) => (
                          <div key={i} className="bg-slate-950/80 p-2.5 rounded border border-slate-800/80">
                            <span className="text-[10px] text-slate-400 font-semibold block mb-0.5">{p.label}</span>
                            <span className="text-sm font-bold text-blue-400 block">{p.value}</span>
                            <span className="text-[10px] text-slate-400 block leading-normal mt-1">{p.desc}</span>
                          </div>
                        ))}
                      </div>
                    )}

                    {analysisResult.success && (
                      <div className="flex justify-end pt-2">
                        <button
                          id="btn-next-target"
                          onClick={nextChallenge}
                          className="px-4 py-2 bg-blue-500 hover:bg-blue-400 text-slate-950 font-bold rounded text-xs transition"
                        >
                          {currentTargetIndex < TARGETS.length - 1 ? 'Next Compound Challenge' : 'Complete Activity'}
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
