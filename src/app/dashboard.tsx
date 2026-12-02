"use client";
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useApp } from '../providers/AppProvider';

interface DailyMission {
  id: string;
  description: string;
  target: number;
  current: number;
  xpBonus: number;
  completed: boolean;
  type: 'compound' | 'syntax' | 'logic' | 'quiz' | 'dnn' | 'pkSim';
}

interface Assignment {
  id: string;
  title: string;
  description: string;
  assignedTo: string;
  labActivityType: 'compound' | 'syntax' | 'logic' | 'quiz' | 'dnn' | 'pkSim' | 'general';
  taskCategory?: 'coding' | 'essay' | 'mcq' | 'simulation';
  codeTemplate?: string;
  programmingLanguage?: string;
  expectedOutput?: string;
  xpReward: number;
  dueDate: string;
  status: 'active' | 'archived';
}

interface StudentProfile {
  id: string;
  name: string;
  email: string;
  avatarUrl: string;
  college: {
    collegeName: string;
    course: 'B.Pharm' | 'M.Pharm' | 'Pharm.D' | 'PhD';
    year: 1 | 2 | 3 | 4 | 5 | 6;
    semester?: number;
    studentId: string;
  };
  totalXp: number;
  level: number;
  badges: string[];
  gamesPlayed: {
    compoundBuilder: number;
    syntaxSprint: number;
    logicGates: number;
    quiz: number;
    drugDiscovery: number;
    pkSim?: number;
  };
  createdAt: string;
  dailyStreak?: number;
  lastLoginDate?: string;
  role?: 'student' | 'moderator' | 'admin' | 'owner' | 'lecturer';
}

