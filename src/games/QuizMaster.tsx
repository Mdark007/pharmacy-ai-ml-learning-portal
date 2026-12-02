"use client";
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { HelpCircle, CheckCircle, AlertCircle, Award, ArrowRight, BookOpen } from 'lucide-react';
import { QuizQuestion } from '../types';

const QUESTIONS: QuizQuestion[] = [
  {
    id: "q-virtual-screening",
    question: "What is the primary purpose of 'Virtual Screening' in AI-driven drug discovery?",
    options: [
      "Simulating 3D printer layouts for pill dispensers.",
      "Using machine learning models to rapidly scan massive chemical databases against target proteins.",
      "Monitoring pharmacy students using smart laboratory cameras.",
      "Streaming live video feeds of clinical trial operations."
    ],
    correctAnswer: 1,
    explanation: "Virtual screening employs computational models and AI algorithms to filter millions of compounds in databases, identifying those most likely to bind a specific biological target, reducing physical laboratory testing."
  },
  {
    id: "q-smiles",
    question: "What does a SMILES string represent in cheminformatics AI systems?",
    options: [
      "A set of metrics tracking consumer satisfaction in pharmacies.",
      "A graphical neural network activation function.",
      "A standardized, text-based line notation representing molecular structure.",
      "An encrypted format storing secure medical patient profiles."
    ],
    correctAnswer: 2,
    explanation: "SMILES (Simplified Molecular Input Line Entry System) is a linear string representation of molecules (e.g., 'CC(=O)O' for acetic acid). This enables scientists to use natural language processing (NLP) models like Transformers to generate new active drug structures!"
  },
  {
    id: "q-qsar",
    question: "In computer-aided drug design (CADD), what does 'QSAR' stand for?",
    options: [
      "Quantitative Structure-Activity Relationship",
      "Quantum Sequence Alignment Registry",
      "Quick Solute Absorption Rate",
      "Quality Standard and Regulatory control"
    ],
    correctAnswer: 0,
    explanation: "QSAR (Quantitative Structure-Activity Relationship) is a methodology that correlates quantitative molecular parameters (like molecular weight or hydrogen donors) with biological activity, enabling machine learning models to predict safety and efficacy."
  },
  {
    id: "q-alphafold",
    question: "How does DeepMind's AlphaFold revolutionise drug discovery pipelines?",
    options: [
      "By calculating global supply-chain distributions for antibiotics.",
      "By predicting 3D protein structures with atomic accuracy directly from amino acid sequences.",
      "By automatically translating chemical nomenclature into binary machine code.",
      "By conducting clinical testing on human cell samples virtually."
    ],
    correctAnswer: 1,
    explanation: "AlphaFold leverages advanced deep neural architectures to solve the 50-year-old protein folding problem. Knowing a target protein's 3D structure allows chemists to use AI to precisely design molecules that fit and block disease targets."
  },
  {
    id: "q-gnn",
    question: "Why are Graph Neural Networks (GNNs) popular for predicting drug properties?",
    options: [
      "Because they plot progress charts of clinical trials.",
      "Because they represent chemical compounds naturally as mathematical graphs with atoms as nodes and bonds as edges.",
      "Because they require zero computational resources to run.",
      "Because they only analyze flat 2D spreadsheet files."
    ],
    correctAnswer: 1,
    explanation: "Molecules are naturally represented as graphs. Graph Neural Networks (GNNs) are perfect for molecular modeling because their layers propagate messages across atom nodes and bond edges to predict solubility, binding affinity, and overall toxicity."
  }
];

interface QuizMasterProps {
  onAddXp: (xp: number) => void;
  onGameComplete: () => void;
}

