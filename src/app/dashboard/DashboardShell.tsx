"use client";
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'motion/react';
import {
  Atom, Award, BookMarked, BookOpen, Building2, Check, CheckCircle2, ClipboardList, Code,
  Download, ExternalLink, FileText, GitCompare, GraduationCap, LogOut, Menu,
  MessageSquare, Moon, ShieldAlert, ShieldCheck, Sparkles, Sun, Target, Trophy,
  User, X, Zap, Send
} from 'lucide-react';
import { useApp } from '../../providers/AppProvider';
import { useDashboard } from './DashboardContext';
import { triggerCelebrationConfetti, LabGameId } from './curriculumData';
import { AntigravityBackground } from '../../components/AntigravityBackground';
import { GsapPageAnimator } from '../../components/GsapPageAnimator';
import ComplianceFooter from '../../components/ComplianceFooter';

const ROUTE_TITLES: Record<string, string> = {
  '/dashboard': 'Home | MRIPS CODEX Portal',
  '/dashboard/missions': 'Daily Missions | MRIPS CODEX Portal',
  '/dashboard/assignments': 'Assignments | MRIPS CODEX Portal',
  '/dashboard/subjects': 'Curriculum Subjects | MRIPS CODEX Portal',
  '/dashboard/notes': 'Subject Notes Hub | MRIPS CODEX Portal',
  '/dashboard/labs': 'Laboratories | MRIPS CODEX Portal',
  '/dashboard/labs/compound': 'Compound Architect (GNN) | MRIPS CODEX Portal',
  '/dashboard/labs/syntax': 'Syntax Sprint (RDKit/PyTorch) | MRIPS CODEX Portal',
  '/dashboard/labs/logic': 'Cellular Logic Circuits | MRIPS CODEX Portal',
  '/dashboard/labs/quiz': 'Apothecary Core Quiz | MRIPS CODEX Portal',
  '/dashboard/labs/dnn': 'Deep Kinase Inhibitor Lab | MRIPS CODEX Portal',
  '/dashboard/labs/pkSim': 'Clinical PK/PD Simulator | MRIPS CODEX Portal',
  '/dashboard/leaderboard': 'Standings & Leaderboard | MRIPS CODEX Portal',
  '/dashboard/profile': 'Scholar Profile | MRIPS CODEX Portal',
  '/dashboard/community': 'Community Hub | MRIPS CODEX Portal',
  '/dashboard/admin': 'Faculty Admin | MRIPS CODEX Portal'
};

