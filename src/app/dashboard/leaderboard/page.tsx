"use client";
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Activity, Atom, CheckCircle2, ChevronDown, Code, Cpu, Download,
  FileJson, FileSpreadsheet, GitCompare, Network, RefreshCw
} from 'lucide-react';
import { useApp } from '../../../providers/AppProvider';
import { useDashboard } from '../DashboardContext';

export default function LeaderboardPage() {
  const { student, theme } = useApp();
  const {
    rankedLeaderboard,
    compareSelectedIds, setCompareSelectedIds,
    expandedStudentId, setExpandedStudentId,
    setShowCompareModal,
    handleExportStats,
    handleSimulateClassmates
  } = useDashboard();

  const [exportOpen, setExportOpen] = useState(false);

  if (!student) return null;

  return (
    <div className="space-y-6">
      {/* Standings headline */}
      <div data-gsap-hero className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <span className="px-2.5 py-0.5 text-[10px] bg-teal-50 dark:bg-teal-500/10 text-[#007c8c] dark:text-teal-300 border border-teal-200 dark:border-teal-500/20 rounded font-bold uppercase tracking-widest inline-block mb-1">
            Academic Ranking System
          </span>
          <h2 className="text-2xl font-extrabold text-[#0d2d7c] dark:text-white">College Leaderboard</h2>
          <p className="text-xs text-slate-400">Synchronized weekly scoreboard across all AI &amp; ML pharmaceutical classrooms.</p>
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          <div className="relative">
            <button
              id="btn-export-stats-dropdown"
              onClick={() => setExportOpen(!exportOpen)}
              className="px-3 py-2 bg-gradient-to-r from-[#0d2d7c] to-[#007c8c] hover:from-[#123996] hover:to-[#008fa1] text-white font-black rounded-lg text-xs transition flex items-center gap-1.5 cursor-pointer shadow-lg shadow-[#007c8c]/15"
            >
              <Download className="h-3.5 w-3.5" />
              Export Lab Reports
              <ChevronDown className="h-3.5 w-3.5 transition-transform" style={{ transform: exportOpen ? 'rotate(180deg)' : 'none' }} />
            </button>

            {exportOpen && (
              <div className="absolute right-0 mt-2 w-48 rounded-xl bg-slate-900 border border-slate-800 shadow-2xl p-1.5 z-30 space-y-1">
                <div className="px-2.5 py-1 text-[9px] font-mono font-bold text-slate-500 uppercase tracking-widest border-b border-slate-800/60 pb-1.5 mb-1 text-left">
                  Format Selection
                </div>
                <button
                  onClick={() => { handleExportStats('csv'); setExportOpen(false); }}
                  className="w-full text-left px-2.5 py-1.5 text-xs font-semibold rounded-lg hover:bg-slate-800 text-slate-200 transition flex items-center gap-2 cursor-pointer"
                >
                  <FileSpreadsheet className="h-3.5 w-3.5 text-blue-400" />
                  Spreadsheet (.CSV)
                </button>
                <button
                  onClick={() => { handleExportStats('json'); setExportOpen(false); }}
                  className="w-full text-left px-2.5 py-1.5 text-xs font-semibold rounded-lg hover:bg-slate-800 text-slate-200 transition flex items-center gap-2 cursor-pointer"
                >
                  <FileJson className="h-3.5 w-3.5 text-amber-400" />
                  JSON Schema (.JSON)
                </button>
              </div>
            )}
          </div>

          <button
            id="btn-simulate-classmates"
            onClick={handleSimulateClassmates}
            className="px-3 py-2 bg-slate-900 hover:bg-slate-850 border border-slate-800 rounded-lg text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Simulate Classmates Study
          </button>

          <div className="bg-slate-900 border border-slate-850 p-2 rounded-lg text-right">
            <span className="text-[8px] text-slate-500 uppercase font-mono block">Reset Countdown</span>
            <span className="text-xs font-mono font-bold text-blue-400 block">5d 14h 22m</span>
          </div>
        </div>
      </div>

      {/* Comparison Selection Banner */}
      {compareSelectedIds.length > 0 && (
        <div className={`p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all duration-300 ${theme === 'dark' ? 'bg-slate-900/90 border-blue-500/30 text-white' : 'bg-blue-50 border-blue-200 text-slate-900'}`}>
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-lg bg-blue-500/10 text-blue-400 flex items-center justify-center shrink-0">
              <GitCompare className="h-4 w-4" />
            </div>
            <div>
              <span className={`text-xs font-bold uppercase tracking-wider block ${theme === 'dark' ? 'text-blue-400' : 'text-blue-700'}`}>
                Student Statistics Comparison
              </span>
              <p className={`text-xs ${theme === 'dark' ? 'text-slate-300' : 'text-slate-600'}`}>
                {compareSelectedIds.length === 1 ? (
                  <>Selected <span className="font-bold">{(rankedLeaderboard.find(r => r.id === compareSelectedIds[0])?.name || 'Student')}</span>. Select another student below to compare them side-by-side.</>
                ) : (
                  <>Ready to compare <span className="font-bold">{(rankedLeaderboard.find(r => r.id === compareSelectedIds[0])?.name || 'Student')}</span> and <span className="font-bold">{(rankedLeaderboard.find(r => r.id === compareSelectedIds[1])?.name || 'Student')}</span>.</>
                )}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              id="btn-compare-reset"
              onClick={() => {
                setCompareSelectedIds([]);
                setShowCompareModal(false);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition ${theme === 'dark'
                  ? 'text-slate-400 hover:text-white bg-slate-950/40 border border-slate-800'
                  : 'text-slate-600 hover:text-slate-950 bg-slate-200/40 border border-slate-300'
                }`}
            >
              Reset Selection
            </button>
            {compareSelectedIds.length === 2 && (
              <button
                id="btn-compare-trigger"
                onClick={() => setShowCompareModal(true)}
                className="px-4 py-1.5 bg-blue-600 text-white hover:bg-blue-500 rounded-lg text-xs font-bold shadow-lg shadow-blue-500/15 cursor-pointer flex items-center gap-1.5 transition-all"
              >
                <GitCompare className="h-3.5 w-3.5" />
                Compare Side-by-Side
              </button>
            )}
          </div>
        </div>
      )}

      {/* Main Ranking Board */}
      <div id="leaderboard-table-container" className="bg-slate-900/40 border border-slate-850 rounded-2xl overflow-hidden shadow-2xl overflow-x-auto touch-scroll">
        <div className="min-w-[640px] sm:min-w-full">
          <div className="bg-slate-900/80 px-6 py-3.5 border-b border-slate-850 text-xs font-bold uppercase tracking-wider text-slate-400 grid grid-cols-12 gap-4">
            <div className="col-span-1 text-center">Rank</div>
            <div className="col-span-4">Student Information</div>
            <div className="col-span-3">Course / Degree</div>
            <div className="col-span-1 text-center">Level</div>
            <div className="col-span-2 text-right">Weekly score</div>
            <div className="col-span-1 text-center">Compare</div>
          </div>

          <div className="divide-y divide-slate-900">
            {rankedLeaderboard.map((row, idx) => {
              const isMe = row.id === student.id;
              const rank = idx + 1;
              const isSelected = compareSelectedIds.includes(row.id);
              const isExpanded = expandedStudentId === row.id;

              const games = isMe ? (student.gamesPlayed || {}) : (row.gamesPlayed || {
                compoundBuilder: Math.max(1, Math.floor(row.totalXp / 300)),
                syntaxSprint: Math.max(1, Math.floor(row.totalXp / 200)),
                logicGates: Math.max(1, Math.floor(row.totalXp / 350)),
                quiz: Math.max(2, Math.floor(row.totalXp / 130)),
                drugDiscovery: Math.max(0, Math.floor(row.totalXp / 500)),
                pkSim: Math.max(0, Math.floor(row.totalXp / 600))
              });

              return (
                <div key={row.id} className="border-b border-slate-900 last:border-0">
                  <div
                    id={`rank-row-${row.id}`}
                    onClick={() => setExpandedStudentId(isExpanded ? null : row.id)}
                    className={`px-6 py-4 grid grid-cols-12 gap-4 items-center transition duration-150 cursor-pointer ${isMe ? 'bg-[#007c8c]/10 border-l-4 border-l-[#007c8c] font-semibold' : 'hover:bg-slate-900/30'} ${isSelected ? 'bg-[#007c8c]/5' : ''} ${isExpanded ? 'bg-slate-900/40' : ''}`}
                    title="Click to view detailed computational stats"
                  >
                    <div className="col-span-1 flex justify-center">
                      {rank === 1 ? (
                        <span className="h-6 w-6 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center justify-center font-bold text-xs">🥇</span>
                      ) : rank === 2 ? (
                        <span className="h-6 w-6 rounded-full bg-slate-200/20 text-slate-300 border border-slate-300/30 flex items-center justify-center font-bold text-xs">🥈</span>
                      ) : rank === 3 ? (
                        <span className="h-6 w-6 rounded-full bg-orange-500/20 text-orange-400 border border-orange-500/30 flex items-center justify-center font-bold text-xs">🥉</span>
                      ) : (
                        <span className="text-xs font-mono font-bold text-slate-500">#{rank}</span>
                      )}
                    </div>

                    <div className="col-span-4 flex items-center justify-between gap-3 pr-2">
                      <div className="flex items-center gap-3 truncate">
                        <div className={`h-8 w-8 rounded-full ${row.avatarColor} flex items-center justify-center text-[10px] text-white font-black shrink-0`}>
                          {row.name.charAt(0)}
                        </div>
                        <div className="truncate text-left">
                          <span className="text-sm font-bold text-white block truncate">
                            {row.name} {isMe && <span className="text-xs font-normal text-blue-400 ml-1">(You)</span>}
                          </span>
                          <span className="text-[10px] text-slate-500 block font-mono truncate">{row.email}</span>
                        </div>
                      </div>
                      <ChevronDown className={`h-3.5 w-3.5 text-slate-500 shrink-0 transition-transform ${isExpanded ? 'rotate-180 text-blue-400' : 'hover:text-slate-300'}`} />
                    </div>

                    <div className="col-span-3 text-left">
                      <span className="text-xs text-slate-300 font-semibold block">{row.college.course} - Year {row.college.year}</span>
                      <span className="text-[10px] text-slate-500 block truncate font-mono">{row.college.collegeName}</span>
                    </div>

                    <div className="col-span-1 text-center font-mono text-xs font-black text-slate-300">{row.level}</div>

                    <div className="col-span-2 text-right">
                      <span className="text-xs font-mono font-extrabold text-blue-400 block">{row.totalXp} XP</span>
                      <span className="text-[9px] text-slate-500 font-mono block">Class active</span>
                    </div>

                    <div className="col-span-1 flex justify-center">
                      <button
                        id={`compare-btn-${row.id}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          const activeSelected = compareSelectedIds.includes(row.id);
                          if (activeSelected) {
                            setCompareSelectedIds(compareSelectedIds.filter(id => id !== row.id));
                          } else if (compareSelectedIds.length >= 2) {
                            setCompareSelectedIds([compareSelectedIds[1], row.id]);
                            setShowCompareModal(true);
                          } else {
                            const next = [...compareSelectedIds, row.id];
                            setCompareSelectedIds(next);
                            if (next.length === 2) setShowCompareModal(true);
                          }
                        }}
                        className={`p-1.5 rounded-lg border transition-all cursor-pointer ${isSelected
                            ? 'bg-blue-600 border-blue-500 text-white scale-110 shadow-lg shadow-blue-500/25 font-bold'
                            : 'bg-slate-950/40 border-slate-800 text-slate-400 hover:text-blue-400 hover:border-blue-500/20'
                          }`}
                        title={isSelected ? "Deselect student" : "Select student for comparison"}
                      >
                        <GitCompare className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <AnimatePresence initial={false}>
                    {isExpanded && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.2, ease: "easeInOut" }}
                        className="overflow-hidden border-t border-slate-900 bg-slate-950/40"
                      >
                        <div className="px-6 py-5 space-y-4 text-left">
                          <div className="flex items-center justify-between border-b border-slate-900 pb-2">
                            <div className="flex items-center gap-2">
                              <Activity className="h-4 w-4 text-blue-400" />
                              <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">Laboratory Sandbox Research Portfolio</span>
                            </div>
                            <span className="text-[10px] font-mono text-slate-500">PAC-{row.college.studentId || 'NIPER-001'}</span>
                          </div>

                          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                            <div className="p-3 bg-slate-900/60 border border-slate-850 rounded-xl space-y-1">
                              <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider block">Compounds Built</span>
                              <div className="flex items-center justify-between">
                                <span className="text-sm font-extrabold text-blue-400 font-mono">{games.compoundBuilder || 0}</span>
                                <Atom className="h-4 w-4 text-blue-500/40 animate-pulse" />
                              </div>
                              <span className="text-[9px] text-slate-400 block font-medium">Compound Architect</span>
                            </div>
                            <div className="p-3 bg-slate-900/60 border border-slate-850 rounded-xl space-y-1">
                              <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider block">SMILES Solved</span>
                              <div className="flex items-center justify-between">
                                <span className="text-sm font-extrabold text-indigo-400 font-mono">{games.syntaxSprint || 0}</span>
                                <Code className="h-4 w-4 text-indigo-500/40" />
                              </div>
                              <span className="text-[9px] text-slate-400 block font-medium">SMILES Syntax Sprint</span>
                            </div>
                            <div className="p-3 bg-slate-900/60 border border-slate-850 rounded-xl space-y-1">
                              <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider block">Gates Mapped</span>
                              <div className="flex items-center justify-between">
                                <span className="text-sm font-extrabold text-amber-400 font-mono">{games.logicGates || 0}</span>
                                <Network className="h-4 w-4 text-amber-500/40" />
                              </div>
                              <span className="text-[9px] text-slate-400 block font-medium">Bio Logic Circuits</span>
                            </div>
                            <div className="p-3 bg-slate-900/60 border border-slate-850 rounded-xl space-y-1">
                              <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider block">Quiz Answered</span>
                              <div className="flex items-center justify-between">
                                <span className="text-sm font-extrabold text-rose-400 font-mono">{games.quiz || 0}</span>
                                <CheckCircle2 className="h-4 w-4 text-rose-500/40" />
                              </div>
                              <span className="text-[9px] text-slate-400 block font-medium">Apothecary Core</span>
                            </div>
                            <div className="p-3 bg-slate-900/60 border border-slate-850 rounded-xl space-y-1 col-span-2 md:col-span-1">
                              <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider block">Drug Screens</span>
                              <div className="flex items-center justify-between">
                                <span className="text-sm font-extrabold text-cyan-400 font-mono">{games.drugDiscovery || 0}</span>
                                <Cpu className="h-4 w-4 text-cyan-500/40" />
                              </div>
                              <span className="text-[9px] text-slate-400 block font-medium">Deep Kinase Lab</span>
                            </div>
                          </div>

                          <div className="space-y-1.5 p-3.5 bg-slate-900/30 border border-slate-850/80 rounded-xl">
                            <div className="flex justify-between text-[10px] font-mono text-slate-400">
                              <span className="font-bold">XP PROGRESSION TO LEVEL {row.level + 1}</span>
                              <span>{row.totalXp % 1000} / 1000 XP</span>
                            </div>
                            <div className="h-1.5 w-full bg-slate-950 rounded-full overflow-hidden">
                              <div className="h-full bg-blue-500 rounded-full transition-all duration-500" style={{ width: `${(row.totalXp % 1000) / 10}%` }} />
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="bg-slate-900/40 p-4 rounded-xl border border-slate-850 flex items-center justify-between text-xs text-slate-400">
        <p>Weekly rankings calculate all student activities completed from Saturday midnight.</p>
        <span className="text-blue-400 font-semibold font-mono">Next payout in 5d</span>
      </div>
    </div>
  );
}