export default function QuizMaster({ onAddXp, onGameComplete }: QuizMasterProps) {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswerIndex, setSelectedAnswerIndex] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [quizScore, setQuizScore] = useState(0);

  const question = QUESTIONS[currentQuestionIndex];
  const pointsPerQuestion = 100;

  const handleOptionClick = (optionIdx: number) => {
    if (isAnswered) return;
    setSelectedAnswerIndex(optionIdx);
  };

  const submitAnswer = () => {
    if (selectedAnswerIndex === null || isAnswered) return;
    setIsAnswered(true);
    
    if (selectedAnswerIndex === question.correctAnswer) {
      setQuizScore(prev => prev + 1);
      onAddXp(pointsPerQuestion);
    }
  };

  const handleNext = () => {
    if (currentQuestionIndex < QUESTIONS.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
      setSelectedAnswerIndex(null);
      setIsAnswered(false);
    } else {
      onGameComplete();
    }
  };

  return (
    <div id="quiz-master-root" className="max-w-3xl mx-auto bg-slate-900/50 p-6 rounded-2xl border border-slate-800 backdrop-blur-md">
      
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800/80 pb-4 mb-6">
        <div>
          <span className="px-2.5 py-1 text-xs font-semibold bg-blue-500/10 text-blue-400 rounded-full border border-blue-500/20">
            Activity 4: MRIPS CODEX AI Quiz
          </span>
          <h2 id="quiz-headline" className="text-xl font-bold text-white mt-2 flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-blue-400" />
            MRIPS CODEX AI/ML Core Quiz
          </h2>
        </div>
        <div className="text-right">
          <span className="text-xs text-slate-400 font-mono block">Progress</span>
          <span className="text-sm font-bold text-blue-400 font-mono">
            {currentQuestionIndex + 1} / {QUESTIONS.length}
          </span>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full h-1 bg-slate-950 rounded-full mb-6 overflow-hidden">
        <div 
          id="quiz-progress-indicator"
          className="h-full bg-blue-500 transition-all duration-300"
          style={{ width: `${((currentQuestionIndex + 1) / QUESTIONS.length) * 100}%` }}
        />
      </div>

      {/* Question Card */}
      <div id="quiz-question-card" className="bg-slate-950/60 p-5 rounded-xl border border-slate-800/80 mb-6">
        <h3 id="question-text" className="text-base font-semibold text-white leading-relaxed flex gap-2">
          <HelpCircle className="h-5 w-5 text-blue-400 shrink-0 mt-0.5" />
          {question.question}
        </h3>
      </div>

      {/* Options List */}
      <div className="space-y-3 mb-6">
        {question.options.map((option, idx) => {
          let optionStyle = 'bg-slate-950/40 border-slate-800 hover:bg-slate-900 text-slate-300';
          
          if (selectedAnswerIndex === idx) {
            optionStyle = 'bg-blue-500/10 border-blue-500 text-blue-400 font-semibold';
          }

          if (isAnswered) {
            if (idx === question.correctAnswer) {
              optionStyle = 'bg-blue-500/15 border-blue-500 text-blue-400 font-bold';
            } else if (selectedAnswerIndex === idx) {
              optionStyle = 'bg-rose-500/15 border-rose-500 text-rose-400';
            } else {
              optionStyle = 'bg-slate-950/20 border-slate-900 text-slate-600';
            }
          }

          return (
            <button
              id={`quiz-option-${idx}`}
              key={idx}
              disabled={isAnswered}
              onClick={() => handleOptionClick(idx)}
              className={`w-full p-4 rounded-xl border text-left text-sm transition duration-150 flex items-center justify-between ${optionStyle}`}
            >
              <div className="flex items-center gap-3">
                <span className="w-6 h-6 rounded-full bg-slate-900/80 border border-slate-800 flex items-center justify-center text-xs font-bold text-slate-400 font-mono">
                  {String.fromCharCode(65 + idx)}
                </span>
                <span>{option}</span>
              </div>
              
              {/* Checkbox / Circle indicators */}
              {isAnswered && idx === question.correctAnswer && (
                <CheckCircle className="h-5 w-5 text-blue-400 shrink-0" />
              )}
              {isAnswered && selectedAnswerIndex === idx && idx !== question.correctAnswer && (
                <AlertCircle className="h-5 w-5 text-rose-400 shrink-0" />
              )}
            </button>
          );
        })}
      </div>

      {/* Explanations & Next Button Footer */}
      <AnimatePresence mode="wait">
        {!isAnswered ? (
          <div className="flex justify-end">
            <button
              id="submit-answer-btn"
              disabled={selectedAnswerIndex === null}
              onClick={submitAnswer}
              className="px-6 py-3 bg-blue-500 text-slate-950 font-bold rounded-xl hover:bg-blue-400 transition text-sm disabled:bg-slate-800 disabled:text-slate-500 disabled:cursor-not-allowed shadow-lg shadow-blue-500/5"
            >
              Lock Answer
            </button>
          </div>
        ) : (
          <motion.div
            id="quiz-feedback-box"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="space-y-4"
          >
            {/* Feedback Alert Box */}
            <div className={`p-4 rounded-xl border ${
              selectedAnswerIndex === question.correctAnswer 
                ? 'bg-blue-500/10 border-blue-500/30 text-blue-400' 
                : 'bg-rose-500/10 border-rose-500/30 text-rose-400'
            }`}>
              <div className="flex items-start gap-3">
                {selectedAnswerIndex === question.correctAnswer ? (
                  <CheckCircle className="h-5 w-5 shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
                )}
                <div>
                  <h4 className="text-sm font-bold">
                    {selectedAnswerIndex === question.correctAnswer ? 'Correct! (+100 XP)' : 'Incorrect Answer'}
                  </h4>
                  <p className="text-xs text-slate-300 leading-relaxed mt-1.5">
                    <strong>Scientific insight:</strong> {question.explanation}
                  </p>
                </div>
              </div>
            </div>

            {/* Next question button */}
            <div className="flex justify-end">
              <button
                id="next-question-btn"
                onClick={handleNext}
                className="px-6 py-3 bg-blue-500 text-slate-950 font-bold rounded-xl hover:bg-blue-400 transition flex items-center gap-1.5 text-sm"
              >
                {currentQuestionIndex < QUESTIONS.length - 1 ? 'Next Question' : 'Complete Quiz'}
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
