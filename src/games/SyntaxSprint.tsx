"use client";
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Terminal, Code, Play, CheckCircle, AlertCircle, HelpCircle, ArrowRight } from 'lucide-react';

interface SyntaxChallenge {
  id: string;
  title: string;
  concept: string;
  description: string;
  codeTemplate: string[]; // split by lines, with '____' for blank
  blankLineIndex: number;
  correctAnswer: string;
  options: string[];
  explanation: string;
  terminalLogs: string[];
  output: string;
  points: number;
}

const CHALLENGES: SyntaxChallenge[] = [
  {
    id: "rdkit-mw",
    title: "1. RDKit Molecular Descriptor parsing",
    concept: "Cheminformatics Molecular Weights",
    description: "In computer-aided drug design, we use RDKit to parse chemical structure notations (SMILES) into a format our AI can understand. Complete the function to load the chemical object from its SMILES string.",
    codeTemplate: [
      "from rdkit import Chem",
      "from rdkit.Chem import Descriptors",
      "",
      "# Define the molecular SMILES structure of Aspirin",
      "smiles_str = 'CC(=O)OC1=CC=CC=C1C(=O)O'",
      "",
      "# Convert SMILES to RDKit Molecule object",
      "molecule = Chem.______(smiles_str)",
      "",
      "# Calculate molecular weight (MW) descriptor",
      "mol_weight = Descriptors.MolWt(molecule)",
      "print(f'SMILES successfully parsed.')",
      "print(f'Molecular Weight calculated: {mol_weight:.2f} g/mol')"
    ],
    blankLineIndex: 7,
    correctAnswer: "MolFromSmiles",
    options: [
      "MolFromSmiles",
      "LoadSMILES",
      "CreateFromStructure",
      "SMILESToGraph"
    ],
    explanation: "Chem.MolFromSmiles() is the fundamental RDKit function that converts a SMILES (Simplified Molecular Input Line Entry System) string into an active chemistry molecule object.",
    terminalLogs: [
      "[RDKit Engine v2026.03] Initializing chemical graph parsers...",
      "[RDKit Engine] Generating bonding nodes for inputs...",
      "[RDKit Engine] Valence matching checking: PASSED.",
      "SMILES successfully parsed."
    ],
    output: "Molecular Weight calculated: 180.16 g/mol",
    points: 200
  },
  {
    id: "scikit-qsar",
    title: "2. Scikit-Learn QSAR Model training",
    concept: "Quantitative Structure-Activity Relationship (QSAR)",
    description: "We use machine learning models like Random Forests to predict molecular solubility (LogS) before synthesising them in labs. Fit the machine learning regressor with our training dataset (X contains structure fingerprints, Y is solubility).",
    codeTemplate: [
      "from sklearn.ensemble import RandomForestRegressor",
      "import numpy as np",
      "",
      "# Load molecular fingerprint arrays (X) and solubility labels (Y)",
      "X_train, Y_train = load_solubility_data()",
      "",
      "# Initialize structural prediction regressor",
      "regressor = RandomForestRegressor(n_estimators=100, random_state=42)",
      "",
      "# Train the model on the data",
      "regressor.______(X_train, Y_train)",
      "",
      "r2_score = regressor.score(X_train, Y_train)",
      "print('QSAR training complete!')",
      "print(f'Model predictive R2 Score: {r2_score:.4f}')"
    ],
    blankLineIndex: 10,
    correctAnswer: "fit",
    options: [
      "train",
      "fit",
      "optimize",
      "learn"
    ],
    explanation: "In Scikit-Learn, we use the .fit() method on our initialized estimator objects to train models on datasets of molecular properties.",
    terminalLogs: [
      "[Sklearn Process] Parsing 1024-bit chemical fingerprint vectors...",
      "[Sklearn Process] Building 100 decision trees for QSAR regressions...",
      "[Sklearn Process] Cross-validating estimators across 5 folds...",
      "QSAR training complete!"
    ],
    output: "Model predictive R2 Score: 0.9412",
    points: 250
  },
  {
    id: "pytorch-mlp",
    title: "3. PyTorch Deep MLP Drug-Safety classifier",
    concept: "Neural Networks for Safety Classification",
    description: "Deep Neural Networks are used to classify compounds as Mutagenic (toxic) or Non-Mutagenic. In PyTorch, we build these feedforward layers. Complete the forward propagation function so that inputs flow through self.layer2.",
    codeTemplate: [
      "import torch",
      "import torch.nn as nn",
      "",
      "class ToxicityNet(nn.Module):",
      "    def __init__(self):",
      "        super().__init__()",
      "        self.layer1 = nn.Linear(512, 64)  # 512 descriptors",
      "        self.relu = nn.ReLU()",
      "        self.layer2 = nn.Linear(64, 1)    # Binary output",
      "        ",
      "    def forward(self, x):",
      "        out = self.layer1(x)",
      "        out = self.relu(out)",
      "        out = self.______(out)",
      "        return torch.sigmoid(out)"
    ],
    blankLineIndex: 13,
    correctAnswer: "layer2",
    options: [
      "layer1",
      "relu",
      "layer2",
      "linear"
    ],
    explanation: "The input must flow from self.layer1 to the self.relu activation, and then be mapped to a single output logit using self.layer2, before applying sigmoid for binary toxicity probability.",
    terminalLogs: [
      "[PyTorch Core] CUDA GPU detected: allocating memory buffers...",
      "[PyTorch Core] Instantiated ToxicityNet model with 32,897 active parameters.",
      "[PyTorch Core] Batch feed-forward prediction triggered (batch_size=32)...",
      "Safety prediction computed successfully."
    ],
    output: "Output Probabilities: [0.082] (Toxicity Class: LOW/SAFE)",
    points: 300
  }
];

