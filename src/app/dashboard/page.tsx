"use client";
import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowRight, BookMarked, Building2, ClipboardList, Compass, Crown, Filter, GraduationCap,
  MessageSquare, Search, ShieldAlert, ShieldCheck, Target, Trophy, User
} from 'lucide-react';
import { useApp } from '../../providers/AppProvider';
import dynamic from 'next/dynamic';
import { useDashboard } from './DashboardContext';

const ThreeDStudioShowcase = dynamic(
  () => import('../../components/ThreeDStudioShowcase').then((mod) => mod.ThreeDStudioShowcase),
  { ssr: false }
);
import {
  getIconForLabType,
  mapLabTypeToCategory
} from './curriculumData';

export default function DashboardHomePage() {
  const router = useRouter();
  const { student, theme } = useApp();
  const {
    missions,
    assignments,
    assignmentSubmissions,
    notes,
    effectiveLabs,
    effectiveSubjects,
    systemSettings,
    rankedLeaderboard,
    searchQuery, setSearchQuery,
    activitiesFilterCategory, setActivitiesFilterCategory,
    selectedSubjectCode, setSelectedSubjectCode,
    setSelectedCurriculumSubject
  } = useDashboard();

  if (!student) return null;

  const isStaff = Boolean(student.role && student.role !== 'student');
  const course = student.college?.course || 'B.Pharm';
  const semester = student.college?.semester || 1;
  const subjects = effectiveSubjects;
  const studentXp = student.totalXp ?? student.xp ?? 0;
  const myRankIndex = rankedLeaderboard.findIndex(r => r.id === student.id);
  const myRank = myRankIndex >= 0 ? myRankIndex + 1 : 1;

  const completedMissions = missions.filter(m => m.completed).length;
  const openAssignments = isStaff
    ? assignmentSubmissions.filter(s => s.status === 'pending').length
    : assignments.filter(a => {
        const sub = assignmentSubmissions.find(s => s.assignmentId === a.id && s.studentId === student.id);
        return !sub || sub.status === 'returned';
      }).length;

  const workspaceCards = [
    ...(isStaff
      ? [{
          title: 'Faculty & Admin Control Center',
          desc: 'Configure all labs, subjects, missions, portal settings, and student databases.',
          stat: 'Full Portal Rights',
          href: '/dashboard/admin/',
          icon: ShieldAlert,
          accent: 'text-purple-700 dark:text-purple-300',
          badgeBg: 'bg-purple-50 dark:bg-purple-500/10 border-purple-200 dark:border-purple-500/20'
        }]
      : [{
          title: 'Daily Academic Missions',
          desc: 'Complete daily pharmacology & AI objectives to earn bonus XP.',
          stat: `${completedMissions} / ${missions.length} Completed`,
          href: '/dashboard/missions/',
          icon: Target,
          accent: 'text-[#007c8c] dark:text-teal-300',
          badgeBg: 'bg-teal-50 dark:bg-teal-500/10 border-teal-200 dark:border-teal-500/20'
        }]
    ),
    {
      title: isStaff ? 'Manage Tasks & Grading' : 'Classroom Assignments',
      desc: isStaff
        ? 'Create MCQs, Fill-in-the-Blanks, 2-Mark questions, Lab tasks & grade submissions.'
        : 'Submit lab reports, MCQs, Fill-in-the-Blanks, 2-Mark & Python tasks.',
      stat: isStaff ? `${openAssignments} To Grade • ${assignments.length} Tasks` : `${openAssignments} Pending Tasks`,
      href: '/dashboard/assignments/',
      icon: ClipboardList,
      accent: 'text-[#0d2d7c] dark:text-sky-300',
      badgeBg: 'bg-blue-50 dark:bg-sky-500/10 border-blue-200 dark:border-sky-500/20'
    },
    {
      title: 'Curriculum Subjects',
      desc: `Browse ${course} Sem ${semester} syllabus branches and lecture notes.`,
      stat: `${subjects.length} Subjects Active`,
      href: '/dashboard/subjects/',
      icon: GraduationCap,
      accent: 'text-[#007c8c] dark:text-teal-300',
      badgeBg: 'bg-teal-50 dark:bg-teal-500/10 border-teal-200 dark:border-teal-500/20'
    },
    {
      title: 'Subject Notes Hub',
      desc: 'Browse and share subject-wise study summaries, unit notes, and PDF links.',
      stat: `${notes.length} Notes Shared`,
      href: '/dashboard/notes/',
      icon: BookMarked,
      accent: 'text-[#0d2d7c] dark:text-sky-300',
      badgeBg: 'bg-blue-50 dark:bg-sky-500/10 border-blue-200 dark:border-sky-500/20'
    },
    {
      title: 'Interactive Laboratories',
      desc: 'Launch GNN Compound Architect, RDKit Python Desk, DNN & PK/PD.',
      stat: `${effectiveLabs.length} Simulation Labs`,
      href: '/dashboard/labs/',
      icon: Building2,
      accent: 'text-[#0d2d7c] dark:text-sky-300',
      badgeBg: 'bg-blue-50 dark:bg-sky-500/10 border-blue-200 dark:border-sky-500/20'
    },
    {
      title: 'Standings & Leaderboard',
      desc: 'Compare XP, lab progress, and scores against classmates.',
      stat: `Current Rank #${myRank}`,
      href: '/dashboard/leaderboard/',
      icon: Trophy,
      accent: 'text-amber-700 dark:text-amber-300',
      badgeBg: 'bg-amber-50 dark:bg-amber-500/10 border-amber-200 dark:border-amber-500/20'
    },
    {
      title: 'Scholar Profile & Analytics',
      desc: 'Inspect radar skills, earned badges, certificates, and exam history.',
      stat: `Level ${student.level || 1} • ${studentXp} XP`,
      href: '/dashboard/profile/',
      icon: User,
      accent: 'text-[#0d2d7c] dark:text-sky-300',
      badgeBg: 'bg-blue-50 dark:bg-sky-500/10 border-blue-200 dark:border-blue-500/20'
    },
    {
      title: 'Community Hub',
      desc: 'Discuss computational pharmacy topics and get peer feedback.',
      stat: 'Live Class Channel',
      href: '/dashboard/community/',
      icon: MessageSquare,
      accent: 'text-[#007c8c] dark:text-teal-300',
      badgeBg: 'bg-teal-50 dark:bg-teal-500/10 border-teal-200 dark:border-teal-500/20'
    }
  ];

  return (
    <div className="flex flex-col gap-10">
      {/* Administrative Role Sandbox Preview Banner */}
      {student.role && student.role !== 'student' && (
        <div className={`p-4 md:p-5 rounded-2xl border transition-colors flex flex-col sm:flex-row items-start gap-4 ${theme === 'dark'
            ? 'bg-purple-950/20 border-purple-900/30 text-purple-200'
            : 'bg-purple-50/50 border-purple-200 text-purple-900'
          }`}>
          <div className={`p-2.5 rounded-xl ${theme === 'dark' ? 'bg-purple-900/30' : 'bg-purple-100'} shrink-0`}>
            <Crown className={`h-5 w-5 ${theme === 'dark' ? 'text-purple-400' : 'text-purple-700'}`} />
          </div>
          <div className="space-y-1.5 text-left">
            <div className="flex flex-wrap items-center gap-2">
              <h4 className="text-xs font-black uppercase tracking-widest font-mono">
                Instructor Sandbox Preview — {student.role.toUpperCase()} MODE
              </h4>
              <span className={`px-2 py-0.5 text-[9px] font-mono font-bold rounded-full ${theme === 'dark' ? 'bg-purple-950/60 border border-purple-800/40' : 'bg-purple-100/80 border border-purple-200'}`}>
                Faculty View Active
              </span>
            </div>
            <p className={`text-xs leading-relaxed ${theme === 'dark' ? 'text-purple-300/90' : 'text-slate-600'}`}>
              As an administrator/owner, you have full access to all portal tabs and laboratories so you can preview, run, and test computational models or assignments before publication.
            </p>
          </div>
        </div>
      )}

      {/* Official Malla Reddy Institute of Pharmaceutical Sciences Hero Header + Search Bar */}
      <div
        id="welcome-banner"
        data-gsap-hero
        className="relative rounded-3xl overflow-hidden shadow-2xl border border-[#006978] bg-[#007c8c]"
      >
        {/* Top Official Teal Strip */}
        <div className="mrips-teal-band bg-[#007c8c] px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold border-b border-white/15">
          <div className="flex items-center gap-2 truncate text-white/95">
            <span className="font-bold tracking-wide">B.Pharmacy | Pharm. D | Pharm. D (Post Baccalaureate) | M. Pharmacy</span>
          </div>

          <div className="flex flex-wrap items-center gap-3 sm:gap-4">
            <span className="mrips-badge-pill inline-flex items-center gap-1.5 px-3 py-0.5 rounded-md bg-white text-[#0d2d7c] font-black text-[10px] shadow-xs">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              {systemSettings?.heroBadgeText || 'AI & ML Portal'}
            </span>
            <a href="https://mrips.edu.in/placements/" target="_blank" rel="noopener noreferrer" className="hover:underline text-white hidden sm:inline">Placements</a>
            <a href="https://mrips.edu.in/campus-life/" target="_blank" rel="noopener noreferrer" className="hover:underline text-white">Campus Life</a>
            <a href="https://mrips.edu.in/" target="_blank" rel="noopener noreferrer" className="hover:underline text-white">Official Web</a>
          </div>
        </div>

        {/* Clean White College Crest & Affiliation Header Band */}
        <div className="mrips-white-band bg-white px-5 sm:px-8 py-5 flex flex-col lg:flex-row items-center justify-between gap-5 border-b-[3px] border-amber-400">
          <div className="flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
            <img
              src="/mrips-logo.png"
              alt="Malla Reddy Institute of Pharmaceutical Sciences official emblem"
              className="h-16 w-16 sm:h-20 sm:w-20 object-contain shrink-0 drop-shadow-xs"
            />
            <div className="space-y-1">
              <h2 className="mrips-college-title text-lg sm:text-2xl md:text-[26px] font-black tracking-tight uppercase leading-tight text-[#0d2d7c]">
                MALLA REDDY <br className="hidden sm:inline" />
                INSTITUTE OF PHARMACEUTICAL SCIENCES
              </h2>
              <p className="mrips-college-sub text-xs sm:text-sm font-extrabold text-slate-900 leading-snug">
                Approved by PCI &amp; UGC, New Delhi
              </p>
              <p className="mrips-college-sub text-[11px] sm:text-xs font-bold text-slate-700 leading-snug">
                A Constituent Unit of Malla Reddy Vishwavidyapeeth - (Deemed to be University), Hyderabad
              </p>
            </div>
          </div>

          {/* Official Accreditation & Ranking Badges */}
          <div className="flex flex-wrap items-center justify-center gap-2 shrink-0">
            <span className="mrips-accred-pill px-2.5 py-1.5 rounded-xl border border-slate-200 bg-slate-50 text-[10px] font-black text-[#0d2d7c]">
              PCI-1313
            </span>
            <span className="mrips-accred-pill px-2.5 py-1.5 rounded-xl border border-sky-200 bg-sky-50 text-[10px] font-black text-[#0369a1]">
              QCI-NABET
            </span>
            <span className="mrips-accred-pill px-2.5 py-1.5 rounded-xl border border-indigo-200 bg-indigo-50 text-[10px] font-black text-[#1d4ed8]">
              ISO 9001:2015
            </span>
            <span className="mrips-accred-pill px-2.5 py-1.5 rounded-xl border border-amber-300 bg-amber-50 text-[10px] font-black text-amber-900">
              MRIPS CODEX
            </span>
          </div>
        </div>

        {/* Lower Official Teal Portal Band & Floating Search Bar */}
        <div
          className="mrips-teal-band px-5 sm:px-8 py-6 md:py-7 text-center flex flex-col items-center justify-center bg-cover bg-center"
          style={{ backgroundImage: `linear-gradient(to bottom, rgba(0, 118, 134, 0.94), rgba(0, 92, 108, 0.97)), url("https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?q=80&w=1600&auto=format&fit=crop")` }}
        >
          <div className="flex flex-wrap items-center justify-center gap-2.5 mb-2">
            <span className="banner-badge inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-[11px] font-bold shadow-sm">
              <span className="w-2 h-2 rounded-full bg-amber-300 animate-pulse" />
              {systemSettings?.portalSubtitle || 'MRIPS CODEX WHERE PHARMA EDUCATION MEETS AI'}
            </span>
            <span className="welcome-pill text-[11px] font-semibold px-3.5 py-1 rounded-full shadow-sm">
              Welcome, <strong className="font-extrabold">{student.name}</strong> ({course} {student.college?.semester ? `Sem ${semester}` : `Yr ${student.college?.year || 1}`})
            </span>
          </div>

          {/* Floating Search & Filter Pill Bar -> Routes directly to Laboratories Tab */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              router.push('/dashboard/labs/');
            }}
            className="search-pill-container w-full max-w-3xl mt-3 rounded-3xl p-2 shadow-2xl flex flex-col md:flex-row items-center gap-2 md:gap-3"
          >
            <div className="flex-1 flex items-center gap-2.5 px-3 py-2 w-full">
              <Compass className="h-5 w-5 text-blue-600 shrink-0" />
              <input
                type="text"
                placeholder="Search SMILES, targets, algorithms or labs..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-transparent text-xs sm:text-sm text-slate-900 placeholder:text-slate-500 focus:outline-none w-full font-bold"
              />
            </div>

            <div className="hidden md:block w-px h-8 bg-slate-300" />

            <div className="flex items-center gap-2 px-3 py-2 w-full md:w-56 shrink-0 border-t md:border-t-0 border-slate-200 md:border-none">
              <Filter className="h-4 w-4 text-blue-600 shrink-0" />
              <select
                value={activitiesFilterCategory}
                onChange={(e) => {
                  const val = e.target.value;
                  setActivitiesFilterCategory(val);
                  const matched = subjects.find(s => mapLabTypeToCategory(s.labType) === val);
                  setSelectedSubjectCode(matched ? matched.code : 'all');
                }}
                className="bg-transparent text-xs sm:text-sm text-slate-900 focus:outline-none w-full font-extrabold cursor-pointer"
              >
                <option value="all" className="bg-white text-slate-900 font-bold">All Subjects</option>
                {subjects.map((sub) => (
                  <option
                    key={sub.code}
                    value={mapLabTypeToCategory(sub.labType)}
                    className="bg-white text-slate-900 font-bold"
                  >
                    {sub.name}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              className="w-full md:w-auto text-white font-extrabold px-6 py-3 rounded-2xl shadow-lg shadow-blue-500/25 flex items-center justify-center gap-2 transition cursor-pointer text-xs sm:text-sm shrink-0"
            >
              <Search className="h-4 w-4 text-white" />
              <span className="text-white font-extrabold">Search Labs</span>
            </button>
          </form>
        </div>
      </div>

      {/* Dedicated Portal Workspace Tabs Overview */}
      <section data-gsap-reveal className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#007c8c] dark:text-teal-400 block">
              WORKSPACE MODULES
            </span>
            <h3 className="text-xl sm:text-2xl font-black text-[#0d2d7c] dark:text-white">
              Open Any Portal Section in Its Dedicated Tab
            </h3>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Click any card below or use the top navigation bar to switch views.
          </p>
        </div>

        <div data-gsap-stagger className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {workspaceCards.map((card) => {
            const CardIcon = card.icon;
            return (
              <Link
                key={card.href}
                href={card.href}
                className={`group p-5 rounded-3xl border transition-[border-color,box-shadow,transform] duration-150 ease-out flex flex-col justify-between gap-4 hover:shadow-xl hover:-translate-y-0.5 ${theme === 'dark'
                    ? 'bg-slate-900/60 border-slate-800 hover:border-teal-500/50'
                    : 'bg-white border-slate-200 hover:border-[#007c8c] shadow-xs'
                  }`}
              >
                <div className="space-y-3 text-left">
                  <div className="flex items-center justify-between gap-3">
                    <div className={`p-2.5 rounded-2xl border ${card.badgeBg} ${card.accent}`}>
                      <CardIcon className="h-5 w-5" />
                    </div>
                    <span className={`text-[10px] font-mono font-extrabold px-2.5 py-1 rounded-full border ${card.badgeBg} ${card.accent}`}>
                      {card.stat}
                    </span>
                  </div>
                  <div>
                    <h4 className="text-base font-black text-slate-900 dark:text-white group-hover:text-[#007c8c] dark:group-hover:text-teal-400 transition">
                      {card.title}
                    </h4>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                      {card.desc}
                    </p>
                  </div>
                </div>
                <div className="flex items-center justify-between pt-3 border-t border-slate-200/70 dark:border-slate-800/80 text-xs font-bold text-[#007c8c] dark:text-teal-400">
                  <span>Open Tab</span>
                  <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Interactive Three.js + Sketchfab + Spline 3D Visualization Studio */}
      <ThreeDStudioShowcase theme={theme} compact />

      {/* Curriculum Subject Quick Selector */}
      <section data-gsap-reveal className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-black uppercase tracking-wider text-[#0d2d7c] dark:text-slate-300">
            Quick Jump: {course} (Sem {semester}) Subjects
          </h3>
          <Link href="/dashboard/subjects/" className="text-xs font-bold text-[#007c8c] dark:text-teal-400 hover:underline flex items-center gap-1">
            <span>View All Syllabus Details</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div data-gsap-stagger className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 sm:gap-4">
          {subjects.map((sub, idx) => {
            const CatIcon = getIconForLabType(sub.labType, sub.name);
            const targetCategory = mapLabTypeToCategory(sub.labType);
            const isSelected = selectedSubjectCode === sub.code;

            return (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setSelectedSubjectCode(sub.code);
                  setActivitiesFilterCategory(targetCategory);
                  if (sub.isAiml) {
                    setActivitiesFilterCategory('all');
                    router.push('/dashboard/labs/');
                  } else {
                    setSelectedCurriculumSubject(sub);
                  }
                }}
                className={`p-4 rounded-2xl border transition-all duration-200 flex flex-col items-center justify-center text-center gap-2.5 cursor-pointer group ${isSelected
                    ? 'bg-[#007c8c] text-white border-[#007c8c] shadow-xl shadow-[#007c8c]/25 scale-[1.02]'
                    : theme === 'dark'
                      ? 'bg-slate-900/80 border-slate-800 text-slate-200 hover:border-teal-500/50 hover:shadow-md'
                      : 'bg-white border-slate-200 text-slate-900 hover:border-[#007c8c] hover:shadow-md'
                  }`}
              >
                <div className={`w-11 h-11 rounded-2xl flex items-center justify-center transition-all ${isSelected
                    ? 'bg-white/20 text-white'
                    : theme === 'dark'
                      ? 'bg-teal-950/50 text-teal-300 group-hover:bg-[#007c8c] group-hover:text-white'
                      : 'bg-teal-50 text-[#007c8c] border border-teal-200/80 group-hover:bg-[#007c8c] group-hover:text-white group-hover:border-[#007c8c]'
                  }`}>
                  <CatIcon className="h-5 w-5 stroke-[2.3]" />
                </div>
                <div>
                  <span className={`text-xs font-black block leading-tight line-clamp-2 h-7 ${isSelected ? 'text-white' : theme === 'dark' ? 'text-slate-100' : 'text-slate-900'}`} title={sub.name}>
                    {sub.name}
                  </span>
                  <span className={`text-[10px] font-mono font-extrabold block mt-1 uppercase tracking-wider ${isSelected ? 'text-teal-100' : theme === 'dark' ? 'text-teal-300' : 'text-[#0d2d7c]'}`}>
                    {sub.code}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Professor's Study Tip */}
      <div className="p-4 bg-teal-50/80 dark:bg-teal-950/20 border border-teal-200 dark:border-teal-800/40 rounded-2xl flex items-start gap-3 shadow-xs">
        <ShieldCheck className="h-5 w-5 text-[#007c8c] dark:text-teal-400 shrink-0 mt-0.5 animate-pulse" />
        <div>
          <span className="text-xs font-black text-[#007c8c] dark:text-teal-400 uppercase tracking-wide block mb-0.5">{systemSettings?.studyTipTitle || "Professor's Tip: QSAR Modelling"}</span>
          <p className="text-xs text-slate-700 dark:text-slate-300 font-medium leading-relaxed">
            {systemSettings?.studyTipBody || 'For maximum accuracy inside the Deep Inhibitor Lab, ensure you activate both Molecular Weight (MW) and Lipophilicity (LogP) features together. A learning rate value of 0.01 provides the most stable weight optimizations. Keep learning!'}
          </p>
        </div>
      </div>
    </div>
  );
}
