"use client";
import React from 'react';
import Link from 'next/link';
import { CheckCircle2, Filter, RefreshCw, Target } from 'lucide-react';
import { useApp } from '../../../providers/AppProvider';
import { useDashboard } from '../DashboardContext';
import { generateDailyMissions } from '../curriculumData';

export default function MissionsPage() {
  const { student } = useApp();
  const {
    missions, setMissions,
    missionsFilterStatus, setMissionsFilterStatus,
    setShowRewardNotification,
    handleSimulateMissionProgress
  } = useDashboard();

  if (!student) return null;

  return (
    <div id="daily-missions-section" data-gsap-hero className="bg-slate-900/40 border border-slate-850 p-6 rounded-3xl space-y-5">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-teal-50 dark:bg-teal-500/10 text-[#007c8c] dark:text-teal-300 border border-teal-200 dark:border-teal-500/20 rounded-xl">
            <Target className="h-5 w-5 animate-pulse" />
          </div>
          <div>
            <h2 className="text-lg font-black text-[#0d2d7c] dark:text-white flex items-center gap-2">
              Daily Academic Missions
              <span className="px-2 py-0.5 text-[9px] bg-teal-50 dark:bg-teal-500/15 text-[#007c8c] dark:text-teal-300 font-bold font-mono rounded-full border border-teal-200 dark:border-teal-500/20">
                Bonus XP
              </span>
            </h2>
            <p className="text-xs text-slate-400">Complete small objectives today to earn bonus pharmacology knowledge points!</p>
          </div>
        </div>

        <button
          id="btn-dev-reset-missions"
          onClick={() => {
            const fresh = generateDailyMissions();
            setMissions(fresh);
            localStorage.setItem('pharmacy_missions', JSON.stringify(fresh));
            setShowRewardNotification("Daily missions refreshed successfully!");
            setTimeout(() => setShowRewardNotification(null), 2000);
          }}
          className="text-[10px] font-mono text-[#007c8c] dark:text-teal-300 hover:bg-teal-50 dark:hover:bg-teal-500/10 bg-white dark:bg-teal-500/5 px-3 py-1.5 rounded-lg border border-teal-200 dark:border-teal-500/20 transition flex items-center gap-1.5 cursor-pointer font-bold"
        >
          <RefreshCw className="h-3 w-3 animate-spin-slow" /> Refresh Missions
        </button>
      </div>

      {/* Filter Controls */}
      <div className="flex flex-wrap items-center gap-1.5 pt-3 border-t border-slate-800/80">
        <Filter className="h-3.5 w-3.5 text-[#007c8c] dark:text-teal-400" />
        <span className="text-[10px] font-mono text-slate-400 uppercase font-bold mr-1">Filter:</span>
        {(['all', 'incomplete', 'completed'] as const).map(status => (
          <button
            key={status}
            type="button"
            onClick={() => setMissionsFilterStatus(status)}
            className={`px-2.5 py-1 rounded-lg text-[10px] font-semibold transition cursor-pointer capitalize ${missionsFilterStatus === status
                ? 'bg-[#007c8c] text-white border border-[#007c8c]'
                : 'bg-slate-950 text-slate-400 border border-slate-850 hover:text-white'
              }`}
          >
            {status === 'all' ? 'All Missions' : status}
          </button>
        ))}
      </div>

      {/* Missions Grid */}
      <div data-gsap-stagger className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {missions
          .filter(m => missionsFilterStatus === 'all' ? true : missionsFilterStatus === 'completed' ? m.completed : !m.completed)
          .map((mission) => {
            const isCompleted = mission.completed;
            const progressPercentage = Math.min(100, (mission.current / mission.target) * 100);

            return (
              <div
                key={mission.id}
                id={`mission-card-${mission.id}`}
                className={`p-4 rounded-2xl border transition duration-300 flex flex-col justify-between ${isCompleted
                    ? 'bg-blue-500/5 border-blue-500/30 shadow-sm shadow-blue-500/2'
                    : 'bg-slate-950/40 border-slate-850/80 hover:border-slate-800'
                  }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <span className={`px-2 py-0.5 text-[9px] font-bold font-mono rounded uppercase ${mission.type === 'compound' ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' :
                        mission.type === 'syntax' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                          mission.type === 'logic' ? 'bg-pink-500/10 text-pink-400 border border-pink-500/20' :
                            mission.type === 'quiz' ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20' :
                              mission.type === 'pkSim' ? 'bg-sky-500/10 text-sky-400 border border-sky-500/20' :
                                'bg-teal-500/10 text-teal-400 border border-teal-500/20'
                      }`}>
                      {mission.type === 'compound' && 'Compound Builder'}
                      {mission.type === 'syntax' && 'Syntax Sprint'}
                      {mission.type === 'logic' && 'Circuit Logic'}
                      {mission.type === 'quiz' && 'Core Quiz'}
                      {mission.type === 'dnn' && 'Deep Kinase'}
                      {mission.type === 'pkSim' && 'PK/PD Simulator'}
                    </span>

                    <span className="text-xs font-mono font-black text-blue-400">
                      +{mission.xpBonus} XP
                    </span>
                  </div>

                  <p className={`text-xs font-semibold leading-relaxed mb-4 ${isCompleted ? 'text-slate-400 line-through opacity-60' : 'text-slate-200'}`}>
                    {mission.description}
                  </p>
                </div>

                <div className="space-y-3 mt-auto">
                  <div className="flex justify-between items-center text-[10px] font-mono">
                    <span className={isCompleted ? 'text-blue-400 font-bold' : 'text-slate-500'}>
                      {isCompleted ? 'Completed' : 'Progress'}
                    </span>
                    <span className="font-bold text-slate-300">
                      {mission.current} / {mission.target}
                    </span>
                  </div>

                  <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all duration-300 ${isCompleted ? 'bg-[#007c8c]' : 'bg-[#007c8c]/75'}`}
                      style={{ width: `${progressPercentage}%` }}
                    />
                  </div>

                  <div className="flex gap-2 pt-1">
                    {!isCompleted ? (
                      <>
                        <Link
                          id={`btn-launch-mission-${mission.id}`}
                          href={`/dashboard/labs/${mission.type}/`}
                          className="flex-grow py-1.5 bg-gradient-to-r from-[#0d2d7c] to-[#007c8c] hover:from-[#123996] hover:to-[#008fa1] text-white font-bold rounded-lg text-[10px] transition text-center cursor-pointer"
                        >
                          Launch Lab
                        </Link>
                        <button
                          id={`btn-sim-mission-${mission.id}`}
                          onClick={() => handleSimulateMissionProgress(mission.id)}
                          title="Simulate progression (Dev Tool)"
                          className="px-2.5 py-1.5 bg-slate-900 hover:bg-slate-850 text-slate-400 hover:text-slate-200 font-mono text-[9px] rounded-lg border border-slate-800 transition cursor-pointer"
                        >
                          +1 Dev
                        </button>
                      </>
                    ) : (
                      <div className="w-full py-1.5 text-center bg-blue-500/10 border border-blue-500/20 text-blue-400 text-[10px] font-bold rounded-lg flex items-center justify-center gap-1">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Completed!
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
      </div>
    </div>
  );
}
