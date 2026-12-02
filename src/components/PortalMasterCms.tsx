"use client";
import React, { useState } from 'react';
import Link from 'next/link';
import {
  BookMarked, Building2, CheckCircle2, ClipboardList, Edit3, Eye, EyeOff,
  GraduationCap, Layout, Pin, Plus, RotateCcw, Save, ShieldCheck, Sliders,
  Sparkles, Trash2
} from 'lucide-react';
import { useApp } from '../providers/AppProvider';
import { useDashboard } from '../app/dashboard/DashboardContext';
import { mergeLabModules, mergeSubjectsWithAdmin } from '../app/dashboard/curriculumData';
import { CustomSubjectEntry, LabConfig } from '../types';

type CmsSection = 'labs' | 'subjects' | 'notes' | 'portal';

export default function PortalMasterCms() {
  const { student, theme } = useApp();
  const {
    systemSettings,
    setSystemSettings,
    notes,
    updateSubjectNote,
    deleteSubjectNote,
    addAuditLog,
    setShowRewardNotification
  } = useDashboard();

  const isDark = theme === 'dark';
  const [section, setSection] = useState<CmsSection>('labs');

  // --- Labs CMS State ---
  const allLabs = mergeLabModules(student, systemSettings?.customLabs, true);
  const [editingLab, setEditingLab] = useState<LabConfig | null>(null);
  const [labSpecsText, setLabSpecsText] = useState('');

  // --- Subjects CMS State ---
  const [subCourse, setSubCourse] = useState<'B.Pharm' | 'M.Pharm' | 'Pharm.D' | 'PhD'>(
    student?.college?.course || 'B.Pharm'
  );
  const [subSem, setSubSem] = useState<number>(student?.college?.semester || 1);
  const currentSubjects = mergeSubjectsWithAdmin(subCourse, subSem, systemSettings?.customSubjects);
  const [editingSub, setEditingSub] = useState<CustomSubjectEntry | null>(null);
  const [subBranchesText, setSubBranchesText] = useState('');

  // --- Portal Branding & Tabs State ---
  const [portalTitle, setPortalTitle] = useState<string>(
    systemSettings?.portalTitle || 'MALLA REDDY INSTITUTE OF PHARMACEUTICAL SCIENCES'
  );
  const [portalSubtitle, setPortalSubtitle] = useState<string>(
    systemSettings?.portalSubtitle || 'MRIPS CODEX WHERE PHARMA EDUCATION MEETS AI'
  );
  const [heroBadgeText, setHeroBadgeText] = useState<string>(
    systemSettings?.heroBadgeText || 'AI & ML Portal'
  );
  const [studyTipTitle, setStudyTipTitle] = useState<string>(
    systemSettings?.studyTipTitle || "Professor's Tip: QSAR Modelling"
  );
  const [studyTipBody, setStudyTipBody] = useState<string>(
    systemSettings?.studyTipBody || ''
  );

  if (!student) return null;

  const notify = (msg: string) => {
    setShowRewardNotification(msg);
    setTimeout(() => setShowRewardNotification(null), 3500);
  };

  // --- Save Lab Override or Custom Lab ---
  const handleSaveLab = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingLab || !editingLab.name.trim()) return;

    const specs = labSpecsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const updatedLab: LabConfig = {
      ...editingLab,
      specs: specs.length > 0 ? specs : ['Interactive Simulation'],
    };

    const existingList: LabConfig[] = Array.isArray(systemSettings?.customLabs)
      ? systemSettings.customLabs
      : [];
    const nextList = existingList.some((l) => l.id === updatedLab.id)
      ? existingList.map((l) => (l.id === updatedLab.id ? updatedLab : l))
      : [...existingList, updatedLab];

    setSystemSettings((prev: any) => ({ ...prev, customLabs: nextList }));
    addAuditLog(`Admin updated laboratory "${updatedLab.name}"`, 'CMS');
    setEditingLab(null);
    notify(`Saved laboratory "${updatedLab.name}"!`);
  };

  const handleToggleLabEnabled = (lab: any) => {
    const existingList: LabConfig[] = Array.isArray(systemSettings?.customLabs)
      ? systemSettings.customLabs
      : [];
    const existing = existingList.find((l) => l.id === lab.id);
    const updated: LabConfig = existing
      ? { ...existing, enabled: !lab.enabled }
      : {
          id: lab.id,
          name: lab.name,
          cat: lab.cat,
          typeLabel: lab.typeLabel,
          location: lab.location,
          desc: lab.desc,
          specs: lab.specs,
          bgImg: lab.bgImg,
          xp: lab.xp,
          maxXP: lab.maxXP,
          href: lab.href,
          enabled: !lab.enabled,
        };

    const nextList = existing
      ? existingList.map((l) => (l.id === lab.id ? updated : l))
      : [...existingList, updated];

    setSystemSettings((prev: any) => ({ ...prev, customLabs: nextList }));
    notify(`${updated.enabled ? 'Enabled' : 'Disabled'} lab "${lab.name}".`);
  };

  const handleDeleteCustomLab = (labId: string, name: string) => {
    if (!confirm(`Remove custom lab "${name}"?`)) return;
    const existingList: LabConfig[] = Array.isArray(systemSettings?.customLabs)
      ? systemSettings.customLabs
      : [];
    setSystemSettings((prev: any) => ({
      ...prev,
      customLabs: existingList.filter((l) => l.id !== labId),
    }));
    notify(`Removed "${name}".`);
  };

  // --- Save Subject Edit or Addition ---
  const handleSaveSubject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSub || !editingSub.name.trim() || !editingSub.code.trim()) return;

    const branches = subBranchesText
      .split('\n')
      .map((b) => b.trim())
      .filter(Boolean);

    const payload: CustomSubjectEntry = {
      ...editingSub,
      code: editingSub.code.trim().toUpperCase(),
      branches: branches.length > 0 ? branches : ['Unit 1', 'Unit 2'],
    };

    const existingList: CustomSubjectEntry[] = Array.isArray(systemSettings?.customSubjects)
      ? systemSettings.customSubjects
      : [];
    const matchIdx = existingList.findIndex(
      (s) =>
        s.code.toUpperCase() === payload.code &&
        s.course === payload.course &&
        Number(s.semester) === Number(payload.semester)
    );
    const nextList =
      matchIdx >= 0
        ? existingList.map((s, idx) => (idx === matchIdx ? payload : s))
        : [...existingList, payload];

    setSystemSettings((prev: any) => ({ ...prev, customSubjects: nextList }));
    addAuditLog(`Admin saved subject "${payload.code} - ${payload.name}" (${payload.course} Sem ${payload.semester})`, 'CMS');
    setEditingSub(null);
    notify(`Saved subject ${payload.code} — ${payload.name}!`);
  };

  const handleHideOrRemoveSubject = (sub: any) => {
    if (!confirm(`Hide/remove subject "${sub.code} - ${sub.name}" from ${subCourse} Sem ${subSem}?`)) return;
    const existingList: CustomSubjectEntry[] = Array.isArray(systemSettings?.customSubjects)
      ? systemSettings.customSubjects
      : [];
    const payload: CustomSubjectEntry = {
      code: sub.code,
      name: sub.name,
      course: subCourse,
      semester: subSem,
      description: sub.description,
      branches: sub.branches || [],
      notes: sub.notes || '',
      disabled: true,
    };
    const matchIdx = existingList.findIndex(
      (s) => s.code.toUpperCase() === sub.code.toUpperCase() && s.course === subCourse && Number(s.semester) === subSem
    );
    const nextList =
      matchIdx >= 0
        ? existingList.map((s, idx) => (idx === matchIdx ? payload : s))
        : [...existingList, payload];
    setSystemSettings((prev: any) => ({ ...prev, customSubjects: nextList }));
    notify(`Removed "${sub.name}" from ${subCourse} Sem ${subSem}.`);
  };

  // --- Save Portal Branding & Tabs ---
  const handleSavePortalBranding = (e: React.FormEvent) => {
    e.preventDefault();
    setSystemSettings((prev: any) => ({
      ...prev,
      portalTitle: portalTitle.trim(),
      portalSubtitle: portalSubtitle.trim(),
      heroBadgeText: heroBadgeText.trim(),
      studyTipTitle: studyTipTitle.trim(),
      studyTipBody: studyTipBody.trim(),
    }));
    addAuditLog('Updated MRIPS CODEX global branding, banner, and study tip.', 'CMS');
    notify('Saved global MRIPS CODEX portal settings!');
  };

  const disabledTabs: string[] = Array.isArray(systemSettings?.disabledTabs) ? systemSettings.disabledTabs : [];
  const toggleTabVisibility = (tabId: string) => {
    const next = disabledTabs.includes(tabId)
      ? disabledTabs.filter((id) => id !== tabId)
      : [...disabledTabs, tabId];
    setSystemSettings((prev: any) => ({ ...prev, disabledTabs: next }));
    notify(`Updated navigation visibility for "${tabId}".`);
  };

  return (
    <div
      className={`rounded-3xl border p-5 sm:p-6 space-y-5 shadow-lg ${isDark ? 'bg-slate-900/75 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-900'
        }`}
    >
      {/* Header + Quick Assignment Studio Link */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div className="text-left space-y-1">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-purple-500/15 border border-purple-500/25 text-purple-600 dark:text-purple-300 text-[10px] font-black uppercase tracking-widest">
            <Sparkles className="h-3 w-3" />
            <span>Master Portal Control (All Rights Active)</span>
          </div>
          <h3 className="text-lg sm:text-xl font-black text-[#0d2d7c] dark:text-white">
            MRIPS CODEX Content &amp; Feature Editor
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Modify laboratories, curriculum subjects, student-shared notes, portal tabs, banners, and question formats live.
          </p>
        </div>

        <Link
          href="/dashboard/assignments/"
          className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-[#0d2d7c] to-[#007c8c] text-white text-xs font-extrabold flex items-center justify-center gap-1.5 shadow-md shrink-0"
        >
          <ClipboardList className="h-4 w-4" />
          <span>Give Work (MCQs / Blanks / 2-Marks)</span>
        </Link>
      </div>

      {/* CMS Sub-Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'labs', label: `Laboratories (${allLabs.length})`, icon: Building2 },
          { id: 'subjects', label: `Subjects & Syllabus (${currentSubjects.length})`, icon: GraduationCap },
          { id: 'notes', label: `Student Notes Moderation (${notes.length})`, icon: BookMarked },
          { id: 'portal', label: 'Portal Branding & Tab Controls', icon: Layout },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = section === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSection(tab.id as CmsSection)}
              className={`px-3.5 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 border cursor-pointer transition ${active
                  ? 'bg-[#007c8c] text-white border-[#007c8c] shadow-sm'
                  : isDark
                    ? 'bg-slate-950 border-slate-800 text-slate-300 hover:border-teal-500/40'
                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-[#007c8c]'
                }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* ==================== SECTION 1: LABORATORIES CMS ==================== */}
      {section === 'labs' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-slate-600 dark:text-slate-400">
              Edit existing laboratories, disable modules, or create brand-new custom labs.
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  if (confirm('Reset all lab overrides back to defaults?')) {
                    setSystemSettings((prev: any) => ({ ...prev, customLabs: [] }));
                    notify('Reset laboratories to defaults.');
                  }
                }}
                className={`px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1 cursor-pointer ${isDark ? 'bg-slate-950 border-slate-800 text-slate-300' : 'bg-slate-50 border-slate-300 text-slate-700'}`}
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset Defaults</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setEditingLab({
                    id: `custom-lab-${Date.now()}`,
                    name: '',
                    cat: 'chemistry',
                    typeLabel: 'CUSTOM LAB',
                    location: '🧪 Dept. of Pharmacology',
                    desc: '',
                    specs: ['Interactive Module', '2026 Syllabus'],
                    bgImg: 'https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?q=80&w=800&auto=format&fit=crop',
                    xp: '+300 XP',
                    maxXP: 300,
                    href: '/dashboard/labs/compound/',
                    enabled: true,
                    isCustom: true,
                  });
                  setLabSpecsText('Interactive Module, 2026 Syllabus');
                }}
                className="px-3.5 py-1.5 rounded-xl bg-[#0d2d7c] text-white text-xs font-extrabold flex items-center gap-1 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Custom Lab</span>
              </button>
            </div>
          </div>

          {editingLab && (
            <form onSubmit={handleSaveLab} className={`p-4 rounded-2xl border border-[#007c8c] space-y-3 ${isDark ? 'bg-slate-950' : 'bg-teal-50/40'}`}>
              <div className="flex items-center justify-between">
                <span className="text-xs font-black text-[#007c8c] dark:text-teal-300 uppercase">
                  Editing Lab: {editingLab.name || 'New Custom Laboratory'}
                </span>
                <button type="button" onClick={() => setEditingLab(null)} className="text-xs text-slate-500 hover:underline cursor-pointer">
                  Cancel
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-left">
                <div>
                  <label className="text-[11px] font-bold block mb-1">Lab Name *</label>
                  <input
                    type="text"
                    required
                    value={editingLab.name}
                    onChange={(e) => setEditingLab({ ...editingLab, name: e.target.value })}
                    className={`w-full px-3 py-1.5 rounded-lg border text-xs ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-300'}`}
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold block mb-1">Badge Label</label>
                  <input
                    type="text"
                    value={editingLab.typeLabel}
                    onChange={(e) => setEditingLab({ ...editingLab, typeLabel: e.target.value })}
                    className={`w-full px-3 py-1.5 rounded-lg border text-xs ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-300'}`}
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold block mb-1">Category</label>
                  <select
                    value={editingLab.cat}
                    onChange={(e) => setEditingLab({ ...editingLab, cat: e.target.value })}
                    className={`w-full px-3 py-1.5 rounded-lg border text-xs ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-300'}`}
                  >
                    <option value="chemistry">Chemistry (GNN)</option>
                    <option value="code">Coding (RDKit)</option>
                    <option value="circuits">Circuits / Physiology</option>
                    <option value="quiz">Quiz</option>
                    <option value="ml">Deep Learning</option>
                    <option value="clinical">Clinical PK/PD</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-left">
                <div>
                  <label className="text-[11px] font-bold block mb-1">Department / Location</label>
                  <input
                    type="text"
                    value={editingLab.location}
                    onChange={(e) => setEditingLab({ ...editingLab, location: e.target.value })}
                    className={`w-full px-3 py-1.5 rounded-lg border text-xs ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-300'}`}
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold block mb-1">XP Display Text</label>
                  <input
                    type="text"
                    value={editingLab.xp}
                    onChange={(e) => setEditingLab({ ...editingLab, xp: e.target.value })}
                    className={`w-full px-3 py-1.5 rounded-lg border text-xs ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-300'}`}
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold block mb-1">Specs (comma separated)</label>
                  <input
                    type="text"
                    value={labSpecsText}
                    onChange={(e) => setLabSpecsText(e.target.value)}
                    className={`w-full px-3 py-1.5 rounded-lg border text-xs ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-300'}`}
                  />
                </div>
              </div>
              <div className="text-left">
                <label className="text-[11px] font-bold block mb-1">Description *</label>
                <textarea
                  rows={2}
                  required
                  value={editingLab.desc}
                  onChange={(e) => setEditingLab({ ...editingLab, desc: e.target.value })}
                  className={`w-full px-3 py-1.5 rounded-lg border text-xs ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-300'}`}
                />
              </div>
              <div className="flex justify-end">
                <button type="submit" className="px-4 py-1.5 rounded-xl bg-[#007c8c] text-white text-xs font-extrabold flex items-center gap-1 cursor-pointer">
                  <Save className="h-3.5 w-3.5" />
                  <span>Save Laboratory</span>
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {allLabs.map((lab) => (
              <div
                key={lab.id}
                className={`p-4 rounded-2xl border flex items-start justify-between gap-3 ${!lab.enabled ? 'opacity-60' : ''
                  } ${isDark ? 'bg-slate-950/60 border-slate-800' : 'bg-slate-50 border-slate-200'}`}
              >
                <div className="text-left space-y-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-xs font-black text-slate-900 dark:text-white">{lab.name}</span>
                    <span className="px-2 py-0.5 text-[9px] font-mono rounded-full bg-[#007c8c]/15 text-[#007c8c] dark:text-teal-300 font-bold">
                      {lab.typeLabel}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-600 dark:text-slate-400 line-clamp-2">{lab.desc}</p>
                  <span className="text-[10px] font-mono text-slate-500 block">{lab.xp} • {lab.location}</span>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleToggleLabEnabled(lab)}
                    title={lab.enabled ? 'Hide Lab from Students' : 'Show Lab'}
                    className={`p-1.5 rounded-lg border text-xs cursor-pointer ${lab.enabled ? 'text-emerald-600 border-emerald-500/30 bg-emerald-500/10' : 'text-slate-400 border-slate-700'}`}
                  >
                    {lab.enabled ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingLab({
                        id: lab.id,
                        name: lab.name,
                        cat: lab.cat,
                        typeLabel: lab.typeLabel,
                        location: lab.location,
                        desc: lab.desc,
                        specs: lab.specs,
                        bgImg: lab.bgImg,
                        xp: lab.xp,
                        maxXP: lab.maxXP,
                        href: lab.href,
                        enabled: lab.enabled,
                        isCustom: lab.isCustom,
                      });
                      setLabSpecsText((lab.specs || []).join(', '));
                    }}
                    className="p-1.5 rounded-lg border border-blue-500/30 bg-blue-500/10 text-blue-500 cursor-pointer"
                    title="Edit Lab"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                  </button>
                  {lab.isCustom && (
                    <button
                      type="button"
                      onClick={() => handleDeleteCustomLab(lab.id, lab.name)}
                      className="p-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 text-rose-500 cursor-pointer"
                      title="Delete Custom Lab"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ==================== SECTION 2: SUBJECTS & CURRICULUM CMS ==================== */}
      {section === 'subjects' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={subCourse}
                onChange={(e) => setSubCourse(e.target.value as any)}
                className={`px-3 py-1.5 rounded-xl border text-xs font-bold ${isDark ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-300'}`}
              >
                <option value="B.Pharm">B.Pharm</option>
                <option value="M.Pharm">M.Pharm</option>
                <option value="Pharm.D">Pharm.D</option>
                <option value="PhD">PhD</option>
              </select>
              <select
                value={subSem}
                onChange={(e) => setSubSem(Number(e.target.value))}
                className={`px-3 py-1.5 rounded-xl border text-xs font-bold ${isDark ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-300'}`}
              >
                {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                  <option key={s} value={s}>Semester {s}</option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={() => {
                setEditingSub({
                  code: `CUSTOM-${Date.now().toString().slice(-3)}`,
                  name: '',
                  course: subCourse,
                  semester: subSem,
                  description: '',
                  branches: ['Unit 1: Foundations', 'Unit 2: Clinical Applications'],
                  notes: '',
                });
                setSubBranchesText('Unit 1: Foundations\nUnit 2: Clinical Applications');
              }}
              className="px-3.5 py-1.5 rounded-xl bg-[#007c8c] text-white text-xs font-extrabold flex items-center gap-1 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Subject to {subCourse} Sem {subSem}</span>
            </button>
          </div>

          {editingSub && (
            <form onSubmit={handleSaveSubject} className={`p-4 rounded-2xl border border-[#007c8c] space-y-3 text-left ${isDark ? 'bg-slate-950' : 'bg-teal-50/40'}`}>
              <div className="flex items-center justify-between">
                <span className="text-xs font-black text-[#007c8c] uppercase">
                  Edit / Add Subject ({subCourse} Sem {subSem})
                </span>
                <button type="button" onClick={() => setEditingSub(null)} className="text-xs text-slate-500 cursor-pointer">Cancel</button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-[11px] font-bold block mb-1">Subject Code *</label>
                  <input
                    type="text"
                    required
                    value={editingSub.code}
                    onChange={(e) => setEditingSub({ ...editingSub, code: e.target.value })}
                    className={`w-full px-3 py-1.5 rounded-lg border text-xs font-mono ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-300'}`}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-[11px] font-bold block mb-1">Subject Name *</label>
                  <input
                    type="text"
                    required
                    value={editingSub.name}
                    onChange={(e) => setEditingSub({ ...editingSub, name: e.target.value })}
                    className={`w-full px-3 py-1.5 rounded-lg border text-xs ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-300'}`}
                  />
                </div>
              </div>
              <div>
                <label className="text-[11px] font-bold block mb-1">Description *</label>
                <input
                  type="text"
                  required
                  value={editingSub.description}
                  onChange={(e) => setEditingSub({ ...editingSub, description: e.target.value })}
                  className={`w-full px-3 py-1.5 rounded-lg border text-xs ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-300'}`}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-bold block mb-1">Branches / Units (one per line)</label>
                  <textarea
                    rows={3}
                    value={subBranchesText}
                    onChange={(e) => setSubBranchesText(e.target.value)}
                    className={`w-full px-3 py-1.5 rounded-lg border text-xs ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-300'}`}
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold block mb-1">Faculty Lecture Notes</label>
                  <textarea
                    rows={3}
                    value={editingSub.notes}
                    onChange={(e) => setEditingSub({ ...editingSub, notes: e.target.value })}
                    className={`w-full px-3 py-1.5 rounded-lg border text-xs ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-300'}`}
                  />
                </div>
              </div>
              <div className="flex justify-end">
                <button type="submit" className="px-4 py-1.5 rounded-xl bg-[#007c8c] text-white text-xs font-extrabold cursor-pointer">
                  Save Subject
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {currentSubjects.map((sub) => (
              <div key={sub.code} className={`p-4 rounded-2xl border flex items-start justify-between gap-3 ${isDark ? 'bg-slate-950/60 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                <div className="text-left space-y-1">
                  <span className="px-2 py-0.5 text-[9px] font-mono font-bold rounded bg-[#0d2d7c] text-white inline-block">{sub.code}</span>
                  <h4 className="text-xs font-black text-slate-900 dark:text-white">{sub.name}</h4>
                  <p className="text-[11px] text-slate-600 dark:text-slate-400 line-clamp-2">{sub.description}</p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingSub({
                        code: sub.code,
                        name: sub.name,
                        course: subCourse,
                        semester: subSem,
                        description: sub.description,
                        branches: sub.branches || [],
                        notes: sub.notes || '',
                        labType: sub.labType,
                        labName: sub.labName,
                      });
                      setSubBranchesText((sub.branches || []).join('\n'));
                    }}
                    className="p-1.5 rounded-lg border border-blue-500/30 bg-blue-500/10 text-blue-500 cursor-pointer"
                    title="Edit Subject"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleHideOrRemoveSubject(sub)}
                    className="p-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 text-rose-500 cursor-pointer"
                    title="Remove Subject"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ==================== SECTION 3: NOTES MODERATION ==================== */}
      {section === 'notes' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-600 dark:text-slate-400">
              Pin official study guides, mark student notes as Faculty Verified, or remove spam.
            </span>
            <Link href="/dashboard/notes/" className="text-xs font-bold text-[#007c8c] hover:underline">
              Open Full Notes Hub →
            </Link>
          </div>
          {notes.map((note) => (
            <div key={note.id} className={`p-3.5 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${isDark ? 'bg-slate-950/60 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
              <div className="text-left">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 text-[9px] font-mono font-bold rounded bg-[#0d2d7c] text-white">{note.subjectCode}</span>
                  <span className="text-xs font-black">{note.title}</span>
                </div>
                <span className="text-[11px] text-slate-500">By {note.authorName} • {note.likes} likes</span>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => updateSubjectNote({ ...note, pinned: !note.pinned })}
                  className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold flex items-center gap-1 cursor-pointer ${note.pinned ? 'bg-amber-500/20 border-amber-500/40 text-amber-600 dark:text-amber-300' : 'border-slate-300 dark:border-slate-700'}`}
                >
                  <Pin className="h-3 w-3" /> {note.pinned ? 'Pinned' : 'Pin'}
                </button>
                <button
                  type="button"
                  onClick={() => updateSubjectNote({ ...note, verified: !note.verified })}
                  className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold flex items-center gap-1 cursor-pointer ${note.verified ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-600 dark:text-emerald-300' : 'border-slate-300 dark:border-slate-700'}`}
                >
                  <CheckCircle2 className="h-3 w-3" /> {note.verified ? 'Verified' : 'Verify'}
                </button>
                <button
                  type="button"
                  onClick={() => deleteSubjectNote(note.id)}
                  className="p-1.5 rounded-lg border border-rose-500/30 text-rose-500 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ==================== SECTION 4: PORTAL BRANDING & TABS ==================== */}
      {section === 'portal' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <form onSubmit={handleSavePortalBranding} className="space-y-3 text-left">
            <h4 className="text-xs font-black uppercase tracking-wider text-[#007c8c] flex items-center gap-1.5">
              <Sliders className="h-3.5 w-3.5" /> Global Portal Text &amp; Hero Settings
            </h4>
            <div>
              <label className="text-[11px] font-bold block mb-1">Top Hero Badge Pill</label>
              <input
                type="text"
                value={heroBadgeText}
                onChange={(e) => setHeroBadgeText(e.target.value)}
                className={`w-full px-3 py-1.5 rounded-xl border text-xs ${isDark ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-300'}`}
              />
            </div>
            <div>
              <label className="text-[11px] font-bold block mb-1">Portal Tagline Pill</label>
              <input
                type="text"
                value={portalSubtitle}
                onChange={(e) => setPortalSubtitle(e.target.value)}
                className={`w-full px-3 py-1.5 rounded-xl border text-xs ${isDark ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-300'}`}
              />
            </div>
            <div>
              <label className="text-[11px] font-bold block mb-1">Home Study Tip Title</label>
              <input
                type="text"
                value={studyTipTitle}
                onChange={(e) => setStudyTipTitle(e.target.value)}
                className={`w-full px-3 py-1.5 rounded-xl border text-xs ${isDark ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-300'}`}
              />
            </div>
            <div>
              <label className="text-[11px] font-bold block mb-1">Home Study Tip Content</label>
              <textarea
                rows={3}
                value={studyTipBody}
                onChange={(e) => setStudyTipBody(e.target.value)}
                className={`w-full px-3 py-1.5 rounded-xl border text-xs ${isDark ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-300'}`}
              />
            </div>
            <button type="submit" className="px-4 py-2 rounded-xl bg-[#007c8c] text-white text-xs font-extrabold cursor-pointer">
              Save Portal Content
            </button>
          </form>

          <div className="space-y-3 text-left">
            <h4 className="text-xs font-black uppercase tracking-wider text-[#0d2d7c] dark:text-blue-300 flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5" /> Student Navigation Tab Visibility
            </h4>
            <p className="text-[11px] text-slate-500">
              Toggle which tabs students can see in the navigation bar (Staff always retain full access).
            </p>
            <div className="grid grid-cols-2 gap-2">
              {['missions', 'assignments', 'subjects', 'notes', 'labs', 'leaderboard', 'profile', 'community'].map((tabId) => {
                const isHidden = disabledTabs.includes(tabId);
                return (
                  <button
                    key={tabId}
                    type="button"
                    onClick={() => toggleTabVisibility(tabId)}
                    className={`px-3 py-2 rounded-xl border text-xs font-bold flex items-center justify-between cursor-pointer capitalize ${isHidden
                        ? 'border-rose-500/30 bg-rose-500/10 text-rose-500'
                        : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                      }`}
                  >
                    <span>{tabId}</span>
                    <span>{isHidden ? 'Hidden' : 'Visible'}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
