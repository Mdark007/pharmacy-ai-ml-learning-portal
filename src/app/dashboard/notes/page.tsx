"use client";
import React, { useState } from 'react';
import {
  BookMarked, CheckCircle2, Copy, ExternalLink, FileText, Filter, Heart,
  Pin, Plus, Search, ShieldCheck, Sparkles, Trash2, X
} from 'lucide-react';
import { useApp } from '../../../providers/AppProvider';
import { useDashboard } from '../DashboardContext';
import { SubjectNote } from '../../../types';

export default function NotesPage() {
  const { student, theme } = useApp();
  const {
    notes,
    addSubjectNote,
    updateSubjectNote,
    deleteSubjectNote,
    toggleNoteLike,
    effectiveSubjects,
    setShowRewardNotification
  } = useDashboard();

  const [selectedSubjectFilter, setSelectedSubjectFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [onlyVerified, setOnlyVerified] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [expandedNoteId, setExpandedNoteId] = useState<string | null>(null);

  // Form state
  const [noteTitle, setNoteTitle] = useState('');
  const [noteSubjectCode, setNoteSubjectCode] = useState('');
  const [noteUnit, setNoteUnit] = useState('');
  const [noteContent, setNoteContent] = useState('');
  const [noteResourceUrl, setNoteResourceUrl] = useState('');

  if (!student) return null;

  const isStaff = Boolean(student.role && student.role !== 'student');
  const course = student.college?.course || 'B.Pharm';
  const semester = student.college?.semester || 1;
  const isDark = theme === 'dark';

  const subjectOptions = effectiveSubjects;
  const defaultSubject = subjectOptions[0] || { code: 'BP101T', name: 'General Pharmacy' };

  const handleOpenShare = () => {
    setNoteSubjectCode(selectedSubjectFilter !== 'all' ? selectedSubjectFilter : defaultSubject.code);
    setShowShareModal(true);
  };

  const handleCreateNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteTitle.trim() || !noteContent.trim()) return;

    const chosenSub = subjectOptions.find((s) => s.code === noteSubjectCode) || defaultSubject;
    const newNote: SubjectNote = {
      id: `note-${Date.now()}`,
      title: noteTitle.trim(),
      subjectCode: chosenSub.code,
      subjectName: chosenSub.name,
      course,
      semester,
      unit: noteUnit.trim() || 'General Unit',
      content: noteContent.trim(),
      resourceUrl: noteResourceUrl.trim() || undefined,
      authorId: student.id,
      authorName: student.name,
      authorRole: student.role || 'student',
      createdAt: new Date().toISOString(),
      likes: 0,
      likedBy: [],
      pinned: isStaff,
      verified: isStaff
    };

    addSubjectNote(newNote);
    setNoteTitle('');
    setNoteUnit('');
    setNoteContent('');
    setNoteResourceUrl('');
    setShowShareModal(false);
    setShowRewardNotification(`Shared study notes "${newNote.title}" under ${chosenSub.code}!`);
    setTimeout(() => setShowRewardNotification(null), 3500);
  };

  const handleCopyNote = async (note: SubjectNote) => {
    try {
      await navigator.clipboard.writeText(`${note.title} (${note.subjectCode} - ${note.subjectName})\n\n${note.content}`);
      setShowRewardNotification('Note copied to clipboard!');
      setTimeout(() => setShowRewardNotification(null), 2000);
    } catch {
      // Ignore clipboard failures on non-HTTPS contexts
    }
  };

  const filteredNotes = [...notes]
    .filter((n) => {
      if (selectedSubjectFilter !== 'all' && n.subjectCode !== selectedSubjectFilter) return false;
      if (onlyVerified && !n.verified && !n.pinned) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          n.title.toLowerCase().includes(q) ||
          n.subjectName.toLowerCase().includes(q) ||
          n.subjectCode.toLowerCase().includes(q) ||
          n.content.toLowerCase().includes(q) ||
          (n.unit || '').toLowerCase().includes(q) ||
          n.authorName.toLowerCase().includes(q)
        );
      }
      return true;
    })
    .sort((a, b) => {
      if (Boolean(a.pinned) !== Boolean(b.pinned)) return a.pinned ? -1 : 1;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

  return (
    <div id="subject-notes-section" className="space-y-6">
      {/* Header Bar */}
      <div
        data-gsap-hero
        className={`p-6 rounded-3xl border flex flex-col md:flex-row md:items-center justify-between gap-4 ${isDark ? 'bg-slate-900/60 border-slate-800' : 'bg-white border-slate-200 shadow-sm'
          }`}
      >
        <div className="flex items-start gap-3.5 text-left">
          <div className="p-3 rounded-2xl bg-[#007c8c]/15 text-[#007c8c] dark:text-teal-300 border border-[#007c8c]/25 shrink-0">
            <BookMarked className="h-6 w-6" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl font-black text-[#0d2d7c] dark:text-white">
                Subject-Wise Study Notes Hub
              </h2>
              <span className="px-2.5 py-0.5 text-[10px] font-mono font-bold rounded-full bg-teal-50 dark:bg-teal-500/15 text-[#007c8c] dark:text-teal-300 border border-teal-200 dark:border-teal-500/20">
                {course} • Sem {semester}
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
              Share, browse, and revise peer and faculty study notes organized subject-by-subject.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleOpenShare}
          className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-[#0d2d7c] to-[#007c8c] hover:from-[#123996] hover:to-[#008fa1] text-white text-xs font-extrabold flex items-center justify-center gap-1.5 shadow-md shadow-[#007c8c]/20 cursor-pointer transition shrink-0"
        >
          <Plus className="h-4 w-4" />
          <span>Share Subject Notes</span>
        </button>
      </div>

      {/* Filters + Search */}
      <div className={`p-4 rounded-2xl border space-y-3 ${isDark ? 'bg-slate-900/40 border-slate-800' : 'bg-slate-50/90 border-slate-200'}`}>
        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
          <div className={`flex items-center gap-2 px-3.5 py-2 rounded-xl border flex-1 ${isDark ? 'bg-slate-950 border-slate-800 text-white' : 'bg-white border-slate-300 text-slate-900'}`}>
            <Search className="h-3.5 w-3.5 text-[#007c8c]" />
            <input
              type="text"
              placeholder="Search notes by title, subject code, unit, or author..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-transparent text-xs font-medium w-full focus:outline-none placeholder:text-slate-400"
            />
          </div>

          <button
            type="button"
            onClick={() => setOnlyVerified((v) => !v)}
            className={`px-3.5 py-2 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition ${onlyVerified
                ? 'bg-[#007c8c] text-white border-[#007c8c]'
                : isDark
                  ? 'bg-slate-950 border-slate-800 text-slate-300 hover:border-teal-500/40'
                  : 'bg-white border-slate-300 text-slate-700 hover:border-[#007c8c]'
              }`}
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Faculty Verified Only</span>
          </button>
        </div>

        {/* Subject Pills */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          <Filter className="h-3.5 w-3.5 text-[#007c8c] mr-1" />
          <button
            type="button"
            onClick={() => setSelectedSubjectFilter('all')}
            className={`px-3 py-1 rounded-xl text-[11px] font-bold cursor-pointer transition ${selectedSubjectFilter === 'all'
                ? 'bg-[#0d2d7c] text-white shadow-xs'
                : isDark
                  ? 'bg-slate-950 text-slate-400 border border-slate-800 hover:text-white'
                  : 'bg-white text-slate-700 border border-slate-200 hover:border-[#007c8c]'
              }`}
          >
            All Subjects ({notes.length})
          </button>
          {subjectOptions.map((sub) => {
            const count = notes.filter((n) => n.subjectCode === sub.code).length;
            return (
              <button
                key={sub.code}
                type="button"
                onClick={() => setSelectedSubjectFilter(sub.code)}
                className={`px-3 py-1 rounded-xl text-[11px] font-bold cursor-pointer transition flex items-center gap-1.5 ${selectedSubjectFilter === sub.code
                    ? 'bg-[#007c8c] text-white shadow-xs'
                    : isDark
                      ? 'bg-slate-950 text-slate-300 border border-slate-800 hover:border-teal-500/40'
                      : 'bg-white text-slate-800 border border-slate-200 hover:border-[#007c8c]'
                  }`}
              >
                <span className="font-mono text-[10px] opacity-80">{sub.code}</span>
                <span className="truncate max-w-[140px]">{sub.name}</span>
                {count > 0 && <span className="opacity-75">({count})</span>}
              </button>
            );
          })}
        </div>
      </div>

      {/* Notes Grid */}
      {filteredNotes.length === 0 ? (
        <div className={`p-10 rounded-3xl border border-dashed text-center space-y-3 ${isDark ? 'border-slate-800 bg-slate-900/20' : 'border-slate-300 bg-white/70'}`}>
          <FileText className="h-9 w-9 text-[#007c8c] mx-auto opacity-70" />
          <h3 className="text-sm font-black text-slate-900 dark:text-white">No notes shared for this filter yet</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            Be the first to share unit summaries, key formulas, or lecture notes for this subject!
          </p>
          <button
            type="button"
            onClick={handleOpenShare}
            className="px-4 py-2 rounded-xl bg-[#007c8c] text-white text-xs font-bold cursor-pointer"
          >
            + Share First Note
          </button>
        </div>
      ) : (
        <div data-gsap-stagger className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredNotes.map((note) => {
            const likedByMe = (note.likedBy || []).includes(student.id);
            const canDelete = isStaff || note.authorId === student.id;
            const isExpanded = expandedNoteId === note.id;

            return (
              <div
                key={note.id}
                className={`p-5 rounded-3xl border flex flex-col justify-between gap-4 transition-all ${note.pinned
                    ? isDark
                      ? 'bg-teal-950/20 border-teal-500/40'
                      : 'bg-teal-50/50 border-[#007c8c]/50 shadow-sm'
                    : isDark
                      ? 'bg-slate-900/70 border-slate-800'
                      : 'bg-white border-slate-200 shadow-xs'
                  }`}
              >
                <div className="space-y-3 text-left">
                  {/* Top Badges */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="px-2.5 py-0.5 text-[10px] font-mono font-extrabold rounded-full bg-[#0d2d7c] text-white">
                        {note.subjectCode}
                      </span>
                      {note.unit && (
                        <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full border ${isDark ? 'bg-slate-950 border-slate-800 text-slate-300' : 'bg-slate-100 border-slate-200 text-slate-700'}`}>
                          {note.unit}
                        </span>
                      )}
                      {note.pinned && (
                        <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-300 border border-amber-500/30 flex items-center gap-1">
                          <Pin className="h-2.5 w-2.5" /> Pinned
                        </span>
                      )}
                      {note.verified && (
                        <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                          <CheckCircle2 className="h-2.5 w-2.5" /> Verified
                        </span>
                      )}
                    </div>

                    {isStaff && (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => updateSubjectNote({ ...note, pinned: !note.pinned })}
                          title={note.pinned ? 'Unpin Note' : 'Pin Note'}
                          className={`p-1.5 rounded-lg border text-[10px] cursor-pointer transition ${note.pinned
                              ? 'bg-amber-500/20 border-amber-500/40 text-amber-500'
                              : isDark
                                ? 'bg-slate-950 border-slate-800 text-slate-400 hover:text-amber-400'
                                : 'bg-slate-50 border-slate-200 text-slate-500 hover:text-amber-600'
                            }`}
                        >
                          <Pin className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => updateSubjectNote({ ...note, verified: !note.verified })}
                          title={note.verified ? 'Remove Verified Badge' : 'Mark Faculty Verified'}
                          className={`p-1.5 rounded-lg border text-[10px] cursor-pointer transition ${note.verified
                              ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-500'
                              : isDark
                                ? 'bg-slate-950 border-slate-800 text-slate-400 hover:text-emerald-400'
                                : 'bg-slate-50 border-slate-200 text-slate-500 hover:text-emerald-600'
                            }`}
                        >
                          <ShieldCheck className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}
                  </div>

                  <div>
                    <span className="text-[11px] font-bold text-[#007c8c] dark:text-teal-400 block">
                      {note.subjectName}
                    </span>
                    <h3 className="text-base font-black text-slate-900 dark:text-white mt-0.5">
                      {note.title}
                    </h3>
                  </div>

                  <div className={`p-3.5 rounded-2xl border text-xs leading-relaxed whitespace-pre-wrap ${isDark ? 'bg-slate-950/70 border-slate-800 text-slate-200' : 'bg-slate-50 border-slate-200 text-slate-800'} ${isExpanded ? '' : 'line-clamp-5'}`}>
                    {note.content}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setExpandedNoteId(isExpanded ? null : note.id)}
                      className="text-[11px] font-bold text-[#007c8c] dark:text-teal-400 hover:underline cursor-pointer"
                    >
                      {isExpanded ? 'Show less' : 'Read full notes'}
                    </button>

                    {note.resourceUrl && (
                      <a
                        href={note.resourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-600 dark:text-blue-400 hover:underline"
                      >
                        <ExternalLink className="h-3 w-3" />
                        <span>Open Attached PDF / Link</span>
                      </a>
                    )}
                  </div>
                </div>

                {/* Footer Meta & Actions */}
                <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 text-xs">
                  <div className="text-left">
                    <span className="font-bold text-slate-800 dark:text-slate-200 block text-[11px]">
                      {note.authorName}
                      {note.authorRole && note.authorRole !== 'student' && (
                        <span className="ml-1.5 text-[9px] font-mono uppercase px-1.5 py-0.5 rounded bg-purple-500/15 text-purple-500">
                          {note.authorRole}
                        </span>
                      )}
                    </span>
                    <span className="text-[10px] text-slate-500">
                      {new Date(note.createdAt).toLocaleDateString()}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => toggleNoteLike(note.id)}
                      className={`px-2.5 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1 cursor-pointer transition ${likedByMe
                          ? 'bg-rose-500/15 border-rose-500/40 text-rose-500'
                          : isDark
                            ? 'bg-slate-950 border-slate-800 text-slate-300 hover:border-rose-500/40'
                            : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-rose-400'
                        }`}
                    >
                      <Heart className={`h-3.5 w-3.5 ${likedByMe ? 'fill-rose-500' : ''}`} />
                      <span>{note.likes || 0}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleCopyNote(note)}
                      title="Copy Notes Text"
                      className={`p-1.5 rounded-xl border cursor-pointer transition ${isDark ? 'bg-slate-950 border-slate-800 text-slate-300 hover:text-white' : 'bg-slate-50 border-slate-200 text-slate-600 hover:text-slate-900'}`}
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </button>

                    {canDelete && (
                      <button
                        type="button"
                        onClick={() => {
                          if (confirm(`Delete note "${note.title}"?`)) {
                            deleteSubjectNote(note.id);
                          }
                        }}
                        title="Delete Note"
                        className={`p-1.5 rounded-xl border cursor-pointer transition ${isDark ? 'bg-slate-950 border-slate-800 text-slate-400 hover:text-rose-400' : 'bg-slate-50 border-slate-200 text-slate-500 hover:text-rose-600'}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Share Subject Note Modal */}
      {showShareModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm">
          <div className={`w-full max-w-lg rounded-3xl border p-6 shadow-2xl space-y-4 ${isDark ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-900'}`}>
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <h3 className="text-base font-black flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[#007c8c]" />
                <span>Share Subject-Wise Study Notes</span>
              </h3>
              <button
                type="button"
                onClick={() => setShowShareModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateNote} className="space-y-3.5 text-left">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold block mb-1">Subject *</label>
                  <select
                    value={noteSubjectCode || defaultSubject.code}
                    onChange={(e) => setNoteSubjectCode(e.target.value)}
                    className={`w-full px-3 py-2 rounded-xl border text-xs font-semibold ${isDark ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'}`}
                  >
                    {subjectOptions.map((sub) => (
                      <option key={sub.code} value={sub.code}>
                        {sub.code} — {sub.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold block mb-1">Unit / Chapter</label>
                  <input
                    type="text"
                    placeholder="e.g. Unit 2 • Kinetics"
                    value={noteUnit}
                    onChange={(e) => setNoteUnit(e.target.value)}
                    className={`w-full px-3 py-2 rounded-xl border text-xs ${isDark ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'}`}
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold block mb-1">Note Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Important 2-Mark Formulas & Mechanisms"
                  value={noteTitle}
                  onChange={(e) => setNoteTitle(e.target.value)}
                  className={`w-full px-3 py-2 rounded-xl border text-xs ${isDark ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'}`}
                />
              </div>

              <div>
                <label className="text-xs font-bold block mb-1">Study Notes Content *</label>
                <textarea
                  required
                  rows={6}
                  placeholder="Write detailed points, formulas, definitions, or revision notes for classmates..."
                  value={noteContent}
                  onChange={(e) => setNoteContent(e.target.value)}
                  className={`w-full px-3 py-2 rounded-xl border text-xs leading-relaxed ${isDark ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'}`}
                />
              </div>

              <div>
                <label className="text-xs font-bold block mb-1">Optional PDF / Google Drive Link</label>
                <input
                  type="url"
                  placeholder="https://drive.google.com/..."
                  value={noteResourceUrl}
                  onChange={(e) => setNoteResourceUrl(e.target.value)}
                  className={`w-full px-3 py-2 rounded-xl border text-xs ${isDark ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'}`}
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowShareModal(false)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold border cursor-pointer ${isDark ? 'bg-slate-950 border-slate-800 text-slate-300' : 'bg-slate-100 border-slate-300 text-slate-700'}`}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#0d2d7c] to-[#007c8c] text-white text-xs font-extrabold cursor-pointer shadow-md"
                >
                  Publish Notes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
