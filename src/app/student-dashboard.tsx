"use client";
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useApp } from '../providers/AppProvider';

interface StudentProfile {
  id: string;
  name: string;
  email: string;
  avatarUrl: string;
  college: {
    collegeName: string;
    course: 'B.Pharm' | 'M.Pharm' | 'Pharm.D' | 'PhD';
    year: 1 | 2 | 3 | 4 | 5 | 6;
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

export default function StudentDashboard() {
  const router = useRouter();
  const { student, theme, logout } = useApp();
  const isDark = theme === 'dark';

  if (!student) {
    router.push('/login');
    return null;
  }

  const role = student.role || 'student';

  // Redirect admins/away from student dashboard
  if (role === 'owner' || role === 'admin' || role === 'moderator') {
    router.push('/');
    return null;
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <nav className="border-b border-slate-800/60 bg-slate-950/80 backdrop-blur-md px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/" className="font-bold text-xl tracking-tight">
            MRIPS CODEX
          </Link>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">
            Student Dashboard
          </span>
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
        <div className="max-w-3xl mx-auto">
          {/* Welcome Section */}
          <div className="text-center mb-8">
            <h1 className="text-3xl font-extrabold tracking-tight text-white">
              Welcome Back, {student.name}
            </h1>
            <p className="text-slate-400 mt-2">
              Your personalized pharmacy AI-ML learning sandbox
            </p>
          </div>

          {/* Profile & Progress Card */}
          <div className="bg-slate-900/50 border border-slate-800/50 rounded-2xl p-6 mb-8">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4">
              Student Profile
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="text-2xl font-bold text-blue-400">{student.totalXp}</div>
                <div className="text-xs text-slate-500 uppercase tracking-wider">Total XP</div>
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

            <div className="mt-4 p-3 bg-slate-950/50 rounded-xl border border-slate-800/30">
              <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-2">College</h4>
              <p className="text-slate-400 text-sm">
                {student.college?.course || 'B.Pharm'} - Year {student.college?.year || 1}
              </p>
              <p className="text-slate-400 text-sm">
                {student.college?.collegeName || 'Pharmacy Institute'}
              </p>
            </div>
          </div>

          {/* Activities Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-8">
            {/* Compound Builder */}
            <div className="bg-slate-950/80 border border-slate-850 rounded-xl p-5 hover:bg-slate-900/90 transition-all cursor-pointer">
              <div className="h-10 w-10 rounded-xl bg-indigo-500/20 flex items-center justify-center mb-3">
                <Atom className="h-5 w-5 text-indigo-400" />
              </div>
              <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-2">Compound Builder</h4>
              <p className="text-[10px] text-slate-400 mb-2">
                Assemble active drug molecules from chemical elements
              </p>
              <p className="text-xs text-slate-500">
                XP: 100 • {student.gamesPlayed.compoundBuilder || 0} completed
              </p>
            </div>

            {/* Syntax Sprint */}
            <div className="bg-slate-950/80 border border-slate-850 rounded-xl p-5 hover:bg-slate-900/90 transition-all cursor-pointer">
              <div className="h-10 w-10 rounded-lg bg-amber-500/20 flex items-center justify-center mb-3">
                <Code className="h-5 w-5 text-amber-400" />
              </div>
              <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-2">Syntax Sprint</h4>
              <p className="text-[10px] text-slate-400 mb-2">
                Validate SMILES, IUPAC nomenclature and drug formulations
              </p>
              <p className="text-xs text-slate-500">
                XP: 80 • {student.gamesPlayed.syntaxSprint || 0} completed
              </p>
            </div>

            {/* Logic Gates */}
            <div className="bg-slate-950/80 border border-slate-850 rounded-xl p-5 hover:bg-slate-900/90 transition-all cursor-pointer">
              <div className="h-10 w-10 rounded-xl bg-purple-500/20 flex items-center justify-center mb-3">
                <Activity className="h-5 w-5 text-purple-400" />
              </div>
              <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-2">Logic Gates</h4>
              <p className="text-[10px] text-slate-400 mb-2">
                Design functional logical gates for signaling cascades
              </p>
              <p className="text-xs text-slate-500">
                XP: 60 • {student.gamesPlayed.logicGates || 0} completed
              </p>
            </div>
          </div>

          {/* Quiz & Deep Kinase Lab */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-8">
            {/* MCQ Quiz */}
            <div className="bg-slate-950/80 border border-slate-850 rounded-xl p-5 hover:bg-slate-900/90 transition-all cursor-pointer">
              <div className="h-10 w-10 rounded-lg bg-yellow-500/20 flex items-center justify-center mb-3">
                <Target className="h-5 w-5 text-yellow-400" />
              </div>
              <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-2">MCQ Quiz</h4>
              <p className="text-[10px] text-slate-400 mb-2">
                Evaluate comprehension of pharmacodynamics and clinical metrics
              </p>
              <p className="text-xs text-slate-500">
                XP: 50 • {student.gamesPlayed.quiz || 0} completed
              </p>
            </div>

            {/* Deep Kinase Lab */}
            <div className="bg-slate-950/80 border border-slate-850 rounded-xl p-5 hover:bg-slate-900/90 transition-all cursor-pointer">
              <div className="h-10 w-10 rounded-lg bg-teal-500/20 flex items-center justify-center mb-3">
                <Cpu className="h-5 w-5 text-teal-400" />
              </div>
              <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-2">Deep Kinase Lab</h4>
              <p className="text-[10px] text-slate-400 mb-2">
                Train neural networks to predict kinase inhibition levels
              </p>
              <p className="text-xs text-slate-500">
                XP: 150 • {student.gamesPlayed.pkSim || 0} completed
              </p>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="mt-8 bg-slate-800/50 rounded-full h-3">
            <div
              className="bg-amber-500 h-3 rounded-full"
              style={{ width: `${((student.totalXp || 0) / 1000) * 100}%` }}
            />
          </div>
          <p className="text-xs text-slate-400 mt-2 text-center">
            Level {student.level} — Need {1000 - (student.totalXp || 0)} more XP for next level
          </p>

          {/* Daily Streak */}
          {student.dailyStreak && (
            <div className="mt-6 p-4 bg-slate-950/50 rounded-xl border border-slate-800/30 text-center">
              <div className="text-3xl font-bold text-amber-400">{student.dailyStreak}</div>
              <div className="text-xs text-slate-500 uppercase tracking-wider">Day Streak</div>
            </div>
          )}

          {/* Logout */}
          <div className="mt-8 text-center">
            <button
              onClick={logout}
              className="w-full py-3 rounded-2xl bg-red-600/20 border border-red-600 text-red-400 hover:bg-red-600 hover:text-white text-sm font-medium transition-all"
              title="Sign Out"
            >
              Sign Out
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}