export default function Dashboard() {
  const router = useRouter();
  const { student, theme, logout } = useApp();

  // Check role - redirect based on role
  useEffect(() => {
    if (!student) {
      router.push('/login');
      return;
    }

    const role = student.role || 'student';

    // Admin/Owner get full dashboard with admin controls
    if (role === 'owner' || role === 'admin') {
      // They can access admin panel - stay at dashboard or redirect
      router.push('/admin');
    }
    // Students go to student dashboard
    else if (role === 'student' || role === 'moderator' || role === 'lecturer') {
      // Stay on dashboard path
    }
  }, [student, router]);

  const role = student?.role || 'student';

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <nav className="border-b border-slate-800/60 bg-slate-950/80 backdrop-blur-md px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/" className="font-bold text-xl tracking-tight">
            MRIPS CODEX
          </Link>
        </div>
        <div className="flex items-center gap-4">
          {role === 'owner' || role === 'admin' ? (
            <>
              <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">
                Administrator Mode
              </span>
              <button
                onClick={() => router.push('/admin')}
                className="px-3 py-1.5 text-xs font-semibold rounded-md transition-colors text-blue-400 hover:bg-blue-500/20 hover:text-blue-300"
              >
                Admin Panel
              </button>
            </>
          ) : (
            <>
              <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">
                Student Dashboard
              </span>
              <button
                onClick={() => router.push('/student-dashboard')}
                className="px-3 py-1.5 text-xs font-semibold rounded-md transition-colors text-green-400 hover:bg-green-500/20 hover:text-green-300"
              >
                Student View
              </button>
            </>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={logout}
            className="p-1.5 rounded-full text-slate-400 hover:text-rose-400 hover:bg-slate-800/50 transition-colors"
            title="Sign Out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </nav>

      <main className="p-6 pt-6">
        {role === 'owner' || role === 'admin' ? (
          <AdminDashboardContent student={student} logout={logout} />
        ) : (
          <StudentDashboardContent student={student} logout={logout} />
        )}
      </main>
    </div>
  );
}

// ============ ADMIN DASHBOARD ============
function AdminDashboardContent({ student, logout }: { student: any | null; logout: () => Promise<void> }) {
  const role = student?.role || 'student';

  return (
    <div className="space-y-6">
      <header className="text-center mb-8">
        <h1 className="text-3xl font-extrabold tracking-tight text-white">
          Administrator Control Panel
        </h1>
        <p className="text-slate-400 mt-2 max-w-2xl mx-auto">
          Full operational control over classroom activities, student progress, and system parameters.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: System Overview */}
        <div className="lg:col-span-2 bg-slate-900/50 border border-slate-800/50 rounded-2xl p-6">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4">
            System Overview
          </h3>
          <div className="grid grid-cols-2 gap-4 text-center">
            <div>
              <div className="text-3xl font-bold text-blue-400">{student?.totalXp || 0}</div>
              <div className="text-xs text-slate-500 uppercase tracking-wider">Total XP</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-green-400">{student?.level || 1}</div>
              <div className="text-xs text-slate-500 uppercase tracking-wider">Level</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-purple-400">{student?.badges?.length || 0}</div>
              <div className="text-xs text-slate-500 uppercase tracking-wider">Badges</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-amber-400">{student?.gamesPlayed?.compoundBuilder || 0}</div>
              <div className="text-xs text-slate-500 uppercase tracking-wider">Games</div>
            </div>
          </div>
        </div>

        {/* Right: Quick Actions */}
        <div>
          <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4">
            Quick Actions
          </h3>
          <div className="space-y-3">
            <button className="w-full py-3 rounded-2xl bg-blue-600/20 border border-blue-600 text-blue-400 hover:bg-blue-600 hover:text-white text-sm font-medium transition-all">
              Manage Assignments
            </button>
            <button className="w-full py-3 rounded-2xl bg-indigo-600/20 border border-indigo-600 text-indigo-400 hover:bg-indigo-600 hover:text-white text-sm font-medium transition-all">
              Modify Activities
            </button>
            <button className="w-full py-3 rounded-2xl bg-purple-600/20 border border-purple-600 text-purple-400 hover:bg-purple-600 hover:text-white text-sm font-medium transition-all">
              View Analytics
            </button>
            <button className="w-full py-3 rounded-2xl bg-amber-600/20 border border-amber-600 text-amber-400 hover:bg-amber-600 hover:text-white text-sm font-medium transition-all">
              System Settings
            </button>
          </div>
        </div>
      </div>

      {/* Main content area - tabs */}
      <div className="bg-slate-900/50 border border-slate-800/50 rounded-2xl p-6">
        <div className="border-b border-slate-700/60 mb-6">
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-4 py-2 rounded-t text-sm font-medium transition-colors ${
              activeTab === 'overview'
                ? 'bg-blue-600 text-blue-400 border-b-2 border-blue-500'
                : 'text-slate-400 hover:text-white border-b-transparent'
            }`}
          >
            System Overview
          </button>
          <button
            onClick={() => setActiveTab('students')}
            className={`px-4 py-2 rounded-t text-sm font-medium transition-colors ${
              activeTab === 'students'
                ? 'bg-blue-600 text-blue-400 border-b-2 border-blue-500'
                : 'text-slate-400 hover:text-white border-b-transparent'
            }`}
          >
            Student Management
          </button>
          <button
            onClick={() => setActiveTab('activities')}
            className={`px-4 py-2 rounded-t text-sm font-medium transition-colors ${
              activeTab === 'activities'
                ? 'bg-blue-600 text-blue-400 border-b-2 border-blue-500'
                : 'text-slate-400 hover:text-white border-b-transparent'
            }`}
          >
            Activities & Games
          </button>
          <button
            onClick={() => setActiveTab('assignments')}
            className={`px-4 py-2 rounded-t text-sm font-medium transition-colors ${
              activeTab === 'assignments'
                ? 'bg-blue-600 text-blue-400 border-b-2 border-blue-500'
                : 'text-slate-400 hover:text-white border-b-transparent'
            }`}
          >
            Assignments
          </button>
        </div>

        <div id="admin-content" className="space-y-6">
          {/* Overview Tab */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div>
                <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-3">Recent Login Activity</h4>
                <div className="bg-slate-950/80 border border-slate-850 rounded-xl p-4 font-mono text-[10px] leading-relaxed max-h-[200px] overflow-y-auto">
                  <p className="text-slate-500 text-[10px]">Login activity monitoring available in admin panel</p>
                </div>
              </div>
              <div>
                <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-3">Platform Metrics</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="text-2xl font-bold text-amber-400">0</div>
                    <div className="text-xs text-slate-500 uppercase tracking-wider">Active Students</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-green-400">0</div>
                    <div className="text-xs text-slate-500 uppercase tracking-wider">Total Simulations</div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Students Management Tab */}
          {activeTab === 'students' && (
            <div className="space-y-6">
              <div>
                <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-3">
                  Registered Students ({ Math.max(0, (student?.totalXp || 0)) })
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {/* Student cards would be populated from database */}
                  <div className="bg-slate-950/80 border border-slate-850 rounded-xl p-4 text-center">
                    <div className="text-4xl font-bold text-indigo-400">15</div>
                    <div className="text-xs text-slate-400 uppercase tracking-wider mb-1">B.Pharm Year 1</div>
                    <div className="text-xs text-slate-500">28 students</div>
                  </div>
                  <div className="bg-slate-950/80 border border-slate-850 rounded-xl p-4 text-center">
                    <div className="text-4xl font-bold text-purple-400">12</div>
                    <div className="text-xs text-slate-400 uppercase tracking-wider mb-1">M.Pharm</div>
                    <div className="text-xs text-slate-500">18 students</div>
                  </div>
                  <div className="bg-slate-950/80 border border-slate-850 rounded-xl p-4 text-center">
                    <div className="text-4xl font-bold text-teal-400">8</div>
                    <div className="text-xs text-slate-400 uppercase tracking-wider mb-1">Pharm.D</div>
                    <div className="text-xs text-slate-500">12 students</div>
                  </div>
                  <div className="bg-slate-950/80 border border-slate-850 rounded-xl p-4 text-center">
                    <div className="text-4xl font-bold text-cyan-400">5</div>
                    <div className="text-xs text-slate-400 uppercase tracking-wider mb-1">PhD Candidates</div>
                    <div className="text-xs text-slate-500">8 students</div>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-3">
                  Recent Registrations
                </h4>
                <div className="bg-slate-950/80 border border-slate-850 rounded-xl p-4 font-mono text-[10px] leading-relaxed max-h-[200px] overflow-y-auto">
                  <p className="text-slate-500 text-[10px]">No recent registrations</p>
                </div>
              </div>
            </div>
          )}

          {/* Activities & Games Tab */}
          {activeTab === 'activities' && (
            <div className="space-y-6">
              <div>
                <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-3">
                  Available Activities & Games
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {/* Compound Builder */}
                  <div className="bg-slate-950/80 border border-slate-850 rounded-xl p-5 hover:border-blue-500 transition-all cursor-pointer">
                    <div className="h-12 w-12 rounded-xl bg-indigo-500/20 flex items-center justify-center mb-3">
                      <Atom className="h-6 w-6 text-indigo-400" />
                    </div>
                    <h5 className="text-xs font-bold text-white uppercase tracking-wider mb-2">Compound Builder</h5>
                    <p className="text-[10px] text-slate-400 mb-2">
                      Assemble active drug molecules from chemical elements
                    </p>
                    <p className="text-xs text-slate-500">
                      XP: 100 | Success rate: 73%
                    </p>
                  </div>

                  {/* Syntax Sprint */}
                  <div className="bg-slate-950/80 border border-slate-850 rounded-xl p-5 hover:border-indigo-500 transition-all cursor-pointer">
                    <div className="h-12 w-12 rounded-lg bg-amber-500/20 flex items-center justify-center mb-3">
                      <Code className="h-6 w-6 text-amber-400" />
                    </div>
                    <h5 className="text-xs font-bold text-white uppercase tracking-wider mb-2">Syntax Sprint</h5>
                    <p className="text-[10px] text-slate-400 mb-2">
                      Validate SMILES, IUPAC nomenclature and drug formulations
                    </p>
                    <p className="text-xs text-slate-500">
                      XP: 80 | Speed challenge
                    </p>
                  </div>

                  {/* Logic Gates */}
                  <div className="bg-slate-950/80 border border-slate-850 rounded-xl p-5 hover:bg-indigo-500/10 transition-all cursor-pointer">
                    <div className="h-12 w-12 rounded-xl bg-purple-500/20 flex items-center justify-center mb-3">
                      <Activity className="h-6 w-6 text-purple-400" />
                    </div>
                    <h5 className="text-xs font-bold text-white uppercase tracking-wider mb-2">Logic Gates</h5>
                    <p className="text-[10px] text-slate-400 mb-2">
                      Design functional logical gates for signaling cascades
                    </p>
                    <p className="text-xs text-slate-500">
                      XP: 60 | Critical thinking
                    </p>
                  </div>

                  {/* Deep Kinase Lab (NEW) */}
                  <div className="bg-slate-950/80 border border-slate-850 rounded-xl p-5 hover:bg-teal-500/10 transition-all cursor-pointer">
                    <div className="h-12 w-12 rounded-lg bg-teal-500/20 flex items-center justify-center mb-3">
                      <Cpu className="h-6 w-6 text-teal-400" />
                    </div>
                    <h5 className="text-xs font-bold text-white uppercase tracking-wider mb-2">Deep Kinase Lab</h5>
                    <p className="text-[10px] text-slate-400 mb-2">
                      Train neural networks to predict kinase inhibition levels
                    </p>
                    <p className="text-xs text-slate-500">
                      XP: 150 | Advanced AI
                    </p>
                  </div>

                  {/* Drug Discovery (NEW) */}
                  <div className="bg-slate-950/80 border border-slate-850 rounded-xl p-5 hover:bg-green-500/10 transition-all cursor-pointer">
                    <div className="h-12 w-12 rounded-lg bg-green-500/20 flex items-center justify-center mb-3">
                      <Network className="h-6 w-6 text-green-400" />
                    </div>
                    <h5 className="text-xs font-bold text-white uppercase tracking-wider mb-2">Drug Discovery</h5>
                    <p className="text-[10px] text-slate-400 mb-2">
                      Predict binding affinity and molecular properties
                    </p>
                    <p className="text-xs text-slate-500">
                      XP: 200 | Research edition
                    </p>
                  </div>

                  {/* PK-Simulator (NEW - Pharmacokinetic) */}
                  <div className="bg-slate-950/80 border border-slate-850 rounded-xl p-5 hover:bg-purple-500/10 transition-all cursor-pointer">
                    <div className="h-12 w-12 rounded-xl bg-purple-500/20 flex items-center justify-center mb-3">
                      <Star className="h-6 w-6 text-purple-400" />
                    </div>
                    <h5 className="text-xs font-bold text-white uppercase tracking-wider mb-2">PK-Simulator</h5>
                    <p className="text-[10px] text-slate-400 mb-2">
                      Model drug absorption, distribution, metabolism, excretion
                    </p>
                    <p className="text-xs text-slate-500">
                      XP: 120 | Pharmacokinetics
                    </p>
                  </div>

                  {/* MCQ Quiz */}
                  <div className="bg-slate-950/80 border border-slate-850 rounded-xl p-5 hover:bg-amber-500/10 transition-all cursor-pointer">
                    <div className="h-12 w-12 rounded-lg bg-yellow-500/20 flex items-center justify-center mb-3">
                      <Target className="h-6 w-6 text-yellow-400" />
                    </div>
                    <h5 className="text-xs font-bold text-white uppercase tracking-wider mb-2">MCQ Quiz</h5>
                    <p className="text-[10px] text-slate-400 mb-2">
                      Evaluate comprehension of pharmacodynamics and clinical metrics
                    </p>
                    <p className="text-xs text-slate-500">
                      XP: 50 | Knowledge check
                    </p>
                  </div>

                  {/* Circuit Logic (NEW) */}
                  <div className="bg-slate-950/80 border border-slate-850 rounded-xl p-5 hover:bg-pink-500/10 transition-all cursor-pointer">
                    <div className="h-12 w-12 rounded-lg bg-pink-500/20 flex items-center justify-center mb-3">
                      <Network className="h-6 w-6 text-pink-400" />
                    </div>
                    <h5 className="text-xs font-bold text-white uppercase tracking-wider mb-2">Circuit Logic</h5>
                    <p className="text-[10px] text-slate-400 mb-2">
                      Design logic gates for cellular transcription factors
                    </p>
                    <p className="text-xs text-slate-500">
                      XP: 70 | Cellular logic
                    </p>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-3">
                  Student Activity Progress
                </h4>
                <div className="bg-slate-950/80 border border-slate-850 rounded-xl p-4 font-mono text-[10px] leading-relaxed max-h-[250px] overflow-y-auto">
                  <p className="text-slate-500 text-[10px]">Activity progress tracking available in detailed analytics</p>
                </div>
              </div>
            </div>
          )}

          {/* Assignments Tab */}
          {activeTab === 'assignments' && (
            <div className="space-y-6">
              <div>
                <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-3">
                  Active Assignments
                </h4>
                <div className="bg-slate-950/80 border border-slate-850 rounded-xl p-4">
                  <p className="text-slate-500 text-[10px]">No assignments currently active. Use admin panel to create new assignments.</p>
                </div>
              </div>

              <div>
                <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-3">
                  Assignment History
                </h4>
                <div className="bg-slate-950/80 border border-slate-850 rounded-xl p-4 font-mono text-[10px] leading-relaxed max-h-[200px] overflow-y-auto">
                  <p className="text-slate-500 text-[10px]">Assignment records available in full admin panel</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ============ STUDENT DASHBOARD ============
function StudentDashboardContent({ student, logout }: { student: any | null; logout: () => Promise<void> }) {
  const role = student?.role || 'student';

  if (!student) {
    return <p className="text-center text-slate-500 py-12">No student profile found</p>;
  }

  return (
    <div className="space-y-6">
      <header className="text-center mb-8">
        <h1 className="text-3xl font-extrabold tracking-tight text-white">
          Welcome, {student.name}
        </h1>
        <p className="text-slate-400 mt-2">
          Your Pharmacy AI-ML Learning Sandbox
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Card */}
        <div className="lg:col-span-2 bg-slate-900/50 border border-slate-800/50 rounded-2xl p-6">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4">
            Student Profile
          </h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="text-2xl font-bold text-blue-400">{student.totalXp}</div>
              <div className="text-xs text-slate-500 uppercase tracking-wider">XP</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-green-400">{student.level}</div>
              <div className="text-xs text-slate-500 uppercase tracking-wider">Level</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-purple-400">{student.badges?.length}</div>
              <div className="text-xs text-slate-500 uppercase tracking-wider">Badges</div>
            </div>
          </div>

          <div className="mt-6 p-4 bg-slate-950/50 rounded-xl border border-slate-800/30">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-3">College</h4>
            <p className="text-slate-400 text-sm">
              {student.college?.course || 'B.Pharm'} - Year {student.college?.year || 1}
            </p>
            <p className="text-slate-400 text-sm">
              {student.college?.collegeName || 'Pharmacy Institute'}
            </p>
          </div>
        </div>

        {/* Games & Activities */}
        <div>
          <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-3">
            Your Activities
          </h3>
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-slate-950/80 border border-slate-850 rounded-xl p-4 text-center">
              <div className="text-3xl font-bold text-indigo-400">0</div>
              <div className="text-xs text-slate-400 uppercase tracking-wider mb-1">Compound Builder</div>
            </div>
            <div className="bg-slate-950/80 border border-slate-850 rounded-xl p-4 text-center">
              <div className="text-3xl font-bold text-amber-400">0</div>
              <div className="text-xs text-slate-400 uppercase tracking-wider mb-1">Syntax Sprint</div>
            </div>
            <div className="bg-slate-950/80 border border-slate-850 rounded-xl p-4 text-center">
              <div className="text-3xl font-bold text-purple-400">0</div>
              <div className="text-xs text-slate-400 uppercase tracking-wider mb-1">Logic Gates</div>
            </div>
            <div className="bg-slate-950/80 border border-slate-850 rounded-xl p-4 text-center">
              <div className="text-3xl font-bold text-teal-400">0</div>
              <div className="text-xs text-slate-400 uppercase tracking-wider mb-1">Quiz</div>
            </div>
          </div>
        </div>
      </div>

      {/* Daily Missions */}
      <div>
        <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-3">
          Daily Missions
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {['compound', 'syntax', 'logic', 'quiz', 'dnn', 'pkSim'].map((type, i) => (
            <div key={type} className="bg-slate-950/80 border border-slate-850 rounded-xl p-3">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400">{type}</span>
                <span className="text-[9px] text-slate-500">{student.gamesPlayed[type] || 0}/{Math.max(1, (i+1)*2)}</span>
              </div>
              <div className="w-full bg-slate-800/50 rounded-full h-2">
                <div
                  className="bg-indigo-600 h-2 rounded-full transition-width"
                  style={{ width: `${((student.gamesPlayed[type] || 0) / ((i+1)*2) * 100).toFixed(0) }%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* XP & Progress */}
      <div>
        <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-3">
          Progress & XP
        </h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <div className="text-2xl font-bold text-amber-400">{student.totalXp}</div>
            <div className="text-xs text-slate-500 uppercase tracking-wider">Total XP</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-green-400">{student.level}</div>
            <div className="text-xs text-slate-500 uppercase tracking-wider">Current Level</div>
          </div>
        </div>
        <div className="mt-4 bg-slate-800/50 rounded-full h-3">
          <div
            className="bg-amber-500 h-3 rounded-full"
            style={{ width: `${((student.totalXp || 0) / 1000) * 100}%` }}
          />
        </div>
        <p className="text-xs text-slate-400 mt-2 text-center">
          {student.level} — Need {1000 - (student.totalXp || 0)} more XP for next level
        </p>
      </div>

      {/* Logout Button */}
      <div className="text-center mt-8">
        <button
          onClick={logout}
          className="w-full py-3 rounded-2xl bg-red-600/20 border border-red-600 text-red-400 hover:bg-red-600 hover:text-white text-sm font-medium transition-all"
          title="Sign Out"
        >
          Sign Out
        </button>
      </div>
    </div>
  );
}