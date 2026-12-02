"use client";
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Cpu, Zap, Play, CheckCircle, HelpCircle, Activity, BarChart2 } from 'lucide-react';

interface MockMolecule {
  name: string;
  mw: number;
  logP: number;
  isActive: boolean;
  x: number; // coordinates for plotting
  y: number;
}

const MOLECULES: MockMolecule[] = [
  { name: "Aspirin", mw: 180, logP: 1.1, isActive: false, x: 20, y: 40 },
  { name: "Paracetamol", mw: 151, logP: 0.4, isActive: false, x: 25, y: 35 },
  { name: "Metformin", mw: 129, logP: -1.4, isActive: false, x: 15, y: 15 },
  { name: "Ibuprofen", mw: 206, logP: 3.3, isActive: false, x: 30, y: 70 },
  { name: "Imatinib (Targeted)", mw: 493, logP: 4.5, isActive: true, x: 80, y: 85 },
  { name: "Gefitinib (Targeted)", mw: 446, logP: 4.1, isActive: true, x: 75, y: 80 },
  { name: "Erlotinib (Targeted)", mw: 393, logP: 3.8, isActive: true, x: 70, y: 75 },
  { name: "Sorafenib (Targeted)", mw: 464, logP: 3.9, isActive: true, x: 85, y: 82 },
  { name: "Paclitaxel", mw: 853, logP: 3.0, isActive: false, x: 90, y: 65 },
  { name: "Penicillin G", mw: 334, logP: 1.3, isActive: false, x: 45, y: 45 }
];

interface AIDrugDiscoveryProps {
  onAddXp: (xp: number) => void;
  onGameComplete: () => void;
}

