"use client";
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Activity, 
  Info, 
  RotateCcw, 
  CheckCircle2, 
  AlertTriangle, 
  TrendingUp, 
  ShieldCheck, 
  Sparkles,
  Award,
  Zap,
  BookOpen
} from 'lucide-react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  ReferenceLine,
  ReferenceArea
} from 'recharts';

interface PKPD_SimulatorProps {
  onAddXp: (xp: number) => void;
  onGameComplete: () => void;
}

interface DosingScenario {
  id: string;
  title: string;
  drugName: string;
  description: string;
  halfLife: number; // in hours
  vd: number;       // in L/kg
  absorptionKa: number; // in h^-1 (for oral)
  bioavailability: number; // F (0-1)
  targetPeakMin: number;   // therapeutic target peaks (mg/L)
  targetPeakMax: number;
  targetTroughMin: number; // therapeutic target troughs (mg/L)
  targetTroughMax: number;
  difficulty: 'Beginner' | 'Intermediate' | 'Expert';
  points: number;
}

const SCENARIOS: DosingScenario[] = [
  {
    id: 'gentamicin',
    title: 'Gentamicin Nephrotoxicity Shield',
    drugName: 'Gentamicin',
    description: 'Gentamicin is an aminoglycoside antibiotic with high bactericidal action but strong potential for kidney toxicity. Design an administration regimen for a 70kg patient where peak concentrations reach at least 8 mg/L to clear the infection, but troughs fall strictly below 2 mg/L at steady state to prevent tissue accumulation and hearing loss.',
    halfLife: 2.5,
    vd: 0.25,
    absorptionKa: 1.5,
    bioavailability: 0.9,
    targetPeakMin: 8.0,
    targetPeakMax: 12.0,
    targetTroughMin: 0.1,
    targetTroughMax: 2.0,
    difficulty: 'Beginner',
    points: 200
  },
  {
    id: 'theophylline',
    title: 'Theophylline Narrow Window Control',
    drugName: 'Theophylline',
    description: 'Theophylline treats chronic lung diseases but has a notoriously narrow therapeutic range (10 - 20 mg/L). Levels below 10 mg/L are ineffective, while levels above 20 mg/L trigger severe nausea and arrhythmia. Establish a stable dosing schedule that keeps concentration strictly within this window during steady state hours (30-48h).',
    halfLife: 8.0,
    vd: 0.50,
    absorptionKa: 1.0,
    bioavailability: 0.85,
    targetPeakMin: 12.0,
    targetPeakMax: 20.0,
    targetTroughMin: 10.0,
    targetTroughMax: 15.0,
    difficulty: 'Intermediate',
    points: 300
  },
  {
    id: 'vancomycin',
    title: 'Vancomycin MRSA Deep Infection Clearance',
    drugName: 'Vancomycin',
    description: 'Vancomycin is a powerful glycopeptide used to fight MRSA. To prevent resistance and ensure deep tissue clearance, modern guidelines require maintaining a high trough (Cmin) of 15 - 20 mg/L at steady state. However, peak levels should not exceed 40 mg/L to avoid ototoxicity. Solve this critical clinical dosing challenge.',
    halfLife: 6.0,
    vd: 0.70,
    absorptionKa: 0.8,
    bioavailability: 0.95,
    targetPeakMin: 30.0,
    targetPeakMax: 40.0,
    targetTroughMin: 15.0,
    targetTroughMax: 20.0,
    difficulty: 'Expert',
    points: 400
  }
];

