"use client";
import React, { useState } from 'react';
import Link from 'next/link';
import {
  Award, BarChart2, BookOpen, Crown, HelpCircle, Lock, ShieldCheck, Sparkles, Target, Zap
} from 'lucide-react';
import {
  Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer,
  Tooltip as RechartsTooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend
} from 'recharts';
import { useApp } from '../../../providers/AppProvider';
import { useDashboard } from '../DashboardContext';
import { updateUserPassword } from '../../../lib/firebase';
import GoogleSheetsSync from '../../../components/GoogleSheetsSync';

export default function ProfilePage() {
  const { student, theme } = useApp();
  const {
    missions,
    assignments,
    assignmentSubmissions,
    addAuditLog,
    setShowCertificateModal
  } = useDashboard();

  const [activeProfileTab, setActiveProfileTab] = useState<'analytics' | 'history'>('analytics');
  const [newPassword, setNewPassword] = useState('');
  const [passwordUpdateMsg, setPasswordUpdateMsg] = useState('');

  if (!student) return null;

  const studentXp = student.totalXp ?? student.xp ?? 0;
  const games = student.gamesPlayed || {
    compoundBuilder: 0,
    syntaxSprint: 0,
    logicGates: 0,
    quiz: 0,
    drugDiscovery: 0,
    pkSim: 0
  };
  const badges: string[] = student.badges || [];

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      setPasswordUpdateMsg('Error: Password must be at least 6 characters.');
      return;
    }
    const res = await updateUserPassword(newPassword);
    setPasswordUpdateMsg(res.message);
    if (res.success) setNewPassword('');
  };

  const studentRadarData = [
    { subject: 'Mol Assembly', Plays: games.compoundBuilder || 0, fullMark: 10 },
    { subject: 'SMILES Syntax', Plays: games.syntaxSprint || 0, fullMark: 10 },
    { subject: 'Circuit Logic', Plays: games.logicGates || 0, fullMark: 10 },
    { subject: 'Pharma Quiz', Plays: games.quiz || 0, fullMark: 10 },
    { subject: 'Deep Classifier', Plays: games.drugDiscovery || 0, fullMark: 10 },
    { subject: 'PK/PD Dosing', Plays: games.pkSim || 0, fullMark: 10 }
  ];

  const skills = [
    { name: 'Molecular Assembly', plays: games.compoundBuilder || 0, desc: 'Advanced Structural Builder. High competency in topological bonding rules and atomic geometries.' },
    { name: 'SMILES Syntax Sprint', plays: games.syntaxSprint || 0, desc: 'Cheminformatics Syntactician. Superior proficiency in SMILES lexical validation and chemical string formatting.' },
    { name: 'Biological Logic Circuits', plays: games.logicGates || 0, desc: 'Logic Gate Architect. Exceptional capability in designing molecular promoters, repressors, and signaling circuits.' },
    { name: 'Pharmacodynamics Core', plays: games.quiz || 0, desc: 'Apothecary Scholar. High retention of target receptor mechanics, therapeutic indices, and clinical pharmacology.' },
    { name: 'Deep Neural Kinase Lab', plays: games.drugDiscovery || 0, desc: 'Deep Learning Bio-Modeler. Stellar performance training neural tensors and optimizing hyper-parameters for pIC50 classification.' },
    { name: 'Pharmacokinetics Simulator', plays: games.pkSim || 0, desc: 'Clinical Dosing Specialist. High mastery in managing clearance, volume of distribution, half-lives, and patient serum concentrations.' }
  ];
  const strongestSkill = skills.reduce((prev, current) => (prev.plays >= current.plays ? prev : current));

  const isDark = theme === 'dark';
  const gridStroke = isDark ? '#334155' : '#e2e8f0';
  const axisFill = isDark ? '#94a3b8' : '#475569';
  const radiusTickFill = isDark ? '#475569' : '#94a3b8';
  const tooltipBg = isDark ? '#0f172a' : '#ffffff';
  const tooltipBorder = isDark ? '#1e293b' : '#cbd5e1';
  const tooltipColor = isDark ? '#f8fafc' : '#0f172a';

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Profile Avatar and core badges card */}
      <div id="student-main-card" data-gsap-hero className={`p-6 md:p-8 rounded-3xl border shadow-2xl relative overflow-hidden transition-colors ${isDark ? 'bg-slate-900 border-slate-800/80 text-white' : 'bg-white border-slate-200 text-slate-900'}`}>
        <div className="absolute top-0 right-0 p-4 text-[10px] font-mono text-blue-500/20">
          MRIPS_CODEX_PASS_v2026
        </div>

        <div className="flex flex-col md:flex-row items-center gap-6 relative z-10">
          <div className={`w-20 h-20 rounded-3xl ${student.avatarUrl || 'bg-purple-600'} flex items-center justify-center text-3xl text-white font-black shadow-xl ring-4 ring-blue-500/10`}>
            {student.name.charAt(0)}
          </div>

          <div className="text-center md:text-left space-y-1.5 flex-grow">
            {(student.role === 'owner' || student.role === 'admin') ? (
              <span className={`px-2.5 py-1 text-[10px] border rounded-lg font-black uppercase tracking-wider inline-flex items-center gap-1.5 animate-pulse ${isDark ? 'bg-purple-950/40 text-purple-400 border-purple-500/30' : 'bg-purple-50 text-purple-700 border-purple-200'}`}>
                <Crown className="h-3.5 w-3.5 text-purple-400" />
                Administrative Sandbox Session
              </span>
            ) : (
              <span className={`px-2 py-0.5 text-[9px] border rounded font-bold uppercase tracking-wider ${isDark ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' : 'bg-blue-500/5 text-blue-600 border-blue-500/10'}`}>
                Registered Academic Student
              </span>
            )}
            <h2 className={`text-2xl font-black ${isDark ? 'text-white' : 'text-[#0d2d7c]'}`}>{student.name}</h2>
            <p className={`text-xs font-mono ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              UID: {student.college?.studentId || student.studentId || 'MRIPS-001'} | Class of 2026
            </p>
            <p className={`text-xs ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
              {student.college?.collegeName || student.college?.name || 'MRIPS CODEX Lab'} • <strong className="text-blue-400 font-bold">{student.college?.course || 'B.Pharm'}</strong>, Year {student.college?.year || 1}
            </p>
          </div>

          <div className="flex gap-3 shrink-0">
            <div className={`px-4 py-3 rounded-2xl border text-center min-w-32 transition-colors ${isDark ? 'bg-slate-950 border-slate-850' : 'bg-slate-50 border-slate-200'}`}>
              <span className={`text-[10px] uppercase tracking-widest font-bold ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>Total Level</span>
              <span className="text-2xl font-black text-blue-400 font-mono block">Lvl {student.level || 1}</span>
              <span className={`text-[9px] font-mono ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>{studentXp} Total XP</span>
            </div>

            <div className={`px-4 py-3 rounded-2xl border text-center min-w-32 flex flex-col justify-center items-center transition-colors ${isDark ? 'bg-slate-950 border-slate-850' : 'bg-slate-50 border-slate-200'}`}>
              <span className="text-[10px] text-amber-500 uppercase tracking-widest font-bold flex items-center gap-1">
                <Zap className="h-3 w-3 fill-amber-500" /> STREAK
              </span>
              <span className="text-2xl font-black text-amber-400 font-mono block">
                {student.dailyStreak || student.streakDays || 1}
              </span>
              <span className={`text-[9px] ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>Days Active</span>
            </div>
          </div>
        </div>
      </div>

      {/* Tab Selector inside profile */}
      <div className={`flex border-b pb-0.5 gap-2 ${isDark ? 'border-slate-800' : 'border-slate-200'}`}>
        <button
          id="profile-tab-analytics"
          onClick={() => setActiveProfileTab('analytics')}
          className={`px-4 py-2 text-xs font-extrabold uppercase tracking-wider border-b-2 transition duration-200 cursor-pointer ${activeProfileTab === 'analytics'
              ? (isDark ? 'border-blue-500 text-blue-400' : 'border-blue-600 text-blue-600')
              : (isDark ? 'border-transparent text-slate-500 hover:text-slate-300' : 'border-transparent text-slate-400 hover:text-slate-600')
            }`}
        >
          Skill Analytics &amp; Progress
        </button>
        <button
          id="profile-tab-history"
          onClick={() => setActiveProfileTab('history')}
          className={`px-4 py-2 text-xs font-extrabold uppercase tracking-wider border-b-2 transition duration-200 cursor-pointer ${activeProfileTab === 'history'
              ? (isDark ? 'border-blue-500 text-blue-400' : 'border-blue-600 text-blue-600')
              : (isDark ? 'border-transparent text-slate-500 hover:text-slate-300' : 'border-transparent text-slate-400 hover:text-slate-600')
            }`}
        >
          Assessment History
        </button>
      </div>

      {activeProfileTab === 'analytics' ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div id="earned-badges-panel" className={`p-5 rounded-2xl border transition-colors ${isDark ? 'bg-slate-900/40 border-slate-850' : 'bg-white border-slate-200'}`}>
              <h3 className={`text-sm font-bold uppercase tracking-wider mb-4 flex items-center gap-1.5 ${isDark ? 'text-slate-300' : 'text-slate-800'}`}>
                <Award className="h-4 w-4 text-blue-400" />
                Academic Badges Earned
              </h3>

              <div className="space-y-2.5">
                {badges.map((badge, idx) => (
                  <div id={`badge-item-${idx}`} key={idx} className={`p-3 rounded-xl border flex items-center gap-3 transition-colors ${isDark ? 'bg-slate-950/80 border-slate-850' : 'bg-slate-50 border-slate-150'}`}>
                    <span className="h-6 w-6 rounded bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-xs">🔬</span>
                    <div>
                      <span className={`text-xs font-bold block ${isDark ? 'text-white' : 'text-slate-800'}`}>{badge}</span>
                      <span className={`text-[9px] font-mono block ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>Earned via levels progression</span>
                    </div>
                  </div>
                ))}
                {badges.length === 0 && (
                  <div className={`text-xs italic text-center py-6 ${isDark ? 'text-slate-600' : 'text-slate-400'}`}>
                    No badges acquired yet. Progress XP in sandbox activities to unlock!
                  </div>
                )}
              </div>
            </div>

            <div id="competency-radar-panel" className={`p-5 rounded-2xl border flex flex-col justify-between transition-colors ${isDark ? 'bg-slate-900/40 border-slate-850' : 'bg-white border-slate-200'}`}>
              <div>
                <h3 className={`text-sm font-bold uppercase tracking-wider mb-1.5 flex items-center gap-1.5 ${isDark ? 'text-slate-300' : 'text-slate-800'}`}>
                  <Target className="h-4 w-4 text-blue-400" />
                  Computational Skill Radar
                </h3>
                <p className={`text-[10px] font-medium block mb-4 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                  Multidimensional distribution of sandbox research play metrics.
                </p>

                <div className="h-[210px] w-full flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart cx="50%" cy="50%" outerRadius="70%" data={studentRadarData}>
                      <PolarGrid stroke={gridStroke} />
                      <PolarAngleAxis dataKey="subject" tick={{ fill: axisFill, fontSize: 9, fontWeight: 700 }} />
                      <PolarRadiusAxis angle={30} domain={[0, 'auto']} tick={{ fill: radiusTickFill, fontSize: 8 }} axisLine={false} />
                      <Radar name="Laboratory Plays" dataKey="Plays" stroke="#007c8c" fill="#007c8c" fillOpacity={0.25} />
                      <RechartsTooltip contentStyle={{ backgroundColor: tooltipBg, borderColor: tooltipBorder, borderRadius: '12px', color: tooltipColor, fontSize: '11px', fontFamily: 'monospace', fontWeight: 600 }} />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {strongestSkill && (
                <div className={`mt-4 p-3 rounded-xl border flex flex-col gap-1 transition ${isDark ? 'bg-slate-950/80 border-slate-850' : 'bg-slate-50 border-slate-150'}`}>
                  <div className="flex items-center gap-1.5">
                    <Sparkles className="h-3.5 w-3.5 text-amber-400 fill-amber-500/20 shrink-0" />
                    <span className={`text-[10px] font-bold uppercase tracking-wider ${isDark ? 'text-amber-400' : 'text-amber-600'}`}>
                      Peak Mastery: {strongestSkill.name}
                    </span>
                  </div>
                  <p className={`text-[10px] leading-relaxed ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                    {strongestSkill.desc} (Played: {strongestSkill.plays} times)
                  </p>
                </div>
              )}
            </div>
          </div>

          <div id="lab-statistics-panel" className={`p-5 rounded-2xl border transition-colors ${isDark ? 'bg-slate-900/40 border-slate-850' : 'bg-white border-slate-200'}`}>
            <h3 className={`text-sm font-bold uppercase tracking-wider mb-4 flex items-center gap-1.5 ${isDark ? 'text-slate-300' : 'text-slate-800'}`}>
              <BarChart2 className="h-4 w-4 text-blue-400" />
              Competency Analytics (vs Class Average)
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
              <div className="space-y-2">
                <span className={`text-[10px] font-bold uppercase tracking-wider block ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                  Laboratory Play Counts Comparison
                </span>
                <div className="h-[210px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={[
                        { name: 'Mol Assembly', You: games.compoundBuilder || 0, Avg: 2.3 },
                        { name: 'SMILES Syntax', You: games.syntaxSprint || 0, Avg: 3.5 },
                        { name: 'Circuit Logic', You: games.logicGates || 0, Avg: 1.8 },
                        { name: 'Pharma Quiz', You: games.quiz || 0, Avg: 4.2 },
                        { name: 'Deep Classifier', You: games.drugDiscovery || 0, Avg: 1.2 },
                        { name: 'PK/PD Dosing', You: games.pkSim || 0, Avg: 2.2 }
                      ]}
                      margin={{ top: 10, right: 10, left: -25, bottom: 5 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                      <XAxis dataKey="name" tick={{ fill: axisFill, fontSize: 8, fontWeight: 700 }} tickLine={false} />
                      <YAxis tick={{ fill: axisFill, fontSize: 8 }} tickLine={false} axisLine={false} />
                      <RechartsTooltip contentStyle={{ backgroundColor: tooltipBg, borderColor: tooltipBorder, borderRadius: '12px', color: tooltipColor, fontSize: '11px', fontFamily: 'monospace', fontWeight: 600 }} />
                      <Legend wrapperStyle={{ fontSize: '9px', fontWeight: 600, paddingTop: '5px' }} iconSize={8} />
                      <Bar dataKey="You" fill="#007c8c" radius={[3, 3, 0, 0]} />
                      <Bar dataKey="Avg" fill={isDark ? '#38bdf8' : '#0d2d7c'} name="Class Avg" radius={[3, 3, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="space-y-3.5">
                {[
                  { label: 'GNN Molecular Assembly', count: games.compoundBuilder || 0, avg: 2.3, avgPct: '28.75%', master: 5, inter: 2 },
                  { label: 'Python Computational Chemistry Syntax', count: games.syntaxSprint || 0, avg: 3.5, avgPct: '43.75%', master: 5, inter: 2 },
                  { label: 'Biological Circuit Logic Gates', count: games.logicGates || 0, avg: 1.8, avgPct: '22.5%', master: 4, inter: 1 },
                  { label: 'Pharmacodynamics Quiz Score', count: games.quiz || 0, avg: 4.2, avgPct: '52.5%', master: 5, inter: 2 },
                  { label: 'DNN Deep Classifier Trials', count: games.drugDiscovery || 0, avg: 1.2, avgPct: '15%', master: 3, inter: 1 },
                  { label: 'Clinical PK/PD Dosing Trials', count: games.pkSim || 0, avg: 2.2, avgPct: '27.5%', master: 3, inter: 1 }
                ].map((stat, idx) => (
                  <div key={idx} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className={`font-bold ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>{stat.label}</span>
                      <span className={`font-mono text-[10px] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                        Your Plays: <strong className="text-blue-400 font-bold">{stat.count}</strong> vs Class Avg: {stat.avg}
                      </span>
                    </div>
                    <div className={`relative h-6 rounded-lg overflow-hidden border flex items-center px-2 ${isDark ? 'bg-slate-950/60 border-slate-850' : 'bg-slate-50 border-slate-150'}`}>
                      <div className="absolute left-0 top-0 bottom-0 bg-blue-500/20 border-r border-blue-500/40 transition-all duration-500" style={{ width: `${Math.min(100, (stat.count / 8) * 100)}%` }} />
                      <div className="absolute top-0 bottom-0 w-0.5 bg-blue-500/50" style={{ left: stat.avgPct }} />
                      <span className="text-[10px] font-mono text-blue-400 font-bold relative z-10">
                        {stat.count >= stat.master ? 'Master (A+)' : stat.count >= stat.inter ? 'Intermediate (B)' : 'Novice (C-)'}
                      </span>
                      <span className={`absolute right-2 text-[9px] font-mono ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                        Class Avg: {stat.avg}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-slate-900/60 border border-amber-500/30 p-5 rounded-3xl flex flex-col sm:flex-row justify-between items-center gap-4 relative overflow-hidden">
            <div className="space-y-1.5 text-center sm:text-left">
              <span className="px-2 py-0.5 text-[9px] bg-amber-500/20 text-amber-400 border border-amber-500/30 rounded font-bold uppercase tracking-wider">
                Academic Certification Suite
              </span>
              <h3 className="text-base font-black text-white">Interactive Certificate of Achievement</h3>
              <p className="text-xs text-slate-300 max-w-lg leading-relaxed">
                Generate a personalized academic diploma validating your Computational Pharmacy competencies, signed by the MRIPS CODEX Faculty.
              </p>
            </div>
            <button
              onClick={() => setShowCertificateModal(true)}
              className="px-5 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black rounded-xl text-xs shadow-md transition duration-200 cursor-pointer flex items-center gap-1.5 shrink-0"
            >
              <Award className="h-4 w-4" />
              Open Certificate
            </button>
          </div>

          <GoogleSheetsSync student={student} missions={missions} theme={theme} addAuditLog={addAuditLog} />
        </>
      ) : (
        <div id="assessment-history-panel" className={`p-6 rounded-2xl border transition-colors ${isDark ? 'bg-slate-900/40 border-slate-850' : 'bg-white border-slate-200'}`}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <h3 className={`text-base font-black uppercase tracking-wider flex items-center gap-2 ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>
                <BookOpen className="h-5 w-5 text-blue-400" />
                Academic Assessment History
              </h3>
              <p className={`text-xs mt-1 leading-normal ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                Review all academic task responses, auto-graded multiple choice questions, and instructor grades.
              </p>
            </div>
            <span className={`px-2.5 py-1 text-xs font-mono font-bold rounded-lg border uppercase tracking-wider shrink-0 text-center ${isDark ? 'bg-slate-950 border-slate-800 text-blue-400' : 'bg-slate-50 border-slate-150 text-blue-600'}`}>
              Submissions: {assignmentSubmissions.filter(s => s.studentId === student.id).length}
            </span>
          </div>

          <div className="space-y-6">
            {(() => {
              const userSubs = assignmentSubmissions.filter(s => s.studentId === student.id);
              if (userSubs.length === 0) {
                return (
                  <div className={`p-8 text-center rounded-2xl border ${isDark ? 'bg-slate-950/40 border-slate-850/60' : 'bg-slate-50 border-slate-150'}`}>
                    <HelpCircle className={`h-12 w-12 mx-auto mb-3 opacity-60 ${isDark ? 'text-slate-600' : 'text-slate-400'}`} />
                    <p className={`text-sm font-semibold mb-1 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>No Assessment History Found</p>
                    <p className={`text-xs max-w-sm mx-auto mb-4 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                      You have not submitted any academic lab assignments yet. Complete an assignment under the Assignments tab to view details here.
                    </p>
                    <Link href="/dashboard/assignments/" className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-extrabold rounded-lg transition duration-200 inline-block">
                      Go to Academic Lab Tasks
                    </Link>
                  </div>
                );
              }

              return userSubs.map(sub => {
                const assign = assignments.find(a => a.id === sub.assignmentId);
                const mcqXp = (sub.mcqScore ?? 0) * 10;
                const manualXp = sub.status === 'approved' ? (sub.awardedXp ?? 0) : 0;
                const totalXp = mcqXp + manualXp;

                return (
                  <div key={sub.id} className={`p-5 rounded-2xl border transition-colors ${isDark ? 'bg-slate-950/80 border-slate-850/80 hover:border-slate-800' : 'bg-slate-50/50 border-slate-200/80 hover:border-slate-300'}`}>
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b pb-3 border-slate-800/10">
                      <div className="space-y-1 text-left">
                        <h4 className={`text-sm font-black ${isDark ? 'text-white' : 'text-slate-900'}`}>{assign?.title || 'Unknown Assignment'}</h4>
                        <div className="flex items-center gap-2 text-[10px] font-mono text-slate-500">
                          <span>Type: {assign?.labActivityType?.toUpperCase() || 'GENERAL'}</span>
                          <span>•</span>
                          <span>Submitted: {new Date(sub.submittedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className={`px-2 py-0.5 text-[9px] font-mono rounded border font-bold uppercase inline-block ${sub.status === 'approved' ? 'bg-blue-950/40 text-blue-400 border-blue-900/30' : 'bg-amber-950/40 text-amber-400 border-amber-900/30'}`}>
                          {sub.status === 'approved' ? 'Approved' : 'Pending Review'}
                        </span>
                        {sub.grade && (
                          <span className="px-2.5 py-0.5 text-[10px] font-mono font-bold bg-slate-900 text-white border border-slate-800 rounded">
                            Grade: {sub.grade}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-3.5 text-left">
                      <div className={`p-3 rounded-xl border ${isDark ? 'bg-slate-900/40 border-slate-850' : 'bg-white border-slate-150'}`}>
                        <span className={`text-[9px] font-mono uppercase tracking-wider block mb-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>MCQ Performance</span>
                        {assign?.mcqs && assign.mcqs.length > 0 ? (
                          <div className="space-y-1">
                            <p className={`text-xs font-bold font-mono ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>{sub.mcqScore} / {sub.mcqTotalMarks} Marks</p>
                            <p className="text-[10px] text-blue-400 font-mono">+{mcqXp} MCQ XP immediately awarded!</p>
                          </div>
                        ) : (
                          <p className={`text-[10px] italic ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>No MCQs in this task.</p>
                        )}
                      </div>

                      <div className={`p-3 rounded-xl border ${isDark ? 'bg-slate-900/40 border-slate-850' : 'bg-white border-slate-150'}`}>
                        <span className={`text-[9px] font-mono uppercase tracking-wider block mb-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Instructor Grading</span>
                        <div className="space-y-1">
                          <p className={`text-xs font-bold ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>{sub.status === 'approved' ? `Approved (+${manualXp} XP)` : 'Awaiting Grading'}</p>
                          <p className={`text-[10px] font-mono ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>Base Reward: {assign?.xpReward || 200} XP</p>
                        </div>
                      </div>

                      <div className={`p-3 rounded-xl border flex flex-col justify-center ${isDark ? 'bg-blue-950/30 border-blue-900/20' : 'bg-blue-50 border-blue-500/10'}`}>
                        <span className={`text-[9px] font-mono uppercase tracking-wider block mb-0.5 ${isDark ? 'text-blue-400/80' : 'text-blue-700'}`}>Total XP Awarded</span>
                        <p className="text-sm font-black text-blue-400 font-mono">+{totalXp} XP Gained</p>
                        {sub.status !== 'approved' && (
                          <p className={`text-[8px] italic mt-0.5 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>(+{assign?.xpReward || 200} XP pending)</p>
                        )}
                      </div>
                    </div>

                    <div className="space-y-2.5 pt-3.5 text-left">
                      <div className="space-y-1">
                        <span className={`text-[9px] font-mono uppercase tracking-wider block ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Your Submission Description:</span>
                        <p className={`text-[11px] leading-normal p-3 rounded-xl border ${isDark ? 'bg-slate-900/30 border-slate-850/50 text-slate-300' : 'bg-slate-100/50 border-slate-150 text-slate-700'}`}>{sub.responseText}</p>
                      </div>
                      {sub.feedback && (
                        <div className="space-y-1">
                          <span className="text-[9px] font-mono text-blue-400 uppercase tracking-wider block font-bold">Instructor Feedback:</span>
                          <p className={`text-[11px] leading-normal p-3 rounded-xl border ${isDark ? 'bg-slate-900/50 border-blue-950/20 text-blue-200' : 'bg-blue-50/30 border-blue-100 text-blue-850'}`}>&quot;{sub.feedback}&quot;</p>
                        </div>
                      )}
                    </div>
                  </div>
                );
              });
            })()}
          </div>
        </div>
      )}

      {/* Security: Update Password */}
      <div className={`p-5 border rounded-2xl flex flex-col gap-4 text-xs ${isDark ? 'bg-slate-900/80 border-slate-800' : 'bg-white border-slate-200'}`}>
        <div className="flex items-center gap-2 text-slate-400 mb-2">
          <Lock className="h-4 w-4 text-amber-500 shrink-0" />
          <span className="font-bold uppercase tracking-wider text-slate-300">Update Account Password</span>
        </div>
        <form onSubmit={handleUpdatePassword} className="flex flex-col sm:flex-row gap-3">
          <input
            type="password"
            placeholder="Enter new password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className={`flex-grow rounded-lg px-3 py-2 text-xs focus:border-amber-500 focus:outline-none transition border ${isDark ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'}`}
          />
          <button type="submit" className="px-4 py-2 bg-amber-600 hover:bg-amber-500 text-white font-bold rounded-lg transition-colors cursor-pointer">
            Update Password
          </button>
        </form>
        {passwordUpdateMsg && (
          <p className={`text-xs font-semibold ${passwordUpdateMsg.includes('success') ? 'text-emerald-400' : 'text-rose-400'}`}>
            {passwordUpdateMsg}
          </p>
        )}
      </div>

      {/* Safety declaration panel */}
      <div className={`p-4 border rounded-2xl flex items-center justify-between text-xs ${isDark ? 'bg-slate-900/80 border-slate-800' : 'bg-white border-slate-200'}`}>
        <div className="flex items-center gap-2 text-slate-400">
          <ShieldCheck className="h-4 w-4 text-blue-400 shrink-0" />
          <span className={isDark ? 'text-slate-400' : 'text-slate-600'}>
            Academic Student profiles are stored securely in modern browser storage layers.
          </span>
        </div>
        <button
          id="btn-delete-account"
          onClick={() => {
            if (confirm('Warning: This will permanently delete your local score progress. Proceed?')) {
              localStorage.clear();
              window.location.reload();
            }
          }}
          className="text-[10px] text-rose-400 hover:underline font-semibold cursor-pointer"
        >
          Reset All Local Data
        </button>
      </div>
    </div>
  );
}
