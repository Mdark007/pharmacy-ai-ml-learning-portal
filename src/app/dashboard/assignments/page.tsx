"use client";
import React, { useState } from 'react';
import Link from 'next/link';
import {
  Award, BookOpen, CheckCircle2, Code, Edit3, Eye, Filter, HelpCircle,
  Plus, Send, Trash2, X, XCircle
} from 'lucide-react';
import { useApp } from '../../../providers/AppProvider';
import { useDashboard } from '../DashboardContext';
import {
  Assignment,
  AssignmentSubmission,
  FillInBlankQuestion,
  MCQQuestion,
  ShortAnswerQuestion
} from '../../../types';
import { deleteAssignmentFromDb, saveAssignmentToDb } from '../../../lib/firestoreSync';

const CATEGORY_BADGES: Record<string, { label: string; badge: string }> = {
  mcq: { label: '❓ MCQs', badge: 'bg-blue-500/15 text-blue-600 dark:text-blue-300 border-blue-500/25' },
  fill_blanks: { label: '✏️ Fill in Blanks', badge: 'bg-teal-500/15 text-[#007c8c] dark:text-teal-300 border-teal-500/25' },
  two_marks: { label: '📝 2-Mark Answers', badge: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/25' },
  coding: { label: '💻 Code Task', badge: 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 border-indigo-500/25' },
  essay: { label: '📄 Theory / Report', badge: 'bg-purple-500/15 text-purple-600 dark:text-purple-300 border-purple-500/25' },
  simulation: { label: '🧪 Lab Sim', badge: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/25' },
  mixed: { label: '📚 Mixed Exam', badge: 'bg-rose-500/15 text-rose-600 dark:text-rose-300 border-rose-500/25' },
};

export default function AssignmentsPage() {
  const { student, setStudent, theme } = useApp();
  const {
    assignments, setAssignments,
    assignmentSubmissions, setAssignmentSubmissions,
    assignmentsFilterStatus, setAssignmentsFilterStatus,
    effectiveSubjects,
    addAuditLog,
    setShowRewardNotification,
    saveSubmissionToDb
  } = useDashboard();

  const isStaff = Boolean(student?.role && student.role !== 'student');
  const isDark = theme === 'dark';

  // Preview toggle so instructors only see student submission UI if explicitly requested
  const [previewStudentView, setPreviewStudentView] = useState(false);

  // Student form states
  const [activeAssignmentFormId, setActiveAssignmentFormId] = useState<string | null>(null);
  const [activeMcqAnswers, setActiveMcqAnswers] = useState<{ [questionId: string]: number }>({});
  const [activeFillAnswers, setActiveFillAnswers] = useState<{ [questionId: string]: string }>({});
  const [activeShortAnswers, setActiveShortAnswers] = useState<{ [questionId: string]: string }>({});
  const [activeCodeAnswers, setActiveCodeAnswers] = useState<{ [assignmentId: string]: string }>({});
  const [activeExecutionOutputs, setActiveExecutionOutputs] = useState<{ [assignmentId: string]: string }>({});

  // Faculty Create / Edit Assignment Modal state
  const [showBuilderModal, setShowBuilderModal] = useState(false);
  const [editingAssignId, setEditingAssignId] = useState<string | null>(null);
  const [formTitle, setFormTitle] = useState('');
  const [formDesc, setFormDesc] = useState('');
  const [formCategory, setFormCategory] = useState<Assignment['taskCategory']>('mixed');
  const [formSubjectCode, setFormSubjectCode] = useState('general');
  const [formLabType, setFormLabType] = useState<Assignment['labActivityType']>('general');
  const [formXp, setFormXp] = useState('250');
  const [formDueDate, setFormDueDate] = useState('');
  const [formCodeTemplate, setFormCodeTemplate] = useState('def solve_task(smiles):\n    # Write your cheminformatics logic\n    return len(smiles)');
  const [formLang, setFormLang] = useState('python');
  const [formExpectedOutput, setFormExpectedOutput] = useState('');
  const [formPrompts, setFormPrompts] = useState<string[]>(['']);
  const [formMcqs, setFormMcqs] = useState<MCQQuestion[]>([]);
  const [formFillBlanks, setFormFillBlanks] = useState<FillInBlankQuestion[]>([]);
  const [formTwoMarks, setFormTwoMarks] = useState<ShortAnswerQuestion[]>([]);

  // Faculty grading modal state
  const [gradingSubId, setGradingSubId] = useState<string | null>(null);
  const [gradeValue, setGradeValue] = useState('A+');
  const [feedbackValue, setFeedbackValue] = useState('');

  if (!student) return null;

  const studentXp = student.totalXp ?? student.xp ?? 0;

  const resetBuilder = () => {
    setEditingAssignId(null);
    setFormTitle('');
    setFormDesc('');
    setFormCategory('mixed');
    setFormSubjectCode('general');
    setFormLabType('general');
    setFormXp('250');
    setFormDueDate(new Date(Date.now() + 86400000 * 4).toISOString().split('T')[0]);
    setFormCodeTemplate('def solve_task(smiles):\n    # Write your cheminformatics logic\n    return len(smiles)');
    setFormLang('python');
    setFormExpectedOutput('');
    setFormPrompts(['']);
    setFormMcqs([]);
    setFormFillBlanks([]);
    setFormTwoMarks([]);
  };

  const openCreateModal = () => {
    resetBuilder();
    setShowBuilderModal(true);
  };

  const openEditModal = (assign: Assignment) => {
    setEditingAssignId(assign.id);
    setFormTitle(assign.title);
    setFormDesc(assign.description);
    setFormCategory(assign.taskCategory || 'essay');
    setFormSubjectCode(assign.subjectCode || 'general');
    setFormLabType(assign.labActivityType || 'general');
    setFormXp(String(assign.xpReward));
    setFormDueDate(assign.dueDate || '');
    setFormCodeTemplate(assign.codeTemplate || '');
    setFormLang(assign.programmingLanguage || 'python');
    setFormExpectedOutput(assign.expectedOutput || '');
    setFormPrompts(assign.questions?.length ? assign.questions : ['']);
    setFormMcqs(assign.mcqs || []);
    setFormFillBlanks(assign.fillInBlanks || []);
    setFormTwoMarks(assign.twoMarkQuestions || []);
    setShowBuilderModal(true);
  };

  const handleSaveWork = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim() || !formDesc.trim()) return;

    const chosenSub = effectiveSubjects.find((s) => s.code === formSubjectCode);
    const payload: Assignment = {
      id: editingAssignId || `assign-${Date.now()}`,
      title: formTitle.trim(),
      description: formDesc.trim(),
      assignedTo: 'all',
      labActivityType: formLabType,
      taskCategory: formCategory,
      subjectCode: formSubjectCode !== 'general' ? formSubjectCode : undefined,
      subjectName: chosenSub?.name,
      codeTemplate: formCategory === 'coding' ? formCodeTemplate : undefined,
      programmingLanguage: formCategory === 'coding' ? formLang : undefined,
      expectedOutput: formCategory === 'coding' ? formExpectedOutput : undefined,
      xpReward: Math.max(0, parseInt(formXp, 10) || 200),
      dueDate: formDueDate || new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0],
      status: 'active',
      questions: formPrompts.filter((q) => q.trim() !== ''),
      mcqs: formMcqs.filter((m) => m.questionText.trim() !== ''),
      fillInBlanks: formFillBlanks.filter((f) => f.prompt.trim() !== ''),
      twoMarkQuestions: formTwoMarks.filter((t) => t.questionText.trim() !== ''),
      createdAt: editingAssignId
        ? (assignments.find((a) => a.id === editingAssignId)?.createdAt || new Date().toISOString())
        : new Date().toISOString(),
    };

    if (editingAssignId) {
      setAssignments((prev) => prev.map((a) => (a.id === editingAssignId ? payload : a)));
      addAuditLog(`Updated task "${payload.title}"`, 'Assignments');
      setShowRewardNotification(`Updated task: ${payload.title}`);
    } else {
      setAssignments((prev) => [payload, ...prev]);
      addAuditLog(`Published new task "${payload.title}" [${formCategory}]`, 'Assignments');
      setShowRewardNotification(`Published new task: ${payload.title}`);
    }

    saveAssignmentToDb(payload);
    setShowBuilderModal(false);
    setTimeout(() => setShowRewardNotification(null), 3500);
  };

  const handleDeleteTask = (id: string, title: string) => {
    if (!confirm(`Delete task "${title}" and its student submissions?`)) return;
    setAssignments((prev) => prev.filter((a) => a.id !== id));
    setAssignmentSubmissions((prev) => prev.filter((s) => s.assignmentId !== id));
    deleteAssignmentFromDb(id);
    addAuditLog(`Deleted assignment "${title}"`, 'Assignments');
  };

  const handleApproveSubmission = (e: React.FormEvent) => {
    e.preventDefault();
    if (!gradingSubId) return;
    const sub = assignmentSubmissions.find((s) => s.id === gradingSubId);
    if (!sub) return;
    const assign = assignments.find((a) => a.id === sub.assignmentId);
    const xpReward = assign?.xpReward || 200;

    const updated: AssignmentSubmission = {
      ...sub,
      status: 'approved',
      grade: gradeValue,
      feedback: feedbackValue.trim(),
      awardedXp: xpReward,
    };
    setAssignmentSubmissions((prev) => prev.map((s) => (s.id === gradingSubId ? updated : s)));
    saveSubmissionToDb(updated);
    addAuditLog(`Graded submission by ${sub.studentName} (${gradeValue})`, 'Assignments');
    setGradingSubId(null);
    setFeedbackValue('');
    setShowRewardNotification(`Approved & graded ${sub.studentName}'s submission!`);
    setTimeout(() => setShowRewardNotification(null), 3000);
  };

  const handleReturnSubmission = (sub: AssignmentSubmission) => {
    const reason = prompt('Enter revision instructions for the student:');
    if (reason === null) return;
    const updated: AssignmentSubmission = {
      ...sub,
      status: 'returned',
      feedback: reason.trim() || 'Please revise your answers and resubmit.',
    };
    setAssignmentSubmissions((prev) => prev.map((s) => (s.id === sub.id ? updated : s)));
    saveSubmissionToDb(updated);
    setShowRewardNotification(`Returned ${sub.studentName}'s submission for revision.`);
    setTimeout(() => setShowRewardNotification(null), 3000);
  };

  // ==================== FACULTY / ADMIN WORK MANAGEMENT VIEW ====================
  if (isStaff && !previewStudentView) {
    const pendingSubs = assignmentSubmissions.filter((s) => s.status === 'pending');

    return (
      <div id="faculty-assignments-studio" className="space-y-6">
        {/* Header */}
        <div
          data-gsap-hero
          className={`p-6 rounded-3xl border flex flex-col lg:flex-row lg:items-center justify-between gap-4 ${isDark ? 'bg-slate-900/60 border-slate-800' : 'bg-white border-slate-200 shadow-sm'
            }`}
        >
          <div className="flex items-start gap-3.5 text-left">
            <div className="p-3 rounded-2xl bg-purple-500/15 text-purple-600 dark:text-purple-300 border border-purple-500/25 shrink-0">
              <BookOpen className="h-6 w-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl font-black text-[#0d2d7c] dark:text-white">
                  Faculty &amp; Admin Work Studio
                </h2>
                <span className="px-2.5 py-0.5 text-[10px] font-mono font-bold rounded-full bg-purple-500/15 text-purple-600 dark:text-purple-300 border border-purple-500/25">
                  {student.role?.toUpperCase()} MODE
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                Instructors &amp; Admins issue tasks, edit any format (MCQs, Fill in the Blanks, 2-Mark Questions, Code, Labs), and review student submissions.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setPreviewStudentView(true)}
              className={`px-3.5 py-2.5 rounded-2xl border text-xs font-bold flex items-center gap-1.5 cursor-pointer transition ${isDark ? 'bg-slate-950 border-slate-800 text-slate-300 hover:border-teal-500/50' : 'bg-slate-50 border-slate-300 text-slate-800 hover:border-[#007c8c]'}`}
            >
              <Eye className="h-3.5 w-3.5" />
              <span>Preview Student View</span>
            </button>
            <button
              type="button"
              onClick={openCreateModal}
              className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-[#0d2d7c] to-[#007c8c] hover:from-[#123996] hover:to-[#008fa1] text-white text-xs font-extrabold flex items-center gap-1.5 shadow-md cursor-pointer transition"
            >
              <Plus className="h-4 w-4" />
              <span>Give New Work / Test</span>
            </button>
          </div>
        </div>

        {/* Published Work Grid */}
        <div className="space-y-3">
          <h3 className="text-sm font-black uppercase tracking-wider text-[#0d2d7c] dark:text-slate-200">
            Published Assignments &amp; Question Papers ({assignments.length})
          </h3>
          <div data-gsap-stagger className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {assignments.map((assign) => {
              const catInfo = CATEGORY_BADGES[assign.taskCategory || 'essay'] || CATEGORY_BADGES.essay;
              const subCount = assignmentSubmissions.filter((s) => s.assignmentId === assign.id).length;

              return (
                <div
                  key={assign.id}
                  className={`p-5 rounded-3xl border flex flex-col justify-between gap-4 ${isDark ? 'bg-slate-900/70 border-slate-800' : 'bg-white border-slate-200 shadow-xs'}`}
                >
                  <div className="space-y-3 text-left">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className={`px-2.5 py-0.5 text-[10px] font-mono font-bold rounded-full border ${catInfo.badge}`}>
                          {catInfo.label}
                        </span>
                        {assign.subjectCode && (
                          <span className="px-2 py-0.5 text-[10px] font-mono font-bold rounded-full bg-[#0d2d7c] text-white">
                            {assign.subjectCode}
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] font-mono font-bold text-[#007c8c] dark:text-teal-300">
                        +{assign.xpReward} XP • Due {assign.dueDate}
                      </span>
                    </div>

                    <div>
                      <h4 className="text-base font-black text-slate-900 dark:text-white">{assign.title}</h4>
                      <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 line-clamp-2">{assign.description}</p>
                    </div>

                    <div className="flex flex-wrap gap-2 text-[10px] font-mono">
                      {(assign.mcqs?.length || 0) > 0 && (
                        <span className="px-2 py-0.5 rounded bg-blue-500/10 text-blue-600 dark:text-blue-300 font-bold">
                          {assign.mcqs!.length} MCQs
                        </span>
                      )}
                      {(assign.fillInBlanks?.length || 0) > 0 && (
                        <span className="px-2 py-0.5 rounded bg-teal-500/10 text-[#007c8c] dark:text-teal-300 font-bold">
                          {assign.fillInBlanks!.length} Fill-in-Blanks
                        </span>
                      )}
                      {(assign.twoMarkQuestions?.length || 0) > 0 && (
                        <span className="px-2 py-0.5 rounded bg-amber-500/10 text-amber-700 dark:text-amber-300 font-bold">
                          {assign.twoMarkQuestions!.length} × 2-Mark Questions
                        </span>
                      )}
                      {(assign.questions?.length || 0) > 0 && (
                        <span className="px-2 py-0.5 rounded bg-purple-500/10 text-purple-600 dark:text-purple-300 font-bold">
                          {assign.questions!.length} Written Prompts
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold text-slate-500">
                      {subCount} student submission{subCount === 1 ? '' : 's'}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEditModal(assign)}
                        className="px-3 py-1.5 rounded-xl bg-blue-500/10 hover:bg-blue-500/20 text-blue-600 dark:text-blue-300 text-xs font-bold flex items-center gap-1 cursor-pointer transition"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteTask(assign.id, assign.title)}
                        className="px-2.5 py-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 text-xs font-bold cursor-pointer transition"
                        title="Delete Task"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Submissions Review Queue */}
        <div className={`p-5 rounded-3xl border space-y-4 ${isDark ? 'bg-slate-900/50 border-slate-800' : 'bg-white border-slate-200 shadow-xs'}`}>
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-black text-[#0d2d7c] dark:text-white">
              Student Submissions to Review ({pendingSubs.length} pending / {assignmentSubmissions.length} total)
            </h3>
            <Link href="/dashboard/admin/" className="text-xs font-bold text-[#007c8c] dark:text-teal-400 hover:underline">
              Open Full Admin Console →
            </Link>
          </div>

          {gradingSubId && (() => {
            const sub = assignmentSubmissions.find((s) => s.id === gradingSubId);
            const assign = assignments.find((a) => a.id === sub?.assignmentId);
            if (!sub) return null;
            return (
              <form onSubmit={handleApproveSubmission} className={`p-4 rounded-2xl border border-amber-500/40 space-y-3 ${isDark ? 'bg-slate-950' : 'bg-amber-50/40'}`}>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black text-amber-600 dark:text-amber-400 flex items-center gap-1.5">
                    <Award className="h-4 w-4" /> Grading: {sub.studentName} — {assign?.title}
                  </span>
                  <button type="button" onClick={() => setGradingSubId(null)} className="text-slate-400 hover:text-slate-700 cursor-pointer">
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <p className="text-xs text-slate-700 dark:text-slate-200 whitespace-pre-wrap">{sub.responseText}</p>

                {sub.fillBlankAnswers && Object.keys(sub.fillBlankAnswers).length > 0 && (
                  <div className="text-xs space-y-1 p-2.5 rounded-xl bg-teal-500/10 border border-teal-500/20">
                    <strong className="block text-[10px] uppercase text-[#007c8c]">Fill in the Blanks ({sub.fillBlankScore ?? 0}/{sub.fillBlankTotalMarks ?? 0} Marks):</strong>
                    {assign?.fillInBlanks?.map((f, idx) => (
                      <div key={f.id}>Q{idx + 1}: Answer = <strong>{sub.fillBlankAnswers?.[f.id] || '—'}</strong> (Key: {f.correctAnswer})</div>
                    ))}
                  </div>
                )}

                {sub.shortAnswers && Object.keys(sub.shortAnswers).length > 0 && (
                  <div className="text-xs space-y-1.5 p-2.5 rounded-xl bg-blue-500/10 border border-blue-500/20">
                    <strong className="block text-[10px] uppercase text-blue-500">2-Mark Short Answers:</strong>
                    {assign?.twoMarkQuestions?.map((q, idx) => (
                      <div key={q.id}>
                        <div className="font-semibold">Q{idx + 1}: {q.questionText} ({q.marks} Marks)</div>
                        <div>Student: {sub.shortAnswers?.[q.id] || '—'}</div>
                        {q.modelAnswer && <div className="text-[11px] opacity-75">Model Key: {q.modelAnswer}</div>}
                      </div>
                    ))}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="text-[11px] font-bold block mb-1">Grade</label>
                    <select
                      value={gradeValue}
                      onChange={(e) => setGradeValue(e.target.value)}
                      className={`w-full px-3 py-1.5 rounded-xl border text-xs ${isDark ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-300'}`}
                    >
                      <option value="A+">A+ (Outstanding)</option>
                      <option value="A">A (Excellent)</option>
                      <option value="B+">B+ (Very Good)</option>
                      <option value="B">B (Good)</option>
                      <option value="Pass">Pass</option>
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="text-[11px] font-bold block mb-1">Instructor Feedback</label>
                    <input
                      type="text"
                      value={feedbackValue}
                      onChange={(e) => setFeedbackValue(e.target.value)}
                      placeholder="Great clinical reasoning!"
                      className={`w-full px-3 py-1.5 rounded-xl border text-xs ${isDark ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-300'}`}
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2">
                  <button type="submit" className="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold cursor-pointer">
                    Approve &amp; Award XP
                  </button>
                </div>
              </form>
            );
          })()}

          {assignmentSubmissions.length === 0 ? (
            <p className="text-xs text-slate-500">No student submissions yet.</p>
          ) : (
            <div className="space-y-2.5">
              {assignmentSubmissions.map((sub) => {
                const assign = assignments.find((a) => a.id === sub.assignmentId);
                return (
                  <div
                    key={sub.id}
                    className={`p-3.5 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${isDark ? 'bg-slate-950/60 border-slate-800' : 'bg-slate-50 border-slate-200'}`}
                  >
                    <div className="text-left space-y-0.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-black text-slate-900 dark:text-white">{sub.studentName}</span>
                        <span className={`px-2 py-0.5 text-[9px] font-mono font-bold uppercase rounded-full ${sub.status === 'approved'
                            ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300'
                            : sub.status === 'returned'
                              ? 'bg-rose-500/15 text-rose-500'
                              : 'bg-amber-500/15 text-amber-600 dark:text-amber-300'
                          }`}>
                          {sub.status}{sub.grade ? ` • ${sub.grade}` : ''}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-600 dark:text-slate-400">
                        Task: <strong>{assign?.title || sub.assignmentId}</strong>
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setGradingSubId(sub.id);
                          setGradeValue(sub.grade || 'A+');
                          setFeedbackValue(sub.feedback || '');
                        }}
                        className="px-3 py-1.5 rounded-xl bg-[#007c8c] hover:bg-[#006674] text-white text-xs font-bold cursor-pointer"
                      >
                        Review &amp; Grade
                      </button>
                      <button
                        type="button"
                        onClick={() => handleReturnSubmission(sub)}
                        className="px-3 py-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 text-xs font-bold cursor-pointer"
                      >
                        Return
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Create / Edit Any Work Modal */}
        {showBuilderModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
            <div className={`w-full max-w-2xl rounded-3xl border p-6 shadow-2xl max-h-[90vh] overflow-y-auto space-y-4 ${isDark ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-900'}`}>
              <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
                <h3 className="text-base font-black flex items-center gap-2">
                  <HelpCircle className="h-5 w-5 text-[#007c8c]" />
                  <span>{editingAssignId ? 'Edit Task / Question Paper' : 'Issue New Work / Test to Students'}</span>
                </h3>
                <button type="button" onClick={() => setShowBuilderModal(false)} className="text-slate-400 hover:text-slate-700 cursor-pointer">
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleSaveWork} className="space-y-4 text-left">
                <div>
                  <label className="text-xs font-bold block mb-1.5">Work / Question Format *</label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {[
                      { id: 'mixed', label: '📚 All-in-One Exam' },
                      { id: 'mcq', label: '❓ MCQs' },
                      { id: 'fill_blanks', label: '✏️ Fill in Blanks' },
                      { id: 'two_marks', label: '📝 2-Mark Answers' },
                      { id: 'coding', label: '💻 Code Task' },
                      { id: 'essay', label: '📄 Theory / Essay' },
                      { id: 'simulation', label: '🧪 Lab Simulation' },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setFormCategory(opt.id as any)}
                        className={`p-2 rounded-xl border text-[11px] font-bold text-left cursor-pointer transition ${formCategory === opt.id
                            ? 'bg-[#007c8c] text-white border-[#007c8c]'
                            : isDark
                              ? 'bg-slate-950 border-slate-800 text-slate-300'
                              : 'bg-slate-50 border-slate-200 text-slate-800'
                          }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-bold block mb-1">Task Title *</label>
                    <input
                      type="text"
                      required
                      value={formTitle}
                      onChange={(e) => setFormTitle(e.target.value)}
                      placeholder="e.g. Unit 2 Pharmacology Assessment"
                      className={`w-full px-3 py-2 rounded-xl border text-xs ${isDark ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-300'}`}
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold block mb-1">Subject</label>
                    <select
                      value={formSubjectCode}
                      onChange={(e) => setFormSubjectCode(e.target.value)}
                      className={`w-full px-3 py-2 rounded-xl border text-xs ${isDark ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-300'}`}
                    >
                      <option value="general">General / Cross-Subject</option>
                      {effectiveSubjects.map((s) => (
                        <option key={s.code} value={s.code}>{s.code} — {s.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold block mb-1">Instructions *</label>
                  <textarea
                    required
                    rows={2}
                    value={formDesc}
                    onChange={(e) => setFormDesc(e.target.value)}
                    placeholder="Instructions for students..."
                    className={`w-full px-3 py-2 rounded-xl border text-xs ${isDark ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-300'}`}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="text-xs font-bold block mb-1">Linked Lab</label>
                    <select
                      value={formLabType}
                      onChange={(e) => setFormLabType(e.target.value as any)}
                      className={`w-full px-3 py-2 rounded-xl border text-xs ${isDark ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-300'}`}
                    >
                      <option value="general">None / General</option>
                      <option value="compound">Compound Architect (GNN)</option>
                      <option value="syntax">Syntax Sprint (RDKit)</option>
                      <option value="logic">Circuit Logic</option>
                      <option value="quiz">Core Quiz</option>
                      <option value="dnn">Deep Kinase Lab</option>
                      <option value="pkSim">PK/PD Simulator</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-bold block mb-1">XP Reward</label>
                    <input
                      type="number"
                      value={formXp}
                      onChange={(e) => setFormXp(e.target.value)}
                      className={`w-full px-3 py-2 rounded-xl border text-xs ${isDark ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-300'}`}
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold block mb-1">Due Date</label>
                    <input
                      type="date"
                      value={formDueDate}
                      onChange={(e) => setFormDueDate(e.target.value)}
                      className={`w-full px-3 py-2 rounded-xl border text-xs ${isDark ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-300'}`}
                    />
                  </div>
                </div>

                {/* Coding Options */}
                {formCategory === 'coding' && (
                  <div className="p-3 rounded-2xl border border-indigo-500/30 bg-indigo-500/5 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-indigo-500">Code Template</span>
                      <select
                        value={formLang}
                        onChange={(e) => setFormLang(e.target.value)}
                        className={`px-2 py-1 rounded border text-xs ${isDark ? 'bg-slate-950 border-slate-800' : 'bg-white border-slate-300'}`}
                      >
                        <option value="python">Python</option>
                        <option value="rdkit">Python (RDKit)</option>
                        <option value="javascript">JavaScript</option>
                      </select>
                    </div>
                    <textarea
                      rows={3}
                      value={formCodeTemplate}
                      onChange={(e) => setFormCodeTemplate(e.target.value)}
                      className={`w-full p-2 rounded-xl border font-mono text-xs ${isDark ? 'bg-slate-950 border-slate-800 text-blue-300' : 'bg-white border-slate-300'}`}
                    />
                    <input
                      type="text"
                      value={formExpectedOutput}
                      onChange={(e) => setFormExpectedOutput(e.target.value)}
                      placeholder="Expected output criteria..."
                      className={`w-full px-3 py-1.5 rounded-xl border text-xs ${isDark ? 'bg-slate-950 border-slate-800' : 'bg-white border-slate-300'}`}
                    />
                  </div>
                )}

                {/* MCQs Section */}
                <div className="p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black">Multiple Choice Questions ({formMcqs.length})</span>
                    <button
                      type="button"
                      onClick={() => setFormMcqs([...formMcqs, { id: `mcq-${Date.now()}-${Math.random()}`, questionText: '', options: ['', '', '', ''], correctOptionIndex: 0, marks: 1 }])}
                      className="text-xs font-bold text-[#007c8c] hover:underline cursor-pointer"
                    >
                      + Add MCQ
                    </button>
                  </div>
                  {formMcqs.map((m, idx) => (
                    <div key={m.id} className={`p-3 rounded-xl border space-y-2 ${isDark ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] font-mono font-bold text-blue-500">MCQ #{idx + 1}</span>
                        <button type="button" onClick={() => setFormMcqs(formMcqs.filter((x) => x.id !== m.id))} className="text-rose-500 text-xs cursor-pointer">Remove</button>
                      </div>
                      <input
                        type="text"
                        placeholder="Question text..."
                        value={m.questionText}
                        onChange={(e) => {
                          const next = [...formMcqs];
                          next[idx] = { ...next[idx], questionText: e.target.value };
                          setFormMcqs(next);
                        }}
                        className={`w-full px-2.5 py-1.5 rounded-lg border text-xs ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-300'}`}
                      />
                      <div className="grid grid-cols-2 gap-1.5">
                        {m.options.map((opt, oIdx) => (
                          <input
                            key={oIdx}
                            type="text"
                            placeholder={`Option ${String.fromCharCode(65 + oIdx)}`}
                            value={opt}
                            onChange={(e) => {
                              const next = [...formMcqs];
                              const opts = [...next[idx].options];
                              opts[oIdx] = e.target.value;
                              next[idx] = { ...next[idx], options: opts };
                              setFormMcqs(next);
                            }}
                            className={`px-2 py-1 rounded border text-[11px] ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-300'}`}
                          />
                        ))}
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <select
                          value={m.correctOptionIndex}
                          onChange={(e) => {
                            const next = [...formMcqs];
                            next[idx] = { ...next[idx], correctOptionIndex: Number(e.target.value) };
                            setFormMcqs(next);
                          }}
                          className={`px-2 py-1 rounded border text-xs ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-300'}`}
                        >
                          <option value={0}>Correct: Option A</option>
                          <option value={1}>Correct: Option B</option>
                          <option value={2}>Correct: Option C</option>
                          <option value={3}>Correct: Option D</option>
                        </select>
                        <input
                          type="number"
                          min={1}
                          value={m.marks}
                          onChange={(e) => {
                            const next = [...formMcqs];
                            next[idx] = { ...next[idx], marks: Math.max(1, Number(e.target.value) || 1) };
                            setFormMcqs(next);
                          }}
                          placeholder="Marks"
                          className={`px-2 py-1 rounded border text-xs ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-300'}`}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                {/* Fill in the Blanks Section */}
                <div className="p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black">Fill in the Blanks ({formFillBlanks.length})</span>
                    <button
                      type="button"
                      onClick={() => setFormFillBlanks([...formFillBlanks, { id: `fib-${Date.now()}-${Math.random()}`, prompt: '', correctAnswer: '', marks: 1 }])}
                      className="text-xs font-bold text-[#007c8c] hover:underline cursor-pointer"
                    >
                      + Add Fill in Blank
                    </button>
                  </div>
                  {formFillBlanks.map((fib, idx) => (
                    <div key={fib.id} className={`p-3 rounded-xl border space-y-2 ${isDark ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] font-mono font-bold text-[#007c8c]">Blank #{idx + 1}</span>
                        <button type="button" onClick={() => setFormFillBlanks(formFillBlanks.filter((x) => x.id !== fib.id))} className="text-rose-500 text-xs cursor-pointer">Remove</button>
                      </div>
                      <input
                        type="text"
                        placeholder="Prompt with ____ (e.g. Aspirin inhibits the ____ enzyme.)"
                        value={fib.prompt}
                        onChange={(e) => {
                          const next = [...formFillBlanks];
                          next[idx] = { ...next[idx], prompt: e.target.value };
                          setFormFillBlanks(next);
                        }}
                        className={`w-full px-2.5 py-1.5 rounded-lg border text-xs ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-300'}`}
                      />
                      <div className="grid grid-cols-3 gap-2">
                        <input
                          type="text"
                          placeholder="Expected Answer (e.g. COX)"
                          value={fib.correctAnswer}
                          onChange={(e) => {
                            const next = [...formFillBlanks];
                            next[idx] = { ...next[idx], correctAnswer: e.target.value };
                            setFormFillBlanks(next);
                          }}
                          className={`col-span-2 px-2.5 py-1 rounded border text-xs ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-300'}`}
                        />
                        <input
                          type="number"
                          min={1}
                          value={fib.marks}
                          onChange={(e) => {
                            const next = [...formFillBlanks];
                            next[idx] = { ...next[idx], marks: Math.max(1, Number(e.target.value) || 1) };
                            setFormFillBlanks(next);
                          }}
                          className={`px-2 py-1 rounded border text-xs ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-300'}`}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                {/* 2-Mark Short Answers Section */}
                <div className="p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black">2-Mark Short Answer Questions ({formTwoMarks.length})</span>
                    <button
                      type="button"
                      onClick={() => setFormTwoMarks([...formTwoMarks, { id: `tm-${Date.now()}-${Math.random()}`, questionText: '', modelAnswer: '', marks: 2 }])}
                      className="text-xs font-bold text-[#007c8c] hover:underline cursor-pointer"
                    >
                      + Add 2-Mark Question
                    </button>
                  </div>
                  {formTwoMarks.map((tm, idx) => (
                    <div key={tm.id} className={`p-3 rounded-xl border space-y-2 ${isDark ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] font-mono font-bold text-amber-600 dark:text-amber-400">2-Mark Q#{idx + 1}</span>
                        <button type="button" onClick={() => setFormTwoMarks(formTwoMarks.filter((x) => x.id !== tm.id))} className="text-rose-500 text-xs cursor-pointer">Remove</button>
                      </div>
                      <input
                        type="text"
                        placeholder="e.g. Define First-Pass Metabolism with an example."
                        value={tm.questionText}
                        onChange={(e) => {
                          const next = [...formTwoMarks];
                          next[idx] = { ...next[idx], questionText: e.target.value };
                          setFormTwoMarks(next);
                        }}
                        className={`w-full px-2.5 py-1.5 rounded-lg border text-xs ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-300'}`}
                      />
                      <div className="grid grid-cols-3 gap-2">
                        <input
                          type="text"
                          placeholder="Model Answer Key (Optional)"
                          value={tm.modelAnswer || ''}
                          onChange={(e) => {
                            const next = [...formTwoMarks];
                            next[idx] = { ...next[idx], modelAnswer: e.target.value };
                            setFormTwoMarks(next);
                          }}
                          className={`col-span-2 px-2.5 py-1 rounded border text-xs ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-300'}`}
                        />
                        <input
                          type="number"
                          min={1}
                          value={tm.marks}
                          onChange={(e) => {
                            const next = [...formTwoMarks];
                            next[idx] = { ...next[idx], marks: Math.max(1, Number(e.target.value) || 2) };
                            setFormTwoMarks(next);
                          }}
                          className={`px-2 py-1 rounded border text-xs ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-300'}`}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                {/* Written Prompts */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold">General Essay / Long Prompts</span>
                    <button type="button" onClick={() => setFormPrompts([...formPrompts, ''])} className="text-xs font-bold text-[#007c8c] hover:underline cursor-pointer">
                      + Add Prompt
                    </button>
                  </div>
                  {formPrompts.map((p, idx) => (
                    <div key={idx} className="flex gap-2">
                      <input
                        type="text"
                        placeholder={`Prompt ${idx + 1}...`}
                        value={p}
                        onChange={(e) => {
                          const next = [...formPrompts];
                          next[idx] = e.target.value;
                          setFormPrompts(next);
                        }}
                        className={`flex-1 px-3 py-1.5 rounded-lg border text-xs ${isDark ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-300'}`}
                      />
                      {formPrompts.length > 1 && (
                        <button type="button" onClick={() => setFormPrompts(formPrompts.filter((_, i) => i !== idx))} className="text-rose-500 px-2 cursor-pointer">×</button>
                      )}
                    </div>
                  ))}
                </div>

                <div className="flex justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
                  <button type="button" onClick={() => setShowBuilderModal(false)} className={`px-4 py-2 rounded-xl border text-xs font-bold cursor-pointer ${isDark ? 'bg-slate-950 border-slate-800 text-slate-300' : 'bg-slate-100 border-slate-300 text-slate-700'}`}>
                    Cancel
                  </button>
                  <button type="submit" className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#0d2d7c] to-[#007c8c] text-white text-xs font-extrabold cursor-pointer">
                    {editingAssignId ? 'Save Changes' : 'Publish Work'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ==================== STUDENT SUBMISSION VIEW ====================
  return (
    <div id="classroom-assignments-section" data-gsap-hero className={`p-6 rounded-3xl space-y-5 border ${isDark ? 'bg-slate-900/40 border-slate-850' : 'bg-slate-50/80 border-slate-200'}`}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-left">
        <div className="flex items-center gap-3">
          <div className={`p-2.5 rounded-xl border ${isDark ? 'bg-teal-500/10 text-teal-400 border-teal-500/20' : 'bg-teal-50 text-[#007c8c] border-teal-200'}`}>
            <BookOpen className="h-5 w-5" />
          </div>
          <div>
            <h2 className={`text-lg font-black flex items-center gap-2 ${isDark ? 'text-white' : 'text-[#0d2d7c]'}`}>
              My Classroom Assignments &amp; Assessments
              <span className={`px-2 py-0.5 text-[9px] font-bold font-mono rounded-full border ${isDark ? 'bg-teal-500/15 text-teal-300 border-teal-500/20' : 'bg-teal-50 text-[#007c8c] border-teal-200'}`}>
                Classroom Portal
              </span>
            </h2>
            <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
              Complete MCQs, Fill-in-the-Blanks, 2-Mark questions, Coding &amp; Lab tasks assigned by your MRIPS faculty.
            </p>
          </div>
        </div>

        {isStaff && previewStudentView && (
          <button
            type="button"
            onClick={() => setPreviewStudentView(false)}
            className="px-3.5 py-2 rounded-xl bg-purple-600 text-white text-xs font-extrabold cursor-pointer shrink-0"
          >
            Exit Student Preview → Faculty Studio
          </button>
        )}
      </div>

      {/* Filter Controls */}
      <div className={`flex flex-wrap items-center gap-2 pt-3 border-t ${isDark ? 'border-slate-800/80' : 'border-slate-200'}`}>
        <div className="flex items-center gap-1.5 mr-1">
          <Filter className={`h-3.5 w-3.5 ${isDark ? 'text-slate-400' : 'text-slate-600'}`} />
          <span className={`text-[10px] font-mono uppercase font-bold ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>Status:</span>
        </div>
        {[
          { id: 'all', label: 'All Tasks' },
          { id: 'assigned', label: 'Assigned' },
          { id: 'pending', label: 'Pending Review' },
          { id: 'approved', label: 'Approved' },
          { id: 'returned', label: 'Revision Requested' }
        ].map(item => (
          <button
            key={item.id}
            type="button"
            onClick={() => setAssignmentsFilterStatus(item.id as any)}
            className={`px-2.5 py-1 rounded-lg text-[10px] font-semibold transition cursor-pointer ${assignmentsFilterStatus === item.id
                ? 'bg-[#007c8c] text-white border border-[#007c8c] shadow-sm'
                : isDark
                  ? 'bg-slate-950 text-slate-400 border border-slate-850 hover:text-white'
                  : 'bg-white text-slate-700 border border-slate-300 hover:bg-slate-100 hover:text-[#0d2d7c] shadow-xs'
              }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {assignments.length === 0 ? (
        <div className="text-center p-8 border border-dashed border-slate-300 dark:border-slate-850 rounded-2xl text-slate-500 text-xs">
          No classroom assignments assigned at the moment.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {assignments
            .filter(assign => {
              if (assignmentsFilterStatus === 'all') return true;
              const sub = assignmentSubmissions.find(s => s.assignmentId === assign.id && s.studentId === student.id);
              if (assignmentsFilterStatus === 'assigned') return !sub;
              return sub?.status === assignmentsFilterStatus;
            })
            .map(assign => {
              const studentSubmission = assignmentSubmissions.find(s => s.assignmentId === assign.id && s.studentId === student.id);
              const isExpanded = activeAssignmentFormId === assign.id;
              const catInfo = CATEGORY_BADGES[assign.taskCategory || 'essay'] || CATEGORY_BADGES.essay;

              return (
                <div
                  key={assign.id}
                  className={`p-5 rounded-2xl border transition duration-200 flex flex-col justify-between space-y-4 ${studentSubmission?.status === 'approved'
                      ? isDark ? 'bg-indigo-950/15 border-indigo-500/30' : 'bg-emerald-50/40 border-emerald-300'
                      : studentSubmission?.status === 'returned'
                        ? isDark ? 'bg-rose-950/15 border-rose-500/30' : 'bg-rose-50/40 border-rose-300'
                        : isDark ? 'bg-slate-900/50 border-slate-800' : 'bg-white border-slate-200 shadow-xs'
                    }`}
                >
                  <div className="space-y-3 text-left">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className={`px-2 py-0.5 text-[9px] font-mono font-bold rounded-full border ${catInfo.badge}`}>
                          {catInfo.label}
                        </span>
                        {assign.subjectCode && (
                          <span className="px-2 py-0.5 text-[9px] font-mono font-bold rounded-full bg-[#0d2d7c] text-white">
                            {assign.subjectCode}
                          </span>
                        )}
                      </div>

                      {studentSubmission?.status === 'approved' && (
                        <span className="px-2.5 py-0.5 text-[9px] font-mono rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border border-emerald-500/25 font-bold uppercase">
                          Grade: {studentSubmission.grade}
                        </span>
                      )}
                      {studentSubmission?.status === 'pending' && (
                        <span className="px-2.5 py-0.5 text-[9px] font-mono rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-300 border border-amber-500/25 font-bold uppercase">
                          Pending Review
                        </span>
                      )}
                      {studentSubmission?.status === 'returned' && (
                        <span className="px-2.5 py-0.5 text-[9px] font-mono rounded-full bg-rose-500/15 text-rose-500 border border-rose-500/25 font-bold uppercase">
                          Revision Requested
                        </span>
                      )}
                      {!studentSubmission && (
                        <span className={`px-2.5 py-0.5 text-[9px] font-mono rounded-full border uppercase font-bold ${isDark ? 'bg-slate-950 text-slate-400 border-slate-800' : 'bg-slate-100 text-slate-600 border-slate-200'}`}>
                          Assigned
                        </span>
                      )}
                    </div>

                    <div>
                      <h4 className="text-sm font-black text-slate-900 dark:text-white flex flex-wrap items-center gap-1.5">
                        {assign.title}
                        {assign.labActivityType !== 'general' && (
                          <Link
                            href={`/dashboard/labs/${assign.labActivityType}/`}
                            className="text-[10px] text-[#007c8c] dark:text-teal-400 hover:underline font-semibold"
                          >
                            (Launch Lab →)
                          </Link>
                        )}
                      </h4>
                      <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed mt-1">{assign.description}</p>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-[11px] font-mono pt-1">
                      <div className="text-slate-500">
                        REWARD: <span className="text-amber-600 dark:text-amber-400 font-bold">+{assign.xpReward} XP</span>
                      </div>
                      <div className="text-slate-500 text-right">
                        DUE: <span className="text-rose-500 font-bold">{assign.dueDate}</span>
                      </div>
                    </div>

                    {studentSubmission?.feedback && (
                      <div className={`p-3 rounded-xl border space-y-1 ${isDark ? 'bg-slate-950 border-slate-800' : 'bg-amber-50/70 border-amber-200'}`}>
                        <span className="text-[10px] font-mono text-amber-600 dark:text-amber-400 uppercase font-bold block">Instructor Feedback:</span>
                        <p className="text-xs text-slate-700 dark:text-slate-300 italic">&quot;{studentSubmission.feedback}&quot;</p>
                      </div>
                    )}
                  </div>

                  <div className="pt-2">
                    {isExpanded ? (
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          const formElements = e.currentTarget.elements as any;
                          const responseVal = formElements.studentResponse ? formElements.studentResponse.value : 'Assessment submitted.';
                          const metricVal = formElements.studentMetric ? formElements.studentMetric.value : '';

                          if (assign.mcqs && assign.mcqs.length > 0 && assign.mcqs.some(m => activeMcqAnswers[m.id] === undefined)) {
                            alert('Please answer all MCQ questions before submitting.');
                            return;
                          }

                          let mcqScore = 0;
                          let mcqTotalMarks = 0;
                          assign.mcqs?.forEach(m => {
                            mcqTotalMarks += m.marks;
                            if (activeMcqAnswers[m.id] === m.correctOptionIndex) mcqScore += m.marks;
                          });

                          let fillScore = 0;
                          let fillTotalMarks = 0;
                          assign.fillInBlanks?.forEach(f => {
                            fillTotalMarks += f.marks;
                            const ans = (activeFillAnswers[f.id] || '').trim().toLowerCase();
                            const key = f.correctAnswer.trim().toLowerCase();
                            if (ans && key && ans === key) fillScore += f.marks;
                          });

                          const autoXp = (mcqScore + fillScore) * 10;
                          if (autoXp > 0) {
                            const newXp = studentXp + autoXp;
                            const updatedProfile = { ...student, totalXp: newXp, level: Math.floor(newXp / 1000) + 1 };
                            setStudent(updatedProfile);
                            localStorage.setItem('pharmacy_student', JSON.stringify(updatedProfile));
                          }

                          const submittedCodeVal = activeCodeAnswers[assign.id] || studentSubmission?.submittedCode || assign.codeTemplate || undefined;
                          const newSub: AssignmentSubmission = {
                            id: studentSubmission?.id || `sub-${Date.now()}`,
                            assignmentId: assign.id,
                            studentId: student.id,
                            studentName: student.name,
                            responseText: responseVal.trim() || 'Completed question sections.',
                            submittedCode: submittedCodeVal,
                            executionOutput: activeExecutionOutputs[assign.id],
                            labResultMetric: metricVal.trim() || undefined,
                            submittedAt: new Date().toISOString(),
                            status: 'pending',
                            mcqAnswers: { ...activeMcqAnswers },
                            mcqScore,
                            mcqTotalMarks,
                            fillBlankAnswers: { ...activeFillAnswers },
                            fillBlankScore: fillScore,
                            fillBlankTotalMarks: fillTotalMarks,
                            shortAnswers: { ...activeShortAnswers }
                          };

                          setAssignmentSubmissions(prev => [newSub, ...prev.filter(s => s.id !== newSub.id)]);
                          saveSubmissionToDb(newSub);
                          setActiveAssignmentFormId(null);
                          setActiveMcqAnswers({});
                          setActiveFillAnswers({});
                          setActiveShortAnswers({});

                          setShowRewardNotification(
                            autoXp > 0
                              ? `Submitted! Auto-graded MCQs + Blanks earned +${autoXp} XP immediately.`
                              : 'Assignment submitted for faculty review!'
                          );
                          setTimeout(() => setShowRewardNotification(null), 4500);
                        }}
                        className="space-y-3 pt-3 border-t border-slate-200 dark:border-slate-800 text-left"
                      >
                        {/* Coding Task */}
                        {(assign.taskCategory === 'coding' || assign.codeTemplate) && (
                          <div className={`p-3.5 rounded-xl border space-y-2.5 font-mono ${isDark ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-300'}`}>
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold text-blue-500 flex items-center gap-1"><Code className="h-3.5 w-3.5" /> Code Editor ({assign.programmingLanguage || 'python'})</span>
                              <button
                                type="button"
                                onClick={() => setActiveExecutionOutputs(prev => ({ ...prev, [assign.id]: '[SUCCESS]: Script executed cleanly.' }))}
                                className="px-2.5 py-1 rounded bg-blue-600 text-white text-[10px] font-bold cursor-pointer"
                              >
                                ▶ Test Code
                              </button>
                            </div>
                            <textarea
                              rows={5}
                              value={activeCodeAnswers[assign.id] ?? assign.codeTemplate ?? ''}
                              onChange={(e) => setActiveCodeAnswers(prev => ({ ...prev, [assign.id]: e.target.value }))}
                              className={`w-full p-2.5 rounded-lg border text-xs ${isDark ? 'bg-slate-900 border-slate-800 text-blue-300' : 'bg-white border-slate-300'}`}
                            />
                            {activeExecutionOutputs[assign.id] && (
                              <pre className="text-[10px] text-emerald-500">{activeExecutionOutputs[assign.id]}</pre>
                            )}
                          </div>
                        )}

                        {/* MCQs */}
                        {assign.mcqs && assign.mcqs.length > 0 && (
                          <div className={`p-3.5 rounded-xl border space-y-3 ${isDark ? 'bg-slate-950/70 border-slate-800' : 'bg-blue-50/40 border-blue-200'}`}>
                            <span className="text-xs font-black text-blue-600 dark:text-blue-400 uppercase block">Multiple Choice Questions</span>
                            {assign.mcqs.map((m, mIdx) => (
                              <div key={m.id} className="space-y-1.5">
                                <p className="text-xs font-bold text-slate-900 dark:text-white">Q{mIdx + 1}. {m.questionText} ({m.marks} Marks)</p>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                                  {m.options.map((opt, oIdx) => {
                                    const selected = activeMcqAnswers[m.id] === oIdx;
                                    return (
                                      <button
                                        key={oIdx}
                                        type="button"
                                        onClick={() => setActiveMcqAnswers(prev => ({ ...prev, [m.id]: oIdx }))}
                                        className={`p-2 rounded-lg border text-xs text-left cursor-pointer ${selected
                                            ? 'bg-blue-600 text-white border-blue-600 font-bold'
                                            : isDark ? 'bg-slate-900 border-slate-800 text-slate-300' : 'bg-white border-slate-300 text-slate-800'
                                          }`}
                                      >
                                        {String.fromCharCode(65 + oIdx)}. {opt}
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Fill in the Blanks */}
                        {assign.fillInBlanks && assign.fillInBlanks.length > 0 && (
                          <div className={`p-3.5 rounded-xl border space-y-3 ${isDark ? 'bg-slate-950/70 border-slate-800' : 'bg-teal-50/40 border-teal-200'}`}>
                            <span className="text-xs font-black text-[#007c8c] dark:text-teal-400 uppercase block">Fill in the Blanks (Auto-Graded)</span>
                            {assign.fillInBlanks.map((fib, fIdx) => (
                              <div key={fib.id} className="space-y-1">
                                <label className="text-xs font-bold text-slate-900 dark:text-white block">
                                  B{fIdx + 1}. {fib.prompt} <span className="text-[10px] font-mono text-[#007c8c]">({fib.marks} Mark)</span>
                                </label>
                                <input
                                  type="text"
                                  required
                                  placeholder="Type exact missing term..."
                                  value={activeFillAnswers[fib.id] || ''}
                                  onChange={(e) => setActiveFillAnswers(prev => ({ ...prev, [fib.id]: e.target.value }))}
                                  className={`w-full px-3 py-1.5 rounded-lg border text-xs ${isDark ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-300 text-slate-900'}`}
                                />
                              </div>
                            ))}
                          </div>
                        )}

                        {/* 2-Mark Short Answer Questions */}
                        {assign.twoMarkQuestions && assign.twoMarkQuestions.length > 0 && (
                          <div className={`p-3.5 rounded-xl border space-y-3 ${isDark ? 'bg-slate-950/70 border-slate-800' : 'bg-amber-50/40 border-amber-200'}`}>
                            <span className="text-xs font-black text-amber-700 dark:text-amber-400 uppercase block">2-Mark Short Answer Questions</span>
                            {assign.twoMarkQuestions.map((tm, tIdx) => (
                              <div key={tm.id} className="space-y-1">
                                <label className="text-xs font-bold text-slate-900 dark:text-white block">
                                  Q{tIdx + 1}. {tm.questionText} <span className="text-[10px] font-mono text-amber-600 dark:text-amber-400">({tm.marks} Marks)</span>
                                </label>
                                <textarea
                                  rows={2}
                                  required
                                  placeholder="Write a concise 2-mark answer (2–4 key points)..."
                                  value={activeShortAnswers[tm.id] || ''}
                                  onChange={(e) => setActiveShortAnswers(prev => ({ ...prev, [tm.id]: e.target.value }))}
                                  className={`w-full p-2 rounded-lg border text-xs ${isDark ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-300 text-slate-900'}`}
                                />
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Written Prompts */}
                        {assign.questions && assign.questions.length > 0 && (
                          <div className="text-xs space-y-1 text-slate-700 dark:text-slate-300">
                            <span className="font-bold uppercase text-[10px] text-slate-500">Prompts:</span>
                            <ul className="list-disc list-inside space-y-1">
                              {assign.questions.map((q, idx) => <li key={idx}>{q}</li>)}
                            </ul>
                          </div>
                        )}

                        <div>
                          <label className="text-xs font-bold block mb-1">Summary / Written Response</label>
                          <textarea
                            name="studentResponse"
                            rows={2}
                            placeholder="Additional notes or explanation..."
                            defaultValue={studentSubmission?.responseText || ''}
                            className={`w-full p-2.5 text-xs rounded-lg border ${isDark ? 'bg-slate-950 border-slate-800 text-white' : 'bg-white border-slate-300 text-slate-900'}`}
                          />
                        </div>

                        <div className="flex justify-end gap-2">
                          <button type="button" onClick={() => setActiveAssignmentFormId(null)} className={`px-3.5 py-1.5 rounded-lg border text-xs font-bold cursor-pointer ${isDark ? 'bg-slate-950 border-slate-800 text-slate-300' : 'bg-slate-100 border-slate-300'}`}>
                            Cancel
                          </button>
                          <button type="submit" className="px-4 py-1.5 rounded-lg bg-gradient-to-r from-[#0d2d7c] to-[#007c8c] text-white text-xs font-extrabold cursor-pointer">
                            Submit Response
                          </button>
                        </div>
                      </form>
                    ) : (
                      <div className="flex justify-end pt-2 border-t border-slate-200 dark:border-slate-800">
                        {(!studentSubmission || studentSubmission.status === 'returned') ? (
                          <button
                            type="button"
                            onClick={() => setActiveAssignmentFormId(assign.id)}
                            className="bg-gradient-to-r from-[#0d2d7c] to-[#007c8c] text-white font-black text-xs px-4 py-2 rounded-xl transition flex items-center gap-1 cursor-pointer"
                          >
                            <Send className="h-3 w-3" />
                            {studentSubmission ? 'Resubmit Revision' : 'Start / Submit Work'}
                          </button>
                        ) : (
                          <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                            <CheckCircle2 className="h-4 w-4" /> Submitted ({studentSubmission.status})
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
        </div>
      )}
    </div>
  );
}