export default function PKPD_Simulator({ onAddXp, onGameComplete }: PKPD_SimulatorProps) {
  const [selectedScenarioIndex, setSelectedScenarioIndex] = useState(0);
  const scenario = SCENARIOS[selectedScenarioIndex];

  // User input variables
  const [dose, setDose] = useState<number>(240); // mg
  const [interval, setInterval] = useState<number>(8); // hours (4, 6, 8, 12, 24)
  const [route, setRoute] = useState<'IV' | 'Oral'>('IV');
  
  // Results / Simulation State
  const [simulationData, setSimulationData] = useState<any[]>([]);
  const [stats, setStats] = useState({ peak: 0, trough: 0, status: 'unevaluated', message: '' });
  const [hasCompleted, setHasCompleted] = useState(false);
  const [successAnimation, setSuccessAnimation] = useState(false);

  // Constants
  const patientWeight = 70; // kg
  const totalVolume = scenario.vd * patientWeight; // Liters
  const ke = Math.log(2) / scenario.halfLife; // elimination constant h^-1

  // Run simulation whenever parameters change
  useEffect(() => {
    simulatePK();
  }, [selectedScenarioIndex, dose, interval, route]);

  const simulatePK = () => {
    const data = [];
    const totalHours = 48;
    const timeStep = 0.5; // evaluate concentration every 30 mins
    
    // Calculate concentration at time t considering multiple administrations
    const getConc = (t: number) => {
      let totalConc = 0;
      
      // Calculate times of doses
      const doseTimes = [];
      for (let dt = 0; dt <= totalHours; dt += interval) {
        doseTimes.push(dt);
      }
      
      for (const tDose of doseTimes) {
        if (t < tDose) continue;
        const timeDiff = t - tDose;
        
        if (route === 'IV') {
          // One-compartment IV Bolus model: C(t) = C0 * e^(-ke * t)
          const C0 = dose / totalVolume;
          totalConc += C0 * Math.exp(-ke * timeDiff);
        } else {
          // One-compartment Oral absorption model: C(t) = F * Dose * ka / (Vd * (ka - ke)) * (e^(-ke * t) - e^(-ka * t))
          const F = scenario.bioavailability;
          const ka = scenario.absorptionKa;
          const factor = (F * dose * ka) / (totalVolume * (ka - ke));
          const term = Math.exp(-ke * timeDiff) - Math.exp(-ka * timeDiff);
          totalConc += Math.max(0, factor * term);
        }
      }
      return parseFloat(totalConc.toFixed(2));
    };

    // Generate coordinates
    for (let t = 0; t <= totalHours; t += timeStep) {
      data.push({
        time: t,
        conc: getConc(t),
      });
    }

    setSimulationData(data);
    
    // Evaluate steady-state region (between 30 and 48 hours)
    const steadyStatePoints = data.filter(pt => pt.time >= 30 && pt.time <= 48);
    const concentrations = steadyStatePoints.map(pt => pt.conc);
    
    // To locate peaks and troughs:
    // Peaks: relative maxima
    // Troughs: concentrations right before next dose, or relative minima
    const peak = Math.max(...concentrations);
    const trough = Math.min(...concentrations);

    setStats(prev => ({
      ...prev,
      peak,
      trough,
      status: 'unevaluated',
      message: ''
    }));
  };

  const handleValidate = () => {
    const isPeakValid = stats.peak >= scenario.targetPeakMin && stats.peak <= scenario.targetPeakMax;
    const isTroughValid = stats.trough >= scenario.targetTroughMin && stats.trough <= scenario.targetTroughMax;
    
    if (isPeakValid && isTroughValid) {
      setStats(prev => ({
        ...prev,
        status: 'success',
        message: `PERFECT FIT! Steady-state Peak (${stats.peak.toFixed(1)} mg/L) and Trough (${stats.trough.toFixed(1)} mg/L) lie precisely inside the safe and therapeutically active target ranges.`
      }));
      setHasCompleted(true);
      setSuccessAnimation(true);
      onAddXp(scenario.points);
    } else {
      let errorMsg = '';
      if (!isPeakValid && !isTroughValid) {
        errorMsg = `Regimen out of bounds. The peak is ${stats.peak > scenario.targetPeakMax ? 'TOXIC' : 'SUB-THERAPEUTIC'} (${stats.peak.toFixed(1)} mg/L) and the trough is ${stats.trough > scenario.targetTroughMax ? 'TOXIC' : 'SUB-THERAPEUTIC'} (${stats.trough.toFixed(1)} mg/L).`;
      } else if (!isPeakValid) {
        errorMsg = `Troughs are in range, but peak concentration (${stats.peak.toFixed(1)} mg/L) is ${stats.peak > scenario.targetPeakMax ? 'TOO TOXIC' : 'SUB-THERAPEUTIC'}. Adjust Dose levels or route.`;
      } else {
        errorMsg = `Peaks are perfect, but steady-state trough concentration (${stats.trough.toFixed(1)} mg/L) is ${stats.trough > scenario.targetTroughMax ? 'TOO HIGH / TOXIC' : 'SUB-THERAPEUTIC'}. Adjust Dosing Interval.`;
      }

      setStats(prev => ({
        ...prev,
        status: 'fail',
        message: errorMsg
      }));
    }
  };

  const resetGame = () => {
    setDose(240);
    setInterval(8);
    setRoute('IV');
    setHasCompleted(false);
    setSuccessAnimation(false);
    simulatePK();
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-4 sm:p-6 md:p-8 space-y-6 relative overflow-hidden">
      {/* Visual background details */}
      <div className="absolute top-0 right-0 w-[300px] h-[300px] bg-blue-500/5 rounded-full blur-3xl pointer-events-none" />
      
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/20 flex items-center justify-center">
            <Activity className="h-5 w-5 animate-pulse" />
          </div>
          <div>
            <span className="px-2 py-0.5 text-[9px] bg-blue-500/15 text-blue-400 border border-blue-500/20 rounded font-bold uppercase tracking-wider font-mono">
              Clinical Dosing Sandbox
            </span>
            <h2 className="text-lg font-extrabold text-white">Pharmacokinetics (PK/PD) Simulator</h2>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={resetGame}
            className="p-2 bg-slate-950 hover:bg-slate-850 border border-slate-800 text-slate-400 hover:text-white rounded-lg transition"
            title="Reset to initial values"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={onGameComplete}
            className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-750 text-xs text-slate-300 font-bold rounded-lg transition cursor-pointer"
          >
            Quit Activity
          </button>
        </div>
      </div>

      {/* Grid: Instructions / Selections */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left column: Scenarios and inputs (5 cols) */}
        <div className="lg:col-span-5 space-y-5">
          {/* Challenge Selector */}
          <div className="space-y-2">
            <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
              Choose Clinical Patient Scenario
            </label>
            <div className="flex flex-col gap-2">
              {SCENARIOS.map((scen, idx) => (
                <button
                  key={scen.id}
                  onClick={() => {
                    setSelectedScenarioIndex(idx);
                    setHasCompleted(false);
                    setSuccessAnimation(false);
                  }}
                  className={`w-full text-left p-3 rounded-xl border text-xs font-semibold transition relative overflow-hidden flex justify-between items-center ${
                    selectedScenarioIndex === idx
                      ? 'bg-blue-500/10 border-blue-500/40 text-white'
                      : 'bg-slate-950/40 border-slate-850 text-slate-400 hover:border-slate-800 hover:text-slate-300'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5 font-bold">
                      <span>{scen.title}</span>
                      <span className={`px-1.5 py-0.5 text-[8px] font-bold font-mono rounded ${
                        scen.difficulty === 'Beginner' ? 'bg-indigo-500/10 text-indigo-400' :
                        scen.difficulty === 'Intermediate' ? 'bg-amber-500/10 text-amber-400' :
                        'bg-rose-500/10 text-rose-400'
                      }`}>
                        {scen.difficulty}
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-500">Agent: {scen.drugName} (Half-life: {scen.halfLife}h)</p>
                  </div>
                  <span className="text-xs font-mono font-black text-blue-400">+{scen.points} XP</span>
                </button>
              ))}
            </div>
          </div>

          {/* Dosing Inputs */}
          <div className="p-4 bg-slate-950/50 border border-slate-850 rounded-2xl space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-white flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-blue-400" />
                Configure Dosing Regimen
              </span>
              <span className="text-[9px] font-mono text-slate-500">Target Patient: 70 kg</span>
            </div>

            {/* Dose Slider */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-slate-400 font-semibold">Dose (mg)</span>
                <span className="text-blue-400 font-mono font-bold">{dose} mg</span>
              </div>
              <input
                type="range"
                min="20"
                max="800"
                step="10"
                value={dose}
                onChange={(e) => {
                  setDose(parseInt(e.target.value));
                  setSuccessAnimation(false);
                }}
                className="w-full accent-blue-500 h-1 bg-slate-900 rounded-lg cursor-pointer"
              />
              <div className="flex justify-between text-[9px] font-mono text-slate-600">
                <span>20 mg</span>
                <span>400 mg</span>
                <span>800 mg</span>
              </div>
            </div>

            {/* Dosing Interval buttons */}
            <div className="space-y-1.5">
              <span className="text-xs text-slate-400 font-semibold block">Dosing Interval (Hours)</span>
              <div className="grid grid-cols-5 gap-1.5">
                {[4, 6, 8, 12, 24].map((hr) => (
                  <button
                    key={hr}
                    onClick={() => {
                      setInterval(hr);
                      setSuccessAnimation(false);
                    }}
                    className={`py-1.5 text-xs font-mono font-bold rounded-lg transition ${
                      interval === hr
                        ? 'bg-blue-500 text-slate-950 shadow-md shadow-blue-500/15'
                        : 'bg-slate-900 text-slate-400 hover:bg-slate-850 border border-slate-800'
                    }`}
                  >
                    {hr}h
                  </button>
                ))}
              </div>
            </div>

            {/* Route selection */}
            <div className="space-y-1.5">
              <span className="text-xs text-slate-400 font-semibold block">Route of Administration</span>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { value: 'IV', label: 'Intravenous (IV Bolus)' },
                  { value: 'Oral', label: 'Oral Administration' }
                ].map((r) => (
                  <button
                    key={r.value}
                    onClick={() => {
                      setRoute(r.value as 'IV' | 'Oral');
                      setSuccessAnimation(false);
                    }}
                    className={`py-2 px-3 text-xs font-semibold rounded-lg text-center transition ${
                      route === r.value
                        ? 'bg-blue-500/10 border-blue-500/40 text-blue-400'
                        : 'bg-slate-900 text-slate-400 hover:bg-slate-850 border border-slate-800'
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right column: Interactive chart and steady state analytics (7 cols) */}
        <div className="lg:col-span-7 space-y-5">
          {/* Scenario Info Box */}
          <div className="p-4 bg-slate-950/30 border border-slate-850 rounded-2xl flex gap-3.5">
            <div className="p-2 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded-xl h-max shrink-0 mt-0.5">
              <Info className="h-4 w-4" />
            </div>
            <div className="space-y-1">
              <h4 className="text-xs font-bold text-slate-200">Clinical Case Notes</h4>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                {scenario.description}
              </p>
            </div>
          </div>

          {/* Pharmacokinetics Curve Chart */}
          <div className="bg-slate-950/40 border border-slate-850 p-4 rounded-2xl space-y-3 relative">
            <div className="flex justify-between items-center">
              <span className="text-xs font-bold text-white flex items-center gap-1.5">
                <TrendingUp className="h-4 w-4 text-blue-400" />
                Plasma Concentration Curve Over 48h
              </span>
              <div className="flex gap-3 text-[10px] font-mono">
                <span className="flex items-center gap-1 text-blue-400">
                  <span className="w-2 h-2 rounded-full bg-blue-500" /> Active Curve
                </span>
                <span className="flex items-center gap-1 text-slate-500">
                  <span className="w-2 h-1 bg-indigo-400/30 rounded" /> Therapeutic Window
                </span>
              </div>
            </div>

            <div className="h-[230px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={simulationData} margin={{ top: 10, right: 10, left: -25, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis 
                    dataKey="time" 
                    tick={{ fill: '#64748b', fontSize: 9 }}
                    tickFormatter={(v) => `${v}h`}
                    tickLine={false}
                  />
                  <YAxis 
                    tick={{ fill: '#64748b', fontSize: 9 }}
                    tickFormatter={(v) => `${v} mg/L`}
                    tickLine={false}
                  />
                  <Tooltip 
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      borderColor: '#1e293b',
                      borderRadius: '12px',
                      color: '#f8fafc',
                      fontSize: '11px',
                      fontFamily: 'monospace'
                    }}
                    formatter={(value: any) => [`${value} mg/L`, 'Concentration']}
                    labelFormatter={(label) => `Hour: ${label}h`}
                  />
                  {/* Visual Shading for therapeutic window */}
                  <ReferenceArea 
                    {...({
                      y1: scenario.targetTroughMin,
                      y2: scenario.targetPeakMax,
                      fill: "#312e81",
                      fillOpacity: 0.15
                    } as any)}
                  />
                  {/* Reference line for Toxic ceiling */}
                  <ReferenceLine 
                    y={scenario.targetPeakMax} 
                    stroke="#ef4444" 
                    strokeDasharray="4 4" 
                    label={{ 
                      value: 'Toxic Ceiling', 
                      position: 'insideTopRight', 
                      fill: '#ef4444', 
                      fontSize: 8,
                      fontWeight: 'bold',
                      fontFamily: 'monospace'
                    }} 
                  />
                  {/* Reference line for Minimum Therapeutic level */}
                  <ReferenceLine 
                    y={scenario.targetTroughMin} 
                    stroke="#38bdf8" 
                    strokeDasharray="4 4" 
                    label={{ 
                      value: 'Effective Min', 
                      position: 'insideBottomRight', 
                      fill: '#38bdf8', 
                      fontSize: 8,
                      fontWeight: 'bold',
                      fontFamily: 'monospace'
                    }} 
                  />
                  
                  <Line 
                    type="monotone" 
                    dataKey="conc" 
                    stroke="#10b981" 
                    strokeWidth={2.5} 
                    dot={false}
                    activeDot={{ r: 5 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Steady-state feedback & Validate button */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            {/* Steady State Diagnostics stats */}
            <div className="p-4 bg-slate-950/60 border border-slate-850 rounded-2xl flex flex-col justify-between">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-2">
                Steady State Indicators (Hours 30-48)
              </span>
              <div className="space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-400 font-semibold">Regimen Peak (Cmax):</span>
                  <span className={`font-mono font-extrabold px-1.5 py-0.5 rounded ${
                    stats.peak > scenario.targetPeakMax ? 'bg-rose-500/10 text-rose-400 border border-rose-500/25' :
                    stats.peak < scenario.targetPeakMin ? 'bg-amber-500/10 text-amber-400 border border-amber-500/25' :
                    'bg-blue-500/10 text-blue-400 border border-blue-500/25'
                  }`}>
                    {stats.peak.toFixed(2)} mg/L
                  </span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-400 font-semibold">Regimen Trough (Cmin):</span>
                  <span className={`font-mono font-extrabold px-1.5 py-0.5 rounded ${
                    stats.trough > scenario.targetTroughMax ? 'bg-rose-500/10 text-rose-400 border border-rose-500/25' :
                    stats.trough < scenario.targetTroughMin ? 'bg-amber-500/10 text-amber-400 border border-amber-500/25' :
                    'bg-blue-500/10 text-blue-400 border border-blue-500/25'
                  }`}>
                    {stats.trough.toFixed(2)} mg/L
                  </span>
                </div>
              </div>
              
              <div className="text-[9px] font-mono text-slate-500 mt-3 pt-2 border-t border-slate-800/60">
                Peak target: {scenario.targetPeakMin}-{scenario.targetPeakMax} | Trough target: {scenario.targetTroughMin}-{scenario.targetTroughMax}
              </div>
            </div>

            {/* Validate Button / feedback panel */}
            <div className="flex flex-col justify-between gap-3">
              <button
                id="btn-validate-dosing"
                onClick={handleValidate}
                className="w-full py-4 bg-blue-500 hover:bg-blue-400 text-slate-950 font-black rounded-xl text-sm shadow-md transition duration-200 cursor-pointer flex items-center justify-center gap-2"
              >
                <ShieldCheck className="h-5 w-5" />
                Validate Dosing Regimen
              </button>
              
              <div className="text-center">
                <span className="text-[10px] text-slate-500 block leading-tight">
                  Solving correctly awards <strong>+{scenario.points} Knowledge XP</strong> directly to your profile database.
                </span>
              </div>
            </div>

          </div>
          
          {/* Live Validation Alert Banner */}
          <AnimatePresence>
            {stats.status !== 'unevaluated' && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className={`p-4 border rounded-2xl text-xs flex gap-3 ${
                  stats.status === 'success'
                    ? 'bg-blue-500/10 border-blue-500/30 text-blue-300'
                    : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
                }`}
              >
                {stats.status === 'success' ? (
                  <CheckCircle2 className="h-5 w-5 text-blue-400 shrink-0" />
                ) : (
                  <AlertTriangle className="h-5 w-5 text-rose-400 shrink-0" />
                )}
                <div className="space-y-0.5">
                  <span className="font-extrabold uppercase text-[10px] tracking-wider block">
                    {stats.status === 'success' ? 'Validation Passed' : 'Validation Failed'}
                  </span>
                  <p className="leading-relaxed font-semibold">{stats.message}</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

        </div>
      </div>

      {/* Success Celebration Overlay Modal */}
      <AnimatePresence>
        {successAnimation && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-slate-900 border border-blue-500/30 p-6 md:p-8 rounded-3xl max-w-md w-full text-center space-y-6 shadow-2xl relative overflow-hidden"
            >
              {/* Solid subtle accent background */}
              <div className="absolute inset-0 bg-blue-500/5 pointer-events-none" />
              
              <div className="mx-auto h-16 w-16 bg-blue-500/10 text-blue-400 border border-blue-500/30 rounded-full flex items-center justify-center shadow-xl shadow-blue-500/10">
                <Award className="h-8 w-8 animate-bounce" />
              </div>

              <div className="space-y-2">
                <span className="px-2.5 py-0.5 text-[9px] bg-blue-500/20 text-blue-400 border border-blue-500/30 rounded font-bold uppercase tracking-widest inline-block font-mono">
                  Scenario Accomplished!
                </span>
                <h3 className="text-xl font-black text-white">Clinical Sandbox Cleared</h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Congratulations! You have resolved the <strong className="text-blue-400">{scenario.title}</strong> challenge. Your dosage formulation successfully cleared renal safety limits while keeping concentration inside the therapeutic index.
                </p>
              </div>

              {/* Bonus XP Added indicator */}
              <div className="p-3 bg-slate-950 border border-slate-850 rounded-2xl flex items-center justify-center gap-2">
                <Zap className="h-4 w-4 text-amber-400 fill-amber-400" />
                <span className="text-xs font-mono font-black text-blue-400">+{scenario.points} KNOWLEDGE XP</span>
                <span className="text-xs text-slate-500">Credited</span>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => setSuccessAnimation(false)}
                  className="flex-grow py-3 bg-slate-800 hover:bg-slate-750 text-slate-200 font-bold rounded-xl text-xs transition cursor-pointer"
                >
                  Configure Regimen Further
                </button>
                <button
                  onClick={onGameComplete}
                  className="flex-grow py-3 bg-blue-500 hover:bg-blue-400 text-slate-950 font-black rounded-xl text-xs transition cursor-pointer"
                >
                  Return to Dashboard
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
