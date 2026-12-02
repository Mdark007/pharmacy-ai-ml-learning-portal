"use client";
import React from 'react';
import Link from 'next/link';
import {
  ArrowUpDown, BookOpen, CheckCircle2, ChevronRight, Compass, Filter,
  Heart, Target, Trophy
} from 'lucide-react';
import { useApp } from '../../../providers/AppProvider';
import dynamic from 'next/dynamic';
import { useDashboard } from '../DashboardContext';

const ThreeDStudioShowcase = dynamic(
  () => import('../../../components/ThreeDStudioShowcase').then((mod) => mod.ThreeDStudioShowcase),
  { ssr: false }
);
import {
  mapLabTypeToCategory,
  triggerCelebrationConfetti
} from '../curriculumData';

export default function LabsPage() {
  const { student, theme } = useApp();
  const {
    effectiveLabs,
    effectiveSubjects,
    activitiesFilterCategory, setActivitiesFilterCategory,
    activitiesSortBy, setActivitiesSortBy,
    searchQuery, setSearchQuery,
    favorites, setFavorites,
    setSelectedSubjectCode,
    setCelebrationModal
  } = useDashboard();

  if (!student) return null;

  const isStaff = Boolean(student.role && student.role !== 'student');
  const subjects = effectiveSubjects;

  const filteredGames = effectiveLabs.filter(g => {
    const matchesCategory = activitiesFilterCategory === 'all' || g.cat === activitiesFilterCategory;
    const matchesQuery = !searchQuery ||
      g.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      g.desc.toLowerCase().includes(searchQuery.toLowerCase()) ||
      g.typeLabel.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesQuery;
  });

  return (
    <div className="space-y-6 flex flex-col">
      {/* Header + Filter Controls */}
      <div id="featured-activities-section" data-gsap-hero className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div className="space-y-1">
          <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#007c8c] dark:text-teal-400 block">
            PREMIUM SELECTION
          </span>
          <h2 className="text-xl sm:text-2xl font-black text-[#0d2d7c] dark:text-white flex items-center gap-2">
            Featured Laboratory Modules
            {isStaff && (
              <Link
                href="/dashboard/admin/"
                className="px-2.5 py-1 rounded-full bg-purple-500/15 text-purple-600 dark:text-purple-300 border border-purple-500/25 text-[10px] font-bold hover:bg-purple-500/25 transition"
              >
                Edit Labs in Admin
              </Link>
            )}
          </h2>
        </div>

        {/* Search + Filter & Sort Controls Bar */}
        <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto">
          <div className={`flex items-center gap-2 rounded-2xl px-3.5 py-2 border flex-1 sm:flex-initial min-w-[210px] ${theme === 'dark'
              ? 'bg-slate-900 border-slate-700/80 text-white'
              : 'bg-white border-slate-300 text-slate-900 shadow-sm'
            }`}>
            <Compass className={`h-3.5 w-3.5 shrink-0 ${theme === 'dark' ? 'text-teal-400' : 'text-[#007c8c]'}`} />
            <input
              type="text"
              placeholder="Search labs..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-transparent text-xs font-bold focus:outline-none w-full placeholder:text-slate-400"
            />
          </div>

          <div className={`flex items-center gap-1.5 rounded-2xl px-3.5 py-2 border transition-all ${theme === 'dark'
              ? 'bg-slate-900 border-slate-700/80 text-white shadow-inner'
              : 'bg-white border-slate-300 text-slate-900 shadow-sm hover:border-[#007c8c]'
            }`}>
            <Filter className={`h-3.5 w-3.5 shrink-0 ${theme === 'dark' ? 'text-teal-400' : 'text-[#007c8c]'}`} />
            <select
              value={activitiesFilterCategory}
              onChange={(e) => {
                const val = e.target.value;
                setActivitiesFilterCategory(val);
                const matched = subjects.find(s => mapLabTypeToCategory(s.labType) === val);
                setSelectedSubjectCode(matched ? matched.code : 'all');
              }}
              className={`bg-transparent text-xs font-bold focus:outline-none cursor-pointer ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}
            >
              <option value="all" className={theme === 'dark' ? 'bg-slate-900 text-white font-bold' : 'bg-white text-slate-900 font-bold'}>All Subjects</option>
              {subjects.map((sub) => (
                <option
                  key={sub.code}
                  value={mapLabTypeToCategory(sub.labType)}
                  className={theme === 'dark' ? 'bg-slate-900 text-white font-bold' : 'bg-white text-slate-900 font-bold'}
                >
                  {sub.name}
                </option>
              ))}
            </select>
          </div>

          <div className={`flex items-center gap-1.5 rounded-2xl px-3.5 py-2 border transition-all ${theme === 'dark'
              ? 'bg-slate-900 border-slate-700/80 text-white shadow-inner'
              : 'bg-white border-slate-300 text-slate-900 shadow-sm hover:border-slate-400'
            }`}>
            <ArrowUpDown className={`h-3.5 w-3.5 shrink-0 ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`} />
            <select
              value={activitiesSortBy}
              onChange={(e) => setActivitiesSortBy(e.target.value as any)}
              className={`bg-transparent text-xs font-bold focus:outline-none cursor-pointer ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}
            >
              <option value="default" className={theme === 'dark' ? 'bg-slate-900 text-white font-bold' : 'bg-white text-slate-900 font-bold'}>Sort: Default</option>
              <option value="name" className={theme === 'dark' ? 'bg-slate-900 text-white font-bold' : 'bg-white text-slate-900 font-bold'}>Sort: Name (A-Z)</option>
              <option value="xp" className={theme === 'dark' ? 'bg-slate-900 text-white font-bold' : 'bg-white text-slate-900 font-bold'}>Sort: Max XP</option>
              <option value="played" className={theme === 'dark' ? 'bg-slate-900 text-white font-bold' : 'bg-white text-slate-900 font-bold'}>Sort: Most Played</option>
            </select>
          </div>
        </div>
      </div>

      {filteredGames.length === 0 ? (
        <div className={`col-span-full p-8 rounded-3xl border text-center space-y-4 max-w-2xl mx-auto my-6 shadow-sm ${theme === 'dark' ? 'border-slate-800 bg-slate-950/60' : 'border-slate-200 bg-white'}`}>
          <div className={`w-12 h-12 rounded-full flex items-center justify-center mx-auto ${theme === 'dark' ? 'bg-blue-500/10 text-blue-400' : 'bg-blue-50 text-blue-600 border border-blue-200'}`}>
            <BookOpen className="h-6 w-6" />
          </div>
          <div className="space-y-1.5 text-center">
            <h4 className="text-base font-extrabold text-slate-900 dark:text-white">Academic Study Mode Active</h4>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              This academic subject focuses on theoretical syllabus branches and professor notes. Open the <strong>Subjects</strong> tab to study notes.
            </p>
            <button
              type="button"
              onClick={() => { setActivitiesFilterCategory('all'); setSearchQuery(''); setSelectedSubjectCode('all'); }}
              className="mt-3 px-5 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer mx-auto block bg-blue-600 hover:bg-blue-500 text-white shadow-md shadow-blue-500/20"
            >
              Reset Filters &amp; View All Labs
            </button>
          </div>
        </div>
      ) : (
        <div id="game-selection-grid" data-gsap-stagger className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredGames
            .sort((a, b) => {
              if (activitiesSortBy === 'name') return a.name.localeCompare(b.name);
              if (activitiesSortBy === 'xp') return b.maxXP - a.maxXP;
              if (activitiesSortBy === 'played') return b.played - a.played;
              return a.num - b.num;
            })
            .map(activity => {
              const isFav = favorites.includes(activity.id);
              return (
                <div
                  key={activity.id}
                  id={`card-game-${activity.id}`}
                  className="group bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-3xl p-3.5 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between overflow-hidden text-left"
                >
                  <div>
                    <div className="h-44 rounded-2xl overflow-hidden relative bg-slate-950 mb-3.5">
                      <Link href={(activity as any).href || `/dashboard/labs/${activity.id}/`} className="block w-full h-full">
                        <img
                          src={activity.bgImg}
                          alt={activity.altText || activity.name}
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover group-hover:scale-105 transition duration-500 opacity-80"
                        />
                      </Link>
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent pointer-events-none" />

                      <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5">
                        <span className="px-2.5 py-1 bg-white/95 backdrop-blur-md text-slate-900 font-extrabold text-[10px] rounded-full shadow-md flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                          ACTIVE LAB
                        </span>
                        {activity.played > 0 && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              triggerCelebrationConfetti();
                              setCelebrationModal({
                                title: `${activity.name} Objectives Mastered! 🎉`,
                                subtitle: `You have completed all learning objectives for this laboratory card.`,
                                xpEarned: activity.maxXP,
                                activityName: activity.name
                              });
                            }}
                            className="px-2.5 py-1 bg-emerald-500 text-white font-extrabold text-[10px] rounded-full shadow-md flex items-center gap-1 cursor-pointer hover:scale-105 transition"
                          >
                            <Trophy className="h-3 w-3" />
                            PASSED
                          </button>
                        )}
                        <span className="px-2.5 py-1 bg-white/90 backdrop-blur-md text-slate-900 font-extrabold text-[10px] rounded-full shadow-md">
                          {activity.typeLabel}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setFavorites(prev => isFav ? prev.filter(f => f !== activity.id) : [...prev, activity.id]);
                        }}
                        className={`absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center transition-all cursor-pointer ${isFav
                            ? 'bg-rose-500 text-white shadow-lg'
                            : 'bg-white/80 backdrop-blur-md text-slate-700 hover:bg-white hover:text-rose-500'
                          }`}
                      >
                        <Heart className={`h-4 w-4 ${isFav ? 'fill-white' : ''}`} />
                      </button>
                    </div>

                    <div className="px-1.5">
                      <Link href={(activity as any).href || `/dashboard/labs/${activity.id}/`} className="block">
                        <h4 className="text-base font-black text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition mb-1 flex items-center justify-between">
                          <span>{activity.name}</span>
                        </h4>
                      </Link>

                      <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-3">
                        {activity.location}
                      </p>

                      <div className={`flex flex-wrap items-center gap-1.5 text-[10px] sm:text-[11px] font-extrabold p-2.5 rounded-xl mb-3 border ${theme === 'dark'
                          ? 'bg-slate-800/90 border-slate-700/80 text-white'
                          : 'bg-slate-100 border-slate-200 text-slate-900'
                        }`}>
                        {activity.specs.map((spec, i) => (
                          <span key={i} className="flex items-center gap-1.5">
                            {i > 0 && <span className={`${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'} font-black text-xs`}>•</span>}
                            <span className={theme === 'dark' ? 'text-slate-100 font-bold' : 'text-slate-900 font-bold'}>{spec}</span>
                          </span>
                        ))}
                      </div>

                      <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed mb-3">
                        {activity.desc}
                      </p>

                      <div className="flex items-center justify-between text-[10px] font-bold py-1.5 px-2.5 rounded-xl bg-slate-100 dark:bg-slate-850/80 mb-2 border border-slate-200/60 dark:border-slate-800/60">
                        <span className="flex items-center gap-1 text-slate-600 dark:text-slate-300">
                          <Target className="h-3 w-3 text-blue-500" />
                          Objectives:
                        </span>
                        <span className={activity.played > 0 ? "text-emerald-600 dark:text-emerald-400 font-mono font-bold flex items-center gap-1" : "text-slate-400 font-mono"}>
                          {activity.played > 0 ? (
                            <>
                              <CheckCircle2 className="h-3 w-3 text-emerald-500" />
                              Completed
                            </>
                          ) : (
                            "Pending"
                          )}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between px-1.5">
                    <div>
                      <span className="text-[9px] font-bold uppercase text-slate-400 block leading-none">XP REWARD</span>
                      <span className="text-sm font-black text-[#0d2d7c] dark:text-teal-300 font-mono leading-tight">{activity.xp}</span>
                    </div>

                    <Link
                      href={(activity as any).href || `/dashboard/labs/${activity.id}/`}
                      aria-label={`Launch ${activity.name}`}
                      className={`px-3.5 h-9 rounded-2xl flex items-center justify-center gap-1 font-bold text-xs transition duration-200 shadow-sm ${theme === 'dark'
                          ? 'bg-white text-[#0d2d7c] hover:bg-[#007c8c] hover:text-white'
                          : 'bg-gradient-to-r from-[#0d2d7c] to-[#007c8c] text-white hover:from-[#123996] hover:to-[#008fa1]'
                        }`}
                    >
                      <span>Open Lab</span>
                      <ChevronRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              );
            })}
        </div>
      )}

      {/* Full Three.js, Sketchfab & Spline 3D Visualization Studio */}
      <ThreeDStudioShowcase theme={theme} />
    </div>
  );
}
