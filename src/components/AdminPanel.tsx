"use client";
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ShieldAlert, ShieldCheck, Lock, Unlock, Settings, Plus, Trash2, Edit3, 
  Database, AlertTriangle, Activity, Clock, Search, Filter, Check, X, 
  Sparkles, RefreshCw, FileJson, UserCheck, Crown, Eye, EyeOff, Send, Award, HelpCircle, Users, CheckCircle2, XCircle,
  BookOpen, FileText, BarChart2
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer 
} from 'recharts';
import { StudentProfile, DailyMission, Assignment, AssignmentSubmission, MCQQuestion } from '../types';
import { saveAssignmentToDb, deleteAssignmentFromDb, saveSubmissionToDb } from '../lib/firestoreSync';

interface AdminPanelProps {
  student: StudentProfile;
  setStudent: React.Dispatch<React.SetStateAction<StudentProfile | null>>;
  classmates: any[];
  setClassmates: React.Dispatch<React.SetStateAction<any[]>>;
  systemSettings: {
    xpMultiplier: number;
    maintenanceMode: boolean;
    leaderboardFrozen: boolean;
    announcementMessage: string;
  };
  setSystemSettings: React.Dispatch<React.SetStateAction<any>>;
  auditLogs: any[];
  setAuditLogs: React.Dispatch<React.SetStateAction<any[]>>;
  missions: DailyMission[];
  setMissions: React.Dispatch<React.SetStateAction<DailyMission[]>>;
  theme: 'dark' | 'light';
  addAuditLog: (action: string, category: string, userName?: string, userRole?: string) => void;
  registeredUsers: any[];
  setRegisteredUsers: React.Dispatch<React.SetStateAction<any[]>>;
  loginHistory: any[];
  setLoginHistory: React.Dispatch<React.SetStateAction<any[]>>;
  assignments: Assignment[];
  setAssignments: React.Dispatch<React.SetStateAction<Assignment[]>>;
  assignmentSubmissions: AssignmentSubmission[];
  setAssignmentSubmissions: React.Dispatch<React.SetStateAction<AssignmentSubmission[]>>;
}

const AdminChartTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-slate-950 border border-slate-800 p-3.5 rounded-xl shadow-2xl text-xs font-mono space-y-2.5 min-w-[200px]">
        <p className="font-extrabold text-slate-200 border-b border-slate-800/80 pb-1.5 flex items-center justify-between">
          <span>📅 {label}</span>
        </p>
        <div className="space-y-2">
          {payload.map((entry: any, i: number) => (
            <div key={i} className="flex items-center justify-between gap-4">
              <span className="flex items-center gap-2 text-slate-400">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }}></span>
                {entry.name}:
              </span>
              <span className="font-black text-white font-mono">{entry.value}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }
  return null;
};