interface SyntaxSprintProps {
  onAddXp: (xp: number) => void;
  onGameComplete: () => void;
}

export default function SyntaxSprint({ onAddXp, onGameComplete }: SyntaxSprintProps) {
  const [challengeIdx, setChallengeIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [terminalLines, setTerminalLines] = useState<string[]>([]);
  const [runFinished, setRunFinished] = useState(false);
  const [showError, setShowError] = useState(false);

  const challenge = CHALLENGES[challengeIdx];

  const handleOptionSelect = (option: string) => {
    if (isRunning || runFinished) return;
    setSelectedOption(option);
    setShowError(false);
  };

  const executeCode = () => {
    if (!selectedOption) return;

    if (selectedOption !== challenge.correctAnswer) {
      setShowError(true);
      return;
    }

    setIsRunning(true);
    setTerminalLines([]);
    setRunFinished(false);

    // Simulate terminal logging steps
    let currentLine = 0;
    const interval = setInterval(() => {
      if (currentLine < challenge.terminalLogs.length) {
        setTerminalLines(prev => [...prev, challenge.terminalLogs[currentLine]]);
        currentLine++;
      } else {
        clearInterval(interval);
        setTimeout(() => {
          setTerminalLines(prev => [...prev, `[Success] Process completed with exit code 0.`, `-----------------`]);
          setIsRunning(false);
          setRunFinished(true);
          onAddXp(challenge.points);
        }, 600);
      }
    }, 450);
  };

  const resetChallenge = () => {
    setSelectedOption(null);
    setIsRunning(false);
    setTerminalLines([]);
    setRunFinished(false);
    setShowError(false);
  };

  const nextChallenge = () => {
    if (challengeIdx < CHALLENGES.length - 1) {
      setChallengeIdx(challengeIdx + 1);
      resetChallenge();
    } else {
      onGameComplete();
    }
  };

  return (
    <div id="syntax-sprint-root" className="grid grid-cols-1 lg:grid-cols-12 gap-6 bg-slate-900/50 p-6 rounded-2xl border border-slate-800 backdrop-blur-md">
      
      {/* Concept Info Panel */}
      <div id="sprint-concept-panel" className="lg:col-span-5 flex flex-col justify-between space-y-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="px-2.5 py-1 text-xs font-semibold bg-blue-500/10 text-blue-400 rounded-full border border-blue-500/20">
              Activity 2: Syntax Sprint
            </span>
            <span className="text-xs text-slate-400 font-mono">
              Task {challengeIdx + 1}/{CHALLENGES.length}
            </span>
          </div>

          <h2 id="concept-title" className="text-xl font-bold text-white flex items-center gap-2">
            <Code className="text-blue-400 h-5 w-5" />
            {challenge.title}
          </h2>
          <p id="concept-topic" className="text-xs text-blue-400 font-mono mt-1 font-semibold">
            Concept: {challenge.concept} (+{challenge.points} XP)
          </p>
          <p id="concept-desc" className="text-slate-300 text-sm mt-3 leading-relaxed">
            {challenge.description}
          </p>

          {/* Interactive Option Selectors */}
          <div className="mt-6 space-y-2.5">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
              Choose Syntax Correction
            </label>
            <div className="grid grid-cols-1 gap-2">
              {challenge.options.map((opt, i) => (
                <button
                  id={`option-${opt}`}
                  key={i}
                  disabled={isRunning || runFinished}
                  onClick={() => handleOptionSelect(opt)}
                  className={`w-full p-3 rounded-lg text-left text-sm transition duration-150 border flex items-center justify-between ${
                    selectedOption === opt
                      ? 'bg-blue-500/10 border-blue-500 text-white font-semibold'
                      : 'bg-slate-950/40 border-slate-800/80 hover:bg-slate-900 text-slate-300'
                  } disabled:opacity-60`}
                >
                  <span className="font-mono">{opt}</span>
                  {selectedOption === opt && (
                    <span className="h-2 w-2 rounded-full bg-blue-400 shadow shadow-blue-400" />
                  )}
                </button>
              ))}
            </div>

            {showError && (
              <div id="syntax-error-notice" className="p-3 bg-rose-500/10 border border-rose-500/30 text-rose-400 rounded-lg text-xs flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>Compiler Error: Incorrect syntax selection. Review RDKit/PyTorch standard conventions and retry!</span>
              </div>
            )}
          </div>
        </div>

        {/* Navigation/Progress Button */}
        <div>
          {runFinished ? (
            <button
              id="btn-next-syntax"
              onClick={nextChallenge}
              className="w-full py-3 bg-blue-500 text-slate-950 font-bold rounded-lg hover:bg-blue-400 transition flex items-center justify-center gap-2 text-sm"
            >
              {challengeIdx < CHALLENGES.length - 1 ? 'Next Code Sprint' : 'Complete Activity'}
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              id="btn-run-code"
              disabled={!selectedOption || isRunning}
              onClick={executeCode}
              className="w-full py-3 bg-blue-500 text-slate-950 font-bold rounded-lg hover:bg-blue-400 transition flex items-center justify-center gap-2 text-sm disabled:bg-slate-800 disabled:text-slate-500 disabled:cursor-not-allowed shadow-lg"
            >
              <Play className="h-4 w-4 fill-current" />
              Compile & Run Code
            </button>
          )}
        </div>
      </div>

      {/* Compiler & Terminal Simulator */}
      <div id="sprint-terminal-view" className="lg:col-span-7 flex flex-col bg-slate-950 rounded-xl overflow-hidden shadow-2xl border border-slate-800/80">
        
        {/* Terminal Header */}
        <div className="bg-slate-900 px-4 py-2.5 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-2">
            <Terminal className="h-4 w-4 text-blue-400" />
            <span className="text-xs font-mono font-bold text-slate-300">mrips_codex_compiler.py</span>
          </div>
          <div className="flex gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-slate-800" />
            <span className="w-2.5 h-2.5 rounded-full bg-slate-800" />
            <span className="w-2.5 h-2.5 rounded-full bg-slate-800" />
          </div>
        </div>

        {/* Code View Area */}
        <div id="code-block-area" className="p-4 bg-slate-950 text-slate-300 font-mono text-xs leading-relaxed overflow-x-auto border-b border-slate-900 select-text">
          {challenge.codeTemplate.map((line, idx) => {
            const isBlank = idx === challenge.blankLineIndex;
            return (
              <div key={idx} className="flex">
                <span className="w-8 text-slate-600 select-none text-right pr-3">{idx + 1}</span>
                <span>
                  {isBlank ? (
                    <span className={`px-2 py-0.5 rounded border ${
                      selectedOption 
                        ? 'bg-blue-500/10 border-blue-500 text-blue-400 font-bold' 
                        : 'bg-blue-500/10 border-blue-500/50 text-blue-400 animate-pulse font-bold'
                    }`}>
                      {selectedOption || '____'}
                    </span>
                  ) : (
                    <span>{line}</span>
                  )}
                </span>
              </div>
            );
          })}
        </div>

        {/* Output Console Console */}
        <div id="terminal-console-area" className="p-4 flex-grow bg-slate-950 font-mono text-xs flex flex-col justify-end space-y-1.5 h-[160px] overflow-y-auto">
          
          <div className="text-slate-600 border-b border-slate-900 pb-1 mb-2 text-[10px] font-bold uppercase tracking-wider">
            Execution Output Console
          </div>

          {/* Lines */}
          <AnimatePresence>
            {terminalLines.map((line, idx) => {
              const isSuccess = line.startsWith('SMILES') || line.startsWith('QSAR') || line.startsWith('Safety');
              const isError = line.includes('[Error]');
              const isSystem = line.startsWith('[RDKit') || line.startsWith('[Sklearn') || line.startsWith('[PyTorch') || line.startsWith('[Success');
              return (
                <motion.div
                  id={`terminal-line-${idx}`}
                  key={idx}
                  initial={{ opacity: 0, x: -5 }}
                  animate={{ opacity: 1, x: 0 }}
                  className={`leading-normal ${
                    isSuccess ? 'text-blue-400 font-semibold' :
                    isError ? 'text-rose-400 font-semibold' :
                    isSystem ? 'text-slate-400' : 'text-slate-200'
                  }`}
                >
                  {line}
                </motion.div>
              );
            })}
          </AnimatePresence>

          {/* Final Code Output Display */}
          {runFinished && (
            <motion.div
              id="terminal-final-output"
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="mt-3 p-3 bg-slate-900 rounded-lg border border-blue-500/20 text-blue-300 font-semibold flex flex-col"
            >
              <div className="text-[10px] text-blue-500 uppercase font-bold tracking-wider mb-1">
                Printed stdout:
              </div>
              <div className="text-sm select-text text-white">
                {challenge.output}
              </div>
            </motion.div>
          )}

          {/* Explanatory notes */}
          {runFinished && (
            <motion.div
              id="terminal-explanation"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="p-3 bg-slate-900/60 rounded border border-slate-800/80 text-slate-400 text-[11px] leading-relaxed mt-2"
            >
              <HelpCircle className="h-3.5 w-3.5 text-blue-400 inline mr-1" />
              <strong>Explanation:</strong> {challenge.explanation}
            </motion.div>
          )}

          {!isRunning && !runFinished && (
            <div className="text-slate-600 text-center py-4 italic">
              Ready to execute. Click 'Compile & Run Code' to print outputs.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
