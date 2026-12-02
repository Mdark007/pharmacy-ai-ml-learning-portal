"use client";
import React from 'react';
import Link from 'next/link';
import { GraduationCap, Network, Sparkles, BookMarked } from 'lucide-react';
import { useApp } from '../../../providers/AppProvider';
import { useDashboard } from '../DashboardContext';

export default function SubjectsPage() {
  const { student } = useApp();
  const { setSelectedCurriculumSubject, effectiveSubjects } = useDashboard();

  if (!student) return null;

  const isStaff = Boolean(student.role && student.role !== 'student');
  const course = student.college?.course || 'B.Pharm';
  const semester = student.college?.semester || 1;
  const subjects = effectiveSubjects;

  return (
    <div id="curriculum-subjects-section" data-gsap-hero className="bg-slate-900/40 border border-slate-850 p-6 rounded-3xl space-y-5">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-teal-50 dark:bg-teal-500/10 text-[#007c8c] dark:text-teal-300 border border-teal-200 dark:border-teal-500/20 rounded-xl">
            <GraduationCap className="h-5 w-5" />
          </div>
          <div className="text-left">
            <h2 className="text-lg font-black text-[#0d2d7c] dark:text-white flex items-center gap-2">
              My Curriculum Subjects — {course} (Sem {semester})
            </h2>
            <p className="text-xs text-slate-400">
              Curriculum-aligned course subjects. Open study notes or launch the corresponding AI/ML simulation laboratory.
            </p>
          </div>
        </div>
      </div>

      <div data-gsap-stagger className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-3 border-t border-slate-800/80">
        {subjects.map((sub, idx) => (
          <div
            key={idx}
            className="p-4 rounded-2xl border border-slate-850 bg-slate-950/40 hover:border-[#007c8c]/60 transition duration-300 flex flex-col justify-between"
          >
            <div>
              <div className="flex justify-between items-start gap-2 mb-2">
                <span className="px-2 py-0.5 text-[9px] font-mono rounded bg-teal-50 dark:bg-teal-500/15 text-[#0d2d7c] dark:text-teal-300 border border-teal-200 dark:border-teal-500/20 font-bold">
                  {sub.code}
                </span>
                {sub.labName && (
                  <span className="text-[10px] font-mono text-slate-500 flex items-center gap-1 font-bold">
                    🧪 {sub.labName}
                  </span>
                )}
              </div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-1 text-left">{sub.name}</h3>
              <p className="text-[11px] text-slate-400 leading-relaxed mb-4 text-left">{sub.description}</p>
            </div>

            <div className="flex flex-col gap-2 pt-2 border-t border-slate-900/60 mt-2">
              <button
                type="button"
                onClick={() => setSelectedCurriculumSubject(sub)}
                className="w-full py-2 bg-slate-900 hover:bg-slate-850 border border-slate-800 text-slate-200 hover:text-white font-bold rounded-xl text-[10px] transition text-center cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Network className="h-3 w-3 text-[#007c8c] dark:text-teal-400" />
                <span>Study Branches &amp; Notes</span>
              </button>

              <Link
                href="/dashboard/notes/"
                className="w-full py-2 bg-[#007c8c]/10 hover:bg-[#007c8c]/20 border border-[#007c8c]/25 text-[#007c8c] dark:text-teal-300 font-bold rounded-xl text-[10px] transition text-center flex items-center justify-center gap-1.5"
              >
                <BookMarked className="h-3 w-3" />
                <span>Shared Student &amp; Faculty Notes</span>
              </Link>

              {sub.labType && (
                <Link
                  href={`/dashboard/labs/${sub.labType}/`}
                  className="w-full py-2 bg-gradient-to-r from-[#0d2d7c] to-[#007c8c] hover:from-[#123996] hover:to-[#008fa1] text-white font-black rounded-xl text-[10px] transition text-center cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <Sparkles className="h-3 w-3" />
                  <span>Launch {sub.labName}</span>
                </Link>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