export default function AdminPanel({
  student,
  setStudent,
  classmates,
  setClassmates,
  systemSettings,
  setSystemSettings,
  auditLogs,
  setAuditLogs,
  missions,
  setMissions,
  theme,
  addAuditLog,
  registeredUsers,
  setRegisteredUsers,
  loginHistory,
  setLoginHistory,
  assignments,
  setAssignments,
  assignmentSubmissions,
  setAssignmentSubmissions
}: AdminPanelProps) {
  const isDark = theme === 'dark';
  
  // Role privileges
  const role = student.role || 'student';
  const isOwner = role === 'owner';
  const isAdmin = role === 'admin';
  const isMod = role === 'moderator';
  const isLecturer = role === 'lecturer';

  // State
  const [activeAdminTab, setActiveAdminTab] = useState<'overview' | 'settings' | 'classmates' | 'assignments' | 'missions' | 'logs' | 'recovery' | 'owner-logins'>('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [courseFilter, setCourseFilter] = useState('all');
  const [selectedActivityDay, setSelectedActivityDay] = useState<any | null>(null);

  // Compute platform metrics trend over last 7 days (logins and simulations completed)
  const getLast7DaysData = () => {
    const data = [];
    const now = new Date();
    
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(now.getDate() - i);
      
      const startOfDay = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, 0, 0, 0);
      const endOfDay = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59, 59, 999);
      
      const label = d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
      
      const loginsCount = loginHistory.filter(record => {
        if (!record.timestamp) return false;
        const recDate = new Date(record.timestamp);
        return recDate >= startOfDay && recDate <= endOfDay;
      }).length;
      
      const simulationsCount = auditLogs.filter(log => {
        if (!log.timestamp) return false;
        const logDate = new Date(log.timestamp);
        const isOnDay = logDate >= startOfDay && logDate <= endOfDay;
        const isSimulation = log.category === 'Learning' && 
          (log.action.toLowerCase().includes('completed') || log.action.toLowerCase().includes('simulation'));
        return isOnDay && isSimulation;
      }).length;
      
      data.push({
        name: label,
        "Logins": loginsCount,
        "Simulations": simulationsCount,
        startOfDay,
        endOfDay,
        fullDateStr: d.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })
      });
    }
    return data;
  };

  // Assignment Manager Forms
  const [showAddAssignmentModal, setShowAddAssignmentModal] = useState(false);
  const [newAssignmentTitle, setNewAssignmentTitle] = useState('');
  const [newAssignmentDescription, setNewAssignmentDescription] = useState('');
  const [newAssignmentType, setNewAssignmentType] = useState<'compound' | 'syntax' | 'logic' | 'quiz' | 'dnn' | 'pkSim' | 'general'>('general');
  const [newAssignmentTaskCategory, setNewAssignmentTaskCategory] = useState<'coding' | 'essay' | 'mcq' | 'simulation'>('coding');
  const [newAssignmentCodeTemplate, setNewAssignmentCodeTemplate] = useState('def solve_pharmacy_problem(smiles_code):\n    # Write your Python algorithm here\n    # e.g., Return binding affinity score or molecular property\n    return 8.5');
  const [newAssignmentProgrammingLanguage, setNewAssignmentProgrammingLanguage] = useState('python');
  const [newAssignmentExpectedOutput, setNewAssignmentExpectedOutput] = useState('Affinity >= 8.0');
  const [newAssignmentReward, setNewAssignmentReward] = useState('250');
  const [newAssignmentDueDate, setNewAssignmentDueDate] = useState('');
  const [newAssignmentQuestions, setNewAssignmentQuestions] = useState<string[]>(['']);
  const [newAssignmentMcqs, setNewAssignmentMcqs] = useState<MCQQuestion[]>([]);


  // Grading states
  const [gradingSubmissionId, setGradingSubmissionId] = useState<string | null>(null);
  const [gradeValue, setGradeValue] = useState('A+');
  const [feedbackValue, setFeedbackValue] = useState('');
  
  // Add Classmate Modal & Form
  const [showAddModal, setShowAddModal] = useState(false);
  const [newClassmateName, setNewClassmateName] = useState('');
  const [newClassmateEmail, setNewClassmateEmail] = useState('');
  const [newClassmatePassword, setNewClassmatePassword] = useState('');

  // Owner: Saved Credentials & Logins states
  const [revealedPasswords, setRevealedPasswords] = useState<{[key: string]: boolean}>({});
  const [revealAllPasswords, setRevealAllPasswords] = useState(false);
  const [showAddLoginModal, setShowAddLoginModal] = useState(false);
  const [newLoginName, setNewLoginName] = useState('');
  const [newLoginEmail, setNewLoginEmail] = useState('');
  const [newLoginStudentId, setNewLoginStudentId] = useState('');
  const [newLoginPassword, setNewLoginPassword] = useState('');
  const [newLoginRole, setNewLoginRole] = useState<'student' | 'moderator' | 'admin' | 'owner' | 'lecturer'>('student');
  const [loginSearchQuery, setLoginSearchQuery] = useState('');
  const [loginStatusFilter, setLoginStatusFilter] = useState<'ALL' | 'SUCCESS' | 'FAILED'>('ALL');
  const [newClassmateCollege, setNewClassmateCollege] = useState(student.college.collegeName || 'NIPER Hyderabad');
  const [newClassmateStudentId, setNewClassmateStudentId] = useState('');
  const [newClassmateCourse, setNewClassmateCourse] = useState<'B.Pharm' | 'M.Pharm' | 'Pharm.D' | 'PhD'>('B.Pharm');
  const [newClassmateYear, setNewClassmateYear] = useState<1 | 2 | 3 | 4 | 5 | 6>(3);
  const [newClassmateXp, setNewClassmateXp] = useState('1000');

  // Edit Classmate Inline State
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editXp, setEditXp] = useState(0);
  const [editRole, setEditRole] = useState<'student' | 'moderator' | 'admin' | 'owner' | 'lecturer'>('student');

  // Announcement broad cast state
  const [announcementText, setAnnouncementText] = useState(systemSettings.announcementMessage);

  // Notifications
  const [adminNotice, setAdminNotice] = useState<string | null>(null);

  const showNotice = (msg: string) => {
    setAdminNotice(msg);
    setTimeout(() => setAdminNotice(null), 4000);
  };

  // 1. Settings Update Actions
  const handleToggleMaintenance = () => {
    if (!isOwner && !isAdmin) {
      showNotice("Access Denied: Only the System Owner or Admin has credentials to toggle maintenance mode.");
      return;
    }
    const nextVal = !systemSettings.maintenanceMode;
    setSystemSettings(prev => ({ ...prev, maintenanceMode: nextVal }));
    addAuditLog(
      `${nextVal ? 'Activated' : 'Deactivated'} global maintenance mode. Standard student access is ${nextVal ? 'offline' : 'online'}.`,
      "Settings"
    );
    showNotice(`Maintenance Mode: ${nextVal ? 'ENABLED' : 'DISABLED'}`);
  };

  const handleToggleFreeze = () => {
    if (!isOwner) {
      showNotice("Access Denied: Only the System Owner can freeze the global leaderboard rankings.");
      return;
    }
    const nextVal = !systemSettings.leaderboardFrozen;
    setSystemSettings(prev => ({ ...prev, leaderboardFrozen: nextVal }));
    addAuditLog(
      `${nextVal ? 'Frozen' : 'Unfrozen'} global leaderboard state. Standard classmate increments are ${nextVal ? 'frozen' : 'active'}.`,
      "Settings"
    );
    showNotice(`Leaderboard Freeze: ${nextVal ? 'ENABLED' : 'DISABLED'}`);
  };

  const handleSetXpMultiplier = (mult: number) => {
    if (isMod) {
      showNotice("Access Denied: Moderators are restricted to read-only multipliers.");
      return;
    }
    if (isAdmin && mult > 2) {
      showNotice("Access Denied: Administrators are capped at a 2x XP multiplier. Owner access required for higher tiers.");
      return;
    }
    setSystemSettings(prev => ({ ...prev, xpMultiplier: mult }));
    addAuditLog(
      `Updated session global XP multiplier to ${mult}x.`,
      "Settings"
    );
    showNotice(`XP Multiplier configured to ${mult}x`);
  };

  const handleBroadcastAnnouncement = (e: React.FormEvent) => {
    e.preventDefault();
    if (isMod) {
      showNotice("Access Denied: Moderators cannot broadcast network-wide announcements.");
      return;
    }
    setSystemSettings(prev => ({ ...prev, announcementMessage: announcementText }));
    addAuditLog(
      `Broadcasted academic alert banner: "${announcementText}"`,
      "Settings"
    );
    showNotice("Academic Alert Broadcasted Successfully!");
  };

  // 2. Classmates Modification Actions
  const handleAddClassmate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isOwner) {
      showNotice("Access Denied: Only the System Owner has authority to register peer classmate profiles.");
      return;
    }
    if (!newClassmateName.trim() || !newClassmateEmail.trim() || !newClassmateStudentId.trim()) {
      alert("Please fill in all mandatory fields.");
      return;
    }

    const xpNum = Math.max(0, parseInt(newClassmateXp) || 0);
    const newCm = {
      id: `cm-${Date.now()}`,
      name: newClassmateName,
      email: newClassmateEmail,
      totalXp: xpNum,
      level: Math.floor(xpNum / 1000) + 1,
      avatarColor: 'bg-blue-600',
      college: {
        collegeName: newClassmateCollege,
        course: newClassmateCourse,
        year: newClassmateYear,
        studentId: newClassmateStudentId
      },
      gamesPlayed: {
        compoundBuilder: Math.max(1, Math.floor(xpNum / 300)),
        syntaxSprint: Math.max(1, Math.floor(xpNum / 200)),
        logicGates: Math.max(1, Math.floor(xpNum / 350)),
        quiz: Math.max(2, Math.floor(xpNum / 130)),
        drugDiscovery: Math.max(0, Math.floor(xpNum / 500)),
        pkSim: Math.max(0, Math.floor(xpNum / 400))
      }
    };

    setClassmates(prev => [...prev, newCm]);

    // Also sync to registeredUsers for login support
    const newUserObj = {
      id: newCm.id,
      name: newCm.name,
      email: newCm.email,
      password: newClassmatePassword.trim() || 'student123',
      role: 'student',
      studentId: newCm.college.studentId,
      collegeName: newCm.college.collegeName,
      course: newCm.college.course,
      year: newCm.college.year,
      specialization: 'Computational Pharmacology',
      avatarColor: newCm.avatarColor,
      totalXp: newCm.totalXp,
      level: newCm.level,
      badges: ['Cheminformatics Novice'],
      gamesPlayed: newCm.gamesPlayed,
      createdAt: new Date().toISOString()
    };
    setRegisteredUsers(prev => [...prev, newUserObj]);

    addAuditLog(`Registered new student classmate profile: ${newCm.name} (${newCm.college.studentId}) with login credentials.`, "Database");
    
    // Reset Form
    setNewClassmateName('');
    setNewClassmateEmail('');
    setNewClassmateStudentId('');
    setNewClassmatePassword('');
    setShowAddModal(false);
    showNotice(`Registered classmate: ${newCm.name}`);
  };

  const handleStartEdit = (cm: any) => {
    if (isMod) {
      showNotice("Access Denied: Moderators do not have database permission to edit records.");
      return;
    }
    setEditingId(cm.id);
    setEditName(cm.name);
    setEditEmail(cm.email);
    setEditXp(cm.totalXp);
    setEditRole(cm.role || 'student');
  };

  const handleSaveEdit = (cmId: string) => {
    if (isMod) return;
    
    // If trying to change role or grant massive XP, check credentials
    const targetCm = classmates.find(c => c.id === cmId) || (student.id === cmId ? student : null);
    if (!targetCm) return;

    if (editRole !== (targetCm.role || 'student') && !isOwner) {
      showNotice("Access Denied: Only the System Owner can change security roles (Student/Mod/Admin/Owner).");
      return;
    }

    const newLevel = Math.floor(editXp / 1000) + 1;

    // Is it editing current logged in user?
    if (student.id === cmId) {
      const updatedProfile: StudentProfile = {
        ...student,
        name: editName,
        email: editEmail,
        totalXp: editXp,
        level: newLevel,
        role: editRole
      };
      setStudent(updatedProfile);
      localStorage.setItem('pharmacy_student', JSON.stringify(updatedProfile));

      // Also update in registeredUsers
      setRegisteredUsers(prev => prev.map(u => {
        if (u.id === cmId) {
          return {
            ...u,
            name: editName,
            email: editEmail,
            totalXp: editXp,
            level: newLevel,
            role: editRole
          };
        }
        return u;
      }));

      addAuditLog(`Updated own user credentials to ${editName} with role: ${editRole}.`, "Profile");
    } else {
      setClassmates(prev => prev.map(c => {
        if (c.id === cmId) {
          return {
            ...c,
            name: editName,
            email: editEmail,
            totalXp: editXp,
            level: newLevel,
            role: editRole
          };
        }
        return c;
      }));

      // Also update in registeredUsers
      setRegisteredUsers(prev => prev.map(u => {
        if (u.id === cmId) {
          return {
            ...u,
            name: editName,
            email: editEmail,
            totalXp: editXp,
            level: newLevel,
            role: editRole
          };
        }
        return u;
      }));

      addAuditLog(`Updated classmate ${targetCm.name} metadata and set level to ${newLevel}.`, "Database");
    }

    setEditingId(null);
    showNotice(`Successfully updated records.`);
  };

  const handleDeleteClassmate = (cmId: string, name: string) => {
    if (!isOwner) {
      showNotice("Access Denied: Level 4 System Owner clearance is required to delete academic records.");
      return;
    }
    if (confirm(`Are you absolutely sure you want to permanently delete classmate profile: "${name}"? This action is irreversible.`)) {
      setClassmates(prev => prev.filter(c => c.id !== cmId));
      setRegisteredUsers(prev => prev.filter(u => u.id !== cmId));
      addAuditLog(`Purged student classmate profile: ${name} (ID: ${cmId}).`, "Database");
      showNotice(`Successfully purged: ${name}`);
    }
  };

  const handleQuickXpAdjust = (cmId: string, amount: number, name: string) => {
    if (isMod) {
      showNotice("Access Denied: Moderators cannot modify XP pools.");
      return;
    }
    
    if (student.id === cmId) {
      const newXp = Math.max(0, student.totalXp + amount);
      const newLvl = Math.floor(newXp / 1000) + 1;
      const updated = { ...student, totalXp: newXp, level: newLvl };
      setStudent(updated);
      localStorage.setItem('pharmacy_student', JSON.stringify(updated));
      addAuditLog(`Boosted own experience by ${amount} XP.`, "Profile");
    } else {
      setClassmates(prev => prev.map(c => {
        if (c.id === cmId) {
          const newXp = Math.max(0, c.totalXp + amount);
          return { ...c, totalXp: newXp, level: Math.floor(newXp / 1000) + 1 };
        }
        return c;
      }));
      addAuditLog(`Adjusted classmate ${name}'s pool by ${amount} XP.`, "Database");
    }
    showNotice(`XP adjusted by ${amount > 0 ? '+' : ''}${amount} for ${name}`);
  };

  // 2.5 Owner Credentials & Logins Management Helpers
  const [editingPasswordId, setEditingPasswordId] = useState<string | null>(null);
  const [newPasswordValue, setNewPasswordValue] = useState('');
  const [credentialsSearchQuery, setCredentialsSearchQuery] = useState('');

  const handleSavePasswordChange = (userId: string) => {
    if (!newPasswordValue.trim()) {
      alert("Password cannot be blank.");
      return;
    }
    setRegisteredUsers(prev => prev.map(u => {
      if (u.id === userId) {
        return { ...u, password: newPasswordValue.trim() };
      }
      return u;
    }));
    setEditingPasswordId(null);
    setNewPasswordValue('');
    addAuditLog(`Updated credentials password for user ID: ${userId}.`, "Database");
    showNotice("Password updated successfully!");
  };

  const handleCreateCredential = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLoginName.trim() || !newLoginEmail.trim() || !newLoginStudentId.trim() || !newLoginPassword.trim()) {
      alert("Please fill in all required fields.");
      return;
    }
    
    const isEmailOrIdTaken = registeredUsers.some(
      u => u.email.toLowerCase() === newLoginEmail.trim().toLowerCase() ||
           u.studentId?.toLowerCase() === newLoginStudentId.trim().toLowerCase()
    );
    if (isEmailOrIdTaken) {
      alert("An account with this email address or student ID is already registered.");
      return;
    }

    const newUserObj = {
      id: `std-${Date.now()}`,
      name: newLoginName.trim(),
      email: newLoginEmail.trim(),
      password: newLoginPassword.trim(),
      role: newLoginRole,
      studentId: newLoginStudentId.trim(),
      collegeName: 'NIPER Hyderabad',
      course: 'PhD',
      year: 4,
      specialization: 'Computational Pharmacology',
      avatarColor: 'bg-indigo-600',
      totalXp: newLoginRole === 'student' ? 0 : 4000,
      level: newLoginRole === 'student' ? 1 : 5,
      badges: ['Cheminformatics Novice'],
      gamesPlayed: {
        compoundBuilder: 0,
        syntaxSprint: 0,
        logicGates: 0,
        quiz: 0,
        drugDiscovery: 0,
        pkSim: 0
      },
      createdAt: new Date().toISOString()
    };

    setRegisteredUsers(prev => [...prev, newUserObj]);
    addAuditLog(`Registered new credentials for ${newUserObj.name} with role ${newLoginRole}.`, "Database");
    
    // Also sync to classmates if student
    if (newLoginRole === 'student') {
      setClassmates(prev => [...prev, {
        id: newUserObj.id,
        name: newUserObj.name,
        email: newUserObj.email,
        totalXp: 0,
        level: 1,
        avatarColor: 'bg-blue-600',
        college: {
          collegeName: 'NIPER Hyderabad',
          course: 'B.Pharm',
          year: 3,
          studentId: newUserObj.studentId
        },
        gamesPlayed: newUserObj.gamesPlayed
      }]);
    }

    // Reset Form
    setNewLoginName('');
    setNewLoginEmail('');
    setNewLoginStudentId('');
    setNewLoginPassword('');
    setNewLoginRole('student');
    setShowAddLoginModal(false);
    showNotice(`Created account: ${newUserObj.name}`);
  };

  const handleDeleteCredential = (userId: string, userName: string) => {
    if (student.id === userId) {
      alert("You cannot delete your own logged-in credential.");
      return;
    }
    if (confirm(`Are you sure you want to delete the login credentials for ${userName}? They will no longer be able to log in.`)) {
      setRegisteredUsers(prev => prev.filter(u => u.id !== userId));
      setClassmates(prev => prev.filter(c => c.id !== userId));
      addAuditLog(`Deleted login credential for ${userName}.`, "Database");
      showNotice(`Credential deleted: ${userName}`);
    }
  };

  const handleClearLoginHistory = () => {
    if (confirm("Are you absolutely sure you want to clear ALL logged login history records? This cannot be undone.")) {
      setLoginHistory([]);
      localStorage.removeItem('mrips_login_history');
      addAuditLog("Cleared entire login audit history records.", "Database");
      showNotice("Login logs cleared successfully.");
    }
  };

  // 2.75 Assignment Operations
  const handleAddAssignment = (e: React.FormEvent) => {
    e.preventDefault();
    if (isMod) {
      showNotice("Access Denied: Moderators do not have credentials to create assignments.");
      return;
    }
    if (!newAssignmentTitle.trim() || !newAssignmentDescription.trim()) {
      alert("Please fill in the title and description.");
      return;
    }

    const newAssignment: Assignment = {
      id: `assign-${Date.now()}`,
      title: newAssignmentTitle.trim(),
      description: newAssignmentDescription.trim(),
      assignedTo: 'all',
      labActivityType: newAssignmentType,
      taskCategory: newAssignmentTaskCategory,
      codeTemplate: newAssignmentTaskCategory === 'coding' ? newAssignmentCodeTemplate.trim() : undefined,
      programmingLanguage: newAssignmentTaskCategory === 'coding' ? newAssignmentProgrammingLanguage : undefined,
      expectedOutput: newAssignmentTaskCategory === 'coding' ? newAssignmentExpectedOutput.trim() : undefined,
      xpReward: Math.max(0, parseInt(newAssignmentReward) || 200),
      dueDate: newAssignmentDueDate || new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0],
      status: 'active',
      questions: newAssignmentQuestions.filter(q => q.trim() !== ''),
      mcqs: newAssignmentMcqs.filter(m => m.questionText.trim() !== ''),
      createdAt: new Date().toISOString()
    };

    setAssignments(prev => [...prev, newAssignment]);
    saveAssignmentToDb(newAssignment);
    addAuditLog(`Issued a new classroom assignment: "${newAssignment.title}" [Category: ${newAssignmentTaskCategory.toUpperCase()}] with reward of ${newAssignment.xpReward} XP.`, "Assignments");
    
    // Reset Form
    setNewAssignmentTitle('');
    setNewAssignmentDescription('');
    setNewAssignmentType('general');
    setNewAssignmentTaskCategory('coding');
    setNewAssignmentReward('250');
    setNewAssignmentDueDate('');
    setNewAssignmentQuestions(['']);
    setNewAssignmentMcqs([]);
    setShowAddAssignmentModal(false);
    showNotice(`Created Assignment: ${newAssignment.title}`);
  };

  const handleDeleteAssignment = (assignId: string, title: string) => {
    if (isMod) {
      showNotice("Access Denied: Moderators cannot delete academic activities.");
      return;
    }
    if (confirm(`Are you sure you want to permanently delete assignment: "${title}"? This will also remove student responses for this task.`)) {
      setAssignments(prev => prev.filter(a => a.id !== assignId));
      setAssignmentSubmissions(prev => prev.filter(s => s.assignmentId !== assignId));
      deleteAssignmentFromDb(assignId);
      addAuditLog(`Permanently deleted assignment: "${title}".`, "Assignments");
      showNotice(`Deleted: ${title}`);
    }
  };

  const handleGradeSubmission = (e: React.FormEvent) => {
    e.preventDefault();
    if (!gradingSubmissionId) return;

    const sub = assignmentSubmissions.find(s => s.id === gradingSubmissionId);
    if (!sub) return;

    const assignment = assignments.find(a => a.id === sub.assignmentId);
    const xpReward = assignment ? assignment.xpReward : 200;

    const updatedSub: AssignmentSubmission = {
      ...sub,
      status: 'approved',
      grade: gradeValue,
      feedback: feedbackValue.trim(),
      awardedXp: xpReward
    };

    setAssignmentSubmissions(prev => prev.map(s => s.id === gradingSubmissionId ? updatedSub : s));
    saveSubmissionToDb(updatedSub);

    // Reward XP to the classmate
    // If it's current user:
    if (sub.studentId === student.id) {
      const newXp = student.totalXp + xpReward;
      const updated = { ...student, totalXp: newXp, level: Math.floor(newXp / 1000) + 1 };
      setStudent(updated);
      localStorage.setItem('pharmacy_student', JSON.stringify(updated));
    } else {
      // classmates
      setClassmates(prev => prev.map(c => {
        if (c.id === sub.studentId) {
          const newXp = c.totalXp + xpReward;
          return {
            ...c,
            totalXp: newXp,
            level: Math.floor(newXp / 1000) + 1
          };
        }
        return c;
      }));
    }

    addAuditLog(`Approved and graded submission from ${sub.studentName} for assignment ID ${sub.assignmentId}. Grade: ${gradeValue}.`, "Assignments");
    setGradingSubmissionId(null);
    setGradeValue('A+');
    setFeedbackValue('');
    showNotice(`Successfully graded submission for ${sub.studentName}`);
  };

  const handleRejectSubmission = (subId: string, studentName: string) => {
    if (isMod) {
      showNotice("Access Denied: Moderators cannot reject submissions.");
      return;
    }
    const feedback = prompt("Please provide feedback/instructions for student revision:");
    if (feedback === null) return; // user cancelled

    const subToUpdate = assignmentSubmissions.find(s => s.id === subId);
    if (subToUpdate) {
      const updatedSub: AssignmentSubmission = {
        ...subToUpdate,
        status: 'returned',
        feedback: feedback.trim() || 'Please revise your response based on standard chemical logic.'
      };
      setAssignmentSubmissions(prev => prev.map(s => s.id === subId ? updatedSub : s));
      saveSubmissionToDb(updatedSub);
    }

    addAuditLog(`Returned submission from ${studentName} for revision.`, "Assignments");
    showNotice(`Returned submission for ${studentName}`);
  };

  // 3. Missions Customizer Actions
  const handleModifyMissionTarget = (missionId: string, delta: number) => {
    if (isMod && delta === 0) return; // read only
    setMissions(prev => prev.map(m => {
      if (m.id === missionId) {
        const nextTarget = Math.max(1, m.target + delta);
        const nextCompleted = m.current >= nextTarget;
        return { ...m, target: nextTarget, completed: nextCompleted };
      }
      return m;
    }));
    addAuditLog(`Modified sandbox target for daily mission ID ${missionId}.`, "Missions");
    showNotice("Sandbox Mission Target Updated");
  };

  const handleForceCompleteMission = (missionId: string, desc: string) => {
    setMissions(prev => prev.map(m => {
      if (m.id === missionId) {
        return { ...m, current: m.target, completed: true };
      }
      return m;
    }));
    // Grant XP bonus as well!
    const targetMission = missions.find(m => m.id === missionId);
    if (targetMission && !targetMission.completed) {
      const bonus = targetMission.xpBonus * (systemSettings.xpMultiplier || 1);
      const newXp = student.totalXp + bonus;
      const updated = { ...student, totalXp: newXp, level: Math.floor(newXp / 1000) + 1 };
      setStudent(updated);
      localStorage.setItem('pharmacy_student', JSON.stringify(updated));
    }

    addAuditLog(`Simulated force-completion of mission: "${desc}"`, "Missions");
    showNotice(`Mission complete simulated!`);
  };

  const handleResetAllMissions = () => {
    const refreshed = missions.map(m => ({ ...m, current: 0, completed: false }));
    setMissions(refreshed);
    localStorage.setItem('pharmacy_missions', JSON.stringify(refreshed));
    addAuditLog(`Wiped sandbox classroom mission progress to 0% for all active terminals.`, "Missions");
    showNotice("Classroom missions reset to zero!");
  };

  // 4. Logs Management
  const handleClearLogs = () => {
    if (!isOwner) {
      showNotice("Access Denied: Only the System Owner can clear the live audit trails.");
      return;
    }
    if (confirm("Are you sure you want to completely erase the live audit logs?")) {
      const cleared = [
        { id: `log-${Date.now()}`, timestamp: new Date().toISOString(), action: "Audit logs cleared by Owner authority.", category: "System", user: student.name, role: 'owner' }
      ];
      setAuditLogs(cleared);
      localStorage.setItem('pharmacy_audit_logs', JSON.stringify(cleared));
      showNotice("Audit ledger erased.");
    }
  };

  const handleExportLogs = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(auditLogs, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `pharmai_sandbox_audit_logs_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    addAuditLog(`Exported complete laboratory audit log report.`, "System");
    showNotice("JSON Report exported successfully.");
  };

  // 5. Database Factory Reset
  const handleSystemFactoryReset = () => {
    if (!isOwner) {
      showNotice("Level 4 Owner Security Clearence Required to wipe database.");
      return;
    }
    if (confirm("🚨 WARNING: This will completely wipe all local classmates records, current server multipliers, audit logs, and custom profiles, restoring the initial laboratory presets. Do you wish to proceed?")) {
      localStorage.removeItem('pharmacy_student');
      localStorage.removeItem('pharmacy_classmates');
      localStorage.removeItem('pharmacy_missions');
      localStorage.removeItem('pharmacy_system_settings');
      localStorage.removeItem('pharmacy_audit_logs');
      
      // Reload page to re-initialize from scratch
      addAuditLog("Executed Master Regional System Reset to default configurations.", "System");
      showNotice("Database wiped! Reloading systems...");
      setTimeout(() => {
        window.location.reload();
      }, 1500);
    }
  };

  // Filtering Classmates
  const filteredClassmates = [
    // Include current user in list so they can easily edit themselves too
    {
      id: student.id,
      name: `${student.name} (You)`,
      email: student.email,
      totalXp: student.totalXp,
      level: student.level,
      avatarColor: student.avatarUrl || 'bg-purple-600',
      college: student.college,
      role: student.role || 'student',
      isCurrentUser: true
    },
    ...classmates
  ].filter(c => {
    const matchesSearch = c.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          c.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          c.college?.studentId?.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCourse = courseFilter === 'all' || c.college?.course === courseFilter;
    return matchesSearch && matchesCourse;
  });

  return (
    <div className="space-y-6">
      
      {/* Banner / Notices */}
      <AnimatePresence>
        {adminNotice && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="bg-amber-500 text-slate-950 text-xs font-bold px-4 py-3 rounded-xl flex items-center gap-2 shadow-lg border border-amber-400 z-50 sticky top-16"
          >
            <ShieldAlert className="h-4 w-4 shrink-0 animate-bounce" />
            <span>{adminNotice}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Admin Panel Header Block */}
      <div className={`p-6 rounded-2xl border flex flex-col md:flex-row md:items-center justify-between gap-4 relative overflow-hidden backdrop-blur-sm ${
        isOwner 
          ? 'bg-purple-950/20 border-purple-500/30' 
          : isAdmin 
            ? 'bg-amber-950/20 border-amber-500/30' 
            : 'bg-sky-950/20 border-sky-500/30'
      }`}>
        {/* Glow backdrop based on role */}
        <div className={`absolute -right-12 -top-12 w-40 h-40 rounded-full blur-3xl opacity-20 ${
          isOwner ? 'bg-purple-500' : isAdmin ? 'bg-amber-500' : 'bg-sky-500'
        }`} />

        <div className="flex items-start gap-4">
          <div className={`h-12 w-12 rounded-xl flex items-center justify-center border shrink-0 ${
            isOwner 
              ? 'bg-purple-500/10 text-purple-400 border-purple-500/20' 
              : isAdmin 
                ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' 
                : 'bg-sky-500/10 text-sky-400 border-sky-500/20'
          }`}>
            {isOwner ? <Crown className="h-6 w-6 animate-pulse" /> : isAdmin ? <ShieldAlert className="h-6 w-6" /> : <Eye className="h-6 w-6" />}
          </div>
          <div>
            <h2 className="text-lg font-black text-white flex items-center gap-2">
              {isOwner ? "System Overlord Terminal" : isAdmin ? "System Administrator Control Panel" : "Classroom Moderator Terminal"}
              <span className={`px-2 py-0.5 text-[10px] font-mono rounded-full border uppercase ${
                isOwner 
                  ? 'bg-purple-500/20 text-purple-300 border-purple-400/30' 
                  : isAdmin 
                    ? 'bg-amber-500/20 text-amber-300 border-amber-400/30' 
                    : 'bg-sky-500/20 text-sky-300 border-sky-400/30'
              }`}>
                {role} level
              </span>
            </h2>
            <p className="text-xs text-slate-400 max-w-2xl mt-1 leading-relaxed">
              {isOwner && "You have absolute root privileges. You can rewrite system parameters, override classmate experiences, grant badges, and execute regional factory storage purges."}
              {isAdmin && "You have intermediate operational clearance. You can edit classmate details, adjust academic XP balances, and moderate daily server challenges."}
              {isMod && "You have read-only diagnostic and monitoring clearance. You are restricted from editing students, but can monitor logs and coordinate active daily missions."}
            </p>
          </div>
        </div>

        {/* Diagnostic server chip */}
        <div className="bg-slate-950/50 border border-slate-850 px-4 py-2.5 rounded-xl text-left font-mono text-[10px] space-y-1.5 shrink-0">
          <div className="flex items-center justify-between gap-6">
            <span className="text-slate-500">SERVER_STATUS:</span>
            <span className="text-blue-400 flex items-center gap-1 font-bold">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-ping" />
              OPERATIONAL
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-500">ACTIVE_MULTIPLIER:</span>
            <span className="text-amber-400 font-bold">{systemSettings.xpMultiplier}x XP</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-500">LEDGER_ENTRIES:</span>
            <span className="text-purple-400 font-bold">{auditLogs.length} Records</span>
          </div>
        </div>
      </div>

      {/* Admin Tabs */}
      <div className="border-b border-slate-900 flex items-center gap-2 overflow-x-auto pb-px">
        <button
          id="admin-tab-overview"
          onClick={() => setActiveAdminTab('overview')}
          className={`px-4 py-3.5 text-xs font-bold transition flex items-center gap-2 shrink-0 border-b-2 cursor-pointer ${
            activeAdminTab === 'overview'
              ? 'border-blue-500 text-blue-400'
              : 'border-transparent text-slate-400 hover:text-white'
          }`}
        >
          <BarChart2 className="h-4 w-4" />
          System Activity Overview
        </button>
        <button
          onClick={() => setActiveAdminTab('settings')}
          className={`px-4 py-3.5 text-xs font-bold transition flex items-center gap-2 shrink-0 border-b-2 cursor-pointer ${
            activeAdminTab === 'settings'
              ? 'border-blue-500 text-blue-400'
              : 'border-transparent text-slate-400 hover:text-white'
          }`}
        >
          <Settings className="h-4 w-4" />
          Sandbox Parameters
        </button>
        <button
          onClick={() => setActiveAdminTab('classmates')}
          className={`px-4 py-3.5 text-xs font-bold transition flex items-center gap-2 shrink-0 border-b-2 cursor-pointer ${
            activeAdminTab === 'classmates'
              ? 'border-blue-500 text-blue-400'
              : 'border-transparent text-slate-400 hover:text-white'
          }`}
        >
          <Database className="h-4 w-4" />
          Classroom Student Database ({filteredClassmates.length})
        </button>
        <button
          onClick={() => setActiveAdminTab('assignments')}
          className={`px-4 py-3.5 text-xs font-bold transition flex items-center gap-2 shrink-0 border-b-2 cursor-pointer ${
            activeAdminTab === 'assignments'
              ? 'border-blue-500 text-blue-400'
              : 'border-transparent text-slate-400 hover:text-white'
          }`}
        >
          <BookOpen className="h-4 w-4" />
          Assignments & Tracking Center ({assignments.length})
        </button>
        <button
          onClick={() => setActiveAdminTab('missions')}
          className={`px-4 py-3.5 text-xs font-bold transition flex items-center gap-2 shrink-0 border-b-2 cursor-pointer ${
            activeAdminTab === 'missions'
              ? 'border-blue-500 text-blue-400'
              : 'border-transparent text-slate-400 hover:text-white'
          }`}
        >
          <Award className="h-4 w-4" />
          Missions Modulator
        </button>
        <button
          onClick={() => setActiveAdminTab('logs')}
          className={`px-4 py-3.5 text-xs font-bold transition flex items-center gap-2 shrink-0 border-b-2 cursor-pointer ${
            activeAdminTab === 'logs'
              ? 'border-blue-500 text-blue-400'
              : 'border-transparent text-slate-400 hover:text-white'
          }`}
        >
          <Activity className="h-4 w-4" />
          Live Audit Logs
        </button>
        {isOwner && (
          <button
            onClick={() => setActiveAdminTab('owner-logins')}
            className={`px-4 py-3.5 text-xs font-bold transition flex items-center gap-2 shrink-0 border-b-2 cursor-pointer ${
              activeAdminTab === 'owner-logins'
                ? 'border-blue-500 text-blue-400'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <Lock className="h-4 w-4 text-purple-400" />
            Owner: Saved Credentials & Logins
          </button>
        )}
        {!isLecturer && (
          <button
            onClick={() => setActiveAdminTab('recovery')}
            className={`px-4 py-3.5 text-xs font-bold transition flex items-center gap-2 shrink-0 border-b-2 cursor-pointer ${
              activeAdminTab === 'recovery'
                ? 'border-blue-500 text-blue-400'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <AlertTriangle className="h-4 w-4" />
            Disaster Recovery
          </button>
        )}
      </div>

      {/* TAB CONTENT PANELS */}
      <div className="min-h-[400px]">
        <AnimatePresence mode="wait">
          
          {/* TAB: SYSTEM ACTIVITY OVERVIEW */}
          {activeAdminTab === 'overview' && (
            <motion.div
              key="tab-overview"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6 text-left text-slate-100"
            >
              {/* Header card with system metrics summary */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-slate-900/40 border border-slate-850 p-4 rounded-xl flex items-center justify-between">
                  <div className="space-y-1">
                    <span className="text-[10px] uppercase font-mono tracking-wider text-slate-400">Total Registered</span>
                    <h3 className="text-xl font-mono font-black text-white">{registeredUsers.length}</h3>
                  </div>
                  <div className="h-10 w-10 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 rounded-lg flex items-center justify-center">
                    <Users className="h-5 w-5" />
                  </div>
                </div>

                <div className="bg-slate-900/40 border border-slate-850 p-4 rounded-xl flex items-center justify-between">
                  <div className="space-y-1">
                    <span className="text-[10px] uppercase font-mono tracking-wider text-slate-400">Login Audits (All Time)</span>
                    <h3 className="text-xl font-mono font-black text-blue-400">{loginHistory.length}</h3>
                  </div>
                  <div className="h-10 w-10 bg-blue-500/10 border border-blue-500/20 text-blue-400 rounded-lg flex items-center justify-center">
                    <CheckCircle2 className="h-5 w-5" />
                  </div>
                </div>

                <div className="bg-slate-900/40 border border-slate-850 p-4 rounded-xl flex items-center justify-between">
                  <div className="space-y-1">
                    <span className="text-[10px] uppercase font-mono tracking-wider text-slate-400">Simulations Completed (All)</span>
                    <h3 className="text-xl font-mono font-black text-amber-400">
                      {auditLogs.filter(log => log.category === 'Learning' && (log.action.toLowerCase().includes('completed') || log.action.toLowerCase().includes('simulation'))).length}
                    </h3>
                  </div>
                  <div className="h-10 w-10 bg-amber-500/10 border border-amber-500/20 text-amber-400 rounded-lg flex items-center justify-center">
                    <Activity className="h-5 w-5" />
                  </div>
                </div>

                <div className="bg-slate-900/40 border border-slate-850 p-4 rounded-xl flex items-center justify-between">
                  <div className="space-y-1">
                    <span className="text-[10px] uppercase font-mono tracking-wider text-slate-400">Total Audit logs</span>
                    <h3 className="text-xl font-mono font-black text-purple-400">{auditLogs.length}</h3>
                  </div>
                  <div className="h-10 w-10 bg-purple-500/10 border border-purple-500/20 text-purple-400 rounded-lg flex items-center justify-center">
                    <FileText className="h-5 w-5" />
                  </div>
                </div>
              </div>

              {/* Main Bar Chart Container */}
              <div className="bg-slate-900/30 border border-slate-850 rounded-2xl p-5 space-y-4">
                <div>
                  <h3 className="text-sm font-extrabold text-white flex items-center gap-1.5">
                    <BarChart2 className="h-4 w-4 text-blue-400" />
                    Last 7 Days Platform Activity Trend
                  </h3>
                  <p className="text-[10px] text-slate-400 mt-0.5">
                    Comparative tracking of daily user sign-ins and physical chemistry lab simulations completed.
                  </p>
                </div>

                <div className="h-[320px] w-full pt-2">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      className="admin-bar-chart"
                      data={getLast7DaysData()}
                      margin={{ top: 10, right: 10, left: -20, bottom: 5 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" opacity={0.3} />
                      <XAxis 
                        dataKey="name" 
                        stroke="#64748b" 
                        fontSize={10} 
                        tickLine={false}
                        axisLine={false}
                      />
                      <YAxis 
                        stroke="#64748b" 
                        fontSize={10} 
                        tickLine={false}
                        axisLine={false}
                        allowDecimals={false}
                      />
                      <RechartsTooltip content={<AdminChartTooltip />} />
                      <Legend 
                        wrapperStyle={{ fontSize: '10px', fontWeight: 600, paddingTop: '10px' }}
                        iconSize={10}
                      />
                      <Bar 
                        name="User Logins" 
                        dataKey="Logins" 
                        fill="#8b5cf6" 
                        radius={[4, 4, 0, 0]} 
                        onClick={(data) => {
                          if (data) {
                            const payload = data.payload || data;
                            setSelectedActivityDay(payload);
                          }
                        }}
                        style={{ cursor: 'pointer' }}
                      />
                      <Bar 
                        name="Simulations Completed" 
                        dataKey="Simulations" 
                        fill="#10b981" 
                        radius={[4, 4, 0, 0]} 
                        onClick={(data) => {
                          if (data) {
                            const payload = data.payload || data;
                            setSelectedActivityDay(payload);
                          }
                        }}
                        style={{ cursor: 'pointer' }}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Day breakdown list for precise reporting */}
              <div className="bg-slate-900/20 border border-slate-850 rounded-2xl p-5">
                <h4 className="text-xs font-black uppercase tracking-wider text-slate-300 mb-4 flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 text-purple-400" />
                  Precise Tabular Metrics (Last 7 Days)
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-7 gap-3">
                  {getLast7DaysData().map((day, idx) => (
                    <div 
                      key={idx} 
                      onClick={() => setSelectedActivityDay(day)}
                      className={`p-3 bg-slate-950/40 border rounded-xl text-center flex flex-col justify-between space-y-2 hover:border-slate-700 hover:bg-slate-900/40 cursor-pointer transition-all ${
                        selectedActivityDay?.name === day.name ? 'border-blue-500 ring-2 ring-blue-500/10 bg-blue-500/5' : 'border-slate-850'
                      }`}
                    >
                      <span className="text-[10px] font-black text-slate-400 block border-b border-slate-900 pb-1">{day.name}</span>
                      <div className="space-y-1">
                        <div className="flex items-center justify-between text-[10px]">
                          <span className="text-slate-500">Logins:</span>
                          <span className="font-mono font-bold text-purple-400">{day.Logins}</span>
                        </div>
                        <div className="flex items-center justify-between text-[10px]">
                          <span className="text-slate-500">Sims:</span>
                          <span className="font-mono font-bold text-blue-400">{day.Simulations}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Detailed Daily Activities List (triggered by clicking chart bars or tabular items) */}
              <AnimatePresence>
                {selectedActivityDay && (() => {
                  const start = new Date(selectedActivityDay.startOfDay);
                  const end = new Date(selectedActivityDay.endOfDay);
                  
                  const dayLogins = loginHistory.filter(record => {
                    if (!record.timestamp) return false;
                    const d = new Date(record.timestamp);
                    return d >= start && d <= end;
                  });

                  const daySimulations = auditLogs.filter(log => {
                    if (!log.timestamp) return false;
                    const d = new Date(log.timestamp);
                    const isSimulation = log.category === 'Learning' && 
                      (log.action.toLowerCase().includes('completed') || log.action.toLowerCase().includes('simulation'));
                    return d >= start && d <= end && isSimulation;
                  });

                  return (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="bg-slate-900/40 border border-slate-800 rounded-2xl p-5 space-y-4 text-left overflow-hidden"
                    >
                      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                        <div>
                          <span className="text-[9px] uppercase font-mono tracking-wider text-blue-400 font-bold bg-blue-400/5 border border-blue-500/20 px-2 py-0.5 rounded-full">
                            Detailed Activity Report
                          </span>
                          <h3 className="text-sm font-black text-white mt-1.5 flex items-center gap-1.5">
                            <Clock className="h-4 w-4 text-purple-400" />
                            {selectedActivityDay.fullDateStr}
                          </h3>
                        </div>
                        <button
                          onClick={() => setSelectedActivityDay(null)}
                          className="h-7 w-7 rounded-lg hover:bg-slate-800 border border-slate-800 flex items-center justify-center text-slate-400 hover:text-white transition-colors cursor-pointer"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                        {/* User Logins Section */}
                        <div className="space-y-2">
                          <div className="flex items-center justify-between px-1">
                            <h4 className="text-[11px] font-black uppercase tracking-wider text-purple-400 flex items-center gap-1.5">
                              <UserCheck className="h-3.5 w-3.5" />
                              User Logins ({dayLogins.length})
                            </h4>
                          </div>
                          
                          <div className="bg-slate-950/80 border border-slate-850 rounded-xl p-3 font-mono text-[10px] leading-relaxed max-h-[250px] overflow-y-auto space-y-2.5 shadow-inner">
                            {dayLogins.length === 0 ? (
                              <div className="text-center py-6 text-slate-500 text-[10px]">
                                No user logins recorded on this date.
                              </div>
                            ) : (
                              dayLogins.map((log, idx) => (
                                <div key={log.id || idx} className="border-b border-slate-900/60 pb-2 hover:bg-slate-900/20 transition last:border-b-0 last:pb-0">
                                  <div className="flex items-center justify-between text-[9px] text-slate-500">
                                    <span>[{new Date(log.timestamp).toLocaleTimeString()}]</span>
                                    <span className={`px-1 rounded font-bold text-[8px] ${
                                      log.status === 'SUCCESS' ? 'bg-blue-500/10 text-blue-400' : 'bg-rose-500/10 text-rose-400'
                                    }`}>
                                      {log.status}
                                    </span>
                                  </div>
                                  <p className="text-slate-300 mt-1">
                                    <span className="text-purple-300 font-bold">{log.name}</span>
                                    <span className="text-slate-500 text-[8.5px]"> ({log.role || 'student'})</span>
                                    <span className="text-slate-400"> logged in using </span>
                                    <span className="text-blue-400 bg-slate-900 px-1 py-0.2 border border-slate-850 rounded text-[9px] select-all font-bold">
                                      {log.password || 'N/A'}
                                    </span>
                                    <span className="text-slate-500"> ({log.email || 'N/A'})</span>
                                  </p>
                                </div>
                              ))
                            )}
                          </div>
                        </div>

                        {/* Simulations Completed Section */}
                        <div className="space-y-2">
                          <div className="flex items-center justify-between px-1">
                            <h4 className="text-[11px] font-black uppercase tracking-wider text-blue-400 flex items-center gap-1.5">
                              <Activity className="h-3.5 w-3.5" />
                              Lab Simulations Completed ({daySimulations.length})
                            </h4>
                          </div>

                          <div className="bg-slate-950/80 border border-slate-850 rounded-xl p-3 font-mono text-[10px] leading-relaxed max-h-[250px] overflow-y-auto space-y-2.5 shadow-inner">
                            {daySimulations.length === 0 ? (
                              <div className="text-center py-6 text-slate-500 text-[10px]">
                                No lab simulations completed on this date.
                              </div>
                            ) : (
                              daySimulations.map((log, idx) => (
                                <div key={log.id || idx} className="border-b border-slate-900/60 pb-2 hover:bg-slate-900/20 transition last:border-b-0 last:pb-0">
                                  <div className="flex items-center justify-between text-[9px] text-slate-500">
                                    <span>[{new Date(log.timestamp).toLocaleTimeString()}]</span>
                                    <span className="px-1 bg-blue-500/10 text-blue-400 rounded font-bold text-[8px]">
                                      {log.category}
                                    </span>
                                  </div>
                                  <p className="text-slate-300 mt-1">
                                    <span className="text-purple-300 font-bold">{log.user}</span>
                                    <span className="text-slate-500 text-[8.5px]"> ({log.role || 'user'})</span>: <span className="text-slate-200">{log.action}</span>
                                  </p>
                                </div>
                              ))
                            )}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  );
                })()}
              </AnimatePresence>
            </motion.div>
          )}

          {/* TAB 1: SANDBOX PARAMETERS */}
          {activeAdminTab === 'settings' && (
            <motion.div
              key="tab-settings"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="grid grid-cols-1 lg:grid-cols-3 gap-6"
            >
              
              {/* Left Column: Multipliers and Controls */}
              <div className="lg:col-span-2 space-y-6">
                
                {/* System Global Switches Card */}
                <div id="system-global-switches" className={`p-6 rounded-2xl border ${isDark ? 'bg-slate-900/40 border-slate-850' : 'bg-white border-slate-200'} space-y-6`}>
                  <div className="flex items-center justify-between border-b pb-4 border-slate-800/20">
                    <div>
                      <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                        <Settings className="h-4 w-4 text-blue-400" />
                        System Global Switches
                      </h3>
                      <p className="text-xs text-slate-400 mt-1">
                        Admin-level overriding configuration for academic gameplay parameters.
                      </p>
                    </div>
                    {isMod && (
                      <span className="text-[10px] bg-sky-500/10 text-sky-400 px-2 py-1 rounded-md border border-sky-500/20 flex items-center gap-1">
                        <Lock className="h-3 w-3" /> Read Only
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Maintenance Mode Toggle Section */}
                    <div className="space-y-3 p-4 bg-slate-950/40 rounded-xl border border-slate-800/40">
                      <div className="flex items-start justify-between gap-4">
                        <div className="space-y-1">
                          <span className="text-xs font-extrabold text-white block">Maintenance Mode</span>
                          <p className="text-[10px] text-slate-400 leading-normal">
                            Instantly offline student access to simulation dashboards and molecular sandboxes.
                          </p>
                        </div>
                        <button
                          onClick={handleToggleMaintenance}
                          className={`w-12 h-6 rounded-full p-1 transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-blue-500/50 focus-visible:ring-offset-2 shrink-0 cursor-pointer ${
                            systemSettings.maintenanceMode ? 'bg-red-500' : 'bg-slate-800'
                          }`}
                        >
                          <div className={`bg-white w-4 h-4 rounded-full shadow-md transform duration-200 ease-in-out ${
                            systemSettings.maintenanceMode ? 'translate-x-6' : 'translate-x-0'
                          }`} />
                        </button>
                      </div>
                      <div className="flex items-center gap-2 pt-1">
                        <span className={`inline-flex h-2.5 w-2.5 rounded-full ${systemSettings.maintenanceMode ? 'bg-red-500 animate-pulse' : 'bg-blue-500'}`} />
                        <span className="text-[10px] font-mono font-bold text-slate-300">
                          Current Status: {systemSettings.maintenanceMode ? "OFFLINE (MAINTENANCE ACTIVE)" : "ONLINE (ACTIVE SESSIONS)"}
                        </span>
                      </div>
                    </div>

                    {/* XP Multiplier Slider Section */}
                    <div className="space-y-3 p-4 bg-slate-950/40 rounded-xl border border-slate-800/40">
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs font-extrabold text-white block">XP Multiplier</span>
                          <span className="text-xs font-black font-mono text-blue-400 px-2 py-0.5 rounded bg-blue-500/10 border border-blue-500/20">
                            {systemSettings.xpMultiplier}x
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-400 leading-normal mb-3">
                          Scale student rewards globally across GNN tasks and MCQ preparation.
                        </p>
                      </div>

                      <div className="pt-1.5 px-1">
                        <input
                          type="range"
                          min="1"
                          max="5"
                          step="1"
                          value={systemSettings.xpMultiplier > 5 ? 5 : systemSettings.xpMultiplier}
                          onChange={(e) => {
                            if (isMod) {
                              showNotice("Access Denied: Moderators are restricted from altering system settings.");
                              return;
                            }
                            const val = parseInt(e.target.value, 10);
                            setSystemSettings((prev: any) => ({ ...prev, xpMultiplier: val }));
                            addAuditLog(
                              `Updated global XP multiplier to ${val}x via System Global Switches.`,
                              "Settings"
                            );
                            showNotice(`XP Multiplier configured to ${val}x`);
                          }}
                          className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500 outline-none"
                        />
                        <div className="flex justify-between text-[9px] text-slate-500 font-bold font-mono pt-1.5">
                          <span>1x (Default)</span>
                          <span>2x</span>
                          <span>3x</span>
                          <span>4x</span>
                          <span>5x (Max Booster)</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* XP Multiplier Dashboard Card */}
                <div className={`p-6 rounded-2xl border ${isDark ? 'bg-slate-900/40 border-slate-850' : 'bg-white border-slate-200'} space-y-4`}>
                  <div>
                    <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                      <Sparkles className="h-4 w-4 text-blue-400 animate-pulse" />
                      XP Multiplier Hub
                    </h3>
                    <p className="text-xs text-slate-400 mt-1">
                      Instantly amplify experience points gained by students playing molecular games.
                    </p>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                    {[1, 2, 5, 10].map((mult) => {
                      const isDisabled = isMod || (isAdmin && mult > 2);
                      const isSelected = systemSettings.xpMultiplier === mult;
                      
                      return (
                        <button
                          key={mult}
                          onClick={() => !isDisabled && handleSetXpMultiplier(mult)}
                          disabled={isDisabled}
                          className={`p-4 rounded-xl border flex flex-col items-center justify-center gap-1.5 transition cursor-pointer relative overflow-hidden ${
                            isSelected
                              ? 'bg-blue-500/10 border-blue-500 text-blue-400 font-extrabold shadow-lg shadow-blue-500/10'
                              : isDisabled
                                ? 'bg-slate-950/40 border-slate-900 text-slate-600 cursor-not-allowed opacity-50'
                                : 'bg-slate-950/60 border-slate-850 text-slate-300 hover:border-slate-700'
                          }`}
                        >
                          {isDisabled && (
                            <Lock className="absolute top-1 right-1 h-3 w-3 text-slate-500" />
                          )}
                          <span className="text-2xl font-mono font-black">{mult}x</span>
                          <span className="text-[9px] uppercase tracking-wider text-slate-500">Multiplier</span>
                        </button>
                      );
                    })}
                  </div>

                  {isAdmin && (
                    <p className="text-[10px] text-amber-500/80 font-medium flex items-center gap-1">
                      <Lock className="h-3 w-3 inline" /> 5x and 10x boosters are locked for admin tier. Requires Owner override.
                    </p>
                  )}
                  {isMod && (
                    <p className="text-[10px] text-sky-400/80 font-medium flex items-center gap-1">
                      <Lock className="h-3 w-3 inline" /> XP Adjustments are restricted to read-only mode for moderators.
                    </p>
                  )}
                </div>

                {/* Announcement Broadcaster Card */}
                <div className={`p-6 rounded-2xl border ${isDark ? 'bg-slate-900/40 border-slate-850' : 'bg-white border-slate-200'}`}>
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2 mb-2">
                    <Send className="h-4 w-4 text-purple-400" />
                    Network Announcement Broadcaster
                  </h3>
                  <p className="text-xs text-slate-400 mb-4">
                    Send real-time bulletins displayed on student dashboards in active sessions.
                  </p>

                  <form onSubmit={handleBroadcastAnnouncement} className="space-y-3">
                    <textarea
                      value={announcementText}
                      onChange={(e) => setAnnouncementText(e.target.value)}
                      disabled={isMod}
                      placeholder="Type network notification banner here..."
                      className={`w-full h-20 text-xs px-3 py-2 rounded-xl focus-visible:ring-2 focus-visible:ring-blue-500/50 focus-visible:ring-offset-2 border ${
                        isDark ? 'bg-slate-950 border-slate-850 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                      } ${isMod ? 'cursor-not-allowed opacity-60' : ''}`}
                    />
                    <div className="flex justify-end">
                      <button
                        type="submit"
                        disabled={isMod}
                        className={`px-4 py-2 text-xs font-bold rounded-lg flex items-center gap-1.5 transition ${
                          isMod 
                            ? 'bg-slate-800 text-slate-500 cursor-not-allowed' 
                            : 'bg-blue-500 hover:bg-blue-400 text-slate-950 cursor-pointer'
                        }`}
                      >
                        <Send className="h-3.5 w-3.5" />
                        Deploy Broadcast Banner
                      </button>
                    </div>
                  </form>
                </div>

              </div>

              {/* Right Column: Server Toggles */}
              <div className="space-y-6">
                <div className={`p-6 rounded-2xl border ${isDark ? 'bg-slate-900/40 border-slate-850' : 'bg-white border-slate-200'} space-y-5`}>
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                    <Activity className="h-4 w-4 text-blue-400" />
                    Server Safety Parameters
                  </h3>

                  {/* Toggle 1: Maintenance Mode */}
                  <div className="flex items-start justify-between gap-4 py-2 border-b border-slate-950">
                    <div className="space-y-1">
                      <span className="text-xs font-extrabold text-white block">Maintenance Lockout</span>
                      <span className="text-[10px] text-slate-400 block leading-normal">
                        Blocks students from entering games. Admins/Owner bypass active.
                      </span>
                    </div>
                    <button
                      onClick={handleToggleMaintenance}
                      className={`w-12 h-6 rounded-full p-1 transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-blue-500/50 focus-visible:ring-offset-2 shrink-0 cursor-pointer ${
                        systemSettings.maintenanceMode ? 'bg-red-500' : 'bg-slate-800'
                      }`}
                    >
                      <div className={`bg-white w-4 h-4 rounded-full shadow-md transform duration-200 ease-in-out ${
                        systemSettings.maintenanceMode ? 'translate-x-6' : 'translate-x-0'
                      }`} />
                    </button>
                  </div>

                  {/* Toggle 2: Leaderboard Freeze */}
                  <div className="flex items-start justify-between gap-4 py-2">
                    <div className="space-y-1">
                      <span className="text-xs font-extrabold text-white block">Rankings Cold Lock</span>
                      <span className="text-[10px] text-slate-400 block leading-normal">
                        Freeze classmate XP and scores to secure rankings results.
                      </span>
                    </div>
                    <button
                      onClick={handleToggleFreeze}
                      className={`w-12 h-6 rounded-full p-1 transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-blue-500/50 focus-visible:ring-offset-2 shrink-0 cursor-pointer ${
                        systemSettings.leaderboardFrozen ? 'bg-amber-500' : 'bg-slate-800'
                      }`}
                    >
                      <div className={`bg-white w-4 h-4 rounded-full shadow-md transform duration-200 ease-in-out ${
                        systemSettings.leaderboardFrozen ? 'translate-x-6' : 'translate-x-0'
                      }`} />
                    </button>
                  </div>

                  <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-900 text-[10px] text-slate-400 space-y-1">
                    <div className="flex items-center gap-1 font-bold text-slate-300">
                      <HelpCircle className="h-3.5 w-3.5 text-slate-500 shrink-0" />
                      Role Clearance Level Guides:
                    </div>
                    <p>• <strong>Owner</strong>: Full read/write over all toggles.</p>
                    <p>• <strong>Admin & Mod</strong>: Read-only access to toggle states.</p>
                  </div>
                </div>
              </div>

            </motion.div>
          )}

          {/* TAB 2: CLASSMATE DATABASE MANAGER */}
          {activeAdminTab === 'classmates' && (
            <motion.div
              key="tab-classmates"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-4"
            >
              
              {/* Actions Header Search */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-900/30 p-4 rounded-xl border border-slate-850">
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full sm:w-auto">
                  <div className="relative flex-grow sm:w-64">
                    <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
                    <input
                      type="text"
                      placeholder="Search name, ID, or email..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 text-xs rounded-lg focus-visible:ring-2 focus-visible:ring-blue-500/50 focus-visible:ring-offset-2 bg-slate-950 border border-slate-850 text-white"
                    />
                  </div>
                  <select
                    value={courseFilter}
                    onChange={(e) => setCourseFilter(e.target.value)}
                    className="px-2.5 py-2 text-xs rounded-lg bg-slate-950 border border-slate-850 text-white font-semibold focus-visible:ring-2 focus-visible:ring-blue-500/50 focus-visible:ring-offset-2"
                  >
                    <option value="all">All Courses</option>
                    <option value="B.Pharm">B.Pharm</option>
                    <option value="M.Pharm">M.Pharm</option>
                    <option value="Pharm.D">Pharm.D</option>
                    <option value="PhD">PhD</option>
                  </select>
                </div>

                <button
                  onClick={() => {
                    if (!isOwner && !isLecturer) {
                      showNotice("Access Denied: Level 4 Owner Clearance is required to register student profiles.");
                      return;
                    }
                    setShowAddModal(true);
                  }}
                  className={`px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 transition ${
                    (isOwner || isLecturer) 
                      ? 'bg-blue-500 hover:bg-blue-400 text-slate-950 cursor-pointer shadow-lg shadow-blue-500/10' 
                      : 'bg-slate-800 text-slate-500 cursor-not-allowed opacity-50'
                  }`}
                >
                  <Plus className="h-4 w-4" />
                  Add Custom Classmate
                </button>
              </div>

              {/* Add Classmate Modal Overlay */}
              <AnimatePresence>
                {showAddModal && (
                  <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
                    <motion.div
                      initial={{ scale: 0.95, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.95, opacity: 0 }}
                      className="bg-slate-900 border border-slate-800 p-6 rounded-2xl w-full max-w-lg space-y-4"
                    >
                      <div className="flex items-center justify-between">
                        <h3 className="text-base font-extrabold text-white flex items-center gap-1.5">
                          <Crown className="h-4 w-4 text-purple-400" />
                          Register Custom Peer Classmate
                        </h3>
                        <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-white">
                          <X className="h-5 w-5" />
                        </button>
                      </div>

                      <form onSubmit={handleAddClassmate} className="space-y-3">
                        <div>
                          <label className="text-xs font-semibold block mb-1 text-slate-300">Student Name *</label>
                          <input
                            type="text"
                            required
                            placeholder="e.g. Snehil Kumar"
                            value={newClassmateName}
                            onChange={(e) => setNewClassmateName(e.target.value)}
                            className="w-full bg-slate-950 border border-slate-850 px-3 py-2 text-xs rounded-lg text-white"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="text-xs font-semibold block mb-1 text-slate-300">Email Address *</label>
                            <input
                              type="email"
                              required
                              placeholder="e.g. snehil@college.edu"
                              value={newClassmateEmail}
                              onChange={(e) => setNewClassmateEmail(e.target.value)}
                              className="w-full bg-slate-950 border border-slate-850 px-3 py-2 text-xs rounded-lg text-white"
                            />
                          </div>
                          <div>
                            <label className="text-xs font-semibold block mb-1 text-slate-300">Student ID Code *</label>
                            <input
                              type="text"
                              required
                              placeholder="e.g. NIPER-2026-99"
                              value={newClassmateStudentId}
                              onChange={(e) => setNewClassmateStudentId(e.target.value)}
                              className="w-full bg-slate-950 border border-slate-850 px-3 py-2 text-xs rounded-lg text-white"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-3 gap-3">
                          <div>
                            <label className="text-xs font-semibold block mb-1 text-slate-300">Course</label>
                            <select
                              value={newClassmateCourse}
                              onChange={(e) => setNewClassmateCourse(e.target.value as any)}
                              className="w-full bg-slate-950 border border-slate-850 px-2 py-2 text-xs rounded-lg text-white"
                            >
                              <option value="B.Pharm">B.Pharm</option>
                              <option value="M.Pharm">M.Pharm</option>
                              <option value="Pharm.D">Pharm.D</option>
                              <option value="PhD">PhD</option>
                            </select>
                          </div>
                          <div>
                            <label className="text-xs font-semibold block mb-1 text-slate-300">Academic Year</label>
                            <select
                              value={newClassmateYear}
                              onChange={(e) => setNewClassmateYear(parseInt(e.target.value) as any)}
                              className="w-full bg-slate-950 border border-slate-850 px-2 py-2 text-xs rounded-lg text-white"
                            >
                              <option value={1}>1st Yr</option>
                              <option value={2}>2nd Yr</option>
                              <option value={3}>3rd Yr</option>
                              <option value={4}>4th Yr</option>
                              <option value={5}>5th Yr</option>
                              <option value={6}>6th Yr</option>
                            </select>
                          </div>
                          <div>
                            <label className="text-xs font-semibold block mb-1 text-slate-300 font-mono text-blue-400">Initial Experience</label>
                            <input
                              type="number"
                              value={newClassmateXp}
                              onChange={(e) => setNewClassmateXp(e.target.value)}
                              className="w-full bg-slate-950 border border-slate-850 px-3 py-1.5 text-xs rounded-lg text-white font-mono"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="text-xs font-semibold block mb-1 text-slate-300">Login Password (Defaults to student123)</label>
                          <input
                            type="text"
                            placeholder="student123"
                            value={newClassmatePassword}
                            onChange={(e) => setNewClassmatePassword(e.target.value)}
                            className="w-full bg-slate-950 border border-slate-850 px-3 py-2 text-xs rounded-lg text-white"
                          />
                        </div>

                        <div className="pt-3 border-t border-slate-800 flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setShowAddModal(false)}
                            className="px-4 py-2 text-xs font-bold text-slate-400 bg-transparent hover:text-white"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            className="px-4 py-2 text-xs font-bold bg-blue-500 hover:bg-blue-400 text-slate-950 rounded-lg shadow"
                          >
                            Create Classmate
                          </button>
                        </div>
                      </form>
                    </motion.div>
                  </div>
                )}
              </AnimatePresence>

              {/* Classmates Grid/Table */}
              <div className="overflow-x-auto rounded-xl border border-slate-850 bg-slate-950/20">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-850 bg-slate-900/60 font-semibold text-slate-400 uppercase tracking-wider">
                      <th className="p-3.5">Student / Classmate</th>
                      <th className="p-3.5">Institution Code</th>
                      <th className="p-3.5">Role Privileges</th>
                      <th className="p-3.5">Experience & Level</th>
                      <th className="p-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-900">
                    {filteredClassmates.map((cm) => {
                      const isEditing = editingId === cm.id;
                      const hasOwnerAccess = isOwner;
                      const hasAdminAccess = isAdmin || isOwner;
                      const isSelf = cm.isCurrentUser || student.id === cm.id;

                      return (
                        <tr key={cm.id} className="hover:bg-slate-900/30 transition">
                          <td className="p-3.5">
                            {isEditing ? (
                              <div className="space-y-1.5 max-w-xs">
                                <input
                                  type="text"
                                  value={editName}
                                  onChange={(e) => setEditName(e.target.value)}
                                  className="w-full bg-slate-950 border border-slate-800 text-xs px-2 py-1 rounded text-white"
                                />
                                <input
                                  type="email"
                                  value={editEmail}
                                  onChange={(e) => setEditEmail(e.target.value)}
                                  className="w-full bg-slate-950 border border-slate-800 text-[10px] px-2 py-1 rounded text-slate-400"
                                />
                              </div>
                            ) : (
                              <div className="flex items-center gap-2.5">
                                <div className={`h-8 w-8 rounded-full ${cm.avatarColor || 'bg-slate-600'} flex items-center justify-center text-white font-extrabold text-[10px]`}>
                                  L{cm.level}
                                </div>
                                <div>
                                  <div className="font-extrabold text-white flex items-center gap-1.5">
                                    {cm.name}
                                    {isSelf && (
                                      <span className="px-1.5 py-0.5 bg-blue-500/10 text-blue-400 text-[8px] font-mono rounded">
                                        You
                                      </span>
                                    )}
                                  </div>
                                  <div className="text-[10px] text-slate-400 font-mono">
                                    {cm.email}
                                  </div>
                                </div>
                              </div>
                            )}
                          </td>
                          <td className="p-3.5">
                            <div className="font-semibold text-slate-300">
                              {cm.college?.collegeName || 'NIPER Hyderabad'}
                            </div>
                            <div className="text-[10px] text-slate-500 font-mono">
                              {cm.college?.course} • Yr {cm.college?.year} • ID: {cm.college?.studentId}
                            </div>
                          </td>
                          <td className="p-3.5">
                            {isEditing && hasOwnerAccess ? (
                              <select
                                value={editRole}
                                onChange={(e) => setEditRole(e.target.value as any)}
                                className="bg-slate-950 border border-slate-800 text-xs px-2 py-1 rounded text-white font-bold"
                              >
                                <option value="student">Student</option>
                                <option value="moderator">Moderator</option>
                                <option value="lecturer">Lecturer</option>
                                <option value="admin">Admin</option>
                                <option value="owner">Owner</option>
                              </select>
                            ) : (
                              <span className={`px-2 py-0.5 rounded text-[10px] font-mono border uppercase ${
                                cm.role === 'owner' 
                                  ? 'bg-purple-500/10 text-purple-400 border-purple-500/20' 
                                  : cm.role === 'admin' 
                                    ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' 
                                    : cm.role === 'moderator'
                                      ? 'bg-sky-500/10 text-sky-400 border-sky-500/20'
                                      : cm.role === 'lecturer'
                                        ? 'bg-teal-500/10 text-teal-400 border-teal-500/20'
                                        : 'bg-slate-900 text-slate-500 border-slate-850'
                              }`}>
                                {cm.role || 'student'}
                              </span>
                            )}
                          </td>
                          <td className="p-3.5">
                            {isEditing ? (
                              <div className="space-y-1">
                                <label className="text-[8px] text-slate-400 uppercase font-mono block">Custom XP</label>
                                <input
                                  type="number"
                                  value={editXp}
                                  onChange={(e) => setEditXp(Math.max(0, parseInt(e.target.value) || 0))}
                                  className="w-24 bg-slate-950 border border-slate-800 text-xs px-2 py-1 rounded text-blue-400 font-mono font-bold"
                                />
                              </div>
                            ) : (
                              <div className="space-y-1">
                                <span className="font-mono font-black text-blue-400 block">{cm.totalXp} XP</span>
                                <div className="w-24 bg-slate-900 rounded-full h-1 relative overflow-hidden">
                                  <div className="bg-blue-500 h-full rounded-full" style={{ width: `${(cm.totalXp % 1000) / 10}%` }} />
                                </div>
                              </div>
                            )}
                          </td>
                          <td className="p-3.5 text-right space-x-1">
                            {isEditing ? (
                              <>
                                <button
                                  onClick={() => handleSaveEdit(cm.id)}
                                  className="p-1.5 bg-blue-500/10 text-blue-400 hover:bg-blue-500 hover:text-slate-950 rounded transition"
                                  title="Save edits"
                                >
                                  <Check className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  onClick={() => setEditingId(null)}
                                  className="p-1.5 bg-slate-900 text-slate-400 hover:text-white rounded transition"
                                  title="Cancel"
                                >
                                  <X className="h-3.5 w-3.5" />
                                </button>
                              </>
                            ) : (
                              <div className="flex items-center justify-end gap-1.5">
                                {/* Boost XP shortcuts */}
                                {!isMod && (
                                  <>
                                    <button
                                      onClick={() => handleQuickXpAdjust(cm.id, 500, cm.name)}
                                      className="px-1.5 py-1 bg-slate-900 hover:bg-blue-500/10 text-slate-400 hover:text-blue-400 text-[9px] font-mono rounded font-black border border-slate-850"
                                      title="Add +500 XP"
                                    >
                                      +500
                                    </button>
                                    <button
                                      onClick={() => handleQuickXpAdjust(cm.id, -200, cm.name)}
                                      className="px-1.5 py-1 bg-slate-900 hover:bg-rose-500/10 text-slate-400 hover:text-rose-400 text-[9px] font-mono rounded font-black border border-slate-850"
                                      title="Deduct -200 XP"
                                    >
                                      -200
                                    </button>
                                  </>
                                )}
                                
                                <button
                                  onClick={() => handleStartEdit(cm)}
                                  disabled={isMod}
                                  className={`p-1.5 rounded border transition ${
                                    isMod 
                                      ? 'text-slate-600 border-transparent cursor-not-allowed' 
                                      : 'text-slate-400 hover:text-amber-400 bg-slate-900 border-slate-850 hover:border-amber-500/20'
                                  }`}
                                  title="Edit classmate details"
                                >
                                  <Edit3 className="h-3.5 w-3.5" />
                                </button>
                                
                                <button
                                  onClick={() => handleDeleteClassmate(cm.id, cm.name)}
                                  disabled={!isOwner || isSelf}
                                  className={`p-1.5 rounded border transition ${
                                    (!isOwner || isSelf) 
                                      ? 'text-slate-600 border-transparent cursor-not-allowed opacity-30' 
                                      : 'text-slate-500 hover:text-rose-400 bg-slate-900 border-slate-850 hover:border-rose-500/20'
                                  }`}
                                  title={isSelf ? "Cannot delete own profile." : "Purge record"}
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

            </motion.div>
          )}

          {/* TAB 2.5: CLASSROOM ASSIGNMENTS & RESPONSE TRACKING */}
          {activeAdminTab === 'assignments' && (
            <motion.div
              key="tab-assignments"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              {/* Stats Bar */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-xl border border-slate-850 bg-slate-900/30 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-slate-500 font-mono block uppercase">Total Assignments</span>
                    <span className="text-xl font-extrabold text-white">{assignments.length}</span>
                  </div>
                  <BookOpen className="h-8 w-8 text-blue-400 opacity-20" />
                </div>
                <div className="p-4 rounded-xl border border-slate-850 bg-slate-900/30 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-slate-500 font-mono block uppercase">Pending Reviews</span>
                    <span className="text-xl font-extrabold text-amber-400">
                      {assignmentSubmissions.filter(s => s.status === 'pending').length}
                    </span>
                  </div>
                  <Clock className="h-8 w-8 text-amber-400 opacity-20" />
                </div>
                <div className="p-4 rounded-xl border border-slate-850 bg-slate-900/30 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-slate-500 font-mono block uppercase">Graded Responses</span>
                    <span className="text-xl font-extrabold text-indigo-400">
                      {assignmentSubmissions.filter(s => s.status === 'approved').length}
                    </span>
                  </div>
                  <CheckCircle2 className="h-8 w-8 text-indigo-400 opacity-20" />
                </div>
              </div>

              {/* Assignment Controller Actions */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-900/30 p-4 rounded-xl border border-slate-850">
                <div>
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider">Classroom Activity Manager</h4>
                  <p className="text-[11px] text-slate-500 mt-0.5">Issue tasks integrated with simulated labs & track user responses.</p>
                </div>
                <button
                  onClick={() => setShowAddAssignmentModal(true)}
                  className="w-full sm:w-auto bg-blue-500 hover:bg-blue-600 active:bg-blue-700 text-slate-950 font-black text-xs px-4 py-2.5 rounded-xl flex items-center justify-center gap-1.5 transition cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                  Issue New Assignment
                </button>
              </div>

              {/* Assignments List */}
              <div className="space-y-4">
                <h3 className="text-sm font-black text-white flex items-center gap-2">
                  <FileText className="h-4 w-4 text-blue-400" />
                  Active Assignments List
                </h3>

                {assignments.length === 0 ? (
                  <div className="text-center p-8 border border-dashed border-slate-850 rounded-2xl bg-slate-900/10 text-slate-500 text-xs">
                    No active assignments issued. Click "Issue New Assignment" to publish.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {assignments.map(assign => (
                      <div key={assign.id} className={`p-5 rounded-2xl border ${isDark ? 'border-slate-850 bg-slate-900/40' : 'border-slate-300 bg-white'} relative overflow-hidden flex flex-col justify-between shadow-sm`}>
                        {/* Type & Category Tags */}
                        <div className="absolute right-4 top-4 flex items-center gap-1.5">
                          {assign.taskCategory && (
                            <span className="px-2 py-0.5 text-[9px] font-mono font-bold rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20 uppercase">
                              {assign.taskCategory === 'coding' ? '💻 CODE' : assign.taskCategory === 'essay' ? '📝 ESSAY' : assign.taskCategory === 'mcq' ? '❓ MCQ' : '🧪 SIM'}
                            </span>
                          )}
                          <span className={`px-2 py-0.5 text-[9px] font-mono rounded-full border ${isDark ? 'bg-slate-950 text-slate-400 border-slate-850' : 'bg-slate-100 text-slate-700 border-slate-300'}`}>
                            {assign.labActivityType.toUpperCase()}
                          </span>
                        </div>

                        <div className="space-y-3">
                          <h4 className={`text-sm font-bold pr-28 ${isDark ? 'text-white' : 'text-slate-900'}`}>{assign.title}</h4>
                          <p className={`text-[11px] line-clamp-3 leading-relaxed ${isDark ? 'text-slate-400' : 'text-slate-700'}`}>{assign.description}</p>

                          {assign.taskCategory === 'coding' && assign.codeTemplate && (
                            <div className={`p-2.5 rounded-lg border font-mono text-[10px] space-y-1 ${isDark ? 'bg-slate-950 border-slate-850 text-blue-300' : 'bg-slate-50 border-slate-300 text-slate-900'}`}>
                              <div className="flex items-center justify-between text-[9px] text-slate-500 border-b pb-1 border-slate-800/20">
                                <span>Starter Template ({assign.programmingLanguage || 'python'})</span>
                              </div>
                              <pre className="line-clamp-3 whitespace-pre-wrap">{assign.codeTemplate}</pre>
                            </div>
                          )}
                          
                          <div className={`grid grid-cols-2 gap-3 text-[11px] font-mono pt-1 ${isDark ? 'text-slate-500' : 'text-slate-600'}`}>
                            <div>
                              <span>XP REWARD: </span>
                              <span className="text-amber-400 font-bold">+{assign.xpReward} XP</span>
                            </div>
                            <div>
                              <span>DUE DATE: </span>
                              <span className="text-rose-400 font-bold">{assign.dueDate}</span>
                            </div>
                          </div>

                          {assign.questions && assign.questions.length > 0 && (
                            <div className="space-y-1 pt-2 border-t border-slate-850">
                              <span className={`text-[10px] font-mono block uppercase ${isDark ? 'text-slate-500' : 'text-slate-600'}`}>Submission Prompt Questions:</span>
                              <ol className={`list-decimal list-inside text-[11px] space-y-0.5 ${isDark ? 'text-slate-400' : 'text-slate-800'}`}>
                                {assign.questions.map((q, idx) => (
                                  <li key={idx} className="truncate">{q}</li>
                                ))}
                              </ol>
                            </div>
                          )}
                        </div>

                        <div className="flex items-center justify-between border-t border-slate-850 pt-3 mt-4">
                          <span className="text-[10px] text-slate-500 font-mono">ID: {assign.id}</span>
                          <button
                            onClick={() => handleDeleteAssignment(assign.id, assign.title)}
                            className="p-1.5 rounded-lg bg-slate-950 text-slate-500 hover:text-rose-400 hover:bg-rose-950/20 transition cursor-pointer"
                            title="Delete Assignment"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Student Response Tracking Console */}
              <div className="space-y-4 pt-4 border-t border-slate-900">
                <h3 className="text-sm font-black text-white flex items-center gap-2">
                  <Activity className="h-4 w-4 text-amber-400 animate-pulse" />
                  Student Response Tracking & Grading Console
                </h3>

                {assignmentSubmissions.length === 0 ? (
                  <div className="text-center p-8 border border-dashed border-slate-850 rounded-2xl bg-slate-900/10 text-slate-500 text-xs">
                    No classmate submissions registered yet.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {/* Active Grading Panel */}
                    <AnimatePresence>
                      {gradingSubmissionId && (() => {
                        const sub = assignmentSubmissions.find(s => s.id === gradingSubmissionId);
                        const assignment = assignments.find(a => a.id === sub?.assignmentId);
                        if (!sub) return null;
                        return (
                          <motion.form
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            onSubmit={handleGradeSubmission}
                            className="bg-slate-950/80 p-5 rounded-2xl border border-amber-500/30 space-y-4"
                          >
                            <div className="flex items-center justify-between">
                              <h4 className="text-xs font-black text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                                <Award className="h-4 w-4 animate-bounce" />
                                Review & Grade Submission for {sub.studentName}
                              </h4>
                              <button
                                type="button"
                                onClick={() => setGradingSubmissionId(null)}
                                className="text-slate-400 hover:text-white"
                              >
                                <X className="h-4 w-4" />
                              </button>
                            </div>

                            <div className="text-xs text-slate-300 space-y-2">
                              <p>
                                <strong className="text-slate-400">Assignment:</strong> {assignment?.title || 'Unknown Activity'}
                              </p>
                              <div className="p-3 bg-slate-900 rounded-xl border border-slate-850 space-y-2">
                                <p className="font-mono text-slate-400 text-[10px] uppercase block">Response Description:</p>
                                <p className="text-white whitespace-pre-wrap">{sub.responseText}</p>
                              </div>
                              {sub.submittedCode && (
                                <div className="p-3.5 bg-slate-950 rounded-xl border border-blue-900/30 font-mono space-y-1.5 text-left">
                                  <div className="flex items-center justify-between text-[10px] text-blue-400 font-bold border-b border-slate-800 pb-1">
                                    <span>💻 Student Code Submission ({assignment?.programmingLanguage || 'python'}):</span>
                                  </div>
                                  <pre className="text-xs text-blue-300 whitespace-pre-wrap overflow-x-auto p-2 bg-slate-900/80 rounded border border-slate-800">
                                    {sub.submittedCode}
                                  </pre>
                                  {sub.executionOutput && (
                                    <div className="pt-1 text-[10px] text-slate-400">
                                      <span className="font-bold text-slate-300">Simulated Console Output: </span>
                                      <span className="text-blue-400 font-mono">{sub.executionOutput}</span>
                                    </div>
                                  )}
                                </div>
                              )}
                              {sub.labResultMetric && (
                                <p>
                                  <strong className="text-slate-400">Simulated Lab Results:</strong>{' '}
                                  <span className="font-mono text-blue-400 bg-blue-950/20 px-2 py-0.5 rounded border border-blue-900/30">
                                    {sub.labResultMetric}
                                  </span>
                                </p>
                              )}

                              {assignment?.mcqs && assignment.mcqs.length > 0 && (
                                <div className="p-3.5 bg-slate-900 rounded-xl border border-slate-850 space-y-2 text-left">
                                  <div className="flex items-center justify-between border-b border-slate-800/80 pb-1.5">
                                    <span className="font-mono text-blue-400 text-[10px] uppercase font-bold">Auto-Graded MCQs Score:</span>
                                    <span className="font-mono text-xs font-bold text-white bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                                      {sub.mcqScore ?? 0} / {sub.mcqTotalMarks ?? 0} Marks (+{(sub.mcqScore ?? 0) * 10} XP)
                                    </span>
                                  </div>
                                  <div className="space-y-2 max-h-[160px] overflow-y-auto pr-1">
                                    {assignment.mcqs.map((m, idx) => {
                                      const studentChoice = sub.mcqAnswers?.[m.id];
                                      const isCorrect = studentChoice === m.correctOptionIndex;
                                      return (
                                        <div key={m.id} className="text-[11px] leading-relaxed p-2 rounded bg-slate-950/50 space-y-1 text-left">
                                          <p className="font-semibold text-slate-200 text-left">Q{idx + 1}: {m.questionText}</p>
                                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-slate-400 pl-2 text-left">
                                            <div className="text-left">
                                              Student choice:{' '}
                                              <span className={`font-mono font-bold ${isCorrect ? 'text-blue-400' : 'text-rose-400'}`}>
                                                {studentChoice !== undefined ? `${String.fromCharCode(65 + studentChoice)}: ${m.options[studentChoice]}` : 'Unanswered'}
                                              </span>
                                            </div>
                                            <div className="text-left">
                                              Correct option:{' '}
                                              <span className="font-mono font-bold text-blue-400">
                                                {String.fromCharCode(65 + m.correctOptionIndex)}: {m.options[m.correctOptionIndex]}
                                              </span>
                                            </div>
                                          </div>
                                          <div className="text-[9px] text-slate-500 text-right font-mono">Marks: {m.marks}</div>
                                        </div>
                                      );
                                    })}
                                  </div>
                                </div>
                              )}
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                              <div>
                                <label className="text-xs block text-slate-300 font-semibold mb-1">Assign Grade</label>
                                <select
                                  value={gradeValue}
                                  onChange={(e) => setGradeValue(e.target.value)}
                                  className="w-full bg-slate-900 border border-slate-800 text-white rounded-lg p-2 text-xs"
                                >
                                  <option value="A+">A+ (Perfect Performance)</option>
                                  <option value="A">A (Strong Work)</option>
                                  <option value="B+">B+ (Good Attempt)</option>
                                  <option value="B">B (Satisfactory)</option>
                                  <option value="C">C (Needs Improvement)</option>
                                </select>
                              </div>
                              <div className="sm:col-span-2">
                                <label className="text-xs block text-slate-300 font-semibold mb-1">Personalized Feedback / Critique</label>
                                <input
                                  type="text"
                                  placeholder="e.g. Excellent formula alignment! Your LogP calculations are flawless."
                                  value={feedbackValue}
                                  onChange={(e) => setFeedbackValue(e.target.value)}
                                  className="w-full bg-slate-900 border border-slate-800 text-white rounded-lg p-2 text-xs"
                                />
                              </div>
                            </div>

                            <div className="flex justify-end gap-2 pt-2 border-t border-slate-900">
                              <button
                                type="button"
                                onClick={() => handleRejectSubmission(sub.id, sub.studentName)}
                                className="bg-rose-950/20 text-rose-400 hover:bg-rose-950/40 border border-rose-900/30 font-bold text-xs px-3 py-1.5 rounded-lg transition"
                              >
                                Request Revision
                              </button>
                              <button
                                type="submit"
                                className="bg-blue-500 hover:bg-blue-600 text-slate-950 font-black text-xs px-4 py-1.5 rounded-lg transition"
                              >
                                Approve & Grant +{assignment?.xpReward || 200} XP
                              </button>
                            </div>
                          </motion.form>
                        );
                      })()}
                    </AnimatePresence>

                    {/* Submissions List Table */}
                    <div className="border border-slate-850 rounded-2xl bg-slate-900/20 overflow-hidden">
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse text-xs">
                          <thead>
                            <tr className="bg-slate-950 border-b border-slate-850 text-slate-400 font-mono text-[10px]">
                              <th className="p-4 uppercase">Student / ID</th>
                              <th className="p-4 uppercase">Task Activity</th>
                              <th className="p-4 uppercase">Response Details</th>
                              <th className="p-4 uppercase">Lab Metric</th>
                              <th className="p-4 uppercase">Status / Grade</th>
                              <th className="p-4 uppercase text-right">Actions</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-900">
                            {assignmentSubmissions.map(sub => {
                              const assignObj = assignments.find(a => a.id === sub.assignmentId);
                              return (
                                <tr key={sub.id} className="hover:bg-slate-950/40 transition">
                                  <td className="p-4">
                                    <div className="font-bold text-white">{sub.studentName}</div>
                                    <div className="text-[10px] text-slate-500 font-mono">ID: {sub.studentId}</div>
                                  </td>
                                  <td className="p-4">
                                    <div className="font-semibold text-slate-200 truncate max-w-[150px]" title={assignObj?.title || 'Unknown'}>
                                      {assignObj?.title || 'Unknown'}
                                    </div>
                                    <div className="text-[9px] font-mono text-slate-500 flex items-center gap-1.5 flex-wrap">
                                      <span>{assignObj?.labActivityType.toUpperCase()}</span>
                                      {assignObj?.mcqs && assignObj.mcqs.length > 0 && (
                                        <span className="px-1.5 py-0.5 text-[8px] font-mono rounded bg-blue-500/10 text-blue-400 border border-blue-500/15 font-bold">
                                          MCQ: {sub.mcqScore ?? 0}/{sub.mcqTotalMarks ?? 0}
                                        </span>
                                      )}
                                    </div>
                                  </td>
                                  <td className="p-4 max-w-xs">
                                    <p className="text-slate-400 line-clamp-2 leading-relaxed" title={sub.responseText}>
                                      {sub.responseText}
                                    </p>
                                  </td>
                                  <td className="p-4 font-mono text-blue-400">
                                    {sub.labResultMetric || 'N/A'}
                                  </td>
                                  <td className="p-4">
                                    {sub.status === 'approved' ? (
                                      <div className="space-y-0.5">
                                        <span className="px-2 py-0.5 text-[9px] font-mono rounded bg-blue-950/40 text-blue-400 border border-blue-900/20 font-bold uppercase inline-block">
                                          Approved
                                        </span>
                                        <div className="text-[10px] font-black text-amber-400">Grade: {sub.grade}</div>
                                      </div>
                                    ) : sub.status === 'returned' ? (
                                      <div className="space-y-0.5">
                                        <span className="px-2 py-0.5 text-[9px] font-mono rounded bg-rose-950/40 text-rose-400 border border-rose-900/20 font-bold uppercase inline-block">
                                          Returned
                                        </span>
                                        <div className="text-[9px] text-slate-400 truncate max-w-[120px]" title={sub.feedback}>
                                          {sub.feedback}
                                        </div>
                                      </div>
                                    ) : (
                                      <span className="px-2 py-0.5 text-[9px] font-mono rounded bg-amber-950/40 text-amber-400 border border-amber-900/20 font-bold uppercase inline-block animate-pulse">
                                        Pending
                                      </span>
                                    )}
                                  </td>
                                  <td className="p-4 text-right whitespace-nowrap">
                                    {sub.status === 'pending' ? (
                                      <div className="flex items-center justify-end gap-2">
                                        <button
                                          type="button"
                                          onClick={() => handleRejectSubmission(sub.id, sub.studentName)}
                                          className="p-1 px-2 rounded bg-slate-950 text-slate-400 hover:text-rose-400 hover:bg-rose-950/20 transition cursor-pointer"
                                        >
                                          Return
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => {
                                            setGradingSubmissionId(sub.id);
                                            setFeedbackValue('');
                                          }}
                                          className="p-1 px-2.5 rounded bg-blue-500 text-slate-950 hover:bg-blue-600 font-bold transition cursor-pointer"
                                        >
                                          Grade
                                        </button>
                                      </div>
                                    ) : (
                                      <span className="text-[10px] text-slate-500 font-mono">Reviewed</span>
                                    )}
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Modal overlay to create assignments */}
              <AnimatePresence>
                {showAddAssignmentModal && (
                  <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
                    <motion.div
                      initial={{ scale: 0.95, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.95, opacity: 0 }}
                      className={`${isDark ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-300 text-slate-900'} border p-6 rounded-2xl w-full max-w-xl space-y-4 overflow-y-auto max-h-[90vh] shadow-2xl`}
                    >
                      <div className="flex items-center justify-between border-b pb-3 border-slate-800/30">
                        <h3 className={`text-base font-black flex items-center gap-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                          <BookOpen className="h-5 w-5 text-blue-500" />
                          Publish Classroom Activity / Task
                        </h3>
                        <button type="button" onClick={() => setShowAddAssignmentModal(false)} className={`${isDark ? 'text-slate-400 hover:text-white' : 'text-slate-500 hover:text-slate-900'}`}>
                          <X className="h-5 w-5" />
                        </button>
                      </div>

                      <form onSubmit={handleAddAssignment} className="space-y-4 text-left">
                        {/* Task Format Selector */}
                        <div className="space-y-1.5 text-left">
                          <label className={`text-xs font-bold block ${isDark ? 'text-slate-200' : 'text-slate-900'}`}>Select Task Format *</label>
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                            {[
                              { id: 'coding', label: '💻 Code Task', desc: 'Write Code' },
                              { id: 'essay', label: '📝 Essay/Theory', desc: 'Written Response' },
                              { id: 'mcq', label: '❓ Quiz/MCQ', desc: 'Auto-Graded' },
                              { id: 'simulation', label: '🧪 Lab Sim', desc: 'Simulator Metric' }
                            ].map((cat) => (
                              <button
                                key={cat.id}
                                type="button"
                                onClick={() => setNewAssignmentTaskCategory(cat.id as any)}
                                className={`p-2.5 rounded-xl border text-left flex flex-col justify-between transition cursor-pointer ${
                                  newAssignmentTaskCategory === cat.id
                                    ? 'bg-blue-500/10 border-blue-500 text-blue-400 font-extrabold ring-1 ring-blue-500'
                                    : isDark
                                      ? 'bg-slate-950/60 border-slate-800 text-slate-300 hover:border-slate-700'
                                      : 'bg-slate-50 border-slate-200 text-slate-800 hover:border-slate-400'
                                }`}
                              >
                                <span className="text-xs font-bold">{cat.label}</span>
                                <span className="text-[9px] opacity-75 font-mono mt-0.5">{cat.desc}</span>
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Title */}
                        <div className="space-y-1 text-left">
                          <label className={`text-xs font-semibold block ${isDark ? 'text-slate-300' : 'text-slate-900'}`}>Assignment Title *</label>
                          <input
                            type="text"
                            required
                            placeholder="e.g. Write Python Script for Kinase Inhibition Analysis"
                            value={newAssignmentTitle}
                            onChange={(e) => setNewAssignmentTitle(e.target.value)}
                            className={`w-full px-3 py-2 text-xs rounded-lg border ${
                              isDark ? 'bg-slate-950 border-slate-800 text-white placeholder-slate-500' : 'bg-slate-50 border-slate-300 text-slate-900 placeholder-slate-400'
                            }`}
                          />
                        </div>

                        {/* Description */}
                        <div className="space-y-1 text-left">
                          <label className={`text-xs font-semibold block ${isDark ? 'text-slate-300' : 'text-slate-900'}`}>Task Instructions & Problem Statement *</label>
                          <textarea
                            required
                            rows={3}
                            placeholder="Provide problem requirements, expected outputs, or step-by-step instructions for students."
                            value={newAssignmentDescription}
                            onChange={(e) => setNewAssignmentDescription(e.target.value)}
                            className={`w-full px-3 py-2 text-xs rounded-lg border resize-none ${
                              isDark ? 'bg-slate-950 border-slate-800 text-white placeholder-slate-500' : 'bg-slate-50 border-slate-300 text-slate-900 placeholder-slate-400'
                            }`}
                          />
                        </div>

                        {/* CODING TASK SPECIFIC FIELDS */}
                        {newAssignmentTaskCategory === 'coding' && (
                          <div className={`p-3.5 rounded-xl border space-y-3 ${isDark ? 'bg-slate-950/80 border-slate-800' : 'bg-slate-50 border-slate-300'}`}>
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold text-blue-400 flex items-center gap-1.5">
                                <Code className="h-4 w-4" /> Coding Challenge Configuration
                              </span>
                              <div className="flex items-center gap-2">
                                <label className={`text-[10px] font-mono ${isDark ? 'text-slate-400' : 'text-slate-700'}`}>Language:</label>
                                <select
                                  value={newAssignmentProgrammingLanguage}
                                  onChange={(e) => setNewAssignmentProgrammingLanguage(e.target.value)}
                                  className={`px-2 py-1 text-xs rounded border font-mono ${
                                    isDark ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-300 text-slate-900'
                                  }`}
                                >
                                  <option value="python">Python</option>
                                  <option value="javascript">JavaScript</option>
                                  <option value="rdkit">Python (RDKit)</option>
                                  <option value="cpp">C++</option>
                                </select>
                              </div>
                            </div>

                            <div className="space-y-1">
                              <label className={`text-[11px] font-semibold block ${isDark ? 'text-slate-300' : 'text-slate-900'}`}>Starter Code Template for Students</label>
                              <textarea
                                rows={4}
                                placeholder="def solve_task(data):&#10;    # Write solution code&#10;    return result"
                                value={newAssignmentCodeTemplate}
                                onChange={(e) => setNewAssignmentCodeTemplate(e.target.value)}
                                className={`w-full px-3 py-2 text-xs font-mono rounded-lg border leading-relaxed ${
                                  isDark ? 'bg-slate-900 border-slate-800 text-blue-300' : 'bg-white border-slate-300 text-slate-900'
                                }`}
                              />
                            </div>

                            <div className="space-y-1">
                              <label className={`text-[11px] font-semibold block ${isDark ? 'text-slate-300' : 'text-slate-900'}`}>Expected Output / Test Criteria</label>
                              <input
                                type="text"
                                placeholder="e.g. Expected Output: Binding affinity score >= 8.5"
                                value={newAssignmentExpectedOutput}
                                onChange={(e) => setNewAssignmentExpectedOutput(e.target.value)}
                                className={`w-full px-3 py-1.5 text-xs font-mono rounded-lg border ${
                                  isDark ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-300 text-slate-900'
                                }`}
                              />
                            </div>
                          </div>
                        )}

                        <div className="grid grid-cols-3 gap-3 text-left">
                          <div className="col-span-2 text-left">
                            <label className={`text-xs font-semibold block mb-1 ${isDark ? 'text-slate-300' : 'text-slate-900'}`}>Associated Module</label>
                            <select
                              value={newAssignmentType}
                              onChange={(e: any) => setNewAssignmentType(e.target.value)}
                              className={`w-full px-3 py-2 text-xs rounded-lg border ${
                                isDark ? 'bg-slate-950 border-slate-850 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                              }`}
                            >
                              <option value="general">General / Custom Task</option>
                              <option value="compound">Compound Architect (GNN)</option>
                              <option value="syntax">Syntax Sprint (ML)</option>
                              <option value="logic">Circuit Logic matching (Gates)</option>
                              <option value="quiz">Apothecary Core Quiz (Database)</option>
                              <option value="dnn">Deep Kinase Lab (DNN classification)</option>
                              <option value="pkSim">PK/PD Simulator (Therapeutics)</option>
                            </select>
                          </div>
                          <div className="text-left">
                            <label className={`text-xs font-semibold block mb-1 ${isDark ? 'text-slate-300' : 'text-slate-900'}`}>XP Reward</label>
                            <input
                              type="number"
                              required
                              value={newAssignmentReward}
                              onChange={(e) => setNewAssignmentReward(e.target.value)}
                              className={`w-full px-3 py-2 text-xs rounded-lg border ${
                                isDark ? 'bg-slate-950 border-slate-850 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                              }`}
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left">
                          <div className="text-left">
                            <label className={`text-xs font-semibold block mb-1 ${isDark ? 'text-slate-300' : 'text-slate-900'}`}>Due Date</label>
                            <input
                              type="date"
                              value={newAssignmentDueDate}
                              onChange={(e) => setNewAssignmentDueDate(e.target.value)}
                              className={`w-full px-3 py-2 text-xs rounded-lg border font-mono ${
                                isDark ? 'bg-slate-950 border-slate-850 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                              }`}
                            />
                          </div>
                          <div className="text-left">
                            <label className={`text-xs font-semibold block mb-1 ${isDark ? 'text-slate-300' : 'text-slate-900'}`}>Assigned To</label>
                            <select className={`w-full px-3 py-2 text-xs rounded-lg border ${isDark ? 'bg-slate-950 border-slate-850 text-slate-400' : 'bg-slate-50 border-slate-300 text-slate-600'}`} disabled>
                              <option value="all">All Registered Students</option>
                            </select>
                          </div>
                        </div>

                        {/* Written Questions */}
                        <div className="space-y-2 text-left">
                          <div className="flex items-center justify-between text-left">
                            <label className={`text-xs font-semibold block ${isDark ? 'text-slate-300' : 'text-slate-900'}`}>Written Response Prompts</label>
                            <button
                              type="button"
                              onClick={() => setNewAssignmentQuestions([...newAssignmentQuestions, ''])}
                              className="text-[10px] text-blue-500 hover:underline cursor-pointer font-bold"
                            >
                              + Add Question Prompt
                            </button>
                          </div>
                          {newAssignmentQuestions.map((q, idx) => (
                            <div key={idx} className="flex items-center gap-2">
                              <span className="text-[10px] font-mono text-slate-500">Q{idx+1}</span>
                              <input
                                type="text"
                                placeholder="e.g. Describe the SMILES representation and binding interactions."
                                value={q}
                                onChange={(e) => {
                                  const updated = [...newAssignmentQuestions];
                                  updated[idx] = e.target.value;
                                  setNewAssignmentQuestions(updated);
                                }}
                                className={`flex-grow px-2 py-1.5 text-[11px] rounded-lg border ${
                                  isDark ? 'bg-slate-950 border-slate-850 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                                }`}
                              />
                              {newAssignmentQuestions.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() => setNewAssignmentQuestions(newAssignmentQuestions.filter((_, i) => i !== idx))}
                                  className="text-rose-400 hover:text-rose-300 text-xs cursor-pointer"
                                >
                                  &times;
                                </button>
                              )}
                            </div>
                          ))}
                        </div>

                        {/* Multiple Choice Questions (MCQs) */}
                        <div className="space-y-4 pt-3 border-t border-slate-800 text-left">
                          <div className="flex items-center justify-between text-left">
                            <div>
                              <label className={`text-xs font-semibold block ${isDark ? 'text-slate-300' : 'text-slate-900'}`}>Class MCQ Questions</label>
                              <span className="text-[10px] text-slate-500 block leading-none mt-0.5">Correct MCQs reward students with +10 XP per mark!</span>
                            </div>
                            <button
                              type="button"
                              onClick={() => setNewAssignmentMcqs([...newAssignmentMcqs, {
                                id: `mcq-${Date.now()}-${Math.random()}`,
                                questionText: '',
                                options: ['', '', '', ''],
                                correctOptionIndex: 0,
                                marks: 10
                              }])}
                              className="text-[10px] text-blue-500 hover:underline cursor-pointer flex items-center gap-1 font-bold"
                            >
                              <Plus className="h-3 w-3 inline" /> + Add MCQ Question
                            </button>
                          </div>

                          {newAssignmentMcqs.length > 0 && (
                            <div className={`space-y-4 max-h-[220px] overflow-y-auto pr-1 border p-2.5 rounded-xl ${isDark ? 'border-slate-800 bg-slate-950/40' : 'border-slate-300 bg-slate-50'}`}>
                              {newAssignmentMcqs.map((mcq, mIdx) => (
                                <div key={mcq.id} className={`p-3 rounded-xl border space-y-3 relative text-left ${isDark ? 'bg-slate-950 border-slate-800' : 'bg-white border-slate-300'}`}>
                                  <div className="flex items-center justify-between">
                                    <span className="text-[10px] font-mono text-blue-400 font-bold bg-blue-500/10 px-2 py-0.5 rounded border border-blue-500/20">MCQ #{mIdx + 1}</span>
                                    <button
                                      type="button"
                                      onClick={() => setNewAssignmentMcqs(newAssignmentMcqs.filter(m => m.id !== mcq.id))}
                                      className="text-rose-400 hover:text-rose-300 text-xs flex items-center gap-0.5 cursor-pointer"
                                    >
                                      <Trash2 className="h-3 w-3 inline" /> Delete
                                    </button>
                                  </div>

                                  {/* Question text */}
                                  <div className="space-y-1 text-left">
                                    <label className={`text-[10px] font-semibold block ${isDark ? 'text-slate-300' : 'text-slate-900'}`}>Question Text *</label>
                                    <input
                                      type="text"
                                      required
                                      placeholder="e.g. What is the molecular target of Pioglitazone?"
                                      value={mcq.questionText}
                                      onChange={(e) => {
                                        const updated = [...newAssignmentMcqs];
                                        updated[mIdx].questionText = e.target.value;
                                        setNewAssignmentMcqs(updated);
                                      }}
                                      className={`w-full px-2 py-1.5 text-[11px] rounded border ${
                                        isDark ? 'bg-slate-900 border-slate-800 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                                      }`}
                                    />
                                  </div>

                                  {/* 4 Options */}
                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-left">
                                    {mcq.options.map((opt, oIdx) => (
                                      <div key={oIdx} className="space-y-1 text-left">
                                        <label className="text-[9px] font-mono text-slate-500 block">Option {String.fromCharCode(65 + oIdx)} *</label>
                                        <input
                                          type="text"
                                          required
                                          placeholder={`Choice ${String.fromCharCode(65 + oIdx)}`}
                                          value={opt}
                                          onChange={(e) => {
                                            const updated = [...newAssignmentMcqs];
                                            updated[mIdx].options[oIdx] = e.target.value;
                                            setNewAssignmentMcqs(updated);
                                          }}
                                          className={`w-full px-2 py-1 text-[11px] rounded border ${
                                            isDark ? 'bg-slate-900 border-slate-800 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                                          }`}
                                        />
                                      </div>
                                    ))}
                                  </div>

                                  {/* Correct answer and Marks */}
                                  <div className="grid grid-cols-2 gap-3 text-left">
                                    <div className="text-left">
                                      <label className={`text-[10px] font-semibold block mb-0.5 ${isDark ? 'text-slate-300' : 'text-slate-900'}`}>Correct Option</label>
                                      <select
                                        value={mcq.correctOptionIndex}
                                        onChange={(e) => {
                                          const updated = [...newAssignmentMcqs];
                                          updated[mIdx].correctOptionIndex = parseInt(e.target.value);
                                          setNewAssignmentMcqs(updated);
                                        }}
                                        className={`w-full px-2 py-1 text-[11px] rounded border ${
                                          isDark ? 'bg-slate-900 border-slate-800 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                                        }`}
                                      >
                                        <option value={0}>Option A</option>
                                        <option value={1}>Option B</option>
                                        <option value={2}>Option C</option>
                                        <option value={3}>Option D</option>
                                      </select>
                                    </div>
                                    <div className="text-left">
                                      <label className={`text-[10px] font-semibold block mb-0.5 ${isDark ? 'text-slate-300' : 'text-slate-900'}`}>Allotted Marks</label>
                                      <input
                                        type="number"
                                        required
                                        min={1}
                                        value={mcq.marks}
                                        onChange={(e) => {
                                          const updated = [...newAssignmentMcqs];
                                          updated[mIdx].marks = Math.max(1, parseInt(e.target.value) || 1);
                                          setNewAssignmentMcqs(updated);
                                        }}
                                        className={`w-full px-2 py-1 text-[11px] rounded border font-mono ${
                                          isDark ? 'bg-slate-900 border-slate-800 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                                        }`}
                                      />
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>

                        <div className="flex justify-end gap-2 pt-3 border-t border-slate-850">
                          <button
                            type="button"
                            onClick={() => setShowAddAssignmentModal(false)}
                            className={`font-bold text-xs px-4 py-2 rounded-lg border transition ${
                              isDark ? 'bg-slate-950 border-slate-850 hover:bg-slate-900 text-white' : 'bg-slate-100 border-slate-300 hover:bg-slate-200 text-slate-900'
                            }`}
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            className="bg-blue-500 hover:bg-blue-600 text-slate-950 font-black text-xs px-5 py-2 rounded-lg transition shadow-lg shadow-blue-500/20"
                          >
                            Publish Assignment
                          </button>
                        </div>
                      </form>
                    </motion.div>
                  </div>
                )}
              </AnimatePresence>

            </motion.div>
          )}

          {/* TAB 3: DAILY MISSIONS MODULATOR */}
          {activeAdminTab === 'missions' && (
            <motion.div
              key="tab-missions"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              
              <div className={`p-5 rounded-2xl border ${isDark ? 'bg-slate-900/40 border-slate-850' : 'bg-white border-slate-200'} flex flex-col sm:flex-row items-center justify-between gap-4`}>
                <div>
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                    <Award className="h-4 w-4 text-blue-400" />
                    Missions Modulator Dashboard
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">
                    Calibrate daily missions progress thresholds and simulate completions for diagnostic evaluations.
                  </p>
                </div>
                <button
                  onClick={handleResetAllMissions}
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-850 text-xs font-bold text-slate-300 rounded-lg flex items-center gap-1.5 transition cursor-pointer"
                >
                  <RefreshCw className="h-3.5 w-3.5 animate-spin-slow text-purple-400" />
                  Wipe Progress For All Classrooms
                </button>
              </div>

              {/* Mission Templates grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {missions.map((mission) => {
                  return (
                    <div 
                      key={mission.id}
                      className={`p-4 rounded-xl border flex flex-col justify-between gap-4 ${
                        isDark ? 'bg-slate-900/60 border-slate-850' : 'bg-white border-slate-200'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="space-y-1">
                          <span className={`px-2 py-0.5 text-[8px] font-mono font-bold uppercase rounded border ${
                            mission.type === 'compound' ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20' :
                            mission.type === 'syntax' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' :
                            mission.type === 'logic' ? 'bg-pink-500/10 text-pink-400 border-pink-500/20' :
                            mission.type === 'quiz' ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' :
                            mission.type === 'pkSim' ? 'bg-sky-500/10 text-sky-400 border-sky-500/20' :
                            'bg-teal-500/10 text-teal-400 border-teal-500/20'
                          }`}>
                            {mission.type} lab
                          </span>
                          <h4 className="text-xs font-extrabold text-white">
                            {mission.description}
                          </h4>
                        </div>
                        <div className="text-right">
                          <span className="text-[9px] text-slate-500 uppercase font-mono block">XP Bonus</span>
                          <span className="text-xs font-mono font-black text-blue-400">+{mission.xpBonus} XP</span>
                        </div>
                      </div>

                      {/* Diagnostic Slider Adjuster */}
                      <div className="space-y-2">
                        <div className="flex justify-between items-center text-[10px] text-slate-400">
                          <span>Target Required Count: <strong>{mission.target}</strong></span>
                          <span>Current Status: <strong>{mission.current} / {mission.target} ({mission.completed ? 'COMPLETED' : 'PENDING'})</strong></span>
                        </div>
                        
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => handleModifyMissionTarget(mission.id, -1)}
                            className="w-7 h-7 bg-slate-950 hover:bg-slate-850 rounded flex items-center justify-center text-slate-400 font-bold text-xs"
                          >
                            -
                          </button>
                          <div className="flex-grow bg-slate-950 h-2.5 rounded-full overflow-hidden relative">
                            <div className="bg-blue-500 h-full" style={{ width: `${Math.min(100, (mission.current / mission.target) * 100)}%` }} />
                          </div>
                          <button
                            onClick={() => handleModifyMissionTarget(mission.id, 1)}
                            className="w-7 h-7 bg-slate-950 hover:bg-slate-850 rounded flex items-center justify-center text-slate-400 font-bold text-xs"
                          >
                            +
                          </button>
                        </div>
                      </div>

                      {/* Completion Simulator */}
                      <div className="flex justify-end gap-1.5">
                        <button
                          onClick={() => handleForceCompleteMission(mission.id, mission.description)}
                          disabled={mission.completed}
                          className={`px-3 py-1.5 text-[10px] font-bold rounded-lg transition ${
                            mission.completed 
                              ? 'bg-slate-950 text-blue-400/40 border border-transparent' 
                              : 'bg-blue-500/10 border border-blue-500/20 text-blue-400 hover:bg-blue-500 hover:text-slate-950'
                          }`}
                        >
                          {mission.completed ? '✓ Completed' : '⚡ Complete Instantly'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

            </motion.div>
          )}

          {/* TAB 4: SYSTEM AUDIT LOGS */}
          {activeAdminTab === 'logs' && (
            <motion.div
              key="tab-logs"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-4"
            >
              
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-900/30 p-4 rounded-xl border border-slate-850">
                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <span className="text-xs font-bold text-white uppercase font-mono">Ledger Database Trails</span>
                </div>
                
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleExportLogs}
                    className="px-4 py-2 bg-slate-900 hover:bg-slate-850 border border-slate-850 text-xs font-bold text-slate-300 rounded-lg flex items-center gap-1.5 transition cursor-pointer"
                  >
                    <FileJson className="h-4 w-4 text-blue-400" />
                    Export JSON Report
                  </button>

                  <button
                    onClick={handleClearLogs}
                    disabled={!isOwner}
                    className={`px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 transition ${
                      isOwner
                        ? 'bg-rose-500/10 border border-rose-500/20 hover:bg-rose-500 hover:text-slate-950 text-rose-400 cursor-pointer'
                        : 'bg-slate-800 text-slate-600 border border-transparent cursor-not-allowed opacity-30'
                    }`}
                  >
                    <Trash2 className="h-4 w-4" />
                    Clear Audit Trails
                  </button>
                </div>
              </div>

              {/* Audit logs listing console */}
              <div className="bg-slate-950 border border-slate-900 rounded-xl p-4 font-mono text-[10.5px] leading-relaxed space-y-2 max-h-[450px] overflow-y-auto shadow-inner text-left">
                {auditLogs.map((log) => {
                  return (
                    <div key={log.id} className="border-b border-slate-900/60 pb-2 hover:bg-slate-900/10 transition">
                      <div className="flex items-center justify-between gap-4 text-[9.5px]">
                        <span className="text-slate-500">[{new Date(log.timestamp).toLocaleTimeString()}]</span>
                        <span className={`px-1.5 rounded uppercase font-bold text-[8.5px] ${
                          log.category === 'System' ? 'bg-red-500/10 text-red-400' :
                          log.category === 'Database' ? 'bg-blue-500/10 text-blue-400' :
                          log.category === 'Missions' ? 'bg-purple-500/10 text-purple-400' :
                          log.category === 'Settings' ? 'bg-amber-500/10 text-amber-400' :
                          'bg-blue-500/10 text-blue-400'
                        }`}>
                          {log.category}
                        </span>
                      </div>
                      <p className="text-slate-300 mt-0.5">
                        <span className="text-purple-400 font-bold">{log.user}</span> 
                        <span className="text-slate-500 text-[9px] uppercase font-bold">({log.role || 'user'})</span>: {log.action}
                      </p>
                    </div>
                  );
                })}
              </div>

            </motion.div>
          )}

          {/* TAB 4.5: OWNER SAVED CREDENTIALS & LOGIN AUDITS */}
          {activeAdminTab === 'owner-logins' && isOwner && (
            <motion.div
              key="tab-owner-logins"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6 text-left"
            >
              {/* Owner Stats Row */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-slate-900/40 border border-slate-850 p-4 rounded-xl flex items-center justify-between">
                  <div className="space-y-1">
                    <span className="text-[10px] uppercase font-mono tracking-wider text-slate-400">Total Registered Accounts</span>
                    <h3 className="text-xl font-mono font-black text-white">{registeredUsers.length}</h3>
                  </div>
                  <div className="h-10 w-10 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 rounded-lg flex items-center justify-center">
                    <Users className="h-5 w-5" />
                  </div>
                </div>

                <div className="bg-slate-900/40 border border-slate-850 p-4 rounded-xl flex items-center justify-between">
                  <div className="space-y-1">
                    <span className="text-[10px] uppercase font-mono tracking-wider text-slate-400">Total Login Audits</span>
                    <h3 className="text-xl font-mono font-black text-blue-400">{loginHistory.length}</h3>
                  </div>
                  <div className="h-10 w-10 bg-blue-500/10 border border-blue-500/20 text-blue-400 rounded-lg flex items-center justify-center">
                    <CheckCircle2 className="h-5 w-5" />
                  </div>
                </div>

                <div className="bg-slate-900/40 border border-slate-850 p-4 rounded-xl flex items-center justify-between">
                  <div className="space-y-1">
                    <span className="text-[10px] uppercase font-mono tracking-wider text-slate-400">Failed Authorizations</span>
                    <h3 className="text-xl font-mono font-black text-rose-400">
                      {loginHistory.filter(l => l.status === 'FAILED').length}
                    </h3>
                  </div>
                  <div className="h-10 w-10 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-lg flex items-center justify-center">
                    <XCircle className="h-5 w-5" />
                  </div>
                </div>
              </div>

              {/* Bento Layout splits */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Panel 1: Accounts and Passwords List */}
                <div className="lg:col-span-7 bg-slate-900/30 border border-slate-850 rounded-2xl p-5 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-850">
                    <div>
                      <h3 className="text-sm font-extrabold text-white flex items-center gap-1.5">
                        <Lock className="h-4 w-4 text-purple-400" />
                        Saved Credentials Database
                      </h3>
                      <p className="text-[10px] text-slate-400 mt-0.5">Edit, reveal, or add credentials to use for login</p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setRevealAllPasswords(!revealAllPasswords)}
                        className="px-2.5 py-1.5 bg-slate-950 hover:bg-slate-850 border border-slate-800 rounded-lg text-[10px] font-bold text-slate-300 flex items-center gap-1 cursor-pointer transition"
                      >
                        {revealAllPasswords ? <EyeOff className="h-3 w-3 text-purple-400" /> : <Eye className="h-3 w-3 text-purple-400" />}
                        {revealAllPasswords ? "Hide All Passwords" : "Reveal All"}
                      </button>

                      <button
                        onClick={() => setShowAddLoginModal(true)}
                        className="px-2.5 py-1.5 bg-purple-500 hover:bg-purple-400 rounded-lg text-[10px] font-black text-slate-950 flex items-center gap-1 cursor-pointer transition"
                      >
                        <Plus className="h-3 w-3" />
                        Add Creds
                      </button>
                    </div>
                  </div>

                  {/* Search filter for credentials list */}
                  <div className="relative">
                    <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-500" />
                    <input
                      type="text"
                      placeholder="Filter accounts by name, email, role, or ID..."
                      value={credentialsSearchQuery}
                      onChange={(e) => setCredentialsSearchQuery(e.target.value)}
                      className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg focus-visible:ring-2 focus-visible:ring-blue-500/50 focus-visible:ring-offset-2 bg-slate-950 border border-slate-850 text-white"
                    />
                  </div>

                  {/* Credentials Table */}
                  <div className="overflow-x-auto rounded-xl border border-slate-850/60 max-h-[380px] overflow-y-auto bg-slate-950/20">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-slate-850 bg-slate-900/60 text-slate-400 font-bold uppercase text-[9px] tracking-wider">
                          <th className="p-2.5">User / Role</th>
                          <th className="p-2.5">Email & ID</th>
                          <th className="p-2.5">Saved Password</th>
                          <th className="p-2.5 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-900">
                        {registeredUsers
                          .filter(u => {
                            const q = credentialsSearchQuery.toLowerCase().trim();
                            if (!q) return true;
                            return (
                              u.name?.toLowerCase().includes(q) ||
                              u.email?.toLowerCase().includes(q) ||
                              u.studentId?.toLowerCase().includes(q) ||
                              u.role?.toLowerCase().includes(q) ||
                              u.password?.toLowerCase().includes(q)
                            );
                          })
                          .map((u) => {
                            const isRevealed = revealAllPasswords || !!revealedPasswords[u.id];
                            const isEditing = editingPasswordId === u.id;

                            return (
                              <tr key={u.id} className="hover:bg-slate-900/20 transition">
                                <td className="p-2.5">
                                  <div className="font-extrabold text-white">{u.name}</div>
                                  <div className="mt-0.5">
                                    <span className={`px-1.5 py-0.2 text-[8px] font-mono rounded border uppercase ${
                                      u.role === 'owner' ? 'bg-purple-500/10 text-purple-400 border-purple-500/20' :
                                      u.role === 'admin' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' :
                                      u.role === 'moderator' ? 'bg-sky-500/10 text-sky-400 border-sky-500/20' :
                                      'bg-slate-500/10 text-slate-400 border-slate-500/20'
                                    }`}>
                                      {u.role || 'student'}
                                    </span>
                                  </div>
                                </td>
                                <td className="p-2.5">
                                  <div className="text-slate-300 select-all">{u.email}</div>
                                  <div className="text-[9px] text-slate-500 font-mono mt-0.5">{u.studentId || 'N/A'}</div>
                                </td>
                                <td className="p-2.5 font-mono">
                                  {isEditing ? (
                                    <div className="flex items-center gap-1">
                                      <input
                                        type="text"
                                        value={newPasswordValue}
                                        onChange={(e) => setNewPasswordValue(e.target.value)}
                                        className="bg-slate-950 border border-blue-500/50 px-2 py-1 text-xs rounded text-white font-mono w-28 focus-visible:ring-2 focus-visible:ring-blue-500/50 focus-visible:ring-offset-2"
                                        autoFocus
                                      />
                                      <button
                                        onClick={() => handleSavePasswordChange(u.id)}
                                        className="p-1 bg-blue-500/20 hover:bg-blue-500 hover:text-slate-950 rounded text-blue-400 cursor-pointer"
                                      >
                                        <Check className="h-3.5 w-3.5" />
                                      </button>
                                      <button
                                        onClick={() => setEditingPasswordId(null)}
                                        className="p-1 bg-slate-800 hover:bg-slate-700 rounded text-slate-400 cursor-pointer"
                                      >
                                        <X className="h-3.5 w-3.5" />
                                      </button>
                                    </div>
                                  ) : (
                                    <div className="flex items-center gap-1.5">
                                      <span className="text-slate-300 select-all">
                                        {isRevealed ? u.password : '••••••••'}
                                      </span>
                                      <button
                                        onClick={() => setRevealedPasswords(prev => ({...prev, [u.id]: !prev[u.id]}))}
                                        className="text-slate-500 hover:text-white p-0.5 rounded cursor-pointer"
                                        title={isRevealed ? "Hide Password" : "Show Password"}
                                      >
                                        {isRevealed ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                                      </button>
                                    </div>
                                  )}
                                </td>
                                <td className="p-2.5 text-right space-x-1.5">
                                  {!isEditing && (
                                    <button
                                      onClick={() => {
                                        setEditingPasswordId(u.id);
                                        setNewPasswordValue(u.password);
                                      }}
                                      className="p-1.5 bg-slate-950 hover:bg-slate-800 text-slate-400 hover:text-blue-400 rounded transition cursor-pointer"
                                      title="Edit Password"
                                    >
                                      <Edit3 className="h-3 w-3" />
                                    </button>
                                  )}
                                  <button
                                    onClick={() => handleDeleteCredential(u.id, u.name)}
                                    disabled={student.id === u.id}
                                    className={`p-1.5 rounded transition ${
                                      student.id === u.id 
                                        ? 'bg-slate-950 text-slate-700 cursor-not-allowed opacity-30'
                                        : 'bg-slate-950 hover:bg-rose-500/10 text-slate-400 hover:text-rose-500 cursor-pointer'
                                    }`}
                                    title="Delete Login Access"
                                  >
                                    <Trash2 className="h-3 w-3" />
                                  </button>
                                </td>
                              </tr>
                            );
                          })}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Panel 2: Live Login History Logs */}
                <div className="lg:col-span-5 bg-slate-900/30 border border-slate-850 rounded-2xl p-5 space-y-4 flex flex-col justify-between">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between pb-3 border-b border-slate-850">
                      <div>
                        <h3 className="text-sm font-extrabold text-white flex items-center gap-1.5">
                          <Activity className="h-4 w-4 text-blue-400" />
                          Credential Access Logs
                        </h3>
                        <p className="text-[10px] text-slate-400 mt-0.5">Monitors authorization entries and passwords</p>
                      </div>

                      <button
                        onClick={handleClearLoginHistory}
                        className="px-2.5 py-1.5 bg-rose-500/10 border border-rose-500/20 hover:bg-rose-500 hover:text-slate-950 rounded-lg text-[10px] font-bold text-rose-400 flex items-center gap-1 cursor-pointer transition"
                      >
                        <Trash2 className="h-3 w-3" />
                        Wipe logs
                      </button>
                    </div>

                    {/* Filter controls */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <div className="relative">
                        <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-500" />
                        <input
                          type="text"
                          placeholder="Search entries..."
                          value={loginSearchQuery}
                          onChange={(e) => setLoginSearchQuery(e.target.value)}
                          className="w-full pl-8 pr-2.5 py-1.5 text-xs rounded-lg focus-visible:ring-2 focus-visible:ring-blue-500/50 focus-visible:ring-offset-2 bg-slate-950 border border-slate-850 text-white"
                        />
                      </div>

                      <div className="flex gap-1 bg-slate-950 p-0.5 rounded-lg border border-slate-850">
                        {(['ALL', 'SUCCESS', 'FAILED'] as const).map(pill => (
                          <button
                            key={pill}
                            onClick={() => setLoginStatusFilter(pill)}
                            className={`flex-1 text-[9px] font-bold py-1 px-1.5 rounded transition uppercase cursor-pointer ${
                              loginStatusFilter === pill
                                ? pill === 'SUCCESS' ? 'bg-blue-500 text-slate-950' :
                                  pill === 'FAILED' ? 'bg-rose-500 text-white' : 'bg-slate-850 text-white'
                                : 'text-slate-400 hover:text-white bg-transparent'
                            }`}
                          >
                            {pill}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Scrollable console block */}
                    <div className="bg-slate-950 border border-slate-900 rounded-xl p-3 font-mono text-[10px] leading-relaxed space-y-2.5 max-h-[300px] overflow-y-auto shadow-inner text-left">
                      {loginHistory.length === 0 ? (
                        <div className="text-center py-8 text-slate-500 text-[11px]">
                          No login attempts have been recorded yet.
                        </div>
                      ) : (
                        loginHistory
                          .filter(log => {
                            const sQuery = loginSearchQuery.toLowerCase().trim();
                            const matchesSearch = !sQuery || (
                              log.name?.toLowerCase().includes(sQuery) ||
                              log.email?.toLowerCase().includes(sQuery) ||
                              log.studentId?.toLowerCase().includes(sQuery) ||
                              log.password?.toLowerCase().includes(sQuery) ||
                              log.role?.toLowerCase().includes(sQuery)
                            );
                            const matchesStatus = loginStatusFilter === 'ALL' || log.status === loginStatusFilter;
                            return matchesSearch && matchesStatus;
                          })
                          .map((log) => (
                            <div key={log.id} className="border-b border-slate-900/50 pb-2 hover:bg-slate-900/10 transition last:border-b-0 last:pb-0">
                              <div className="flex items-center justify-between text-[9px]">
                                <span className="text-slate-500">[{new Date(log.timestamp).toLocaleTimeString()}]</span>
                                <span className={`px-1 rounded uppercase font-bold text-[8px] ${
                                  log.status === 'SUCCESS' ? 'bg-blue-500/10 text-blue-400' : 'bg-rose-500/10 text-rose-400'
                                }`}>
                                  {log.status}
                                </span>
                              </div>
                              <p className="text-slate-300 mt-1 leading-normal">
                                <span className="text-purple-400 font-bold">{log.name}</span>
                                <span className="text-slate-500 text-[9px]"> ({log.role || 'student'})</span>
                                {log.status === 'SUCCESS' ? (
                                  <span className="text-slate-400"> logged in successfully using </span>
                                ) : (
                                  <span className="text-rose-400"> failed login attempt with </span>
                                )}
                                <span className="text-blue-400 bg-slate-900 border border-slate-850 px-1 py-0.2 rounded text-[9.5px] font-bold select-all">
                                  {log.password || 'N/A'}
                                </span>
                                <span className="text-slate-500"> via {log.email || 'N/A'}.</span>
                              </p>
                            </div>
                          ))
                      )}
                    </div>
                  </div>

                  <div className="text-[10px] text-slate-500 italic mt-3 bg-slate-950/40 p-2.5 rounded-lg border border-slate-900/50">
                    💡 Owner Tip: Use credentials access logs to verify student-reported login password issues in real-time.
                  </div>
                </div>
              </div>

              {/* Directly Add User Credentials Modal */}
              <AnimatePresence>
                {showAddLoginModal && (
                  <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
                    <motion.div
                      initial={{ scale: 0.95, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.95, opacity: 0 }}
                      className="bg-slate-900 border border-slate-800 p-6 rounded-2xl w-full max-w-md space-y-4"
                    >
                      <div className="flex items-center justify-between">
                        <h3 className="text-base font-extrabold text-white flex items-center gap-1.5">
                          <Plus className="h-4 w-4 text-purple-400" />
                          Directly Create User Credentials
                        </h3>
                        <button onClick={() => setShowAddLoginModal(false)} className="text-slate-400 hover:text-white">
                          <X className="h-5 w-5" />
                        </button>
                      </div>

                      <form onSubmit={handleCreateCredential} className="space-y-3.5">
                        <div>
                          <label className="text-xs font-semibold block mb-1 text-slate-300">Full Name *</label>
                          <input
                            type="text"
                            required
                            placeholder="e.g. Snehil Kumar"
                            value={newLoginName}
                            onChange={(e) => setNewLoginName(e.target.value)}
                            className="w-full bg-slate-950 border border-slate-850 px-3 py-2 text-xs rounded-lg text-white"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="text-xs font-semibold block mb-1 text-slate-300">Email Address *</label>
                            <input
                              type="email"
                              required
                              placeholder="e.g. snehil@college.edu"
                              value={newLoginEmail}
                              onChange={(e) => setNewLoginEmail(e.target.value)}
                              className="w-full bg-slate-950 border border-slate-850 px-3 py-2 text-xs rounded-lg text-white"
                            />
                          </div>
                          <div>
                            <label className="text-xs font-semibold block mb-1 text-slate-300">Student ID Code *</label>
                            <input
                              type="text"
                              required
                              placeholder="e.g. NIPER-2026-99"
                              value={newLoginStudentId}
                              onChange={(e) => setNewLoginStudentId(e.target.value)}
                              className="w-full bg-slate-950 border border-slate-850 px-3 py-2 text-xs rounded-lg text-white"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="text-xs font-semibold block mb-1 text-slate-300">Credentials Password *</label>
                            <input
                              type="text"
                              required
                              placeholder="e.g. student123"
                              value={newLoginPassword}
                              onChange={(e) => setNewLoginPassword(e.target.value)}
                              className="w-full bg-slate-950 border border-slate-850 px-3 py-2 text-xs rounded-lg text-white font-mono"
                            />
                          </div>
                          <div>
                            <label className="text-xs font-semibold block mb-1 text-slate-300">Security Clearance *</label>
                            <select
                              value={newLoginRole}
                              onChange={(e) => setNewLoginRole(e.target.value as any)}
                              className="w-full bg-slate-950 border border-slate-850 px-2.5 py-2 text-xs rounded-lg text-white font-semibold"
                            >
                              <option value="student">Student</option>
                              <option value="moderator">Moderator</option>
                              <option value="lecturer">Lecturer</option>
                              <option value="admin">Administrator</option>
                              <option value="owner">Owner</option>
                            </select>
                          </div>
                        </div>

                        <div className="pt-3.5 border-t border-slate-800 flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setShowAddLoginModal(false)}
                            className="px-4 py-2 text-xs font-bold text-slate-400 bg-transparent hover:text-white"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            className="px-4 py-2 text-xs font-bold bg-purple-500 hover:bg-purple-400 text-slate-950 rounded-lg shadow"
                          >
                            Save Credentials
                          </button>
                        </div>
                      </form>
                    </motion.div>
                  </div>
                )}
              </AnimatePresence>
            </motion.div>
          )}

          {/* TAB 5: DISASTER RECOVERY */}
          {activeAdminTab === 'recovery' && (
            <motion.div
              key="tab-recovery"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="max-w-2xl mx-auto space-y-6 text-center py-8"
            >
              
              <div className="mx-auto h-16 w-16 bg-rose-500/10 border border-rose-500/20 text-rose-500 rounded-full flex items-center justify-center animate-pulse">
                <AlertTriangle className="h-8 w-8" />
              </div>

              <div className="space-y-2">
                <h3 className="text-lg font-black text-white uppercase tracking-wider">
                  Master Disaster Storage Recovery
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed max-w-lg mx-auto">
                  A factory storage reset is a nuclear administrative protocol. Executing this will completely wipe local profiles, peer classmates databases, server preferences, and active logging states, resetting the platform back to fresh deployment templates.
                </p>
              </div>

              <div className="p-4 bg-red-950/20 border border-red-500/20 rounded-xl text-left text-[11px] text-red-400 space-y-2 max-w-md mx-auto">
                <div className="flex items-center gap-1.5 font-bold">
                  <ShieldAlert className="h-4 w-4 text-red-500 shrink-0" />
                  SECURITY CLEARANCE VERIFICATION REQUIRED
                </div>
                <p className="leading-relaxed">
                  Restoring default system pools is locked strictly to <strong>Level 4 Owner Authorities</strong>. Administrators and moderators are completely barred from wiping storage registries.
                </p>
              </div>

              <div className="pt-4 flex justify-center gap-3">
                <button
                  onClick={handleSystemFactoryReset}
                  disabled={!isOwner}
                  className={`px-6 py-3.5 rounded-xl font-bold text-xs flex items-center gap-2 transition ${
                    isOwner
                      ? 'bg-rose-500 hover:bg-rose-400 text-slate-950 cursor-pointer shadow-lg shadow-rose-500/25'
                      : 'bg-slate-900 text-slate-600 border border-slate-850 cursor-not-allowed opacity-40'
                  }`}
                >
                  <RefreshCw className="h-4 w-4" />
                  Wipe & Restore Classrooms defaults
                </button>
              </div>

            </motion.div>
          )}

        </AnimatePresence>
      </div>

    </div>
  );
}