export default function AIDrugDiscovery({ onAddXp, onGameComplete }: AIDrugDiscoveryProps) {
  // Configuration State
  const [selectedFeatures, setSelectedFeatures] = useState<string[]>(['mw', 'logP']);
  const [layers, setLayers] = useState<number>(2); // 1, 2, or 3
  const [learningRate, setLearningRate] = useState<number>(0.01); // 0.1, 0.01, 0.001

  // Training State
  const [isTraining, setIsTraining] = useState(false);
  const [epoch, setEpoch] = useState(0);
  const [loss, setLoss] = useState<number[]>([]);
  const [accuracy, setAccuracy] = useState<number[]>([]);
  const [trainingComplete, setTrainingComplete] = useState(false);

  const maxEpochs = 50;

  const toggleFeature = (feature: string) => {
    if (isTraining || trainingComplete) return;
    if (selectedFeatures.includes(feature)) {
      if (selectedFeatures.length > 1) {
        setSelectedFeatures(selectedFeatures.filter(f => f !== feature));
      }
    } else {
      setSelectedFeatures([...selectedFeatures, feature]);
    }
  };

  const startTraining = () => {
    setIsTraining(true);
    setTrainingComplete(false);
    setEpoch(0);
    setLoss([0.95]);
    setAccuracy([30]);

    let currentEpoch = 0;
    
    // Determine target final accuracy and loss based on settings
    // Better configurations (e.g. 2 or 3 layers, multiple features) yield better models!
    const scoreFactor = selectedFeatures.length * layers * (learningRate === 0.01 ? 1.2 : 0.8);
    const targetAccuracy = Math.min(98, Math.round(75 + scoreFactor * 3.5));
    const targetLoss = Math.max(0.04, parseFloat((0.85 - scoreFactor * 0.12).toFixed(3)));

    const interval = setInterval(() => {
      currentEpoch += 2;
      setEpoch(currentEpoch);

      // Generate training curves
      setLoss(prev => {
        const lastLoss = prev[prev.length - 1];
        const step = (lastLoss - targetLoss) / (maxEpochs / 2);
        const noise = (Math.random() - 0.5) * 0.04;
        const nextLoss = Math.max(targetLoss, parseFloat((lastLoss - step + noise).toFixed(3)));
        return [...prev, nextLoss];
      });

      setAccuracy(prev => {
        const lastAcc = prev[prev.length - 1];
        const step = (targetAccuracy - lastAcc) / (maxEpochs / 2);
        const noise = Math.round((Math.random() - 0.4) * 3);
        const nextAcc = Math.min(targetAccuracy, Math.max(30, lastAcc + Math.round(step) + noise));
        return [...prev, nextAcc];
      });

      if (currentEpoch >= maxEpochs) {
        clearInterval(interval);
        setIsTraining(false);
        setTrainingComplete(true);
        
        // Reward base XP + performance bonus
        const earnedPoints = 200 + Math.round(targetAccuracy * 2);
        onAddXp(earnedPoints);
      }
    }, 100);
  };

  const resetLab = () => {
    setIsTraining(false);
    setEpoch(0);
    setLoss([]);
    setAccuracy([]);
    setTrainingComplete(false);
  };

  // Convert array data to SVG polyline strings
  const getPolylinePoints = (data: number[], minVal: number, maxVal: number, width: number, height: number) => {
    if (data.length === 0) return "";
    return data.map((val, idx) => {
      const x = (idx / (data.length - 1)) * width;
      // Invert Y because SVG coordinates start from top-left
      const normVal = (val - minVal) / (maxVal - minVal);
      const y = height - (normVal * height);
      return `${x},${y}`;
    }).join(" ");
  };

  return (
    <div id="ai-discovery-root" className="grid grid-cols-1 lg:grid-cols-12 gap-6 bg-slate-900/50 p-6 rounded-2xl border border-slate-800 backdrop-blur-md">
      
      {/* Control Panel / hyperparameter selectors */}
      <div id="hyperparameter-panel" className="lg:col-span-4 flex flex-col justify-between space-y-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="px-2.5 py-1 text-xs font-semibold bg-blue-500/10 text-blue-400 rounded-full border border-blue-500/20">
              Activity 5: AI Drug Discovery Lab
            </span>
          </div>

          <h2 id="lab-title" className="text-xl font-bold text-white flex items-center gap-2">
            <Cpu className="text-blue-400 h-5 w-5 animate-pulse" />
            Neural Network Designer
          </h2>
          <p id="lab-desc" className="text-slate-300 text-sm mt-3 leading-relaxed">
            Configure, deploy, and train a feedforward deep neural network (DNN) classifier. Your model learns to predict whether complex organic compounds are active inhibitors targeting active kinase receptors based on physical characteristics.
          </p>

          {/* Hyperparameter Inputs */}
          <div className="mt-6 space-y-4">
            
            {/* Input Feature Selection */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">1. Select Input Features</label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'mw', label: 'Molecular Weight (MW)' },
                  { id: 'logP', label: 'Lipophilicity (LogP)' },
                  { id: 'hbd', label: 'H-Bond Donors' }
                ].map(feat => (
                  <button
                    id={`feat-btn-${feat.id}`}
                    key={feat.id}
                    disabled={isTraining || trainingComplete}
                    onClick={() => toggleFeature(feat.id)}
                    className={`p-2.5 rounded-lg border text-xs transition flex flex-col items-center justify-center text-center ${
                      selectedFeatures.includes(feat.id)
                        ? 'bg-blue-500/10 border-blue-500 text-white font-semibold'
                        : 'bg-slate-950/40 border-slate-850 text-slate-500 hover:bg-slate-900'
                    }`}
                  >
                    <span>{feat.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Neural Layers Slider */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">2. Hidden Layer Architecture</label>
              <div className="grid grid-cols-3 bg-slate-950 p-1 rounded-lg border border-slate-800 gap-1">
                {[
                  { val: 1, label: '1 Layer (64)' },
                  { val: 2, label: '2 Layers (64, 32)' },
                  { val: 3, label: '3 Layers (64, 32, 16)' }
                ].map(item => (
                  <button
                    id={`layer-btn-${item.val}`}
                    key={item.val}
                    disabled={isTraining || trainingComplete}
                    onClick={() => setLayers(item.val)}
                    className={`px-2 py-1.5 rounded text-[11px] font-semibold transition ${
                      layers === item.val ? 'bg-blue-500 text-slate-950' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Learning Rate Selector */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">3. Learning Rate (LR)</label>
              <div className="grid grid-cols-3 bg-slate-950 p-1 rounded-lg border border-slate-800 gap-1">
                {[0.1, 0.01, 0.001].map(lr => (
                  <button
                    id={`lr-btn-${lr}`}
                    key={lr}
                    disabled={isTraining || trainingComplete}
                    onClick={() => setLearningRate(lr)}
                    className={`px-2 py-1.5 rounded text-[11px] font-mono font-bold transition ${
                      learningRate === lr ? 'bg-blue-500 text-slate-950' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {lr}
                  </button>
                ))}
              </div>
            </div>

          </div>
        </div>

        {/* Train Button controls */}
        <div className="space-y-2">
          {trainingComplete ? (
            <div className="grid grid-cols-2 gap-2">
              <button
                id="btn-rebuild-nn"
                onClick={resetLab}
                className="py-3 bg-slate-950 hover:bg-slate-900 border border-slate-800 text-slate-300 font-bold rounded-lg transition text-xs"
              >
                Reset Parameters
              </button>
              <button
                id="btn-discovery-complete"
                onClick={onGameComplete}
                className="py-3 bg-blue-500 text-slate-950 font-bold rounded-lg hover:bg-blue-400 transition text-xs shadow-lg shadow-blue-500/10"
              >
                Next Stage
              </button>
            </div>
          ) : (
            <button
              id="btn-start-training"
              disabled={isTraining}
              onClick={startTraining}
              className="w-full py-3 bg-blue-500 text-slate-950 font-bold rounded-lg hover:bg-blue-400 transition flex items-center justify-center gap-2 text-sm shadow-lg shadow-blue-500/10 disabled:opacity-50"
            >
              <Play className="h-4 w-4 fill-current" />
              {isTraining ? `Training (Epoch ${epoch}/${maxEpochs})` : 'Train Neural Network'}
            </button>
          )}
        </div>
      </div>

      {/* Network Animation & Live Metrics charts */}
      <div id="neural-graph-panel" className="lg:col-span-8 flex flex-col bg-slate-950 border border-slate-800/80 rounded-xl overflow-hidden shadow-2xl justify-between min-h-[420px]">
        
        {/* Dynamic Header */}
        <div className="bg-slate-900 px-4 py-2.5 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Activity className="h-4 w-4 text-blue-400" />
            <span className="text-xs font-mono font-bold text-slate-300">live_dnn_training_dashboard.log</span>
          </div>
          {isTraining && (
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
            </span>
          )}
        </div>

        {/* Main visual display split: Neural Net visual & loss curves */}
        <div className="p-5 flex-grow grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
          
          {/* Animated Neural Network Topology */}
          <div id="neural-net-topology" className="bg-slate-900/40 p-4 rounded-xl border border-slate-850 h-[220px] flex items-center justify-between relative overflow-hidden">
            <div className="absolute top-2 left-2 text-[9px] uppercase font-bold text-slate-500">Node Architecture</div>
            
            {/* Input Nodes (MW, LogP, HBD) */}
            <div className="flex flex-col gap-4">
              {selectedFeatures.map((f, i) => (
                <div key={i} className="flex flex-col items-center">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-bold border transition duration-300 ${
                    isTraining ? 'bg-blue-500/20 border-blue-400 text-white animate-pulse' : 'bg-slate-950 border-slate-800 text-slate-400'
                  }`}>
                    IN
                  </div>
                  <span className="text-[8px] text-slate-500 uppercase mt-1 font-bold">{f}</span>
                </div>
              ))}
            </div>

            {/* Connecting lines SVG layer */}
            <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-40">
              {/* input to layer 1 */}
              <line x1="15%" y1="30%" x2="45%" y2="20%" stroke="#10b981" strokeWidth={isTraining ? '1.5' : '0.5'} className={isTraining ? 'animate-pulse' : ''} />
              <line x1="15%" y1="30%" x2="45%" y2="50%" stroke="#10b981" strokeWidth={isTraining ? '1.5' : '0.5'} />
              <line x1="15%" y1="70%" x2="45%" y2="50%" stroke="#10b981" strokeWidth={isTraining ? '1.5' : '0.5'} />
              <line x1="15%" y1="70%" x2="45%" y2="80%" stroke="#10b981" strokeWidth={isTraining ? '1.5' : '0.5'} />
              
              {/* layer 1 to layer 2 if exists */}
              {layers >= 2 && (
                <>
                  <line x1="45%" y1="20%" x2="75%" y2="35%" stroke="#10b981" strokeWidth={isTraining ? '1.5' : '0.5'} />
                  <line x1="45%" y1="50%" x2="75%" y2="35%" stroke="#10b981" strokeWidth={isTraining ? '1.5' : '0.5'} />
                  <line x1="45%" y1="50%" x2="75%" y2="65%" stroke="#10b981" strokeWidth={isTraining ? '1.5' : '0.5'} />
                  <line x1="45%" y1="80%" x2="75%" y2="65%" stroke="#10b981" strokeWidth={isTraining ? '1.5' : '0.5'} />
                </>
              )}
            </svg>

            {/* Hidden Nodes Layer 1 */}
            <div className="flex flex-col gap-3">
              {[1, 2, 3].map(n => (
                <div key={n} className={`w-6 h-6 rounded-full border transition duration-300 ${
                  isTraining ? 'bg-blue-500/10 border-blue-400 text-white scale-110' : 'bg-slate-950 border-slate-800 text-slate-500'
                }`} />
              ))}
            </div>

            {/* Hidden Nodes Layer 2 (Optional) */}
            {layers >= 2 && (
              <div className="flex flex-col gap-4">
                {[1, 2].map(n => (
                  <div key={n} className={`w-6 h-6 rounded-full border transition duration-300 ${
                    isTraining ? 'bg-blue-500/10 border-blue-400 text-white' : 'bg-slate-950 border-slate-800 text-slate-500'
                  }`} />
                ))}
              </div>
            )}

            {/* Output Node */}
            <div className="flex flex-col items-center">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-bold border transition duration-300 ${
                isTraining ? 'bg-blue-500 border-slate-950 text-slate-950 scale-110 ring-4 ring-blue-500/20' : 'bg-slate-950 border-slate-800 text-slate-500'
              }`}>
                OUT
              </div>
              <span className="text-[8px] text-blue-400 font-bold uppercase mt-1">Active</span>
            </div>
          </div>

          {/* Loss / Accuracy Real-Time Graphs */}
          <div id="training-curves" className="bg-slate-900/40 p-4 rounded-xl border border-slate-850 h-[220px] flex flex-col justify-between relative">
            <div className="text-[9px] uppercase font-bold text-slate-500 flex items-center gap-1">
              <BarChart2 className="h-3 w-3" />
              Loss and Accuracy Optimization
            </div>

            {epoch > 0 ? (
              <div className="flex-grow flex flex-col justify-around mt-2">
                {/* Accuracy Plot */}
                <div className="space-y-1">
                  <div className="flex justify-between text-[10px]">
                    <span className="text-blue-400 font-bold">Accuracy</span>
                    <span className="text-white font-mono font-bold">{accuracy[accuracy.length - 1]}%</span>
                  </div>
                  <div className="relative w-full h-12 bg-slate-950 rounded border border-slate-850 overflow-hidden">
                    <svg className="w-full h-full">
                      <polyline
                        fill="none"
                        stroke="#10b981"
                        strokeWidth="2.5"
                        points={getPolylinePoints(accuracy, 0, 100, 260, 48)}
                      />
                    </svg>
                  </div>
                </div>

                {/* Loss Plot */}
                <div className="space-y-1">
                  <div className="flex justify-between text-[10px]">
                    <span className="text-rose-400 font-bold">Binary Cross-Entropy Loss</span>
                    <span className="text-white font-mono font-bold">{loss[loss.length - 1]}</span>
                  </div>
                  <div className="relative w-full h-12 bg-slate-950 rounded border border-slate-850 overflow-hidden">
                    <svg className="w-full h-full">
                      <polyline
                        fill="none"
                        stroke="#f43f5e"
                        strokeWidth="2.5"
                        points={getPolylinePoints(loss, 0, 1.2, 260, 48)}
                      />
                    </svg>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-slate-600 italic text-center text-xs py-10">
                Awaiting hyperparameters... Click "Train Neural Network" to begin.
              </div>
            )}
          </div>

        </div>

        {/* Results / Explanation Section */}
        <div className="p-4 bg-slate-900/60 border-t border-slate-800/80">
          <AnimatePresence>
            {trainingComplete ? (
              <motion.div
                id="training-result-summary"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-4 bg-blue-500/10 border border-blue-500/30 rounded-lg space-y-3"
              >
                <div className="flex items-start gap-3">
                  <CheckCircle className="h-5 w-5 text-blue-400 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-sm font-bold text-blue-400">
                      Training Complete! Classifier successfully converged.
                    </h4>
                    <p className="text-xs text-slate-300 leading-relaxed mt-1">
                      Your model successfully mapped the active kinase-targeted inhibitors from inactive control molecules using the specified hyperparameter configurations.
                    </p>
                    
                    {/* Final Model Stats metrics */}
                    <div className="grid grid-cols-3 gap-3 pt-3 mt-3 border-t border-blue-500/20">
                      <div className="bg-slate-950/80 p-2 rounded border border-slate-850">
                        <span className="text-[10px] text-slate-500 font-bold block uppercase">Accuracy</span>
                        <span className="text-sm font-mono font-black text-blue-400">{accuracy[accuracy.length - 1]}%</span>
                      </div>
                      <div className="bg-slate-950/80 p-2 rounded border border-slate-850">
                        <span className="text-[10px] text-slate-500 font-bold block uppercase">BCE Loss</span>
                        <span className="text-sm font-mono font-black text-blue-400">{loss[loss.length - 1]}</span>
                      </div>
                      <div className="bg-slate-950/80 p-2 rounded border border-slate-850">
                        <span className="text-[10px] text-slate-500 font-bold block uppercase">AUC-ROC</span>
                        <span className="text-sm font-mono font-black text-blue-400">{(0.75 + (accuracy[accuracy.length - 1] / 400)).toFixed(3)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            ) : (
              <div className="text-xs text-slate-400 leading-relaxed flex items-start gap-2.5">
                <HelpCircle className="h-5 w-5 text-blue-400 shrink-0" />
                <p>
                  <strong>Insight for Class:</strong> Choosing multiple features (MW, LogP, HBD) and adding more hidden layers allows your model to fit complex, multi-dimensional decision boundaries. A moderate learning rate (0.01) allows the network to optimize weights stably without overshooting local minima.
                </p>
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
