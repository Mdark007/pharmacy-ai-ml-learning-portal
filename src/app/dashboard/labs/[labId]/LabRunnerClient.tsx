"use client";
import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Star } from 'lucide-react';
import CompoundBuilder from '../../../../games/CompoundBuilder';
import SyntaxSprint from '../../../../games/SyntaxSprint';
import LogicGateMatching from '../../../../games/LogicGateMatching';
import QuizMaster from '../../../../games/QuizMaster';
import AIDrugDiscovery from '../../../../games/AIDrugDiscovery';
import PKPD_Simulator from '../../../../games/PKPD_Simulator';
import { useDashboard } from '../../DashboardContext';
import { LabGameId } from '../../curriculumData';

const LAB_NAMES: Record<LabGameId, string> = {
  compound: 'Compound Architect (GNN)',
  syntax: 'Syntax Sprint (RDKit / PyTorch)',
  logic: 'Cellular Logic Gate Matching',
  quiz: 'Apothecary Core ML Quiz',
  dnn: 'Deep Kinase Inhibitor Lab',
  pkSim: 'Clinical Pharmacokinetics (PK/PD) Simulator'
};

export default function LabRunnerClient({ labId }: { labId: LabGameId }) {
  const router = useRouter();
  const { handleAddXp } = useDashboard();

  const handleXp = (xp: number) => handleAddXp(xp, labId);
  const handleComplete = () => router.push('/dashboard/labs/');

  return (
    <div className="space-y-4">
      {/* Lab Back Navigation Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-900 pb-4 mb-4">
        <div className="flex items-center gap-2">
          <Link
            id="btn-back-dashboard"
            href="/dashboard/labs/"
            className="px-3 py-1.5 bg-slate-900 hover:bg-slate-850 border border-slate-800 text-xs text-slate-300 font-semibold rounded-lg transition inline-flex items-center"
          >
            ← Back to Laboratories
          </Link>
          <span className="text-slate-600">/</span>
          <span className="text-xs font-mono text-slate-400 font-semibold">
            {LAB_NAMES[labId] || labId}
          </span>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-slate-400 font-semibold">
          <Star className="h-4 w-4 text-blue-400 fill-current" />
          Earn bonus points directly towards your overall ranking.
        </div>
      </div>

      {labId === 'compound' && <CompoundBuilder onAddXp={handleXp} onGameComplete={handleComplete} />}
      {labId === 'syntax' && <SyntaxSprint onAddXp={handleXp} onGameComplete={handleComplete} />}
      {labId === 'logic' && <LogicGateMatching onAddXp={handleXp} onGameComplete={handleComplete} />}
      {labId === 'quiz' && <QuizMaster onAddXp={handleXp} onGameComplete={handleComplete} />}
      {labId === 'dnn' && <AIDrugDiscovery onAddXp={handleXp} onGameComplete={handleComplete} />}
      {labId === 'pkSim' && <PKPD_Simulator onAddXp={handleXp} onGameComplete={handleComplete} />}
    </div>
  );
}