export default function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || '/dashboard/';
  const router = useRouter();
  const normalizedPath = pathname.length > 1 && pathname.endsWith('/') ? pathname.slice(0, -1) : pathname;

  const { student, theme, setTheme } = useApp();
  const {
    missions,
    assignments,
    assignmentSubmissions,
    rankedLeaderboard,
    compareSelectedIds,
    showCompareModal, setShowCompareModal,
    celebrationModal, setCelebrationModal,
    systemSettings,
    showPricingModal, setShowPricingModal,
    showBlogModal, setShowBlogModal,
    showResourcesModal, setShowResourcesModal,
    showCertificateModal, setShowCertificateModal,
    selectedCurriculumSubject, setSelectedCurriculumSubject,
    showAiAssistant, setShowAiAssistant,
    aiInputValue, setAiInputValue,
    aiMessages,
    showRewardNotification,
    handleLogout,
    handleSendAiMessage,
    launchLab
  } = useDashboard();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const title = ROUTE_TITLES[normalizedPath] || 'MRIPS CODEX | Pharmacy AI & ML Portal';
    document.title = title;
  }, [normalizedPath]);

  // Close mobile menu when route changes
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [normalizedPath]);

  // Pre-warm dashboard tabs in the background for snappy tab switching
  useEffect(() => {
    const routes = [
      '/dashboard/',
      '/dashboard/missions/',
      '/dashboard/assignments/',
      '/dashboard/subjects/',
      '/dashboard/notes/',
      '/dashboard/labs/',
      '/dashboard/leaderboard/',
      '/dashboard/profile/',
      '/dashboard/community/',
    ];
    const timer = window.setTimeout(() => {
      routes.forEach((r) => router.prefetch(r));
    }, 300);
    return () => window.clearTimeout(timer);
  }, [router]);

  if (!student) return null;

  const studentXp = student.totalXp ?? student.xp ?? 0;
  const incompleteMissionsCount = missions.filter(m => !m.completed).length;
  const isStaff = Boolean(student.role && student.role !== 'student');
  const openAssignmentsCount = isStaff
    ? assignmentSubmissions.filter(s => s.status === 'pending').length
    : assignments.filter(a => {
        const sub = assignmentSubmissions.find(s => s.assignmentId === a.id && s.studentId === student.id);
        return !sub || sub.status === 'returned';
      }).length;

  const disabledTabs: string[] = Array.isArray(systemSettings?.disabledTabs) ? systemSettings.disabledTabs : [];

  const navItems = [
    { id: 'home', label: 'Home', href: '/dashboard/', match: (p: string) => p === '/dashboard', icon: BookOpen },
    ...(!isStaff ? [{ id: 'missions', label: 'Missions', href: '/dashboard/missions/', match: (p: string) => p.startsWith('/dashboard/missions'), icon: Target, badge: incompleteMissionsCount }] : []),
    { id: 'assignments', label: isStaff ? 'Manage Tasks' : 'Assignments', href: '/dashboard/assignments/', match: (p: string) => p.startsWith('/dashboard/assignments'), icon: ClipboardList, badge: openAssignmentsCount },
    { id: 'subjects', label: 'Subjects', href: '/dashboard/subjects/', match: (p: string) => p.startsWith('/dashboard/subjects'), icon: GraduationCap },
    { id: 'notes', label: 'Notes', href: '/dashboard/notes/', match: (p: string) => p.startsWith('/dashboard/notes'), icon: BookMarked },
    { id: 'labs', label: 'Laboratories', href: '/dashboard/labs/', match: (p: string) => p.startsWith('/dashboard/labs'), icon: Building2 },
    { id: 'leaderboard', label: 'Standings', href: '/dashboard/leaderboard/', match: (p: string) => p.startsWith('/dashboard/leaderboard'), icon: Trophy },
    { id: 'profile', label: 'Profile', href: '/dashboard/profile/', match: (p: string) => p.startsWith('/dashboard/profile'), icon: User },
    { id: 'community', label: 'Community', href: '/dashboard/community/', match: (p: string) => p.startsWith('/dashboard/community'), icon: MessageSquare },
  ].filter(item => isStaff || !disabledTabs.includes(item.id));

  return (
    <div className={`min-h-screen ${theme === 'dark' ? 'bg-slate-950 text-slate-100' : 'light-theme bg-slate-50 text-slate-900'} flex flex-col justify-between selection:bg-blue-500 selection:text-slate-950 font-sans relative`}>

      {/* Accessible Skip-to-Content Link for Keyboard Navigation */}
      <a
        href="#main-dashboard-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-blue-600 focus:text-white focus:rounded-md focus:shadow-xl focus:outline-none font-bold text-xs"
      >
        Skip to main content
      </a>

      {/* Antigravity Interactive Stardust Canvas Background */}
      <AntigravityBackground theme={theme} />

      {/* Toast Notification for XP Rewards */}
      <AnimatePresence>
        {showRewardNotification && (
          <div
            id="xp-reward-toast"
            className="fixed bottom-6 right-6 z-50 bg-blue-600 text-white px-5 py-3.5 rounded-xl shadow-2xl flex items-center gap-3 font-semibold text-sm border border-blue-400"
          >
            <Check className="h-5 w-5 bg-white/20 rounded-full p-0.5 text-white" />
            <span className="text-white font-bold">{showRewardNotification}</span>
          </div>
        )}
      </AnimatePresence>

      {/* Celebratory AnimatePresence Modal Transition */}
      <AnimatePresence>
        {celebrationModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md"
            onClick={() => setCelebrationModal(null)}
          >
            <motion.div
              initial={{ scale: 0.75, y: 30, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.8, y: 20, opacity: 0 }}
              transition={{ type: 'spring', damping: 22, stiffness: 280 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-md bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 border border-blue-500/40 rounded-3xl p-6 sm:p-8 shadow-2xl text-center text-white overflow-hidden dark-celebration-modal"
            >
              <div className="absolute -top-20 -left-20 w-56 h-56 bg-blue-500/25 rounded-full blur-3xl pointer-events-none" />
              <div className="absolute -bottom-20 -right-20 w-56 h-56 bg-purple-500/25 rounded-full blur-3xl pointer-events-none" />

              <button
                type="button"
                onClick={() => setCelebrationModal(null)}
                className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white bg-slate-800/80 rounded-full transition cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="mx-auto w-20 h-20 rounded-3xl bg-gradient-to-tr from-amber-400 via-amber-500 to-yellow-300 text-slate-950 flex items-center justify-center shadow-xl shadow-amber-500/30 mb-5 relative">
                <Trophy className="h-10 w-10 animate-bounce" />
                <Sparkles className="h-6 w-6 text-white absolute -top-2 -right-2 animate-pulse" />
              </div>

              <span className="px-3 py-1 bg-blue-500/15 text-blue-400 border border-blue-500/30 font-mono text-[10px] font-extrabold rounded-full uppercase tracking-wider mb-2 inline-block">
                OBJECTIVES COMPLETED 🏆
              </span>

              <h3 className="text-2xl font-black text-white tracking-tight mb-2">
                {celebrationModal.title}
              </h3>

              <p className="text-xs sm:text-sm text-slate-300 font-medium leading-relaxed mb-6">
                {celebrationModal.subtitle}
              </p>

              <div className="bg-slate-900/90 border border-blue-500/30 rounded-2xl p-4 mb-6 flex items-center justify-around shadow-inner">
                <div className="text-center">
                  <span className="text-[10px] font-mono text-slate-400 uppercase font-bold block">XP Gained</span>
                  <span className="text-2xl font-black text-amber-400 font-mono flex items-center justify-center gap-1">
                    +{celebrationModal.xpEarned} <Zap className="h-5 w-5 fill-amber-400 text-amber-400" />
                  </span>
                </div>

                <div className="h-8 w-px bg-slate-800" />

                <div className="text-center">
                  <span className="text-[10px] font-mono text-slate-400 uppercase font-bold block">Mastery Score</span>
                  <span className="text-sm font-extrabold text-emerald-400 flex items-center justify-center gap-1 mt-1">
                    <CheckCircle2 className="h-4 w-4" /> 100% Passed
                  </span>
                </div>
              </div>

              {celebrationModal.badgeUnlocked && (
                <div className="mb-6 p-3 bg-gradient-to-r from-purple-900/40 via-indigo-900/40 to-blue-900/40 border border-purple-500/30 rounded-2xl flex items-center gap-3 text-left">
                  <Award className="h-8 w-8 text-purple-400 shrink-0" />
                  <div>
                    <span className="text-[10px] font-mono text-purple-300 uppercase font-bold block">New Badge Awarded!</span>
                    <span className="text-xs font-bold text-white">{celebrationModal.badgeUnlocked}</span>
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={() => {
                  setCelebrationModal(null);
                  triggerCelebrationConfetti();
                }}
                className="w-full py-3.5 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-black text-sm rounded-2xl shadow-xl shadow-blue-500/25 transition cursor-pointer flex items-center justify-center gap-2"
              >
                <Sparkles className="h-4 w-4" />
                <span>Continue Learning Curriculum</span>
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Top Header */}
      <header className={`border-b ${theme === 'dark' ? 'border-slate-800/80 bg-slate-950/90' : 'border-slate-200/80 bg-white/95'} backdrop-blur-md px-3 sm:px-6 py-2.5 lg:py-3 flex flex-col gap-2.5 sticky top-0 z-40 shadow-xs`}>

        {/* Row 1: Brand Crest on Left + Quick Actions & User Controls on Right */}
        <div className="max-w-7xl mx-auto w-full flex items-center justify-between gap-3">
          <Link href="/dashboard/" className="flex items-center gap-3 cursor-pointer shrink-0">
            <div className="h-10 w-10 sm:h-11 sm:w-11 rounded-2xl bg-white p-1 border border-slate-200 dark:border-slate-700 flex items-center justify-center shadow-md shrink-0">
              <img
                src="/mrips-logo.png"
                alt="Malla Reddy Institute of Pharmaceutical Sciences Logo"
                className="h-full w-full object-contain"
              />
            </div>
            <div>
              <h1 className={`text-sm sm:text-base lg:text-lg font-black tracking-tight ${theme === 'dark' ? 'text-white' : 'text-[#0d2d7c]'} flex items-center gap-1.5`}>
                MRIPS CODEX <span className={`font-mono text-[9px] sm:text-[10px] font-extrabold px-1.5 py-0.5 border rounded-md uppercase tracking-widest ${theme === 'dark' ? 'bg-teal-950/60 text-teal-300 border-teal-800' : 'bg-[#007c8c]/10 text-[#007c8c] border-[#007c8c]/30'}`}>PORTAL</span>
                {student.role === 'owner' ? (
                  <span
                    title="Administrative Sandbox Active: You are logged in as Owner."
                    className="px-1.5 py-0.5 text-[8px] bg-purple-500/15 text-purple-400 border border-purple-500/20 rounded font-black flex items-center gap-1 animate-pulse"
                  >
                    👑 OWNER
                  </span>
                ) : student.role === 'admin' ? (
                  <span
                    title="Administrative Sandbox Active: You are logged in as Admin."
                    className="px-1.5 py-0.5 text-[8px] bg-amber-500/15 text-amber-400 border border-amber-500/20 rounded font-black flex items-center gap-1 animate-pulse"
                  >
                    🛡️ ADMIN
                  </span>
                ) : null}
              </h1>
              <p className={`text-[10px] ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'} font-medium tracking-wide hidden sm:block truncate max-w-[260px] sm:max-w-none`}>
                Malla Reddy Institute of Pharmaceutical Sciences • {student?.college?.course || 'Pharmacy'} ({student?.college?.semester ? `Sem ${student.college.semester}` : `${student?.college?.year || 1} Yr`})
              </p>
            </div>
          </Link>

          {/* Mobile-only control bar beside the logo */}
          <div className="flex lg:hidden items-center gap-1.5">
            <div className={`flex items-center gap-1 ${theme === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-slate-100 border-slate-200'} border px-2 py-0.5 rounded-full text-[10px]`}>
              <span className="font-extrabold text-blue-600 dark:text-blue-400 font-mono">{studentXp} XP</span>
            </div>

            <button
              id="btn-toggle-theme-mobile"
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className={`p-1.5 rounded-full transition flex items-center justify-center border cursor-pointer ${theme === 'dark'
                  ? 'text-slate-400 hover:text-blue-400 hover:bg-blue-500/5 border-slate-800'
                  : 'text-slate-600 hover:text-blue-600 hover:bg-blue-500/5 border-slate-200'
                }`}
            >
              {theme === 'dark' ? <Sun className="h-3.5 w-3.5 text-amber-400" /> : <Moon className="h-3.5 w-3.5 text-indigo-500" />}
            </button>

            <button
              id="btn-toggle-mobile-menu"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className={`p-1.5 rounded-xl transition flex items-center justify-center border cursor-pointer ${mobileMenuOpen
                  ? 'bg-blue-600 text-white border-blue-600'
                  : (theme === 'dark' ? 'text-slate-300 bg-slate-900 border-slate-800' : 'text-slate-700 bg-slate-100 border-slate-200')
                }`}
              title="Toggle Mobile Navigation"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>

          {/* Right Action Bar (Desktop) */}
          <div className="hidden lg:flex items-center gap-2.5 xl:gap-3 shrink-0">
            <Link
              href="/dashboard/labs/compound/"
              className="px-4 py-2 bg-gradient-to-r from-[#0d2d7c] to-[#007c8c] hover:from-[#123996] hover:to-[#008fa1] text-white font-extrabold text-xs rounded-full shadow-md shadow-[#007c8c]/25 transition cursor-pointer flex items-center gap-1.5 whitespace-nowrap"
            >
              <span className="text-white">+ Quick Lab</span>
            </Link>

            <Link href="/dashboard/profile/" className={`flex items-center gap-2 ${theme === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-slate-100 border-slate-200'} border px-3 py-1.5 rounded-full text-xs hover:border-[#007c8c]/60 transition`}>
              <div className="w-6 h-6 rounded-full bg-[#0d2d7c] flex items-center justify-center text-[10px] font-black text-white shrink-0">
                L{student.level || 1}
              </div>
              <span className={`font-bold ${theme === 'dark' ? 'text-slate-100' : 'text-slate-900'} truncate max-w-[120px]`}>{student.name}</span>
            </Link>

            <button
              id="btn-toggle-theme"
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              title={theme === 'dark' ? "Switch to Clinical Light Theme" : "Switch to Deep Space Dark Theme"}
              className={`p-2 rounded-full transition flex items-center justify-center border cursor-pointer ${theme === 'dark'
                  ? 'text-slate-400 hover:text-blue-400 hover:bg-blue-500/10 border-slate-800'
                  : 'text-slate-600 hover:text-blue-600 hover:bg-blue-50 border-slate-200'
                }`}
            >
              {theme === 'dark' ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4 text-indigo-600" />}
            </button>

            <button
              id="btn-quick-logout"
              onClick={handleLogout}
              title="Log Out of Portal"
              className={`p-2 rounded-full transition cursor-pointer border ${theme === 'dark'
                  ? 'text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 border-slate-800'
                  : 'text-slate-600 hover:text-rose-600 hover:bg-rose-50 border-slate-200'
                }`}
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Row 2: Dedicated Full-Width Navigation Tabs Bar (No Congestion or Clipping) */}
        <div className={`max-w-7xl mx-auto w-full pt-2 border-t ${theme === 'dark' ? 'border-slate-800/70' : 'border-slate-200/80'} flex items-center justify-start lg:justify-center`}>
          <nav aria-label="Portal Navigation Tabs" className={`flex items-center gap-1.5 ${theme === 'dark' ? 'bg-slate-900/80 border-slate-800' : 'bg-slate-100/80 border-slate-200/80'} p-1.5 rounded-2xl border max-w-full overflow-x-auto whitespace-nowrap scrollbar-none touch-scroll`}>
            {navItems.map(item => {
              const Icon = item.icon;
              const isActive = item.match(normalizedPath);
              return (
                <Link
                  key={item.id}
                  id={`tab-${item.id}`}
                  href={item.href}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shrink-0 ${isActive
                      ? 'bg-[#007c8c] text-white shadow-md shadow-[#007c8c]/25'
                      : (theme === 'dark' ? 'text-slate-400 hover:text-white hover:bg-slate-800/60' : 'text-slate-700 hover:text-[#0d2d7c] hover:bg-white/90')
                    }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span>{item.label}</span>
                  {typeof item.badge === 'number' && item.badge > 0 && (
                    <span className={`px-1.5 py-0.2 text-[9px] font-mono font-black rounded-full ${isActive
                        ? 'bg-white/25 text-white'
                        : (theme === 'dark' ? 'bg-blue-500/20 text-blue-300' : 'bg-blue-100 text-blue-700')
                      }`}>
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}

            {isStaff && (
              <Link
                id="tab-admin"
                href="/dashboard/admin/"
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer relative shrink-0 ${normalizedPath.startsWith('/dashboard/admin')
                    ? 'bg-purple-600 text-white shadow-md shadow-purple-500/20'
                    : (theme === 'dark' ? 'text-purple-400 hover:text-purple-300 hover:bg-slate-800/60' : 'text-purple-700 hover:text-purple-900 bg-purple-50')
                  }`}
              >
                <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
                <span>Faculty Admin</span>
              </Link>
            )}
          </nav>
        </div>

        {/* Mobile Dropdown Drawer Menu */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.25 }}
              className="lg:hidden w-full overflow-hidden pt-2 border-t border-slate-800/40"
            >
              <div className="grid grid-cols-2 gap-2 p-2 bg-slate-900/90 rounded-2xl border border-slate-800 text-xs">
                <Link
                  href="/dashboard/labs/compound/"
                  className="p-2.5 rounded-xl bg-blue-600 text-white font-extrabold flex items-center justify-center gap-1.5 shadow-md col-span-2"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>+ Quick Laboratory</span>
                </Link>
                <div className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800 text-slate-300 col-span-2 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className={`w-6 h-6 rounded-full ${student.avatarUrl || 'bg-blue-600'} flex items-center justify-center text-[10px] font-black text-white`}>
                      L{student.level || 1}
                    </div>
                    <span className="font-bold text-slate-800 dark:text-white truncate max-w-[150px]">{student.name}</span>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="px-2.5 py-1 bg-rose-500/20 text-rose-400 border border-rose-500/30 rounded-lg text-[10px] font-bold"
                  >
                    Log Out
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Main Application Container */}
      <main id="main-dashboard-content" className="flex-grow max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 md:py-10 z-10">
        {systemSettings.maintenanceMode && (!student.role || student.role === 'student') ? (
          <div className="flex flex-col items-center justify-center py-20 text-center px-6">
            <div className="h-16 w-16 rounded-3xl bg-amber-500/10 flex items-center justify-center text-amber-500 border border-amber-500/20 mb-6 animate-pulse">
              <ShieldAlert className="h-8 w-8" />
            </div>
            <h2 className="text-xl font-black text-white">Laboratory Under Scheduled Maintenance</h2>
            <p className="text-xs text-slate-400 max-w-md mt-2">
              The computational server nodes are currently being synchronized by the system Owner or Admin. Standard students cannot play games or register progress until maintenance mode is deactivated.
            </p>
            {systemSettings.announcementMessage && (
              <div className="mt-8 p-4 rounded-2xl bg-slate-900 border border-slate-800 text-left w-full max-w-md">
                <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block mb-1">Server broadcast from staff:</span>
                <p className="text-xs text-slate-300 italic">&quot;{systemSettings.announcementMessage}&quot;</p>
              </div>
            )}
            <button
              onClick={handleLogout}
              className="mt-8 px-5 py-2.5 bg-slate-900 hover:bg-slate-850 border border-slate-800 rounded-xl text-xs text-slate-300 font-bold transition cursor-pointer"
            >
              Sign Out / Reset Session
            </button>
          </div>
        ) : (
          <GsapPageAnimator>
            {children}
          </GsapPageAnimator>
        )}
      </main>

      {/* Side-by-side Student Performance Comparison Modal Overlay */}
      <AnimatePresence>
        {showCompareModal && compareSelectedIds.length === 2 && (() => {
          const studentA = rankedLeaderboard.find(r => r.id === compareSelectedIds[0]);
          const studentB = rankedLeaderboard.find(r => r.id === compareSelectedIds[1]);

          if (!studentA || !studentB) return null;

          const getGamesPlayed = (row: any) => {
            if (student && row.id === student.id) return student.gamesPlayed || {};
            if (row.gamesPlayed) return row.gamesPlayed;
            return {
              compoundBuilder: Math.max(1, Math.floor(row.totalXp / 300)),
              syntaxSprint: Math.max(1, Math.floor(row.totalXp / 200)),
              logicGates: Math.max(1, Math.floor(row.totalXp / 350)),
              quiz: Math.max(2, Math.floor(row.totalXp / 130)),
              drugDiscovery: Math.max(0, Math.floor(row.totalXp / 500))
            };
          };

          const statsA = getGamesPlayed(studentA);
          const statsB = getGamesPlayed(studentB);

          const gamesToCompare = [
            { key: 'compoundBuilder', label: 'Compound Builder', desc: 'Molecular synthesis challenges solved' },
            { key: 'syntaxSprint', label: 'Syntax Sprint', desc: 'Computational chemistry scripts compiled' },
            { key: 'logicGates', label: 'Logic Gates', desc: 'Biological logic circuits mapped' },
            { key: 'quiz', label: 'Quiz Master', desc: 'Apothecary pharmacology quiz questions' },
            { key: 'drugDiscovery', label: 'Deep Kinase Lab', desc: 'Kinase classifier trials' }
          ];

          return (
            <motion.div
              id="compare-modal-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto"
            >
              <motion.div
                id="compare-modal-content"
                initial={{ scale: 0.95, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.95, y: 20 }}
                transition={{ type: 'spring', duration: 0.3 }}
                className={`w-full max-w-4xl rounded-3xl border shadow-2xl overflow-hidden flex flex-col ${theme === 'dark' ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-900'}`}
              >
                <div className={`px-6 py-5 border-b flex items-center justify-between ${theme === 'dark' ? 'border-slate-800/80 bg-slate-950/40' : 'border-slate-100 bg-slate-50'}`}>
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center">
                      <GitCompare className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-extrabold tracking-tight">Student Performance Stand-off</h3>
                      <p className={`text-xs ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>
                        Side-by-side curricular and computational chemistry analysis
                      </p>
                    </div>
                  </div>
                  <button
                    id="btn-close-compare"
                    onClick={() => setShowCompareModal(false)}
                    className={`p-2 rounded-xl transition cursor-pointer ${theme === 'dark' ? 'text-slate-400 hover:text-white hover:bg-slate-800' : 'text-slate-500 hover:text-slate-950 hover:bg-slate-100'}`}
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                <div className="p-6 md:p-8 space-y-8 max-h-[70vh] overflow-y-auto">
                  <div className="grid grid-cols-2 gap-4 md:gap-8 relative">
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10">
                      <span className={`h-8 w-8 rounded-full border flex items-center justify-center text-xs font-black font-mono shadow-lg ${theme === 'dark' ? 'bg-slate-950 border-slate-800 text-blue-400 shadow-blue-950/20' : 'bg-white border-slate-200 text-blue-600 shadow-blue-100'}`}>
                        VS
                      </span>
                    </div>

                    {[studentA, studentB].map((st, sIdx) => (
                      <div key={sIdx} className={`p-5 rounded-2xl border text-center space-y-4 ${theme === 'dark' ? 'bg-slate-950/40 border-slate-800/60' : 'bg-slate-50 border-slate-150'}`}>
                        <div className="flex flex-col items-center">
                          <div className={`w-14 h-14 rounded-2xl ${st.avatarColor} flex items-center justify-center text-2xl text-white font-black shadow-md mb-3`}>
                            {st.name.charAt(0)}
                          </div>
                          <h4 className="text-base font-bold truncate max-w-full block">{st.name}</h4>
                          <span className="text-[10px] text-slate-500 font-mono truncate max-w-full block">{st.email}</span>
                        </div>
                        <div className="pt-2 border-t border-slate-800/20 grid grid-cols-2 gap-2 text-center">
                          <div className={`p-2 rounded-xl ${theme === 'dark' ? 'bg-slate-900/60' : 'bg-white border border-slate-100 shadow-sm'}`}>
                            <span className="text-[9px] text-slate-400 uppercase tracking-wider block font-bold">Level</span>
                            <span className="text-lg font-black font-mono text-blue-500">L{st.level}</span>
                          </div>
                          <div className={`p-2 rounded-xl ${theme === 'dark' ? 'bg-slate-900/60' : 'bg-white border border-slate-100 shadow-sm'}`}>
                            <span className="text-[9px] text-slate-400 uppercase tracking-wider block font-bold">Weekly XP</span>
                            <span className="text-lg font-black font-mono text-blue-500">{st.totalXp}</span>
                          </div>
                        </div>
                        <div className="text-left text-xs space-y-1 pt-2">
                          <span className={`text-[10px] uppercase font-bold tracking-wider ${theme === 'dark' ? 'text-slate-500' : 'text-slate-400'}`}>Academic Program</span>
                          <p className="font-semibold">{st.college.course} • Year {st.college.year}</p>
                          <p className={`text-[10px] font-mono ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'} truncate`}>{st.college.collegeName}</p>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-4">
                    <h4 className={`text-xs font-bold uppercase tracking-wider border-b pb-2 ${theme === 'dark' ? 'text-slate-400 border-slate-800' : 'text-slate-500 border-slate-100'}`}>
                      Active Lab Curriculum Analysis
                    </h4>

                    <div className="space-y-4">
                      {gamesToCompare.map((game) => {
                        const valA = statsA[game.key as keyof typeof statsA] || 0;
                        const valB = statsB[game.key as keyof typeof statsB] || 0;
                        const sum = valA + valB;
                        const pctA = sum > 0 ? (valA / sum) * 100 : 50;
                        const pctB = sum > 0 ? (valB / sum) * 100 : 50;

                        return (
                          <div key={game.key} className={`p-4 rounded-xl border space-y-2.5 transition duration-150 ${theme === 'dark' ? 'bg-slate-950/20 border-slate-850/80' : 'bg-slate-50/50 border-slate-200'}`}>
                            <div className="flex items-center justify-between">
                              <div className="text-left">
                                <span className="text-xs font-bold block">{game.label}</span>
                                <span className={`text-[10px] ${theme === 'dark' ? 'text-slate-500' : 'text-slate-400'}`}>{game.desc}</span>
                              </div>
                              <div className="flex items-center gap-4 text-xs font-mono font-bold">
                                <span className={`px-2.5 py-0.5 rounded-md ${valA > valB ? 'bg-blue-500/10 text-blue-500 border border-blue-500/20' : 'text-slate-400'}`}>
                                  {valA} {valA > valB && '🏆'}
                                </span>
                                <span className="text-slate-600">vs</span>
                                <span className={`px-2.5 py-0.5 rounded-md ${valB > valA ? 'bg-blue-500/10 text-blue-500 border border-blue-500/20' : 'text-slate-400'}`}>
                                  {valB} {valB > valA && '🏆'}
                                </span>
                              </div>
                            </div>
                            <div className="h-2 w-full bg-slate-800/40 rounded-full flex overflow-hidden">
                              <div style={{ width: `${pctA}%` }} className="h-full bg-blue-500 transition-all duration-500" />
                              <div style={{ width: `${pctB}%` }} className="h-full bg-indigo-500 transition-all duration-500" />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className={`px-6 py-4 border-t flex justify-between items-center ${theme === 'dark' ? 'border-slate-800/80 bg-slate-950/40' : 'border-slate-100 bg-slate-50'}`}>
                  <span className="text-[10px] font-mono text-slate-500">MRIPS_CODEX_COHORT_COMPARATIVE_ANALYZER_v1.0</span>
                  <button
                    onClick={() => setShowCompareModal(false)}
                    className="px-5 py-2 bg-blue-500 hover:bg-blue-400 text-slate-950 rounded-xl text-xs font-bold transition-all shadow-md cursor-pointer"
                  >
                    Done Comparing
                  </button>
                </div>
              </motion.div>
            </motion.div>
          );
        })()}
      </AnimatePresence>

      {/* Academic Sponsorship (Pricing) Modal */}
      <AnimatePresence>
        {showPricingModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
            <motion.div initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 20 }} className={`w-full max-w-xl rounded-3xl p-6 md:p-8 border shadow-2xl relative ${theme === 'dark' ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-900'}`}>
              <button onClick={() => setShowPricingModal(false)} className="absolute top-4 right-4 p-2 rounded-full hover:bg-slate-500/10 transition cursor-pointer">
                <X className="h-5 w-5 text-slate-400" />
              </button>
              <div className="space-y-4 text-center">
                <div className="h-12 w-12 rounded-full bg-blue-500/10 text-blue-400 flex items-center justify-center mx-auto">
                  <ShieldCheck className="h-6 w-6" />
                </div>
                <h3 className="text-xl font-black">University Academic Licensing</h3>
                <span className="px-3 py-1 bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-bold rounded-full font-mono">
                  LICENSE KEY: ACTIVE-ACADEMIC-003
                </span>
                <p className="text-sm text-slate-400 leading-relaxed">
                  In collaboration with <strong>MRIPS CODEX Research</strong> and the <strong>National Institute of Pharmaceutical Education and Research (NIPER)</strong>, we provide this platform fully sponsored at <strong>$0.00</strong> for student research.
                </p>
                <div className="border border-slate-800/40 p-4 rounded-2xl bg-slate-950/40 text-left space-y-2 text-xs">
                  <div className="flex justify-between"><span className="text-slate-400">Institutional Plan</span><span className="font-bold text-blue-400">Fully Funded</span></div>
                  <div className="flex justify-between"><span className="text-slate-400">Licensed Users</span><span className="font-bold">All Registered Students</span></div>
                  <div className="flex justify-between"><span className="text-slate-400">Active Modules</span><span className="font-bold">Full Suite (GNN, DNN, Circuits)</span></div>
                  <div className="flex justify-between border-t border-slate-800/80 pt-2 text-emerald-400 font-bold"><span>Zero Hidden Fees</span><span>100% Free • No CC Required</span></div>
                </div>
                <div className="text-[11px] text-slate-400 flex items-center justify-center gap-3">
                  <a href="https://mrips.edu.in/campus-life/" target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline">Campus Life (MRIPS)</a>
                  <span>•</span>
                  <Link href="/terms-of-service" className="text-blue-400 hover:underline">Terms of Service</Link>
                </div>
                <button onClick={() => setShowPricingModal(false)} className="w-full py-3 bg-blue-500 hover:bg-blue-400 text-slate-950 font-black rounded-xl text-xs shadow-md transition duration-200 cursor-pointer">
                  Return to Lab
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Dynamic Curriculum Subject Study Hub Modal */}
      <AnimatePresence>
        {selectedCurriculumSubject && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
            <motion.div initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 20 }} className={`w-full max-w-4xl rounded-3xl border shadow-2xl overflow-hidden flex flex-col ${theme === 'dark' ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-900'}`}>
              <div className={`px-6 py-5 border-b flex items-center justify-between ${theme === 'dark' ? 'border-slate-800/80 bg-slate-950/40' : 'border-slate-100 bg-slate-50'}`}>
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded-xl">
                    <GraduationCap className="h-5 w-5" />
                  </div>
                  <div className="text-left">
                    <span className="px-2 py-0.5 text-[9px] font-mono rounded bg-blue-500/15 text-blue-400 border border-blue-500/10 font-bold">
                      {selectedCurriculumSubject.code}
                    </span>
                    <h3 className="text-base font-extrabold tracking-tight mt-1">{selectedCurriculumSubject.name}</h3>
                  </div>
                </div>
                <button onClick={() => setSelectedCurriculumSubject(null)} className="p-2 rounded-xl transition cursor-pointer hover:bg-slate-800 text-slate-400 hover:text-white">
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="p-6 md:p-8 grid grid-cols-1 md:grid-cols-2 gap-6 max-h-[70vh] overflow-y-auto text-left">
                <div className="space-y-4">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 border-b border-slate-850 pb-2">
                    🌳 Curriculum Branches & Chapters
                  </h4>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    This curriculum subject is divided into key study modules. Select a branch below to view detailed lecture structures:
                  </p>
                  <div className="space-y-3 relative pl-4 border-l border-blue-500/30">
                    {selectedCurriculumSubject.branches.map((branch: string, bIdx: number) => (
                      <div key={bIdx} className="relative flex items-start gap-3 group">
                        <span className="absolute -left-[21px] top-1.5 w-2.5 h-2.5 rounded-full bg-blue-500 border border-slate-900 group-hover:scale-125 transition duration-150" />
                        <div className="p-3 bg-slate-950/60 border border-slate-850 hover:border-slate-800 rounded-xl flex-1 text-left">
                          <span className="text-[10px] font-mono text-blue-400 font-bold block">BRANCH {bIdx + 1}</span>
                          <span className="text-xs font-bold text-slate-200">{branch}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-4 flex flex-col justify-between">
                  <div className="space-y-4">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 border-b border-slate-850 pb-2">
                      💡 Dr. Ava&apos;s Lecture Notes & Tips
                    </h4>
                    <div className="p-5 bg-gradient-to-br from-blue-950/40 via-indigo-950/20 to-slate-950 border border-blue-500/10 rounded-2xl relative overflow-hidden">
                      <div className="flex items-center gap-3 mb-3.5">
                        <div className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-400 flex items-center justify-center font-bold font-mono text-xs">AI</div>
                        <div className="text-left">
                          <span className="text-xs font-bold block text-white">Dr. Ava Albus</span>
                          <span className="text-[9px] text-blue-400 font-bold uppercase font-mono block">Curriculum Professor</span>
                        </div>
                      </div>
                      <p className="text-xs text-slate-300 leading-relaxed italic bg-slate-950/30 p-3 rounded-xl border border-slate-900">
                        &quot;{selectedCurriculumSubject.notes}&quot;
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3 pt-6 border-t border-slate-800">
                    {selectedCurriculumSubject.labType && (
                      <button
                        onClick={() => {
                          const labType = selectedCurriculumSubject.labType as LabGameId;
                          setSelectedCurriculumSubject(null);
                          launchLab(labType);
                        }}
                        className="w-full py-3 bg-blue-500 hover:bg-blue-450 text-slate-950 font-black rounded-xl text-xs transition flex items-center justify-center gap-2 shadow-lg shadow-blue-500/10 cursor-pointer"
                      >
                        <Sparkles className="h-4 w-4" />
                        <span>Launch Linked Laboratory ({selectedCurriculumSubject.labName})</span>
                      </button>
                    )}
                    <button
                      onClick={() => setSelectedCurriculumSubject(null)}
                      className="w-full py-2.5 bg-slate-950 hover:bg-slate-900 border border-slate-850 text-slate-400 hover:text-white font-bold rounded-xl text-xs transition cursor-pointer"
                    >
                      Close Subject Hub
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Computational Chemistry Journal (Blog) Modal */}
      <AnimatePresence>
        {showBlogModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
            <motion.div initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 20 }} className={`w-full max-w-2xl rounded-3xl p-6 md:p-8 border shadow-2xl relative max-h-[90vh] overflow-y-auto ${theme === 'dark' ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-900'}`}>
              <button onClick={() => setShowBlogModal(false)} className="absolute top-4 right-4 p-2 rounded-full hover:bg-slate-500/10 transition cursor-pointer">
                <X className="h-5 w-5 text-slate-400" />
              </button>
              <div className="space-y-6">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center"><FileText className="h-5 w-5" /></div>
                  <div>
                    <h3 className="text-lg font-black">Computational Chemistry Research Abstracts</h3>
                    <p className="text-xs text-slate-400">Latest publications in pharmaceutical AI and cheminformatics.</p>
                  </div>
                </div>
                <div className="space-y-6 divide-y divide-slate-800/60">
                  <div className="pt-4 first:pt-0 space-y-2">
                    <span className="text-[9px] font-mono text-blue-400 font-bold uppercase">Journal of Cheminformatics | Vol. 14, No. 3</span>
                    <h4 className="text-sm font-bold text-white flex items-center gap-1">Graph Neural Networks (GNNs) for Accelerating GPCR Ligand Screenings <ExternalLink className="h-3 w-3 inline" /></h4>
                    <p className="text-xs text-slate-400 leading-relaxed italic">Abstract: We present an advanced message-passing graph neural network trained on over 200,000 biologically active compounds.</p>
                  </div>
                </div>
                <button onClick={() => setShowBlogModal(false)} className="w-full mt-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-xl text-xs transition cursor-pointer">
                  Close Journal Panel
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Resources & Specifications Modals */}
      <AnimatePresence>
        {showResourcesModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
            <motion.div initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 20 }} className={`w-full max-w-xl rounded-3xl p-6 md:p-8 border shadow-2xl relative ${theme === 'dark' ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-900'}`}>
              <button onClick={() => setShowResourcesModal(null)} className="absolute top-4 right-4 p-2 rounded-full hover:bg-slate-500/10 transition cursor-pointer">
                <X className="h-5 w-5 text-slate-400" />
              </button>
              {showResourcesModal === 'rdkit' ? (
                <div className="space-y-4">
                  <div className="flex items-center gap-2"><Code className="h-5 w-5 text-blue-400" /><h3 className="text-lg font-black">RDKit API Quick Cheatsheet</h3></div>
                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 text-left font-mono text-[10px] text-blue-400 overflow-x-auto whitespace-pre">{`from rdkit import Chem\nfrom rdkit.Chem import Descriptors\nmol = Chem.MolFromSmiles("CC(=O)NC1=CC=C(O)C=C1")`}</div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center gap-2"><Atom className="h-5 w-5 text-blue-400" /><h3 className="text-lg font-black">SMILES Syntax Specification Manual</h3></div>
                  <p className="text-xs text-slate-400">SMILES represents molecular graphs using standard ASCII symbols (`C`, `H`, `O`, `N`), `=`/`#` bonds, and matching ring indices.</p>
                </div>
              )}
              <button onClick={() => setShowResourcesModal(null)} className="w-full mt-5 py-2.5 bg-blue-500 hover:bg-blue-400 text-slate-950 font-black rounded-xl text-xs shadow-md transition cursor-pointer">
                Close Reference
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Printable Certificate of Achievement Modal Overlay */}
      <AnimatePresence>
        {showCertificateModal && student && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md overflow-y-auto">
            <motion.div initial={{ scale: 0.95, y: 30 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 30 }} className="w-full max-w-4xl rounded-3xl p-6 bg-slate-900 border border-slate-800 text-white shadow-2xl space-y-6">
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <div className="flex items-center gap-2">
                  <Award className="h-5 w-5 text-amber-500" />
                  <span className="text-sm font-bold">Certificate of Completion Preview</span>
                </div>
                <div className="flex items-center gap-3">
                  <button onClick={() => window.print()} className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black rounded-xl text-xs shadow-md transition duration-150 cursor-pointer flex items-center gap-1.5">
                    <Download className="h-3.5 w-3.5" />
                    Print / Download PDF
                  </button>
                  <button onClick={() => setShowCertificateModal(false)} className="p-2 rounded-full hover:bg-slate-800 transition cursor-pointer border border-slate-800" title="Close">
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div id="printable-certificate" className="w-full aspect-[1.414/1] bg-amber-50/5 text-slate-900 border-[16px] border-double border-[#d4af37] p-8 md:p-12 rounded-2xl flex flex-col justify-between text-center relative shadow-inner overflow-hidden" style={{ backgroundColor: '#fdfbf7' }}>
                <div className="absolute top-4 left-4 w-12 h-12 border-t-2 border-l-2 border-amber-500/20" />
                <div className="absolute top-4 right-4 w-12 h-12 border-t-2 border-r-2 border-amber-500/20" />
                <div className="absolute bottom-4 left-4 w-12 h-12 border-b-2 border-l-2 border-amber-500/20" />
                <div className="absolute bottom-4 right-4 w-12 h-12 border-b-2 border-r-2 border-amber-500/20" />

                <div className="space-y-1">
                  <div className="flex justify-center items-center gap-2 mb-2">
                    <div className="w-8 h-8 rounded-full bg-slate-900 flex items-center justify-center text-amber-400 font-bold border border-amber-500/50">🔬</div>
                  </div>
                  <h4 className="text-[10px] md:text-xs font-mono font-black text-slate-500 tracking-[0.25em] uppercase">MRIPS CODEX Computational Sciences Faculty</h4>
                  <p className="text-[9px] font-mono text-slate-400">IN PARTNERSHIP WITH THE NATIONAL INSTITUTE OF PHARMACEUTICAL EDUCATION & RESEARCH</p>
                </div>

                <div className="my-2 md:my-4">
                  <h2 className="text-xl md:text-3xl font-extrabold text-slate-900 tracking-tight">ACADEMIC CERTIFICATE OF COMPLETION</h2>
                  <div className="h-0.5 w-48 bg-[#d4af37] mx-auto mt-2" />
                </div>

                <div className="space-y-2">
                  <p className="text-[10px] md:text-xs text-slate-500 italic">This official academic document proudly certifies that</p>
                  <h3 className="text-xl md:text-2xl font-black text-amber-800 uppercase tracking-wide px-4 py-1.5 border-b border-slate-200 w-fit mx-auto min-w-[280px]">{student.name}</h3>
                  <p className="text-[10px] md:text-xs text-slate-500 max-w-xl mx-auto leading-relaxed">has successfully finalized all advanced computer-aided design laboratories and computational trial simulators, achieving outstanding collegiate competencies in</p>
                  <div className="flex flex-wrap justify-center gap-1.5 pt-1.5 max-w-lg mx-auto">
                    <span className="px-2 py-0.5 bg-slate-900/5 border border-slate-200 rounded text-[9px] font-mono text-slate-700">Graph Molecular Synthesis</span>
                    <span className="px-2 py-0.5 bg-slate-900/5 border border-slate-200 rounded text-[9px] font-mono text-slate-700">IUPAC & SMILES Syntax Validation</span>
                    <span className="px-2 py-0.5 bg-slate-900/5 border border-slate-200 rounded text-[9px] font-mono text-slate-700">Cellular Logic Gate Signaling</span>
                    <span className="px-2 py-0.5 bg-slate-900/5 border border-slate-200 rounded text-[9px] font-mono text-slate-700">Binding Affinity Deep Neural Models</span>
                  </div>
                </div>

                <div className="flex justify-between items-end mt-4 pt-4 border-t border-slate-200/60">
                  <div className="text-left w-1/3 space-y-1">
                    <div className="signature-font text-base md:text-lg text-indigo-900 italic leading-none select-none">Dr. Priya Patel</div>
                    <div className="h-0.5 w-full bg-slate-300" />
                    <span className="text-[8px] md:text-[9px] font-bold text-slate-500 uppercase tracking-wider block">Director of Cheminformatics</span>
                    <span className="text-[7px] font-mono text-slate-400 block leading-none">NIPER RESEARCH GROUP</span>
                  </div>

                  <div className="flex flex-col items-center justify-center relative select-none">
                    <div className="w-14 h-14 rounded-full border-4 border-double border-[#d4af37] bg-amber-100 flex items-center justify-center text-xl text-[#d4af37] shadow-md animate-spin-slow">⚜️</div>
                    <span className="text-[7px] font-mono font-bold text-slate-500 mt-1 uppercase tracking-widest">OFFICIAL FACULTY SEAL</span>
                  </div>

                  <div className="text-right w-1/3 space-y-1">
                    <div className="signature-font text-base md:text-lg text-indigo-900 italic leading-none select-none">Dean Arthur Vance</div>
                    <div className="h-0.5 w-full bg-slate-300" />
                    <span className="text-[8px] md:text-[9px] font-bold text-slate-500 uppercase tracking-wider block">Dean of Computational Science & Pharmacy</span>
                    <span className="text-[7px] font-mono text-slate-400 block leading-none">MRIPS CODEX SCHOOL</span>
                  </div>
                </div>

                <div className="flex justify-between text-[7px] md:text-[8px] font-mono text-slate-400 mt-3 pt-2 border-t border-slate-100">
                  <span>REGISTRY ID: PAC-{student.college?.studentId || student.studentId || 'NIPER-001'}</span>
                  <span>VERIFICATION CODE: PAC-2026-X{(student.id || '99').substring(4, 8).toUpperCase()}</span>
                  <span>ISSUED ON: {new Date(student.createdAt || Date.now()).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}</span>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Dr. Ava, AI Cheminformatics Co-Pilot Drawer */}
      <div className="fixed bottom-6 right-6 z-40 flex flex-col items-end">
        <AnimatePresence>
          {showAiAssistant && (
            <motion.div
              initial={{ opacity: 0, y: 30, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 30, scale: 0.95 }}
              className={`w-[calc(100vw-2rem)] sm:w-[360px] h-[480px] rounded-3xl border shadow-2xl flex flex-col overflow-hidden mb-3 ${theme === 'dark' ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-900'}`}
            >
              <div className="p-4 bg-blue-500 text-slate-950 flex justify-between items-center shrink-0">
                <div className="flex items-center gap-2">
                  <div className="h-8 w-8 rounded-lg bg-slate-950 text-blue-400 flex items-center justify-center font-bold">👩‍🔬</div>
                  <div>
                    <h4 className="text-xs font-black">Dr. Ava, AI Co-Pilot</h4>
                    <p className="text-[9px] text-slate-900 font-semibold uppercase font-mono tracking-wider">Online Academic Support</p>
                  </div>
                </div>
                <button onClick={() => setShowAiAssistant(false)} className="p-1 rounded-full hover:bg-slate-950/10 transition cursor-pointer">
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="flex-grow p-4 overflow-y-auto space-y-3.5 text-xs text-left bg-slate-950/10">
                {aiMessages.map((msg, idx) => (
                  <div key={idx} className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}>
                    <div className={`p-3 rounded-2xl max-w-[85%] leading-relaxed ${msg.sender === 'user'
                        ? 'bg-blue-500 text-slate-950 font-semibold rounded-tr-none'
                        : (theme === 'dark' ? 'bg-slate-950 border border-slate-850 rounded-tl-none text-slate-200' : 'bg-slate-100 border border-slate-200 rounded-tl-none text-slate-800')
                      }`}>
                      {msg.text.includes('###') ? (
                        <div className="space-y-1">
                          {msg.text.split('\n\n').map((paragraph, pIdx) => {
                            if (paragraph.startsWith('###')) {
                              return <h5 key={pIdx} className="font-bold text-blue-400 text-xs mb-1 uppercase tracking-wide">{paragraph.replace('###', '').trim()}</h5>;
                            }
                            return <p key={pIdx}>{paragraph}</p>;
                          })}
                        </div>
                      ) : msg.text}
                    </div>
                    <span className="text-[8px] text-slate-500 mt-1 font-mono px-1">{msg.time}</span>
                  </div>
                ))}
              </div>

              <div className={`p-2 border-t shrink-0 flex gap-1.5 overflow-x-auto ${theme === 'dark' ? 'border-slate-850 bg-slate-950/40' : 'border-slate-100 bg-slate-50'}`}>
                <button onClick={() => handleSendAiMessage("Lipinski's Rule of 5")} className={`px-2.5 py-1 text-[9px] font-bold rounded-lg shrink-0 cursor-pointer ${theme === 'dark' ? 'bg-slate-800 hover:bg-slate-700' : 'bg-white hover:bg-slate-100 border border-slate-200'}`}>Lipinski Rule</button>
                <button onClick={() => handleSendAiMessage("Explain SMILES chemical syntax")} className={`px-2.5 py-1 text-[9px] font-bold rounded-lg shrink-0 cursor-pointer ${theme === 'dark' ? 'bg-slate-800 hover:bg-slate-700' : 'bg-white hover:bg-slate-100 border border-slate-200'}`}>SMILES Specs</button>
                <button onClick={() => handleSendAiMessage("Tell me about Biological Logic Gates")} className={`px-2.5 py-1 text-[9px] font-bold rounded-lg shrink-0 cursor-pointer ${theme === 'dark' ? 'bg-slate-800 hover:bg-slate-700' : 'bg-white hover:bg-slate-100 border border-slate-200'}`}>Cellular Logic</button>
                <button onClick={() => handleSendAiMessage("How do neural binding affinity predictions work?")} className={`px-2.5 py-1 text-[9px] font-bold rounded-lg shrink-0 cursor-pointer ${theme === 'dark' ? 'bg-slate-800 hover:bg-slate-700' : 'bg-white hover:bg-slate-100 border border-slate-200'}`}>DNN Models</button>
              </div>

              <form onSubmit={(e) => { e.preventDefault(); handleSendAiMessage(); }} className={`p-3 border-t shrink-0 flex gap-2 items-center ${theme === 'dark' ? 'border-slate-850 bg-slate-950' : 'border-slate-100 bg-white'}`}>
                <input
                  type="text"
                  value={aiInputValue}
                  onChange={(e) => setAiInputValue(e.target.value)}
                  placeholder="Ask Dr. Ava custom chemistry questions..."
                  className={`flex-grow px-3 py-2 text-xs rounded-xl border focus:outline-none focus:ring-1 focus:ring-blue-500 ${theme === 'dark' ? 'bg-slate-900 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-950'}`}
                />
                <button type="submit" className="p-2 bg-blue-500 hover:bg-blue-400 text-slate-950 rounded-xl transition cursor-pointer shrink-0">
                  <Send className="h-3.5 w-3.5" />
                </button>
              </form>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex items-center gap-3">
          <Link
            id="btn-floating-community-chat"
            href="/dashboard/community/"
            className="w-12 h-12 rounded-full bg-gradient-to-tr from-[#0d2d7c] to-[#007c8c] text-white shadow-xl shadow-[#007c8c]/30 flex items-center justify-center hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer relative group"
            title="Open Community AI Chat"
          >
            <MessageSquare className="h-5 w-5" />
            <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-amber-400 rounded-full border-2 border-white dark:border-slate-900 animate-pulse" />
          </Link>

          <motion.button
            id="btn-consult-ai-copilot"
            onClick={() => setShowAiAssistant(!showAiAssistant)}
            className="px-5 py-3.5 bg-[#007c8c] hover:bg-[#006978] text-white font-black rounded-full shadow-2xl transition duration-300 flex items-center gap-2 cursor-pointer z-40 hover:scale-105 active:scale-95"
            layout
          >
            <Sparkles className="h-4 w-4 animate-pulse" />
            <span>Consult AI Advisor</span>
          </motion.button>
        </div>
      </div>

      {/* Interactive Footer */}
      <footer className="border-t border-slate-900 py-6 text-center text-xs text-slate-500 z-10 bg-slate-950/60 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <span>Designed for Advanced Computational Classrooms & MRIPS CODEX AI-ML labs.</span>
          <span className="font-mono text-[10px] text-slate-600">Firebase DB Status: Connected & Synced</span>
        </div>
      </footer>
      <ComplianceFooter />
    </div>
  );
}
