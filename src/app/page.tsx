"use client";
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Atom, BookOpen, ChevronDown, ChevronRight, Code, Cpu, LogIn, LogOut, Moon, Network, Sparkles, Sun
} from 'lucide-react';
import dynamic from 'next/dynamic';
import { useApp } from '../providers/AppProvider';
import { CursorAnimation } from '../components/CursorAnimation';
import { AntigravityBackground } from '../components/AntigravityBackground';
import { GsapPageAnimator } from '../components/GsapPageAnimator';
import { ComplianceFooter } from '../components/ComplianceFooter';

const ThreeDStudioShowcase = dynamic(
  () => import('../components/ThreeDStudioShowcase').then((mod) => mod.ThreeDStudioShowcase),
  { ssr: false }
);

export default function LandingPage() {
  const router = useRouter();
  const { student, theme, setTheme, logout } = useApp();
  const isDark = theme === 'dark';
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [showLabsDrawer, setShowLabsDrawer] = useState(false);

  // If already logged in, they can go to dashboard
  useEffect(() => {
    if (student) {
      router.push('/dashboard');
    }
  }, [student, router]);

  return (
    <div id="login-container" className={isDark ? 'bg-slate-950 text-slate-100 dark' : 'light-theme bg-slate-50 text-slate-900'}>
      {/* Accessible Skip-to-Content Link for Keyboard Navigation */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-blue-600 focus:text-white focus:rounded-md focus:shadow-xl focus:outline-none font-bold text-xs"
      >
        Skip to main content
      </a>

      {/* Cursor Animation */}
      <CursorAnimation />

      {/* Antigravity Interactive Stardust Canvas Background */}
      <AntigravityBackground theme={theme} />

      {/* Top Navbar */}
      <header role="banner" className={`${theme === 'dark' ? 'border-slate-900/80 bg-slate-950/60' : 'border-slate-200/80 bg-white/60'} backdrop-blur-md px-6 py-4 flex items-center justify-between z-40 relative`}>
        {/* Left Brand Logo */}
        <div className="flex items-center gap-2.5 cursor-pointer focus-visible:ring-2 focus-visible:ring-blue-500 rounded p-1" onClick={() => router.push('/')} tabIndex={0} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') router.push('/'); }}>
          <img src="/mrips-logo.png" alt="MRIPS CODEX official institution crest and emblem" className="h-9 w-9 object-contain drop-shadow-md" width={36} height={36} />
          <div className="flex items-baseline gap-1.5">
            <span className={`text-base font-extrabold tracking-tight ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
              MRIPS CODEX
            </span>
          </div>
        </div>

        {/* Center Interactive Menu Links */}
        <nav className="hidden lg:flex items-center gap-8 relative z-50">
          {/* Products Menu */}
          <div
            className="relative py-2"
            onMouseEnter={() => setActiveDropdown('products')}
            onMouseLeave={() => setActiveDropdown(null)}
          >
            <button className={`text-xs font-semibold flex items-center gap-1 transition cursor-pointer ${theme === 'dark' ? 'text-slate-300 hover:text-white' : 'text-slate-600 hover:text-slate-950'}`}>
              Products <ChevronDown className="h-3 w-3 text-slate-400" />
            </button>
            <AnimatePresence>
              {activeDropdown === 'products' && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  transition={{ duration: 0.2 }}
                  className={`absolute top-full left-1/2 -translate-x-1/2 mt-1 w-56 p-2 rounded-xl shadow-xl border z-50 ${theme === 'dark' ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-850'}`}
                >
                  <div className="p-1 space-y-1">
                    <h4 className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1 px-2">Simulators</h4>
                    <div onClick={() => router.push('/login')} className={`p-2 rounded-lg text-[11px] font-medium transition cursor-pointer ${theme === 'dark' ? 'hover:bg-slate-800' : 'hover:bg-slate-50'}`}>Compound GNN Builder</div>
                    <div onClick={() => router.push('/login')} className={`p-2 rounded-lg text-[11px] font-medium transition cursor-pointer ${theme === 'dark' ? 'hover:bg-slate-800' : 'hover:bg-slate-50'}`}>QSAR Regression Solver</div>
                    <div onClick={() => router.push('/login')} className={`p-2 rounded-lg text-[11px] font-medium transition cursor-pointer ${theme === 'dark' ? 'hover:bg-slate-800' : 'hover:bg-slate-50'}`}>Kinase Inhibition Deep DNN</div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Use Cases Menu */}
          <div
            className="relative py-2"
            onMouseEnter={() => setActiveDropdown('usecases')}
            onMouseLeave={() => setActiveDropdown(null)}
          >
            <button className={`text-xs font-semibold flex items-center gap-1 transition cursor-pointer ${theme === 'dark' ? 'text-slate-300 hover:text-white' : 'text-slate-600 hover:text-slate-950'}`}>
              Use Cases <ChevronDown className="h-3 w-3 text-slate-400" />
            </button>
            <AnimatePresence>
              {activeDropdown === 'usecases' && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  transition={{ duration: 0.2 }}
                  className={`absolute top-full left-1/2 -translate-x-1/2 mt-1 w-56 p-2 rounded-xl shadow-xl border z-50 ${theme === 'dark' ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-850'}`}
                >
                  <div className="p-1 space-y-1">
                    <h4 className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1 px-2">Academics</h4>
                    <div onClick={() => router.push('/login')} className={`p-2 rounded-lg text-[11px] font-medium transition cursor-pointer ${theme === 'dark' ? 'hover:bg-slate-800' : 'hover:bg-slate-50'}`}>Undergraduate Pharm.D Courses</div>
                    <div onClick={() => router.push('/login')} className={`p-2 rounded-lg text-[11px] font-medium transition cursor-pointer ${theme === 'dark' ? 'hover:bg-slate-800' : 'hover:bg-slate-50'}`}>PhD Bioinformatics Research</div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Campus Life (MRIPS) */}
          <a
            href="https://mrips.edu.in/campus-life/"
            target="_blank"
            rel="noopener noreferrer"
            className={`text-xs font-semibold transition focus-visible:ring-2 focus-visible:ring-blue-500 rounded p-1 ${theme === 'dark' ? 'text-slate-300 hover:text-white' : 'text-slate-700 hover:text-slate-950'}`}
          >
            Campus Life
          </a>

          {/* Resources & Compliance Menu */}
          <div
            className="relative py-2"
            onMouseEnter={() => setActiveDropdown('resources')}
            onMouseLeave={() => setActiveDropdown(null)}
          >
            <button className={`text-xs font-semibold flex items-center gap-1 transition cursor-pointer focus-visible:ring-2 focus-visible:ring-blue-500 rounded p-1 ${theme === 'dark' ? 'text-slate-300 hover:text-white' : 'text-slate-700 hover:text-slate-950'}`}>
              Resources <ChevronDown className="h-3 w-3 text-slate-400" />
            </button>
            <AnimatePresence>
              {activeDropdown === 'resources' && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  transition={{ duration: 0.2 }}
                  className={`absolute top-full left-1/2 -translate-x-1/2 mt-1 w-64 p-2 rounded-xl shadow-xl border z-50 ${theme === 'dark' ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-900'}`}
                >
                  <div className="p-1 space-y-1 text-left">
                    <h4 className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1 px-2">Compliance & Policies</h4>
                    <Link href="/privacy-policy" className={`block p-2 rounded-lg text-[11px] font-medium transition ${theme === 'dark' ? 'hover:bg-slate-800 text-slate-200' : 'hover:bg-slate-50 text-slate-800'}`}>Privacy Policy & SDK Audit</Link>
                    <Link href="/terms-of-service" className={`block p-2 rounded-lg text-[11px] font-medium transition ${theme === 'dark' ? 'hover:bg-slate-800 text-slate-200' : 'hover:bg-slate-50 text-slate-800'}`}>Terms of Service</Link>
                    <a href="https://mrips.edu.in/campus-life/" target="_blank" rel="noopener noreferrer" className={`block p-2 rounded-lg text-[11px] font-medium transition ${theme === 'dark' ? 'hover:bg-slate-800 text-slate-200' : 'hover:bg-slate-50 text-slate-800'}`}>Campus Life (MRIPS)</a>
                    <Link href="/cookie-policy" className={`block p-2 rounded-lg text-[11px] font-medium transition ${theme === 'dark' ? 'hover:bg-slate-800 text-slate-200' : 'hover:bg-slate-50 text-slate-800'}`}>Cookie & Storage Policy</Link>
                    <Link href="/licensing" className={`block p-2 rounded-lg text-[11px] font-medium transition text-blue-500 font-bold ${theme === 'dark' ? 'hover:bg-slate-800' : 'hover:bg-slate-50'}`}>Font & Image Licenses</Link>
                    <Link href="/data-request" className={`block p-2 rounded-lg text-[11px] font-medium transition text-blue-500 font-bold ${theme === 'dark' ? 'hover:bg-slate-800' : 'hover:bg-slate-50'}`}>Data Subject Rights (DSAR)</Link>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </nav>

        {/* Right Action Buttons */}
        <div className="flex items-center gap-4 z-50">
          {/* Theme Toggle */}
          <button
            id="btn-toggle-theme-reg"
            type="button"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className={`p-2 rounded-full transition flex items-center justify-center border cursor-pointer ${theme === 'dark'
                ? 'bg-slate-900/40 hover:bg-slate-850/80 border-slate-850 text-slate-400 hover:text-white'
                : 'bg-white hover:bg-slate-100 border-slate-200 text-slate-600 hover:text-slate-900'
              }`}
            title="Switch Color Theme"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4 text-indigo-500" />}
          </button>

          {student ? (
            <div className="flex items-center gap-2">
              <button
                onClick={() => { router.push('/dashboard'); }}
                className={`px-3 py-1.5 font-semibold rounded-full text-xs transition-all flex items-center gap-2 border cursor-pointer ${theme === 'dark'
                    ? 'bg-slate-900 border-slate-700 text-slate-200 hover:border-blue-500'
                    : 'bg-white border-slate-300 text-slate-800 hover:border-blue-500'
                  }`}
              >
                <div className="w-5 h-5 rounded-full bg-blue-600 text-white font-bold flex items-center justify-center text-[10px]">
                  {student.name.charAt(0).toUpperCase()}
                </div>
                <span className="max-w-[100px] truncate">{student.name}</span>
              </button>

              <button
                onClick={logout}
                title="Sign Out"
                className="p-1.5 rounded-full text-slate-400 hover:text-rose-400 hover:bg-slate-800/50 transition-colors"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <button
                id="btn-nav-login"
                onClick={() => {
                  router.push('/login');
                }}
                className="px-4 py-2 font-bold rounded-full text-xs transition-all flex items-center gap-1.5 cursor-pointer shadow-sm hover:scale-105 active:scale-95 bg-blue-600 hover:bg-blue-500 text-white"
              >
                <LogIn className="h-3.5 w-3.5 text-white" />
                <span className="text-white font-bold">Sign In</span>
              </button>

              <button
                onClick={() => {
                  router.push('/register');
                }}
                className="hidden sm:inline-flex px-4 py-2 font-bold rounded-full text-xs transition-all items-center gap-1 border border-slate-300 dark:border-slate-700 hover:border-blue-500 text-slate-800 dark:text-slate-200 hover:text-slate-950 dark:hover:text-white cursor-pointer bg-white dark:bg-transparent"
              >
                Register
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Hero Section & Form Container */}
      <main id="main-content" className="flex-grow flex flex-col items-center justify-center px-6 py-12 z-10 max-w-7xl mx-auto w-full relative">
        <GsapPageAnimator className="w-full flex flex-col items-center gap-12">

        <AnimatePresence mode="wait">
          <motion.div
            key="hero-content"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -30 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="text-center max-w-4xl space-y-8 flex flex-col items-center justify-center my-auto py-10"
          >
            {/* Antigravity Logo Badge */}
            <div data-gsap-hero data-gsap-float className="flex items-center gap-2 px-4 py-1.5 bg-slate-500/5 hover:bg-slate-500/10 transition border border-slate-500/10 backdrop-blur-sm rounded-full shadow-inner">
              <div className="flex -space-x-1 items-center">
                <span className="w-2 h-2 rounded-full bg-[#4285F4]" />
                <span className="w-2 h-2 rounded-full bg-[#EA4335]" />
                <span className="w-2 h-2 rounded-full bg-[#FBBC05]" />
                <span className="w-2 h-2 rounded-full bg-[#34A853]" />
              </div>
              <span className={`text-[10px] font-bold tracking-widest uppercase ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>
                MRIPS CODEX
              </span>
            </div>

            {/* Styled Display Typography Heading */}
            <div data-gsap-hero className="space-y-4">
              <h1 className={`text-4xl sm:text-5xl md:text-7xl font-extrabold tracking-tight leading-[1.08] max-w-4xl mx-auto ${theme === 'dark' ? 'text-white' : 'text-[#1a1a1a]'}`}>
                MRIPS CODEX <br className="hidden md:inline" />
                AI-ML Learning Sandbox
              </h1>

              <p className={`text-xs sm:text-sm md:text-base leading-relaxed max-w-2xl mx-auto ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>
                Assemble complex molecular candidates, program bio-logic circuits, predict kinase binding affinity, and master clinical pharmacology inside a sandboxed simulation workspace.
              </p>
            </div>

            {/* Google Antigravity Styled CTA Buttons */}
            <div data-gsap-hero className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
              <button
                id="btn-initialize-profile"
                onClick={() => {
                  if (!student) {
                    router.push('/register');
                  }
                }}
                className={`w-full sm:w-auto px-8 py-4 font-bold rounded-full transition-all flex items-center justify-center gap-2 text-sm cursor-pointer shadow-lg hover:scale-105 active:scale-95 ${theme === 'dark'
                    ? 'bg-white hover:bg-slate-200 text-slate-950 shadow-white/5'
                    : 'bg-blue-600 hover:bg-blue-500 text-white'
                  }`}
              >
                <Sparkles className={`h-4 w-4 ${theme === 'dark' ? 'text-blue-500' : 'text-amber-300'}`} />
                <span className={`font-extrabold ${theme === 'dark' ? 'text-slate-950' : 'text-white'}`}>
                  Access Computational Sandbox
                </span>
              </button>

              <button
                id="btn-explore-modules-cta"
                onClick={() => setShowLabsDrawer(!showLabsDrawer)}
                className={`w-full sm:w-auto px-6 py-4 font-semibold rounded-full transition-all flex items-center justify-center gap-1.5 text-sm cursor-pointer border shadow-sm ${theme === 'dark'
                    ? 'bg-slate-900/40 hover:bg-slate-900/80 border-slate-850 hover:border-slate-800 text-slate-300'
                    : 'bg-white hover:bg-slate-100 border-slate-200 text-slate-800'
                  }`}
              >
                <span>Explore use cases</span>
                <ChevronRight className={`h-4 w-4 transition-transform duration-200 ${showLabsDrawer ? 'rotate-90' : ''} ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`} />
              </button>
            </div>

            {/* Laboratories Showcase Bento Grid */}
            <AnimatePresence>
              {showLabsDrawer && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                  className="w-full overflow-hidden pt-6"
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 text-left w-full">
                    <div className={`p-4 rounded-2xl border ${theme === 'dark' ? 'bg-slate-900/60 border-slate-800' : 'bg-white border-slate-200'} shadow-sm`}>
                      <div className="h-7 w-7 rounded-lg bg-indigo-500/10 text-indigo-400 flex items-center justify-center mb-2.5">
                        <Atom className="h-4 w-4" />
                      </div>
                      <h4 className={`text-xs font-bold uppercase tracking-wider mb-1 ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>Compound Builder</h4>
                      <p className={`text-[10px] leading-normal ${theme === 'dark' ? 'text-slate-400' : 'text-slate-700'}`}>
                        Assemble active drug molecules from chemical elements to fulfill specified pharmacological targets.
                      </p>
                    </div>

                    <div className={`p-4 rounded-2xl border ${theme === 'dark' ? 'bg-slate-900/60 border-slate-800' : 'bg-white border-slate-200'} shadow-sm`}>
                      <div className="h-7 w-7 rounded-lg bg-amber-500/10 text-amber-500 flex items-center justify-center mb-2.5">
                        <Code className="h-4 w-4" />
                      </div>
                      <h4 className={`text-xs font-bold uppercase tracking-wider mb-1 ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>Syntax Sprint</h4>
                      <p className={`text-[10px] leading-normal ${theme === 'dark' ? 'text-slate-400' : 'text-slate-700'}`}>
                        Validate SMILES, IUPAC nomenclature, and drug structural formulations in rapid-fire time-bound sprints.
                      </p>
                    </div>

                    <div className={`p-4 rounded-2xl border ${theme === 'dark' ? 'bg-slate-900/60 border-slate-800' : 'bg-white border-slate-200'} shadow-sm`}>
                      <div className="h-7 w-7 rounded-lg bg-pink-500/10 text-pink-500 flex items-center justify-center mb-2.5">
                        <Network className="h-4 w-4" />
                      </div>
                      <h4 className={`text-xs font-bold uppercase tracking-wider mb-1 ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>Circuit Logic</h4>
                      <p className={`text-[10px] leading-normal ${theme === 'dark' ? 'text-slate-400' : 'text-slate-700'}`}>
                        Design functional logical logic gates for cellular transcription factors and signaling cascades.
                      </p>
                    </div>

                    <div className={`p-4 rounded-2xl border ${theme === 'dark' ? 'bg-slate-900/60 border-slate-800' : 'bg-white border-slate-200'} shadow-sm`}>
                      <div className="h-7 w-7 rounded-lg bg-blue-500/10 text-blue-500 flex items-center justify-center mb-2.5">
                        <BookOpen className="h-4 w-4" />
                      </div>
                      <h4 className={`text-xs font-bold uppercase tracking-wider mb-1 ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>Core Quiz</h4>
                      <p className={`text-[10px] leading-normal ${theme === 'dark' ? 'text-slate-400' : 'text-slate-700'}`}>
                        Evaluate your comprehension of pharmacodynamics, target pathways, and clinical molecular metrics.
                      </p>
                    </div>

                    <div className={`p-4 rounded-2xl border ${theme === 'dark' ? 'bg-slate-900/60 border-slate-800' : 'bg-white border-slate-200'} shadow-sm`}>
                      <div className="h-7 w-7 rounded-lg bg-teal-500/10 text-teal-500 flex items-center justify-center mb-2.5">
                        <Cpu className="h-4 w-4" />
                      </div>
                      <h4 className={`text-xs font-bold uppercase tracking-wider mb-1 ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>Deep Kinase Lab</h4>
                      <p className={`text-[10px] leading-normal ${theme === 'dark' ? 'text-slate-400' : 'text-slate-700'}`}>
                        Train neural networks to predict chemical molecule kinase inhibition binding levels.
                      </p>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </AnimatePresence>

        {/* Interactive Three.js + Sketchfab + Spline 3D Visualization Studio */}
        <ThreeDStudioShowcase theme={theme} />

        </GsapPageAnimator>
    </main>

    {/* Global Compliance & Transparency Footer */}
    <ComplianceFooter />
  </div>
  );
}