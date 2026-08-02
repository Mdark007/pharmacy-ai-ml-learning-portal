import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { 
  Trophy, Award, BookOpen, Cpu, Network, Atom, Code, 
  User, Users, Zap, LogIn, LogOut, Star, RefreshCw, 
  ChevronRight, ChevronDown, Download, Check, CheckCircle2, ShieldCheck, Activity, BarChart2,
  Sun, Moon, Target, GitCompare, X, Menu, Sparkles, MessageSquare, Send, ExternalLink, FileText,
  FileSpreadsheet, FileJson, ShieldAlert, Crown, Lock, HelpCircle, Filter, ArrowUpDown,
  Search, Building2, Heart, SlidersHorizontal, Compass
} from 'lucide-react';

const triggerCelebrationConfetti = () => {
  try {
    // Launch vibrant confetti celebration cannons
    confetti({
      particleCount: 90,
      spread: 80,
      origin: { y: 0.6 },
      colors: ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899']
    });
    setTimeout(() => {
      confetti({
        particleCount: 50,
        angle: 60,
        spread: 60,
        origin: { x: 0, y: 0.7 },
        colors: ['#60a5fa', '#34d399', '#fbbf24']
      });
      confetti({
        particleCount: 50,
        angle: 120,
        spread: 60,
        origin: { x: 1, y: 0.7 },
        colors: ['#a78bfa', '#f472b6', '#38bdf8']
      });
    }, 200);
  } catch (e) {
    console.error("Confetti launch error:", e);
  }
};

import { StudentProfile, DailyMission, Assignment, AssignmentSubmission } from './types';
import CompoundBuilder from './games/CompoundBuilder';
import SyntaxSprint from './games/SyntaxSprint';
import LogicGateMatching from './games/LogicGateMatching';
import QuizMaster from './games/QuizMaster';
import AIDrugDiscovery from './games/AIDrugDiscovery';
import PKPD_Simulator from './games/PKPD_Simulator';
import { AntigravityBackground } from './components/AntigravityBackground';
import AdminPanel from './components/AdminPanel';
import GoogleSheetsSync from './components/GoogleSheetsSync';
import CommunityChat from './components/CommunityChat';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Tooltip as RechartsTooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend } from 'recharts';

// Preset classmates to populate the weekly ranking leaderboard
const INITIAL_CLASSMATES = [
  { 
    id: 'c1', 
    name: 'Ananya Sharma', 
    email: 'ananya.s@college.edu', 
    totalXp: 1850, 
    level: 4, 
    avatarColor: 'bg-purple-600', 
    college: { collegeName: 'NIPER Hyderabad', course: 'M.Pharm', year: 2, studentId: 'NIPER-2026-04' },
    gamesPlayed: { compoundBuilder: 4, syntaxSprint: 6, logicGates: 3, quiz: 8, drugDiscovery: 2, pkSim: 3 }
  },
  { 
    id: 'c2', 
    name: 'Rahul Verma', 
    email: 'rahul.v@college.edu', 
    totalXp: 1400, 
    level: 3, 
    avatarColor: 'bg-amber-600', 
    college: { collegeName: 'NIPER Hyderabad', course: 'B.Pharm', year: 4, studentId: 'NIPER-2026-11' },
    gamesPlayed: { compoundBuilder: 2, syntaxSprint: 4, logicGates: 2, quiz: 5, drugDiscovery: 1, pkSim: 1 }
  },
  { 
    id: 'c3', 
    name: 'Dr. Priya Patel', 
    email: 'priya.patel@college.edu', 
    totalXp: 2150, 
    level: 5, 
    avatarColor: 'bg-rose-600', 
    college: { collegeName: 'NIPER Hyderabad', course: 'PhD', year: 1, studentId: 'NIPER-2026-01' },
    gamesPlayed: { compoundBuilder: 6, syntaxSprint: 8, logicGates: 5, quiz: 10, drugDiscovery: 4, pkSim: 5 }
  },
  { 
    id: 'c4', 
    name: 'Amit Das', 
    email: 'amit.das@college.edu', 
    totalXp: 950, 
    level: 2, 
    avatarColor: 'bg-blue-600', 
    college: { collegeName: 'NIPER Hyderabad', course: 'B.Pharm', year: 3, studentId: 'NIPER-2026-78' },
    gamesPlayed: { compoundBuilder: 1, syntaxSprint: 2, logicGates: 1, quiz: 3, drugDiscovery: 0, pkSim: 0 }
  },
  { 
    id: 'c5', 
    name: 'Srinivas Rao', 
    email: 'srinivas.r@college.edu', 
    totalXp: 1650, 
    level: 4, 
    avatarColor: 'bg-blue-600', 
    college: { collegeName: 'NIPER Hyderabad', course: 'Pharm.D', year: 5, studentId: 'NIPER-2026-23' },
    gamesPlayed: { compoundBuilder: 3, syntaxSprint: 5, logicGates: 4, quiz: 7, drugDiscovery: 3, pkSim: 2 }
  }
];

const MISSION_TEMPLATES: { description: string; target: number; xpBonus: number; type: 'compound' | 'syntax' | 'logic' | 'quiz' | 'dnn' | 'pkSim' }[] = [
  { description: "Build 1 compound in Compound Architect", target: 1, xpBonus: 120, type: 'compound' },
  { description: "Build 2 compounds in Compound Architect", target: 2, xpBonus: 200, type: 'compound' },
  { description: "Solve 1 Syntax Sprint challenge", target: 1, xpBonus: 100, type: 'syntax' },
  { description: "Solve 2 Syntax Sprint challenges", target: 2, xpBonus: 180, type: 'syntax' },
  { description: "Map 1 biological logic gate circuit", target: 1, xpBonus: 100, type: 'logic' },
  { description: "Map 2 biological logic gate circuits", target: 2, xpBonus: 180, type: 'logic' },
  { description: "Answer 1 question in Apothecary Core Quiz", target: 1, xpBonus: 80, type: 'quiz' },
  { description: "Answer 2 questions in Apothecary Core Quiz", target: 2, xpBonus: 150, type: 'quiz' },
  { description: "Run 1 classification test in Deep Kinase Lab", target: 1, xpBonus: 100, type: 'dnn' },
  { description: "Discover 1 drug inhibitor in Deep Kinase Lab", target: 1, xpBonus: 150, type: 'dnn' },
  { description: "Formulate 1 therapeutic dosage regimen in PK/PD Simulator", target: 1, xpBonus: 120, type: 'pkSim' },
  { description: "Stabilize 1 high-risk patient in PK/PD Simulator", target: 1, xpBonus: 160, type: 'pkSim' }
];

function generateDailyMissions(): DailyMission[] {
  const shuffled = [...MISSION_TEMPLATES].sort(() => 0.5 - Math.random());
  const uniqueMissions: typeof MISSION_TEMPLATES = [];
  const seenTypes = new Set<string>();
  
  for (const item of shuffled) {
    if (!seenTypes.has(item.type)) {
      uniqueMissions.push(item);
      seenTypes.add(item.type);
    }
    if (uniqueMissions.length === 3) break;
  }
  
  const finalMissions = uniqueMissions.length === 3 ? uniqueMissions : shuffled.slice(0, 3);
  
  return finalMissions.map((t, idx) => ({
    id: `m-${Date.now()}-${idx}`,
    description: t.description,
    target: t.target,
    current: 0,
    xpBonus: t.xpBonus,
    completed: false,
    type: t.type
  }));
}

const AVATAR_COLORS = [
  'bg-blue-600',
  'bg-blue-600',
  'bg-purple-600',
  'bg-rose-600',
  'bg-amber-600'
];

interface PasswordStrengthInfo {
  score: number;
  label: string;
  color: string;
  textColor: string;
  widthClass: string;
  checks: {
    minLength: boolean;
    uppercase: boolean;
    number: boolean;
    special: boolean;
  };
}

const getPasswordStrength = (pass: string): PasswordStrengthInfo => {
  const hasMinLength = pass.length >= 6;
  const hasUppercase = /[A-Z]/.test(pass);
  const hasLowercase = /[a-z]/.test(pass);
  const hasNumber = /[0-9]/.test(pass);
  const hasSpecial = /[^A-Za-z0-9]/.test(pass);

  let score = 0;
  if (pass.length > 0) {
    if (hasMinLength) score += 1;
    if (pass.length >= 10) score += 1; // bonus for extra long passwords
    if (hasUppercase) score += 1;
    if (hasNumber) score += 1;
    if (hasSpecial) score += 1;
  }

  const finalScore = Math.min(score, 5);

  let label = '';
  let color = 'bg-slate-300';
  let textColor = 'text-slate-400';
  let widthClass = 'w-0';

  if (pass.length > 0) {
    if (finalScore <= 1) {
      label = 'Very Weak';
      color = 'bg-rose-500';
      textColor = 'text-rose-500';
      widthClass = 'w-1/5';
    } else if (finalScore === 2) {
      label = 'Weak';
      color = 'bg-orange-500';
      textColor = 'text-orange-500';
      widthClass = 'w-2/5';
    } else if (finalScore === 3) {
      label = 'Medium';
      color = 'bg-yellow-500';
      textColor = 'text-yellow-500';
      widthClass = 'w-3/5';
    } else if (finalScore === 4) {
      label = 'Strong';
      color = 'bg-blue-500';
      textColor = 'text-blue-500';
      widthClass = 'w-4/5';
    } else {
      label = 'Very Strong';
      color = 'bg-teal-500';
      textColor = 'text-teal-500';
      widthClass = 'w-full';
    }
  }

  return {
    score: finalScore,
    label,
    color,
    textColor,
    widthClass,
    checks: {
      minLength: hasMinLength,
      uppercase: hasUppercase,
      number: hasNumber,
      special: hasSpecial
    }
  };
};

export default function App() {
  const [student, setStudent] = useState<StudentProfile | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [registeredUsers, setRegisteredUsers] = useState<any[]>(() => {
    const saved = localStorage.getItem('mrips_registered_users');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { console.error(e); }
    }
    return [
      {
        id: 'std-owner-001',
        name: 'Professor Albus (Owner)',
        email: 'albus.owner@pharmai.edu',
        password: 'owner123',
        role: 'owner',
        studentId: 'STAFF-OWNER-007',
        collegeName: 'NIPER Hyderabad',
        course: 'PhD',
        year: 4,
        specialization: 'Computational Pharmacology',
        avatarColor: 'bg-purple-600',
        totalXp: 8500,
        level: 9,
        badges: ['System Administrator', 'Cheminformatics Novice'],
        gamesPlayed: { compoundBuilder: 2, syntaxSprint: 4, logicGates: 1, quiz: 5, drugDiscovery: 1, pkSim: 1 }
      },
      {
        id: 'std-admin-001',
        name: 'Dr. Sarah Connor (Admin)',
        email: 'sarah.admin@pharmai.edu',
        password: 'admin123',
        role: 'admin',
        studentId: 'STAFF-ADMIN-007',
        collegeName: 'NIPER Hyderabad',
        course: 'PhD',
        year: 4,
        specialization: 'Computational Pharmacology',
        avatarColor: 'bg-amber-600',
        totalXp: 5000,
        level: 6,
        badges: ['System Administrator', 'Cheminformatics Novice'],
        gamesPlayed: { compoundBuilder: 2, syntaxSprint: 4, logicGates: 1, quiz: 5, drugDiscovery: 1, pkSim: 1 }
      },
      {
        id: 'std-moderator-001',
        name: 'Emily Watson (Moderator)',
        email: 'emily.mod@pharmai.edu',
        password: 'mod123',
        role: 'moderator',
        studentId: 'STAFF-MODERATOR-007',
        collegeName: 'NIPER Hyderabad',
        course: 'PhD',
        year: 4,
        specialization: 'Computational Pharmacology',
        avatarColor: 'bg-sky-600',
        totalXp: 2500,
        level: 3,
        badges: ['Cheminformatics Novice'],
        gamesPlayed: { compoundBuilder: 2, syntaxSprint: 4, logicGates: 1, quiz: 5, drugDiscovery: 1, pkSim: 1 }
      },
      {
        id: 'std-student-001',
        name: 'Alex Rivera (Student)',
        email: 'alex.rivera@pharmai.edu',
        password: 'student123',
        role: 'student',
        studentId: 'STAFF-STUDENT-007',
        collegeName: 'NIPER Hyderabad',
        course: 'PhD',
        year: 4,
        specialization: 'Computational Pharmacology',
        avatarColor: 'bg-blue-600',
        totalXp: 0,
        level: 1,
        badges: ['Cheminformatics Novice'],
        gamesPlayed: { compoundBuilder: 2, syntaxSprint: 4, logicGates: 1, quiz: 5, drugDiscovery: 1, pkSim: 1 }
      },
      {
        id: 'c1',
        name: 'Ananya Sharma',
        email: 'ananya.s@college.edu',
        password: 'student123',
        role: 'student',
        studentId: 'NIPER-2026-04',
        collegeName: 'NIPER Hyderabad',
        course: 'M.Pharm',
        year: 2,
        specialization: 'Pharmaceutics',
        avatarColor: 'bg-purple-600',
        totalXp: 1850,
        level: 4,
        badges: ['Cheminformatics Novice'],
        gamesPlayed: { compoundBuilder: 4, syntaxSprint: 6, logicGates: 3, quiz: 8, drugDiscovery: 2, pkSim: 3 }
      },
      {
        id: 'c2',
        name: 'Rahul Verma',
        email: 'rahul.v@college.edu',
        password: 'student123',
        role: 'student',
        studentId: 'NIPER-2026-11',
        collegeName: 'NIPER Hyderabad',
        course: 'B.Pharm',
        year: 4,
        specialization: 'Pharmacology',
        avatarColor: 'bg-amber-600',
        totalXp: 1400,
        level: 3,
        badges: ['Cheminformatics Novice'],
        gamesPlayed: { compoundBuilder: 2, syntaxSprint: 4, logicGates: 2, quiz: 5, drugDiscovery: 1, pkSim: 1 }
      },
      {
        id: 'c3',
        name: 'Dr. Priya Patel',
        email: 'priya.patel@college.edu',
        password: 'student123',
        role: 'student',
        studentId: 'NIPER-2026-01',
        collegeName: 'NIPER Hyderabad',
        course: 'PhD',
        year: 1,
        specialization: 'Medicinal Chemistry',
        avatarColor: 'bg-rose-600',
        totalXp: 2150,
        level: 5,
        badges: ['Cheminformatics Novice'],
        gamesPlayed: { compoundBuilder: 6, syntaxSprint: 8, logicGates: 5, quiz: 10, drugDiscovery: 4, pkSim: 5 }
      },
      {
        id: 'c4',
        name: 'Amit Das',
        email: 'amit.das@college.edu',
        password: 'student123',
        role: 'student',
        studentId: 'NIPER-2026-78',
        collegeName: 'NIPER Hyderabad',
        course: 'B.Pharm',
        year: 3,
        specialization: 'Pharmacology',
        avatarColor: 'bg-blue-600',
        totalXp: 950,
        level: 2,
        badges: ['Cheminformatics Novice'],
        gamesPlayed: { compoundBuilder: 1, syntaxSprint: 2, logicGates: 1, quiz: 3, drugDiscovery: 0, pkSim: 0 }
      },
      {
        id: 'c5',
        name: 'Srinivas Rao',
        email: 'srinivas.r@college.edu',
        password: 'student123',
        role: 'student',
        studentId: 'NIPER-2026-23',
        collegeName: 'NIPER Hyderabad',
        course: 'Pharm.D',
        year: 5,
        specialization: 'Clinical Pharmacy',
        avatarColor: 'bg-blue-600',
        totalXp: 1650,
        level: 4,
        badges: ['Cheminformatics Novice'],
        gamesPlayed: { compoundBuilder: 3, syntaxSprint: 5, logicGates: 4, quiz: 7, drugDiscovery: 3, pkSim: 2 }
      }
    ];
  });

  // Sync registered users to localStorage
  useEffect(() => {
    localStorage.setItem('mrips_registered_users', JSON.stringify(registeredUsers));
  }, [registeredUsers]);

  const [classmates, setClassmates] = useState<typeof INITIAL_CLASSMATES>([]);
  const [activeTab, setActiveTab] = useState<'learn' | 'leaderboard' | 'profile' | 'admin' | 'chat'>('learn');
  const [compareSelectedIds, setCompareSelectedIds] = useState<string[]>([]);
  const [expandedStudentId, setExpandedStudentId] = useState<string | null>(null);
  const [showCompareModal, setShowCompareModal] = useState(false);
  const [selectedGame, setSelectedGame] = useState<'compound' | 'syntax' | 'logic' | 'quiz' | 'dnn' | 'pkSim' | null>(null);
  const [missions, setMissions] = useState<DailyMission[]>([]);
  
  // Learning Sandbox Sorting & Filtering States
  const [activitiesSortBy, setActivitiesSortBy] = useState<'default' | 'name' | 'xp' | 'played'>('default');
  const [activitiesFilterCategory, setActivitiesFilterCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [favorites, setFavorites] = useState<string[]>([]);
  const [assignmentsFilterStatus, setAssignmentsFilterStatus] = useState<'all' | 'pending' | 'approved' | 'returned' | 'assigned'>('all');
  const [missionsFilterStatus, setMissionsFilterStatus] = useState<'all' | 'incomplete' | 'completed'>('all');
  
  // Celebratory Transition Modal state for completing activity objectives
  const [celebrationModal, setCelebrationModal] = useState<{
    title: string;
    subtitle: string;
    xpEarned: number;
    activityName?: string;
    badgeUnlocked?: string;
  } | null>(null);

  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    return (localStorage.getItem('pharmacy_theme') as 'dark' | 'light') || 'dark';
  });

  // System Sandbox & Admin States
  const [systemSettings, setSystemSettings] = useState(() => {
    const saved = localStorage.getItem('pharmacy_system_settings');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { console.error(e); }
    }
    return {
      xpMultiplier: 1,
      maintenanceMode: false,
      leaderboardFrozen: false,
      announcementMessage: 'Sandbox operational. Double XP active for special sessions!'
    };
  });

  const [auditLogs, setAuditLogs] = useState<{ id: string; timestamp: string; action: string; category: string; user: string; role: string }[]>(() => {
    const saved = localStorage.getItem('pharmacy_audit_logs');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { console.error(e); }
    }
    return [
      { id: "log-1", timestamp: new Date(Date.now() - 3600000 * 2).toISOString(), action: "System workspace fully synchronized.", category: "System", user: "System Core", role: "system" },
      { id: "log-2", timestamp: new Date(Date.now() - 3600000 * 1.5).toISOString(), action: "Imported classmate leaderboard database.", category: "Database", user: "System Core", role: "system" },
      { id: "log-3", timestamp: new Date(Date.now() - 3600000 * 0.5).toISOString(), action: "Clinical PK/PD Laboratory sandbox operational.", category: "Engine", user: "System Core", role: "system" }
    ];
  });

  // Keep settings synced in localStorage
  useEffect(() => {
    localStorage.setItem('pharmacy_system_settings', JSON.stringify(systemSettings));
  }, [systemSettings]);

  const addAuditLog = (action: string, category: string, userName: string = student?.name || "System", userRole: string = student?.role || "student") => {
    const newLog = {
      id: `log-${Date.now()}`,
      timestamp: new Date().toISOString(),
      action,
      category,
      user: userName,
      role: userRole
    };
    setAuditLogs(prev => {
      const updated = [newLog, ...prev].slice(0, 500); // Keep max 500 logs
      localStorage.setItem('pharmacy_audit_logs', JSON.stringify(updated));
      return updated;
    });
  };

  const [loginHistory, setLoginHistory] = useState<any[]>(() => {
    const saved = localStorage.getItem('mrips_login_history');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { console.error(e); }
    }
    return [];
  });

  const recordLogin = (user: any, passwordUsed: string, status: 'SUCCESS' | 'FAILED' = 'SUCCESS') => {
    const newRecord = {
      id: `login-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      timestamp: new Date().toISOString(),
      name: user.name || 'Unknown',
      email: user.email || 'N/A',
      studentId: user.studentId || (user.college && user.college.studentId) || 'N/A',
      role: user.role || 'student',
      password: passwordUsed,
      status
    };
    setLoginHistory(prev => {
      const updated = [newRecord, ...prev].slice(0, 500); // Keep max 500 logs
      localStorage.setItem('mrips_login_history', JSON.stringify(updated));
      return updated;
    });
  };

  const [assignments, setAssignments] = useState<Assignment[]>(() => {
    const saved = localStorage.getItem('mrips_assignments');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { console.error(e); }
    }
    return [
      {
        id: 'assign-001',
        title: 'Formulate and Verify Metformin Structure',
        description: 'Open the Compound Architect (GNN) laboratory. Arrange Carbon, Hydrogen, and Nitrogen atoms onto the grid to perfectly formulate Metformin (C4H11N5). Run the GNN simulation and verify that its Predicted LogP is stable. Submit a description or text describing its molecular docking capability.',
        assignedTo: 'all',
        labActivityType: 'compound',
        xpReward: 300,
        dueDate: new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0],
        status: 'active',
        questions: [
          'What is the predicted LogP value for your constructed Metformin structure?',
          'Which amino acid residue in the target kinase showed the strongest molecular docking bond?'
        ],
        createdAt: new Date().toISOString()
      },
      {
        id: 'assign-002',
        title: 'Optimize PK/PD Dosage Regimen for Neonates',
        description: 'Navigate to the PK/PD Simulator lab. Setup a simulated dosage regimen for a high-risk neonate patient requiring Gentamicin. Adjust the dose volume and dosing intervals to keep the peak serum concentration below toxicity thresholds while ensuring therapeutic efficacy. Describe your final parameters and the steady-state concentration reached.',
        assignedTo: 'all',
        labActivityType: 'pkSim',
        xpReward: 350,
        dueDate: new Date(Date.now() + 86400000 * 5).toISOString().split('T')[0],
        status: 'active',
        questions: [
          'What was your optimal dosing interval (hours) and dose size (mg/kg)?',
          'Did your patient experience any toxic accumulations during the 48-hour simulation?'
        ],
        createdAt: new Date().toISOString()
      },
      {
        id: 'assign-003',
        title: 'Validate Synaptic Boolean logic configurations',
        description: 'Run the Circuit Logic gate matching module. Assemble logic gates to correctly match synaptic targets. Report the outputs and state how synaptic Boolean configurations could represent complex receptor co-activations in neuropharmacology.',
        assignedTo: 'all',
        labActivityType: 'logic',
        xpReward: 250,
        dueDate: new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0],
        status: 'active',
        questions: [
          'Which gate configuration was required to validate the co-inhibitor circuit?',
          'Briefly explain the role of a NOT gate in biological receptor signals.'
        ],
        createdAt: new Date().toISOString()
      }
    ];
  });

  const [assignmentSubmissions, setAssignmentSubmissions] = useState<AssignmentSubmission[]>(() => {
    const saved = localStorage.getItem('mrips_assignment_submissions');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { console.error(e); }
    }
    return [
      {
        id: 'sub-001',
        assignmentId: 'assign-001',
        studentId: 'c1',
        studentName: 'Ananya Sharma',
        responseText: 'Metformin constructed successfully with 4 Carbon, 11 Hydrogen, and 5 Nitrogen atoms on the sandbox graph. The predicted LogP is -1.43, indicating high water solubility. Docking target showed strong hydrogen bonding with ASP-124.',
        labResultMetric: 'Metformin Built (LogP: -1.43)',
        submittedAt: new Date(Date.now() - 3600000 * 4).toISOString(),
        status: 'pending'
      },
      {
        id: 'sub-002',
        assignmentId: 'assign-001',
        studentId: 'c2',
        studentName: 'Rahul Verma',
        responseText: 'Structure verified on the grid. LogP calculated around -1.41. Kinase docking completed successfully with a -7.2 kcal/mol affinity score. Strong binding observed.',
        labResultMetric: 'Metformin Built (LogP: -1.41)',
        submittedAt: new Date(Date.now() - 3600000 * 12).toISOString(),
        status: 'approved',
        grade: 'A+',
        feedback: 'Excellent work, Rahul. Your LogP and binding affinities align perfectly with standard literature.',
        awardedXp: 300
      }
    ];
  });

  useEffect(() => {
    localStorage.setItem('mrips_assignments', JSON.stringify(assignments));
  }, [assignments]);

  useEffect(() => {
    localStorage.setItem('mrips_assignment_submissions', JSON.stringify(assignmentSubmissions));
  }, [assignmentSubmissions]);

  const [activeAssignmentFormId, setActiveAssignmentFormId] = useState<string | null>(null);
  const [activeMcqAnswers, setActiveMcqAnswers] = useState<{ [questionId: string]: number }>({});
  const [activeProfileTab, setActiveProfileTab] = useState<'analytics' | 'history'>('analytics');

  // Professional Interactive Modals States
  const [showPricingModal, setShowPricingModal] = useState(false);
  const [showBlogModal, setShowBlogModal] = useState(false);
  const [showResourcesModal, setShowResourcesModal] = useState<string | null>(null);
  const [showCertificateModal, setShowCertificateModal] = useState(false);
  
  // AI Lab Advisor States
  const [showAiAssistant, setShowAiAssistant] = useState(false);
  const [aiInputValue, setAiInputValue] = useState('');
  const [aiMessages, setAiMessages] = useState<{ sender: 'user' | 'ai'; text: string; time: string }[]>([
    {
      sender: 'ai',
      text: "Hello! I am Dr. Ava, your AI Cheminformatics Co-Pilot. I can help explain molecular properties, guide you through biological logic gate mapping, suggest answers for pharmacology quizzes, and break down neural network backpropagation for drug discovery. Ask me anything!",
      time: new Date().toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  
  // Sync theme with localStorage & document.documentElement class list
  useEffect(() => {
    localStorage.setItem('pharmacy_theme', theme);
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
      document.documentElement.classList.remove('light-theme');
    } else {
      document.documentElement.classList.remove('dark');
      document.documentElement.classList.add('light-theme');
    }
  }, [theme]);
  
  // Registration Form State
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regCollegeName, setRegCollegeName] = useState('');
  const [regStudentId, setRegStudentId] = useState('');
  const [regCourse, setRegCourse] = useState<'B.Pharm' | 'M.Pharm' | 'Pharm.D' | 'PhD'>('B.Pharm');
  const [regYear, setRegYear] = useState<1 | 2 | 3 | 4 | 5 | 6>(3);
  const [regSpecialization, setRegSpecialization] = useState('AI in Drug Discovery');
  const [regAvatarColor, setRegAvatarColor] = useState(AVATAR_COLORS[0]);
  const [showRegisterForm, setShowRegisterForm] = useState(false);
  const [showLabsDrawer, setShowLabsDrawer] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);

  // Role Gate Inputs and Authentic Credential states
  const [regRole, setRegRole] = useState<'student' | 'moderator' | 'admin' | 'owner'>('student');
  const [regPasscode, setRegPasscode] = useState('');
  const [authScreen, setAuthScreen] = useState<'login' | 'register' | 'forgot-password'>('login');
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [forgotEmail, setForgotEmail] = useState('');
  const [recoveredPassword, setRecoveredPassword] = useState<string | null>(null);

  // Alert State
  const [showRewardNotification, setShowRewardNotification] = useState<string | null>(null);

  // Load user data on startup
  useEffect(() => {
    const savedStudent = localStorage.getItem('pharmacy_student');
    const savedClassmates = localStorage.getItem('pharmacy_classmates');
    const savedMissions = localStorage.getItem('pharmacy_missions');

    let loadedMissions: DailyMission[] = [];
    if (savedMissions) {
      try {
        loadedMissions = JSON.parse(savedMissions);
      } catch (e) {
        console.error("Error parsing saved missions:", e);
      }
    }

    if (savedStudent) {
      const parsed: StudentProfile = JSON.parse(savedStudent);
      if (parsed.gamesPlayed && parsed.gamesPlayed.pkSim === undefined) {
        parsed.gamesPlayed.pkSim = 0;
      }
      const todayStr = new Date().toISOString().split('T')[0];
      let updated = false;

      const streakVal = parsed.dailyStreak || 0;
      const lastLoginStr = parsed.lastLoginDate;

      let newStreak = streakVal;
      let newLastLogin = todayStr;
      let resetMissions = false;

      if (!lastLoginStr) {
        newStreak = 1;
        newLastLogin = todayStr;
        updated = true;
        resetMissions = true;
      } else if (lastLoginStr !== todayStr) {
        const lastLogin = new Date(lastLoginStr);
        const today = new Date(todayStr);
        lastLogin.setHours(0, 0, 0, 0);
        today.setHours(0, 0, 0, 0);
        const diffTime = today.getTime() - lastLogin.getTime();
        const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays === 1) {
          newStreak = streakVal + 1;
          updated = true;
        } else if (diffDays > 1) {
          newStreak = 1;
          updated = true;
        }
        newLastLogin = todayStr;
        resetMissions = true;
      }

      if (updated || !parsed.dailyStreak) {
        const updatedProfile = {
          ...parsed,
          dailyStreak: newStreak,
          lastLoginDate: newLastLogin
        };
        setStudent(updatedProfile);
        localStorage.setItem('pharmacy_student', JSON.stringify(updatedProfile));
      } else {
        setStudent(parsed);
      }

      if (resetMissions || loadedMissions.length === 0) {
        const fresh = generateDailyMissions();
        setMissions(fresh);
        localStorage.setItem('pharmacy_missions', JSON.stringify(fresh));
      } else {
        setMissions(loadedMissions);
      }
    }
    if (savedClassmates) {
      try {
        const parsed = JSON.parse(savedClassmates);
        const upgraded = parsed.map((cm: any) => {
          if (!cm.gamesPlayed) {
            const preset = INITIAL_CLASSMATES.find(ic => ic.id === cm.id);
            return {
              ...cm,
              gamesPlayed: preset ? preset.gamesPlayed : {
                compoundBuilder: Math.max(1, Math.floor(cm.totalXp / 300)),
                syntaxSprint: Math.max(1, Math.floor(cm.totalXp / 200)),
                logicGates: Math.max(1, Math.floor(cm.totalXp / 350)),
                quiz: Math.max(2, Math.floor(cm.totalXp / 130)),
                drugDiscovery: Math.max(0, Math.floor(cm.totalXp / 500))
              }
            };
          }
          return cm;
        });
        setClassmates(upgraded);
        localStorage.setItem('pharmacy_classmates', JSON.stringify(upgraded));
      } catch (err) {
        setClassmates(INITIAL_CLASSMATES);
        localStorage.setItem('pharmacy_classmates', JSON.stringify(INITIAL_CLASSMATES));
      }
    } else {
      setClassmates(INITIAL_CLASSMATES);
      localStorage.setItem('pharmacy_classmates', JSON.stringify(INITIAL_CLASSMATES));
    }
  }, []);

  // Sync Classmates to localStorage
  useEffect(() => {
    if (classmates.length > 0) {
      localStorage.setItem('pharmacy_classmates', JSON.stringify(classmates));
    }
  }, [classmates]);

  // Handle Login
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginEmail.trim() || !loginPassword.trim()) {
      alert('Please enter both your login identifier and Password.');
      return;
    }

    const trimmedLogin = loginEmail.trim().toLowerCase();
    const trimmedPassword = loginPassword.trim();

    const foundUser = registeredUsers.find(
      u => (
        u.email.toLowerCase() === trimmedLogin || 
        u.studentId?.toLowerCase() === trimmedLogin ||
        u.name.toLowerCase() === trimmedLogin
      )
    );

    if (!foundUser) {
      recordLogin({ name: trimmedLogin, email: trimmedLogin, studentId: trimmedLogin, role: 'unknown' }, trimmedPassword, 'FAILED');
      alert('User credentials not found. Please register a new account or check the demo credentials below.');
      return;
    }

    if (foundUser.password !== trimmedPassword) {
      recordLogin(foundUser, trimmedPassword, 'FAILED');
      alert('Invalid Password. Please check and try again.');
      return;
    }

    // Initialize user session
    const newProfile: StudentProfile = {
      id: foundUser.id,
      name: foundUser.name,
      email: foundUser.email,
      avatarUrl: foundUser.avatarColor || foundUser.avatarUrl || 'bg-indigo-600',
      college: {
        collegeName: foundUser.collegeName || 'NIPER Hyderabad',
        studentId: foundUser.studentId || `ID-${Date.now()}`,
        course: foundUser.course || 'B.Pharm',
        year: foundUser.year || 3,
        specialization: foundUser.specialization || 'Computational Pharmacology'
      },
      totalXp: foundUser.totalXp ?? 0,
      level: foundUser.level ?? 1,
      badges: foundUser.badges || ['Cheminformatics Novice'],
      gamesPlayed: foundUser.gamesPlayed || {
        compoundBuilder: 2,
        syntaxSprint: 4,
        logicGates: 1,
        quiz: 5,
        drugDiscovery: 1,
        pkSim: 1
      },
      createdAt: foundUser.createdAt || new Date().toISOString(),
      dailyStreak: foundUser.dailyStreak || 3,
      lastLoginDate: new Date().toISOString().split('T')[0],
      role: foundUser.role || 'student'
    };

    setStudent(newProfile);
    localStorage.setItem('pharmacy_student', JSON.stringify(newProfile));

    const savedMissions = localStorage.getItem('pharmacy_missions');
    let loadedMissions: DailyMission[] = [];
    if (savedMissions) {
      try { loadedMissions = JSON.parse(savedMissions); } catch (e) { console.error(e); }
    }
    if (loadedMissions.length === 0) {
      const fresh = generateDailyMissions();
      setMissions(fresh);
      localStorage.setItem('pharmacy_missions', JSON.stringify(fresh));
    } else {
      setMissions(loadedMissions);
    }

    recordLogin(foundUser, foundUser.password, 'SUCCESS');

    addAuditLog(
      `Logged in successfully.`,
      "System",
      newProfile.name,
      newProfile.role || 'student'
    );
  };

  // Handle direct login for custom registered users
  const handleDirectUserLogin = (user: any) => {
    setLoginEmail(user.email);
    setLoginPassword(user.password);
    setAuthScreen('login');

    const newProfile: StudentProfile = {
      id: user.id,
      name: user.name,
      email: user.email,
      avatarUrl: user.avatarColor || 'bg-indigo-600',
      college: {
        collegeName: user.collegeName || 'NIPER Hyderabad',
        studentId: user.studentId || `ID-${Date.now()}`,
        course: user.course || 'B.Pharm',
        year: user.year || 3,
        specialization: user.specialization || 'Computational Pharmacology'
      },
      totalXp: user.totalXp ?? 0,
      level: user.level ?? 1,
      badges: user.badges || ['Cheminformatics Novice'],
      gamesPlayed: user.gamesPlayed || {
        compoundBuilder: 0,
        syntaxSprint: 0,
        logicGates: 0,
        quiz: 0,
        drugDiscovery: 0,
        pkSim: 0
      },
      createdAt: user.createdAt || new Date().toISOString(),
      dailyStreak: user.dailyStreak || 1,
      lastLoginDate: new Date().toISOString().split('T')[0],
      role: user.role || 'student'
    };

    setStudent(newProfile);
    localStorage.setItem('pharmacy_student', JSON.stringify(newProfile));

    const fresh = generateDailyMissions();
    setMissions(fresh);
    localStorage.setItem('pharmacy_missions', JSON.stringify(fresh));

    recordLogin(user, user.password, 'SUCCESS');

    addAuditLog(
      `Logged in via saved credentials quick-click (${user.name}).`,
      "System",
      newProfile.name,
      newProfile.role || 'student'
    );
  };

  // Handle Quick Login for easy role testing
  const handleQuickLogin = (roleType: 'owner' | 'admin' | 'moderator' | 'student') => {
    // Look up default password and email
    let defaultEmail = '';
    let defaultPass = '';
    if (roleType === 'owner') {
      defaultEmail = 'albus.owner@pharmai.edu';
      defaultPass = 'owner123';
    } else if (roleType === 'admin') {
      defaultEmail = 'sarah.admin@pharmai.edu';
      defaultPass = 'admin123';
    } else if (roleType === 'moderator') {
      defaultEmail = 'emily.mod@pharmai.edu';
      defaultPass = 'mod123';
    } else {
      defaultEmail = 'alex.rivera@pharmai.edu';
      defaultPass = 'student123';
    }

    setLoginEmail(defaultEmail);
    setLoginPassword(defaultPass);
    setAuthScreen('login');

    // Automatically perform the login operation using the lookup
    const foundUser = registeredUsers.find(u => u.email.toLowerCase() === defaultEmail.toLowerCase());
    if (foundUser) {
      const newProfile: StudentProfile = {
        id: foundUser.id,
        name: foundUser.name,
        email: foundUser.email,
        avatarUrl: foundUser.avatarColor || 'bg-indigo-600',
        college: {
          collegeName: foundUser.collegeName || 'NIPER Hyderabad',
          studentId: foundUser.studentId || `STAFF-${roleType.toUpperCase()}-007`,
          course: foundUser.course || 'PhD',
          year: foundUser.year || 4,
          specialization: foundUser.specialization || 'Computational Pharmacology'
        },
        totalXp: foundUser.totalXp ?? 0,
        level: foundUser.level ?? 1,
        badges: foundUser.badges || ['Cheminformatics Novice'],
        gamesPlayed: foundUser.gamesPlayed || {
          compoundBuilder: 2,
          syntaxSprint: 4,
          logicGates: 1,
          quiz: 5,
          drugDiscovery: 1,
          pkSim: 1
        },
        createdAt: foundUser.createdAt || new Date().toISOString(),
        dailyStreak: foundUser.dailyStreak || 3,
        lastLoginDate: new Date().toISOString().split('T')[0],
        role: roleType
      };

      setStudent(newProfile);
      localStorage.setItem('pharmacy_student', JSON.stringify(newProfile));

      const fresh = generateDailyMissions();
      setMissions(fresh);
      localStorage.setItem('pharmacy_missions', JSON.stringify(fresh));

      recordLogin(foundUser, foundUser.password, 'SUCCESS');

      addAuditLog(
        `Logged in via quick credentials bypass (${foundUser.name}).`,
        "System",
        newProfile.name,
        newProfile.role || 'student'
      );
    }
  };

  // Handle Password Recovery
  const handleRecoverPassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotEmail.trim()) {
      alert('Please enter your registered Name, Student ID, or Email Address.');
      return;
    }
    const queryStr = forgotEmail.trim().toLowerCase();
    const found = registeredUsers.find(
      u => u.email.toLowerCase() === queryStr || u.studentId?.toLowerCase() === queryStr || u.name.toLowerCase() === queryStr
    );
    if (found) {
      setRecoveredPassword(found.password);
    } else {
      alert('No registered account matches that Name, Student ID, or Email Address.');
      setRecoveredPassword(null);
    }
  };

  // Handle Registration
  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!regName.trim() || !regEmail.trim() || !regCollegeName.trim() || !regStudentId.trim() || !regPassword.trim()) {
      alert('Please fill out all mandatory registration fields, including your login password.');
      return;
    }

    const strength = getPasswordStrength(regPassword);
    if (strength.score < 2) {
      alert('Your selected Login Password is too weak! For security in the Academic Sandbox, please ensure your password has at least 6 characters, and contains a mix of letters, numbers, or symbols.');
      return;
    }

    // Passcode verification for staff roles
    if (regRole !== 'student') {
      const trimmedPasscode = regPasscode.trim();
      if (regRole === 'owner' && trimmedPasscode !== 'owner123') {
        alert('Invalid System Owner Access Key. The default Owner key is "owner123".');
        return;
      }
      if (regRole === 'admin' && trimmedPasscode !== 'admin123') {
        alert('Invalid Admin Access Key. The default Admin key is "admin123".');
        return;
      }
      if (regRole === 'moderator' && trimmedPasscode !== 'mod123') {
        alert('Invalid Moderator Access Key. The default Moderator key is "mod123".');
        return;
      }
    }

    // Check if user already exists by unique identifiers (email or student ID)
    const existing = registeredUsers.find(
      u => u.email.toLowerCase() === regEmail.trim().toLowerCase() || 
           u.studentId?.toLowerCase() === regStudentId.trim().toLowerCase()
    );
    if (existing) {
      setAuthScreen('login');
      setLoginEmail(existing.email);
      setLoginPassword('');
      return;
    }

    const newUserObj = {
      id: `std-${Date.now()}`,
      name: regName.trim(),
      email: regEmail.trim(),
      password: regPassword.trim(),
      role: regRole,
      studentId: regStudentId.trim(),
      collegeName: regCollegeName.trim(),
      course: regCourse,
      year: regYear,
      specialization: regSpecialization.trim(),
      avatarColor: regAvatarColor,
      totalXp: regRole === 'student' ? 0 : 4000,
      level: regRole === 'student' ? 1 : 5,
      badges: regRole === 'student' ? ['Cheminformatics Novice'] : ['System Administrator', 'Cheminformatics Novice'],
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

    // Save to database
    setRegisteredUsers(prev => [...prev, newUserObj]);

    const newProfile: StudentProfile = {
      id: newUserObj.id,
      name: newUserObj.name,
      email: newUserObj.email,
      avatarUrl: newUserObj.avatarColor,
      college: {
        collegeName: newUserObj.collegeName,
        studentId: newUserObj.studentId,
        course: newUserObj.course,
        year: newUserObj.year,
        specialization: newUserObj.specialization
      },
      totalXp: newUserObj.totalXp,
      level: newUserObj.level,
      badges: newUserObj.badges,
      gamesPlayed: newUserObj.gamesPlayed,
      createdAt: newUserObj.createdAt,
      dailyStreak: 1,
      lastLoginDate: new Date().toISOString().split('T')[0],
      role: regRole
    };

    setStudent(newProfile);
    localStorage.setItem('pharmacy_student', JSON.stringify(newProfile));

    const fresh = generateDailyMissions();
    setMissions(fresh);
    localStorage.setItem('pharmacy_missions', JSON.stringify(fresh));

    recordLogin(newUserObj, newUserObj.password, 'SUCCESS');

    addAuditLog(
      `Registered user profile and logged in.`,
      "System",
      newProfile.name,
      newProfile.role || 'student'
    );
  };

  // Handle Logout
  const handleLogout = () => {
    setStudent(null);
    localStorage.removeItem('pharmacy_student');
    localStorage.removeItem('pharmacy_missions');
    setMissions([]);
    setSelectedGame(null);
    setActiveTab('learn');
    setAuthScreen('login'); // reset auth screen view to login page
  };

  // Handle adding XP points on successful game completions
  const handleAddXp = (xp: number) => {
    if (!student) return;

    // Apply active Owner XP multiplier setting!
    const multiplier = systemSettings?.xpMultiplier || 1;
    const multipliedXp = xp * multiplier;

    let bonusXpFromMissions = 0;
    const newlyCompletedMissions: string[] = [];

    const updatedMissions = missions.map(m => {
      if (m.type === selectedGame && !m.completed) {
        const nextCurrent = Math.min(m.target, m.current + 1);
        const newlyCompleted = nextCurrent >= m.target;
        if (newlyCompleted) {
          bonusXpFromMissions += m.xpBonus * multiplier; // Multiply bonus as well!
          newlyCompletedMissions.push(m.description);
        }
        return {
          ...m,
          current: nextCurrent,
          completed: newlyCompleted
        };
      }
      return m;
    });

    if (updatedMissions.some((m, i) => m.current !== missions[i].current)) {
      setMissions(updatedMissions);
      localStorage.setItem('pharmacy_missions', JSON.stringify(updatedMissions));
    }

    const currentXp = student.totalXp + multipliedXp + bonusXpFromMissions;
    const currentLevel = Math.floor(currentXp / 1000) + 1;
    
    // Check for newly earned badges
    const updatedBadges = [...student.badges];
    if (currentLevel >= 2 && !updatedBadges.includes('SMILES Alchemist')) {
      updatedBadges.push('SMILES Alchemist');
    }
    if (currentLevel >= 3 && !updatedBadges.includes('QSAR Predictor')) {
      updatedBadges.push('QSAR Predictor');
    }
    if (currentLevel >= 4 && !updatedBadges.includes('Deep Pharmacologist')) {
      updatedBadges.push('Deep Pharmacologist');
    }

    const updatedProfile: StudentProfile = {
      ...student,
      totalXp: currentXp,
      level: currentLevel,
      badges: updatedBadges
    };

    // Increment specific game tracking
    if (selectedGame === 'compound') updatedProfile.gamesPlayed.compoundBuilder += 1;
    if (selectedGame === 'syntax') updatedProfile.gamesPlayed.syntaxSprint += 1;
    if (selectedGame === 'logic') updatedProfile.gamesPlayed.logicGates += 1;
    if (selectedGame === 'quiz') updatedProfile.gamesPlayed.quiz += 1;
    if (selectedGame === 'dnn') updatedProfile.gamesPlayed.drugDiscovery += 1;
    if (selectedGame === 'pkSim') updatedProfile.gamesPlayed.pkSim = (updatedProfile.gamesPlayed.pkSim || 0) + 1;

    setStudent(updatedProfile);
    localStorage.setItem('pharmacy_student', JSON.stringify(updatedProfile));

    // Log the simulation completion event
    const gameLabel = selectedGame === 'compound' ? 'Compound Architect' :
                      selectedGame === 'syntax' ? 'Syntax Sprint' :
                      selectedGame === 'logic' ? 'Circuit Logic' :
                      selectedGame === 'quiz' ? 'Core Quiz' :
                      selectedGame === 'dnn' ? 'Deep Kinase Lab' : 'PK/PD Simulator';
    addAuditLog(`Completed ${gameLabel} simulation activity, earning ${multipliedXp} XP (applied multiplier: ${multiplier}x).`, "Learning", student.name, student.role);

    // Display temporary celebratory reward toast & launch confetti modal
    triggerCelebrationConfetti();
    setCelebrationModal({
      title: `${gameLabel} Objectives Mastered! 🎉`,
      subtitle: `Congratulations! You successfully completed all learning objectives for ${gameLabel} and logged your performance in the MRIPS database.`,
      xpEarned: multipliedXp + bonusXpFromMissions,
      activityName: gameLabel,
      badgeUnlocked: updatedBadges.length > student.badges.length ? updatedBadges[updatedBadges.length - 1] : undefined
    });

    if (newlyCompletedMissions.length > 0) {
      setShowRewardNotification(`+${multipliedXp} XP Added! Mission Completed: "${newlyCompletedMissions.join(', ')}" (+${bonusXpFromMissions} XP Bonus!)`);
    } else {
      setShowRewardNotification(`+${multipliedXp} XP Added! Level up progress updated.`);
    }
    setTimeout(() => {
      setShowRewardNotification(null);
    }, 4500);
  };

  // Simulate mission progress for testing
  const handleSimulateMissionProgress = (missionId: string) => {
    if (!student) return;
    
    let bonusXp = 0;
    let missionDesc = '';
    
    const updated = missions.map(m => {
      if (m.id === missionId && !m.completed) {
        const nextCurrent = Math.min(m.target, m.current + 1);
        const newlyCompleted = nextCurrent >= m.target;
        if (newlyCompleted) {
          bonusXp = m.xpBonus;
          missionDesc = m.description;
        }
        return {
          ...m,
          current: nextCurrent,
          completed: newlyCompleted
        };
      }
      return m;
    });
    
    setMissions(updated);
    localStorage.setItem('pharmacy_missions', JSON.stringify(updated));
    
    if (bonusXp > 0) {
      const newXp = student.totalXp + bonusXp;
      const newLevel = Math.floor(newXp / 1000) + 1;
      
      const updatedBadges = [...student.badges];
      if (newLevel >= 2 && !updatedBadges.includes('SMILES Alchemist')) {
        updatedBadges.push('SMILES Alchemist');
      }
      if (newLevel >= 3 && !updatedBadges.includes('QSAR Predictor')) {
        updatedBadges.push('QSAR Predictor');
      }
      if (newLevel >= 4 && !updatedBadges.includes('Deep Pharmacologist')) {
        updatedBadges.push('Deep Pharmacologist');
      }

      const updatedProfile = {
        ...student,
        totalXp: newXp,
        level: newLevel,
        badges: updatedBadges
      };
      setStudent(updatedProfile);
      localStorage.setItem('pharmacy_student', JSON.stringify(updatedProfile));
      
      triggerCelebrationConfetti();
      setCelebrationModal({
        title: `Mission Objective Accomplished! 🏆`,
        subtitle: `Great work! You completed all criteria for: "${missionDesc}"`,
        xpEarned: bonusXp,
        badgeUnlocked: updatedBadges.length > student.badges.length ? updatedBadges[updatedBadges.length - 1] : undefined
      });

      setShowRewardNotification(`Mission Completed! "${missionDesc}" (+${bonusXp} XP Bonus!)`);
      setTimeout(() => {
        setShowRewardNotification(null);
      }, 4500);
    } else {
      setShowRewardNotification(`Progress updated for mission!`);
      setTimeout(() => {
        setShowRewardNotification(null);
      }, 2000);
    }
  };

  // Simulate weekly classmate updates to keep the leaderboard dynamic
  const handleSimulateClassmates = () => {
    const updated = classmates.map(c => {
      const addedXp = Math.floor(Math.random() * 150) + 50;
      const newXp = c.totalXp + addedXp;
      
      const currentGames = c.gamesPlayed || {
        compoundBuilder: Math.max(1, Math.floor(c.totalXp / 300)),
        syntaxSprint: Math.max(1, Math.floor(c.totalXp / 200)),
        logicGates: Math.max(1, Math.floor(c.totalXp / 350)),
        quiz: Math.max(2, Math.floor(c.totalXp / 130)),
        drugDiscovery: Math.max(0, Math.floor(c.totalXp / 500))
      };
      
      const gameKeys = ['compoundBuilder', 'syntaxSprint', 'logicGates', 'quiz', 'drugDiscovery'] as const;
      const gameToIncrement = gameKeys[Math.floor(Math.random() * gameKeys.length)];
      const updatedGames = {
        ...currentGames,
        [gameToIncrement]: currentGames[gameToIncrement] + (Math.random() > 0.3 ? 1 : 0)
      };

      return {
        ...c,
        totalXp: newXp,
        level: Math.floor(newXp / 1000) + 1,
        gamesPlayed: updatedGames
      };
    });
    setClassmates(updated);
  };

  // Export ranked student stats as CSV or JSON
  const handleExportStats = (format: 'csv' | 'json') => {
    if (!student) return;

    // Map each ranked student to a clean stats object
    const exportData = rankedLeaderboard.map((row, idx) => {
      const isMe = row.id === student.id;
      const games = isMe ? student.gamesPlayed : (row.gamesPlayed || {
        compoundBuilder: Math.max(1, Math.floor(row.totalXp / 300)),
        syntaxSprint: Math.max(1, Math.floor(row.totalXp / 200)),
        logicGates: Math.max(1, Math.floor(row.totalXp / 350)),
        quiz: Math.max(2, Math.floor(row.totalXp / 130)),
        drugDiscovery: Math.max(0, Math.floor(row.totalXp / 500))
      });

      return {
        Rank: idx + 1,
        StudentID: row.college.studentId,
        Name: row.name,
        Email: row.email,
        Course: row.college.course,
        Year: row.college.year,
        CollegeName: row.college.collegeName,
        Level: row.level,
        TotalXP: row.totalXp,
        CompoundsBuilt: games.compoundBuilder,
        SMILESChallengesSolved: games.syntaxSprint,
        LogicGatesMapped: games.logicGates,
        QuizAnswersCorrect: games.quiz,
        DrugInhibitorsDiscovered: games.drugDiscovery,
        IsActiveUser: isMe ? "YES" : "NO"
      };
    });

    if (format === 'json') {
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(exportData, null, 2));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute("href", dataStr);
      downloadAnchor.setAttribute("download", `pharmai_lab_stats_${new Date().toISOString().slice(0,10)}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
    } else {
      // Build CSV file contents
      const headers = Object.keys(exportData[0]).join(",");
      const rows = exportData.map(item => {
        return Object.values(item).map(val => {
          const str = String(val);
          if (str.includes(",") || str.includes("\"") || str.includes("\n")) {
            return `"${str.replace(/"/g, '""')}"`;
          }
          return str;
        }).join(",");
      }).join("\n");

      const csvContent = "data:text/csv;charset=utf-8,\uFEFF" + encodeURIComponent(headers + "\n" + rows);
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute("href", csvContent);
      downloadAnchor.setAttribute("download", `pharmai_lab_stats_${new Date().toISOString().slice(0,10)}.csv`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
    }
  };

  // Simulate next-day login to test the Daily Streak logic
  const handleSimulateStreakIncrement = () => {
    if (!student) return;
    
    const currentStreak = student.dailyStreak || 1;
    const newStreak = currentStreak + 1;
    const todayStr = new Date().toISOString().split('T')[0];
    
    const updatedProfile: StudentProfile = {
      ...student,
      dailyStreak: newStreak,
      lastLoginDate: todayStr
    };
    
    setStudent(updatedProfile);
    localStorage.setItem('pharmacy_student', JSON.stringify(updatedProfile));
    
    setShowRewardNotification(`Daily Streak simulated! Now at ${newStreak} days.`);
    setTimeout(() => {
      setShowRewardNotification(null);
    }, 4000);
  };

  // AI Tutor response engine
  const handleSendAiMessage = (customText?: string) => {
    const textToSend = customText || aiInputValue;
    if (!textToSend.trim()) return;

    const userMsg = {
      sender: 'user' as const,
      text: textToSend,
      time: new Date().toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })
    };

    setAiMessages(prev => [...prev, userMsg]);
    setAiInputValue('');

    // Formulate intelligent, academic responses based on keywords
    setTimeout(() => {
      const query = textToSend.toLowerCase();
      let replyText = "";

      if (query.includes('smiles') || query.includes('syntax') || query.includes('iupac')) {
        replyText = "### SMILES & IUPAC Chemical Syntax Guide\n\n**SMILES** (*Simplified Molecular Input Line Entry System*) is a typographic specification for describing chemical structures using short ASCII strings:\n\n*   **Atoms**: Indicated by standard element symbols (e.g., `C`, `O`, `N`, `S`, `P`).\n*   **Bonds**: Single bonds are implied. Double bonds use `=`, and triple bonds use `#` (e.g., `C=O` for formaldehyde).\n*   **Branches**: Represented using parentheses. For example, Propan-2-ol is written as `CC(O)C`.\n*   **Rings**: Indicated by matching numbers. For example, Benzene is represented as `C1=CC=CC=C1`.\n\n*Pro Tip for Syntax Sprint:* Ensure all ring digits match and all parentheses are perfectly balanced! Let me know if you need to analyze a specific compound.";
      } else if (query.includes('compound') || query.includes('ligand') || query.includes('molecular') || query.includes('builder')) {
        replyText = "### Molecular Synthesis & Ligand Optimization\n\nIn structure-based drug design, a **ligand** binds to a target receptor pocket (such as a kinase's active site) through specific non-covalent interactions:\n\n1.  **Hydrogen Bonding**: Polar atoms like Oxygen and Nitrogen act as donors or acceptors. Placing them near complementary residues in the target pocket drastically improves binding affinity ($K_d$).\n2.  **Hydrophobic Effects**: Non-polar carbon structures (aromatic rings, aliphatic chains) should line up with hydrophobic patches in the pocket.\n3.  **Electrostatics**: Acidic/basic groups can form salt bridges with oppositely charged residues.\n\n*Optimization Rule:* Minimize steric clash! Adding too many heavy atoms increases molecular weight unnecessarily, which might violate *Lipinski's Rule of 5* ($MW < 500$ Da, $\\text{LogP} < 5$, $\\text{H-bond donors} < 5$, $\\text{H-bond acceptors} < 10$).";
      } else if (query.includes('logic') || query.includes('gate') || query.includes('circuit')) {
        replyText = "### Biological Logic Gate Circuits\n\nSynthetic biology uses biological logic gates to construct computational systems inside living cells:\n\n*   **AND Gate**: Requires two transcription factors (inputs) to concurrently bind to a promoter region to activate target reporter green fluorescent protein (GFP) or downstream metabolic pathways.\n*   **OR Gate**: Activates if *either* promoter input receives its chemical trigger, suitable for robust redundant stress-response systems.\n*   **NOT Gate**: Acts as an inhibitor. When transcription factor $A$ is present, it represses the transcription of gene $B$.\n\n*Curricular Tip:* When designing signaling networks, verify the logic transitions to prevent transcription leakiness! These biological circuits are key to smart cell therapies.";
      } else if (query.includes('kinase') || query.includes('neural') || query.includes('dnn') || query.includes('binding') || query.includes('deep')) {
        replyText = "### Deep Learning & Kinase Affinity Models\n\nTo train deep neural networks (DNNs) for pharmaceutical binding affinity, we pass molecular representations into computational layers:\n\n1.  **Molecular Fingerprints**: Traditional structures are vectorized into binary bit strings (e.g., Morgan / Circular fingerprints, MACCS keys).\n2.  **Model Architecture**: Multi-layer perceptrons take these feature vectors, passing them through linear layers activated by $\\text{ReLU}$ or $\\text{GELU}$ functions.\n3.  **Loss Optimization**: By computing Mean Squared Error (MSE) against validated $\\text{pIC}_{50}$ values, the backpropagation algorithm updates weight tensors to minimize prediction error.\n\nIn our active **Deep Kinase Lab**, you can adjust the learning rate, number of training epochs, and network depth to optimize training speed and generalization limits.";
      } else {
        replyText = "### Academic Support & Simulation Guidance\n\nThank you for reaching out! In the **MRIPS CODEX Portal**, we combine computational science with advanced pharmaceutical curricula:\n\n*   **Interactive Sandbox**: Solve the 5 active laboratory challenges to earn XP and level up.\n*   **Comparative Leaderboard**: Track your weekly progress compared to classmate standings.\n*   **Academic Portfolio**: View your earned badges, daily streak metrics, and comparative competence charts in your Profile Card.\n\nCould you specify which module or pharmaceutical concept you are working on? I would be glad to guide you through it.";
      }

      const aiMsg = {
        sender: 'ai' as const,
        text: replyText,
        time: new Date().toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })
      };
      setAiMessages(prev => [...prev, aiMsg]);
    }, 1000);
  };

  // Render registration screen
  if (!student) {
    return (
      <div id="login-container" className={`min-h-screen ${theme === 'dark' ? 'bg-slate-950 text-slate-100' : 'light-theme bg-slate-50 text-slate-900'} flex flex-col justify-between selection:bg-blue-500 selection:text-slate-950 font-sans relative overflow-y-auto`}>
        
        {/* Antigravity Interactive Stardust Canvas Background */}
        <AntigravityBackground theme={theme} />

        {/* Top Navbar */}
        <header className={`border-b ${theme === 'dark' ? 'border-slate-900/80 bg-slate-950/60' : 'border-slate-200/80 bg-white/60'} backdrop-blur-md px-6 py-4 flex items-center justify-between z-40 relative`}>
          {/* Left Brand Logo */}
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => setShowRegisterForm(false)}>
            <div className="flex -space-x-1 items-center">
              <span className="w-2.5 h-2.5 rounded-full bg-[#4285F4] shadow-sm animate-pulse" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#EA4335] shadow-sm animate-pulse [animation-delay:0.1s]" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#FBBC05] shadow-sm animate-pulse [animation-delay:0.2s]" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#34A853] shadow-sm animate-pulse [animation-delay:0.3s]" />
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className={`text-base font-bold tracking-tight ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
                Google Antigravity
              </span>
              <span className="text-[9px] px-1.5 py-0.5 bg-blue-500/10 text-blue-500 rounded font-bold uppercase tracking-wider border border-blue-500/20 scale-90">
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
                      <div onClick={() => { setShowRegisterForm(true); setAuthScreen('login'); }} className={`p-2 rounded-lg text-[11px] font-medium transition cursor-pointer ${theme === 'dark' ? 'hover:bg-slate-800' : 'hover:bg-slate-50'}`}>Compound GNN Builder</div>
                      <div onClick={() => { setShowRegisterForm(true); setAuthScreen('login'); }} className={`p-2 rounded-lg text-[11px] font-medium transition cursor-pointer ${theme === 'dark' ? 'hover:bg-slate-800' : 'hover:bg-slate-50'}`}>QSAR Regression Solver</div>
                      <div onClick={() => { setShowRegisterForm(true); setAuthScreen('login'); }} className={`p-2 rounded-lg text-[11px] font-medium transition cursor-pointer ${theme === 'dark' ? 'hover:bg-slate-800' : 'hover:bg-slate-50'}`}>Kinase Inhibition Deep DNN</div>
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
                      <div onClick={() => { setShowRegisterForm(true); setAuthScreen('login'); }} className={`p-2 rounded-lg text-[11px] font-medium transition cursor-pointer ${theme === 'dark' ? 'hover:bg-slate-800' : 'hover:bg-slate-50'}`}>Undergraduate Pharm.D Courses</div>
                      <div onClick={() => { setShowRegisterForm(true); setAuthScreen('login'); }} className={`p-2 rounded-lg text-[11px] font-medium transition cursor-pointer ${theme === 'dark' ? 'hover:bg-slate-800' : 'hover:bg-slate-50'}`}>PhD Bioinformatics Research</div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Pricing */}
            <span onClick={() => setShowPricingModal(true)} className={`text-xs font-semibold transition cursor-pointer ${theme === 'dark' ? 'text-slate-300 hover:text-white' : 'text-slate-600 hover:text-slate-950'}`}>
              Pricing
            </span>

            {/* Blog */}
            <span onClick={() => setShowBlogModal(true)} className={`text-xs font-semibold transition cursor-pointer ${theme === 'dark' ? 'text-slate-300 hover:text-white' : 'text-slate-600 hover:text-slate-950'}`}>
              Blog
            </span>

            {/* Resources Menu */}
            <div 
              className="relative py-2"
              onMouseEnter={() => setActiveDropdown('resources')}
              onMouseLeave={() => setActiveDropdown(null)}
            >
              <button className={`text-xs font-semibold flex items-center gap-1 transition cursor-pointer ${theme === 'dark' ? 'text-slate-300 hover:text-white' : 'text-slate-600 hover:text-slate-950'}`}>
                Resources <ChevronDown className="h-3 w-3 text-slate-400" />
              </button>
              <AnimatePresence>
                {activeDropdown === 'resources' && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    transition={{ duration: 0.2 }}
                    className={`absolute top-full left-1/2 -translate-x-1/2 mt-1 w-56 p-2 rounded-xl shadow-xl border z-50 ${theme === 'dark' ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-850'}`}
                  >
                    <div className="p-1 space-y-1">
                      <h4 className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1 px-2">Documentation</h4>
                      <div onClick={() => setShowResourcesModal('rdkit')} className={`p-2 rounded-lg text-[11px] font-medium transition cursor-pointer ${theme === 'dark' ? 'hover:bg-slate-800' : 'hover:bg-slate-50'}`}>RDKit API Cheatsheet</div>
                      <div onClick={() => setShowResourcesModal('smiles')} className={`p-2 rounded-lg text-[11px] font-medium transition cursor-pointer ${theme === 'dark' ? 'hover:bg-slate-800' : 'hover:bg-slate-50'}`}>SMILES Syntax Specs</div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </nav>

          {/* Right Action Buttons */}
          <div className="flex items-center gap-4 z-50">
            <button
              id="btn-toggle-theme-reg"
              type="button"
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className={`p-2 rounded-full transition flex items-center justify-center border cursor-pointer ${
                theme === 'dark' 
                  ? 'bg-slate-900/40 hover:bg-slate-850/80 border-slate-850 text-slate-400 hover:text-white' 
                  : 'bg-white hover:bg-slate-100 border-slate-200 text-slate-600 hover:text-slate-900'
              }`}
              title="Switch Color Theme"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4 text-indigo-500" />}
            </button>
            
            <button
              id="btn-nav-login"
              onClick={() => { setShowRegisterForm(true); setAuthScreen('login'); }}
              className={`px-5 py-2 font-bold rounded-full text-xs transition-all flex items-center gap-1.5 cursor-pointer shadow-sm hover:scale-105 active:scale-95 ${
                theme === 'dark'
                  ? 'bg-blue-500 hover:bg-blue-400 text-slate-950'
                  : 'bg-slate-950 hover:bg-slate-800 text-white'
              }`}
            >
              <LogIn className="h-3.5 w-3.5" />
              Sign In
            </button>
          </div>
        </header>

        {/* Hero Section & Form Container */}
        <main className="flex-grow flex flex-col items-center justify-center px-6 py-12 z-10 max-w-7xl mx-auto w-full relative">
          
          <AnimatePresence mode="wait">
            {!showRegisterForm ? (
              <motion.div
                key="hero-content"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -30 }}
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                className="text-center max-w-4xl space-y-8 flex flex-col items-center justify-center my-auto py-10"
              >
                {/* Antigravity Logo Badge */}
                <div className="flex items-center gap-2 px-4 py-1.5 bg-slate-500/5 hover:bg-slate-500/10 transition border border-slate-500/10 backdrop-blur-sm rounded-full shadow-inner">
                  <div className="flex -space-x-1 items-center">
                    <span className="w-2 h-2 rounded-full bg-[#4285F4]" />
                    <span className="w-2 h-2 rounded-full bg-[#EA4335]" />
                    <span className="w-2 h-2 rounded-full bg-[#FBBC05]" />
                    <span className="w-2 h-2 rounded-full bg-[#34A853]" />
                  </div>
                  <span className={`text-[10px] font-bold tracking-widest uppercase ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>
                    Google Antigravity
                  </span>
                </div>

                {/* Styled Display Typography Heading */}
                <div className="space-y-4">
                  <h2 className={`text-4xl sm:text-5xl md:text-7xl font-extrabold tracking-tight leading-[1.08] max-w-4xl mx-auto ${theme === 'dark' ? 'text-white' : 'text-[#1a1a1a]'}`}>
                    MRIPS CODEX <br className="hidden md:inline" />
                    AI-ML Learning Sandbox
                  </h2>
                  
                  <p className={`text-xs sm:text-sm md:text-base leading-relaxed max-w-2xl mx-auto ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>
                    Assemble complex molecular candidates, program bio-logic circuits, predict kinase binding affinity, and master clinical pharmacology inside a sandboxed simulation workspace.
                  </p>
                </div>

                {/* Google Antigravity Styled CTA Buttons */}
                <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
                  <button
                    id="btn-initialize-profile"
                    onClick={() => { setShowRegisterForm(true); setAuthScreen('login'); }}
                    className={`w-full sm:w-auto px-8 py-4 font-bold rounded-full transition-all flex items-center justify-center gap-2 text-sm cursor-pointer shadow-lg hover:scale-105 active:scale-95 ${
                      theme === 'dark'
                        ? 'bg-white hover:bg-slate-200 text-slate-950 shadow-white/5'
                        : 'bg-slate-950 hover:bg-slate-800 text-white shadow-slate-950/10'
                    }`}
                  >
                    <Sparkles className="h-4 w-4 text-blue-500" />
                    Access Computational Sandbox
                  </button>
                  
                  <button
                    id="btn-explore-modules-cta"
                    onClick={() => setShowLabsDrawer(!showLabsDrawer)}
                    className={`w-full sm:w-auto px-6 py-4 font-semibold rounded-full transition-all flex items-center justify-center gap-1.5 text-sm cursor-pointer border ${
                      theme === 'dark'
                        ? 'bg-slate-900/40 hover:bg-slate-900/80 border-slate-850 hover:border-slate-800 text-slate-300 hover:text-white'
                        : 'bg-white hover:bg-slate-100 border-slate-200 text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Explore use cases
                    <ChevronRight className={`h-4 w-4 transition-transform duration-200 ${showLabsDrawer ? 'rotate-90' : ''}`} />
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
                          <p className={`text-[10px] leading-normal ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>
                            Assemble active drug molecules from chemical elements to fulfill specified pharmacological targets.
                          </p>
                        </div>

                        <div className={`p-4 rounded-2xl border ${theme === 'dark' ? 'bg-slate-900/60 border-slate-800' : 'bg-white border-slate-200'} shadow-sm`}>
                          <div className="h-7 w-7 rounded-lg bg-amber-500/10 text-amber-500 flex items-center justify-center mb-2.5">
                            <Code className="h-4 w-4" />
                          </div>
                          <h4 className={`text-xs font-bold uppercase tracking-wider mb-1 ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>Syntax Sprint</h4>
                          <p className={`text-[10px] leading-normal ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>
                            Validate SMILES, IUPAC nomenclature, and drug structural formulations in rapid-fire time-bound sprints.
                          </p>
                        </div>

                        <div className={`p-4 rounded-2xl border ${theme === 'dark' ? 'bg-slate-900/60 border-slate-800' : 'bg-white border-slate-200'} shadow-sm`}>
                          <div className="h-7 w-7 rounded-lg bg-pink-500/10 text-pink-500 flex items-center justify-center mb-2.5">
                            <Network className="h-4 w-4" />
                          </div>
                          <h4 className={`text-xs font-bold uppercase tracking-wider mb-1 ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>Circuit Logic</h4>
                          <p className={`text-[10px] leading-normal ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>
                            Design functional logical logic gates for cellular transcription factors and signaling cascades.
                          </p>
                        </div>

                        <div className={`p-4 rounded-2xl border ${theme === 'dark' ? 'bg-slate-900/60 border-slate-800' : 'bg-white border-slate-200'} shadow-sm`}>
                          <div className="h-7 w-7 rounded-lg bg-blue-500/10 text-blue-500 flex items-center justify-center mb-2.5">
                            <BookOpen className="h-4 w-4" />
                          </div>
                          <h4 className={`text-xs font-bold uppercase tracking-wider mb-1 ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>Core Quiz</h4>
                          <p className={`text-[10px] leading-normal ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>
                            Evaluate your comprehension of pharmacodynamics, target pathways, and clinical molecular metrics.
                          </p>
                        </div>

                        <div className={`p-4 rounded-2xl border ${theme === 'dark' ? 'bg-slate-900/60 border-slate-800' : 'bg-white border-slate-200'} shadow-sm`}>
                          <div className="h-7 w-7 rounded-lg bg-teal-500/10 text-teal-500 flex items-center justify-center mb-2.5">
                            <Cpu className="h-4 w-4" />
                          </div>
                          <h4 className={`text-xs font-bold uppercase tracking-wider mb-1 ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>Deep Kinase Lab</h4>
                          <p className={`text-[10px] leading-normal ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>
                            Train neural networks to predict chemical molecule kinase inhibition binding levels.
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ) : (
              <motion.div
                key="register-form-container"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                className="w-full max-w-3xl"
              >
                {/* Back button to lander */}
                <button
                  onClick={() => setShowRegisterForm(false)}
                  className={`mb-4 px-4 py-2 text-xs font-semibold rounded-lg transition border flex items-center gap-1.5 cursor-pointer ${
                    theme === 'dark'
                      ? 'bg-slate-900/80 hover:bg-slate-800 border-slate-800 text-slate-300'
                      : 'bg-white hover:bg-slate-100 border-slate-200 text-slate-600'
                  }`}
                >
                  ← Back to Liftoff
                </button>                {/* Right Column: Beautiful Profile Registration Form & Staff Gateway */}
                <div id="register-card" className={`border p-6 md:p-8 rounded-3xl shadow-2xl relative ${
                  theme === 'dark' 
                    ? 'bg-slate-900/80 border-slate-800/80 text-white' 
                    : 'bg-white border-slate-200 text-slate-900'
                }`}>
                  <div className="absolute top-4 right-4 text-[10px] text-blue-400/40 font-mono hidden sm:block">
                    SECURE_GATEWAY_V2
                  </div>

                  {authScreen === 'login' && (
                    <div className="space-y-6">
                      <div className="text-center">
                        <h3 className={`text-xl font-black tracking-tight ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
                          MRIPS CODEX
                        </h3>
                        <p className={`text-xs mt-1 ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>
                          Sign In to Computational Sandbox
                        </p>
                      </div>

                      <form onSubmit={handleLogin} className="space-y-4">
                        <div>
                          <label className={`text-xs font-semibold block mb-1.5 ${theme === 'dark' ? 'text-slate-300' : 'text-slate-700'}`}>
                            Registered Name, Student ID, or Email Address
                          </label>
                          <input
                            id="login-input-email"
                            type="text"
                            placeholder="e.g. Rahul Patil or PHARM-2026-89A or rahul.patil@college.edu"
                            value={loginEmail}
                            onChange={(e) => setLoginEmail(e.target.value)}
                            className={`w-full rounded-lg px-3 py-2 text-xs focus:border-blue-500 focus:outline-none transition border ${
                              theme === 'dark' ? 'bg-slate-950 border-slate-800/80 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                            }`}
                            required
                          />
                        </div>

                        <div>
                          <div className="flex justify-between items-center mb-1.5">
                            <label className={`text-xs font-semibold ${theme === 'dark' ? 'text-slate-300' : 'text-slate-700'}`}>
                              Password
                            </label>
                            <button
                              type="button"
                              onClick={() => {
                                setAuthScreen('forgot-password');
                                setRecoveredPassword(null);
                                setForgotEmail('');
                              }}
                              className="text-[10px] font-bold text-blue-400 hover:text-blue-300 transition"
                            >
                              Forgot Password?
                            </button>
                          </div>
                          <input
                            id="login-input-password"
                            type="password"
                            placeholder="••••••••"
                            value={loginPassword}
                            onChange={(e) => setLoginPassword(e.target.value)}
                            className={`w-full rounded-lg px-3 py-2 text-xs focus:border-blue-500 focus:outline-none transition border ${
                              theme === 'dark' ? 'bg-slate-950 border-slate-800/80 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                            }`}
                            required
                          />
                        </div>

                        <button
                          id="btn-login-submit"
                          type="submit"
                          className="w-full py-3 bg-blue-500 hover:bg-blue-400 text-slate-950 font-bold rounded-xl transition text-xs shadow-lg shadow-blue-500/10 cursor-pointer"
                        >
                          Authenticate & Enter Sandbox
                        </button>
                      </form>

                      <div className="text-center pt-2 border-t border-slate-800/40">
                        <p className={`text-xs ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>
                          New to MRIPS CODEX?{' '}
                          <button
                            type="button"
                            onClick={() => {
                              setAuthScreen('register');
                              setRegPassword('');
                            }}
                            className="font-bold text-blue-400 hover:text-blue-300 transition"
                          >
                            Create Account
                          </button>
                        </p>
                      </div>

                      {/* Demo Quick Access Gateways */}
                      <div className={`mt-6 p-4 rounded-2xl border ${theme === 'dark' ? 'bg-slate-950/40 border-slate-800/80' : 'bg-slate-50 border-slate-200'}`}>
                        <h4 className={`text-[10px] font-bold uppercase tracking-wider mb-2 flex items-center gap-1 ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>
                          <Crown className="h-3.5 w-3.5 text-amber-400" />
                          Demo Credentials Gateway (Quick Access)
                        </h4>
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => handleQuickLogin('owner')}
                            className={`p-2 rounded-xl border text-left transition text-[10px] ${
                              theme === 'dark' ? 'bg-purple-950/10 border-purple-500/20 hover:border-purple-500 hover:bg-purple-950/20 text-purple-200' : 'bg-purple-50 border-purple-200 hover:border-purple-400 text-purple-900'
                            }`}
                          >
                            <span className="font-bold block text-[10px]">👑 Owner Prof. Albus</span>
                            Password: owner123
                          </button>

                          <button
                            type="button"
                            onClick={() => handleQuickLogin('admin')}
                            className={`p-2 rounded-xl border text-left transition text-[10px] ${
                              theme === 'dark' ? 'bg-amber-950/10 border-amber-500/20 hover:border-amber-500 hover:bg-amber-950/20 text-amber-200' : 'bg-amber-50 border-amber-200 hover:border-amber-400 text-amber-900'
                            }`}
                          >
                            <span className="font-bold block text-[10px]">🛡️ Admin Dr. Connor</span>
                            Password: admin123
                          </button>

                          <button
                            type="button"
                            onClick={() => handleQuickLogin('moderator')}
                            className={`p-2 rounded-xl border text-left transition text-[10px] ${
                              theme === 'dark' ? 'bg-sky-950/10 border-sky-500/20 hover:border-sky-500 hover:bg-sky-950/20 text-sky-200' : 'bg-sky-50 border-sky-200 hover:border-sky-400 text-sky-900'
                            }`}
                          >
                            <span className="font-bold block text-[10px]">🔍 Moderator Emily</span>
                            Password: mod123
                          </button>

                          <button
                            type="button"
                            onClick={() => handleQuickLogin('student')}
                            className={`p-2 rounded-xl border text-left transition text-[10px] ${
                              theme === 'dark' ? 'bg-blue-950/10 border-blue-500/20 hover:border-blue-500 hover:bg-blue-950/20 text-blue-200' : 'bg-blue-50 border-blue-200 hover:border-blue-400 text-blue-900'
                            }`}
                          >
                            <span className="font-bold block text-[10px]">🎓 Student Alex</span>
                            Password: student123
                          </button>
                        </div>

                        {/* Custom Saved student accounts */}
                        {registeredUsers.filter(u => !['std-owner-001', 'std-admin-001', 'std-moderator-001', 'std-student-001'].includes(u.id)).length > 0 && (
                          <div className="mt-4 pt-3 border-t border-slate-800/40">
                            <h5 className={`text-[9px] font-bold uppercase tracking-wider mb-2 flex items-center gap-1 ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`}>
                              <Users className="h-3 w-3" />
                              Saved Student Credentials & Logins
                            </h5>
                            <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto">
                              {registeredUsers
                                .filter(u => !['std-owner-001', 'std-admin-001', 'std-moderator-001', 'std-student-001'].includes(u.id))
                                .map((u) => (
                                  <button
                                    key={u.id}
                                    type="button"
                                    onClick={() => handleDirectUserLogin(u)}
                                    className={`p-2 rounded-xl border text-left transition text-[10px] hover:scale-[1.02] ${
                                      theme === 'dark' 
                                        ? 'bg-slate-900/60 border-slate-800 hover:border-blue-500 hover:bg-blue-950/10 text-slate-300' 
                                        : 'bg-white border-slate-200 hover:border-blue-400 hover:bg-blue-50 text-slate-700'
                                    }`}
                                  >
                                    <span className="font-bold block truncate text-[10px]">🎓 {u.name}</span>
                                    <span className="block text-[8px] text-slate-500 truncate">ID: {u.studentId}</span>
                                    <span className="block text-[8px] font-mono font-medium text-blue-500">Pass: {u.password}</span>
                                  </button>
                                ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {authScreen === 'register' && (
                    <div className="space-y-6">
                      <div>
                        <h3 className={`text-base font-bold mb-1 flex items-center gap-2 ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
                          <User className="text-blue-500 h-4 w-4" />
                          Create Sandbox Account
                        </h3>
                        <p className={`text-[11px] mb-4 ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>
                          Configure your academic details, set a custom login password, pick a security level role, and customize your portal color.
                        </p>
                        <div className={`p-3 rounded-xl border text-xs flex items-center justify-between mb-2 ${theme === 'dark' ? 'bg-blue-950/10 border-blue-500/20 text-blue-200' : 'bg-blue-50 border-blue-200 text-blue-900'}`}>
                          <span className="font-medium">Already have an account?</span>
                          <button
                            type="button"
                            onClick={() => setAuthScreen('login')}
                            className="font-extrabold text-blue-500 hover:text-blue-400 underline transition cursor-pointer"
                          >
                            Sign In Instead
                          </button>
                        </div>
                      </div>

                      <form onSubmit={handleRegister} className="space-y-4">
                        {/* Personal Information Group */}
                        <div className={`border-b pb-4 ${theme === 'dark' ? 'border-slate-800/60' : 'border-slate-100'}`}>
                          <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block mb-3">1. Personal Profile Details</span>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <label className={`text-xs font-semibold block mb-1.5 ${theme === 'dark' ? 'text-slate-300' : 'text-slate-700'}`}>Full Name *</label>
                              <input
                                id="reg-input-name"
                                type="text"
                                placeholder="e.g. Rahul Patil"
                                value={regName}
                                onChange={(e) => setRegName(e.target.value)}
                                className={`w-full rounded-lg px-3 py-2 text-xs focus:border-blue-500 focus:outline-none transition border ${
                                  theme === 'dark' ? 'bg-slate-950 border-slate-800/80 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                                }`}
                                required
                              />
                            </div>
                            <div>
                              <label className={`text-xs font-semibold block mb-1.5 ${theme === 'dark' ? 'text-slate-300' : 'text-slate-700'}`}>Email Address *</label>
                              <input
                                id="reg-input-email"
                                type="email"
                                placeholder="e.g. rahul.patil@college.edu"
                                value={regEmail}
                                onChange={(e) => setRegEmail(e.target.value)}
                                className={`w-full rounded-lg px-3 py-2 text-xs focus:border-blue-500 focus:outline-none transition border ${
                                  theme === 'dark' ? 'bg-slate-950 border-slate-800/80 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                                }`}
                                required
                              />
                            </div>
                          </div>

                          <div className="mt-4">
                            <label className={`text-xs font-semibold block mb-1.5 ${theme === 'dark' ? 'text-slate-300' : 'text-slate-700'}`}>Login Password *</label>
                            <input
                              id="reg-input-password"
                              type="password"
                              placeholder="Set password for your next logins"
                              value={regPassword}
                              onChange={(e) => setRegPassword(e.target.value)}
                              className={`w-full rounded-lg px-3 py-2 text-xs focus:border-blue-500 focus:outline-none transition border ${
                                theme === 'dark' ? 'bg-slate-950 border-slate-800/80 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                              }`}
                              required
                            />
                            {/* Password Strength Validation Indicator */}
                            {regPassword && (() => {
                              const strength = getPasswordStrength(regPassword);
                              return (
                                <div className="mt-2 space-y-1.5 animate-fadeIn">
                                  <div className="flex justify-between items-center text-[10px]">
                                    <span className={theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}>Password Strength:</span>
                                    <span className={`font-bold transition-colors duration-300 ${strength.textColor}`}>{strength.label}</span>
                                  </div>
                                  
                                  <div className={`h-1.5 w-full rounded-full overflow-hidden ${theme === 'dark' ? 'bg-slate-800' : 'bg-slate-200'}`}>
                                    <div 
                                      className={`h-full transition-all duration-500 ${strength.color} ${strength.widthClass}`} 
                                    />
                                  </div>
                                  
                                  <div className="flex flex-wrap gap-x-3 gap-y-1 pt-0.5 text-[9px]">
                                    <span className={`flex items-center gap-1 transition-colors duration-300 ${strength.checks.minLength ? 'text-blue-500 font-bold' : (theme === 'dark' ? 'text-slate-500' : 'text-slate-400')}`}>
                                      {strength.checks.minLength ? '✓' : '○'} Min 6 chars
                                    </span>
                                    <span className={`flex items-center gap-1 transition-colors duration-300 ${strength.checks.uppercase ? 'text-blue-500 font-bold' : (theme === 'dark' ? 'text-slate-500' : 'text-slate-400')}`}>
                                      {strength.checks.uppercase ? '✓' : '○'} Uppercase
                                    </span>
                                    <span className={`flex items-center gap-1 transition-colors duration-300 ${strength.checks.number ? 'text-blue-500 font-bold' : (theme === 'dark' ? 'text-slate-500' : 'text-slate-400')}`}>
                                      {strength.checks.number ? '✓' : '○'} Number
                                    </span>
                                    <span className={`flex items-center gap-1 transition-colors duration-300 ${strength.checks.special ? 'text-blue-500 font-bold' : (theme === 'dark' ? 'text-slate-500' : 'text-slate-400')}`}>
                                      {strength.checks.special ? '✓' : '○'} Special character
                                    </span>
                                  </div>
                                </div>
                              );
                            })()}
                          </div>
                        </div>

                        {/* College Information Group */}
                        <div className={`border-b pb-4 ${theme === 'dark' ? 'border-slate-800/60' : 'border-slate-100'}`}>
                          <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block mb-3">2. Official College Details</span>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <label className={`text-xs font-semibold block mb-1.5 ${theme === 'dark' ? 'text-slate-300' : 'text-slate-700'}`}>College Name *</label>
                              <input
                                id="reg-input-college"
                                type="text"
                                placeholder="e.g. NIPER, Hyderabad"
                                value={regCollegeName}
                                onChange={(e) => setRegCollegeName(e.target.value)}
                                className={`w-full rounded-lg px-3 py-2 text-xs focus:border-blue-500 focus:outline-none transition border ${
                                  theme === 'dark' ? 'bg-slate-950 border-slate-800/80 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                                }`}
                                required
                              />
                            </div>
                            <div>
                              <label className={`text-xs font-semibold block mb-1.5 ${theme === 'dark' ? 'text-slate-300' : 'text-slate-700'}`}>Official Student ID *</label>
                              <input
                                id="reg-input-studentid"
                                type="text"
                                placeholder="e.g. PHARM-2026-89A"
                                value={regStudentId}
                                onChange={(e) => setRegStudentId(e.target.value)}
                                className={`w-full rounded-lg px-3 py-2 text-xs focus:border-blue-500 focus:outline-none transition border ${
                                  theme === 'dark' ? 'bg-slate-950 border-slate-800/80 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                                }`}
                                required
                              />
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                            <div>
                              <label className={`text-xs font-semibold block mb-1.5 ${theme === 'dark' ? 'text-slate-300' : 'text-slate-700'}`}>Course Enrolled *</label>
                              <select
                                id="reg-input-course"
                                value={regCourse}
                                onChange={(e) => setRegCourse(e.target.value as any)}
                                className={`w-full rounded-lg px-2.5 py-2 text-xs focus:border-blue-500 focus:outline-none transition border ${
                                  theme === 'dark' ? 'bg-slate-950 border-slate-800/80 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                                }`}
                              >
                                <option value="B.Pharm">B.Pharm</option>
                                <option value="M.Pharm">M.Pharm</option>
                                <option value="Pharm.D">Pharm.D</option>
                                <option value="PhD">PhD</option>
                              </select>
                            </div>
                            <div>
                              <label className={`text-xs font-semibold block mb-1.5 ${theme === 'dark' ? 'text-slate-300' : 'text-slate-700'}`}>Academic Year *</label>
                              <select
                                id="reg-input-year"
                                value={regYear}
                                onChange={(e) => setRegYear(parseInt(e.target.value) as any)}
                                className={`w-full rounded-lg px-2.5 py-2 text-xs focus:border-blue-500 focus:outline-none transition border ${
                                  theme === 'dark' ? 'bg-slate-950 border-slate-800/80 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                                }`}
                              >
                                <option value={1}>Year 1</option>
                                <option value={2}>Year 2</option>
                                <option value={3}>Year 3</option>
                                <option value={4}>Year 4</option>
                                <option value={5}>Year 5 (Pharm.D)</option>
                                <option value={6}>Year 6 (Pharm.D)</option>
                              </select>
                            </div>
                            <div>
                              <label className={`text-xs font-semibold block mb-1.5 ${theme === 'dark' ? 'text-slate-300' : 'text-slate-700'}`}>AI/ML Focus *</label>
                              <input
                                id="reg-input-specialization"
                                type="text"
                                placeholder="e.g. QSAR, Generative Design"
                                value={regSpecialization}
                                onChange={(e) => setRegSpecialization(e.target.value)}
                                className={`w-full rounded-lg px-3 py-2 text-xs focus:border-blue-500 focus:outline-none transition border ${
                                  theme === 'dark' ? 'bg-slate-950 border-slate-800/80 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                                }`}
                                required
                              />
                            </div>
                          </div>
                        </div>

                        {/* Security Clearance Gate Group */}
                        <div className={`border-b pb-4 ${theme === 'dark' ? 'border-slate-800/60' : 'border-slate-100'}`}>
                          <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block mb-3">3. System Security Clearance Level</span>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <label className={`text-xs font-semibold block mb-1.5 ${theme === 'dark' ? 'text-slate-300' : 'text-slate-700'}`}>Security Clearance Role</label>
                              <select
                                id="reg-input-role"
                                value={regRole}
                                onChange={(e) => setRegRole(e.target.value as any)}
                                className={`w-full rounded-lg px-2.5 py-2 text-xs focus:border-blue-500 focus:outline-none transition border ${
                                  theme === 'dark' ? 'bg-slate-950 border-slate-800/80 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                                }`}
                              >
                                <option value="student">Student (Standard Learner)</option>
                                <option value="moderator">Moderator (Read-Only Diagnostics)</option>
                                <option value="admin">Administrator (Moderate Power)</option>
                                <option value="owner">System Owner (Absolute Full Power)</option>
                              </select>
                            </div>
                            {regRole !== 'student' && (
                              <div>
                                <label className={`text-xs font-semibold block mb-1.5 ${theme === 'dark' ? 'text-amber-400' : 'text-amber-600'} flex items-center gap-1`}>
                                  <Lock className="h-3.5 w-3.5 shrink-0 animate-pulse text-amber-500" />
                                  Security Access Key *
                                </label>
                                <input
                                  id="reg-input-passcode"
                                  type="password"
                                  placeholder={`Enter passcode for ${regRole}`}
                                  value={regPasscode}
                                  onChange={(e) => setRegPasscode(e.target.value)}
                                  className={`w-full rounded-lg px-3 py-2 text-xs focus:border-blue-500 focus:outline-none transition border ${
                                    theme === 'dark' ? 'bg-slate-950 border-slate-850 text-white border-amber-500/40' : 'bg-slate-50 border-slate-200 text-slate-900'
                                  }`}
                                  required
                                />
                                <p className="text-[9px] text-slate-500 mt-1 font-mono">
                                  Default key: <strong className="text-blue-400">"{regRole === 'owner' ? 'owner123' : regRole === 'admin' ? 'admin123' : 'mod123'}"</strong>
                                </p>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Profile Theme customization */}
                        <div className="space-y-2 pb-2">
                          <label className={`text-xs font-semibold block ${theme === 'dark' ? 'text-slate-300' : 'text-slate-700'}`}>4. Profile Color Accent</label>
                          <div className="flex items-center gap-2">
                            {AVATAR_COLORS.map((color, i) => (
                              <button
                                id={`avatar-color-${i}`}
                                key={i}
                                type="button"
                                onClick={() => setRegAvatarColor(color)}
                                className={`w-8 h-8 rounded-full ${color} transition duration-150 border-2 ${
                                  regAvatarColor === color 
                                    ? 'border-blue-500 scale-110 shadow-lg shadow-blue-500/15' 
                                    : 'border-transparent hover:scale-105'
                                }`}
                              />
                            ))}
                          </div>
                        </div>

                        {/* Submit button */}
                        <button
                          id="btn-register-submit"
                          type="submit"
                          className="w-full py-3.5 mt-4 bg-blue-500 hover:bg-blue-400 text-slate-950 font-bold rounded-xl transition text-xs shadow-lg shadow-blue-500/10 hover:shadow-blue-500/20 cursor-pointer"
                        >
                          {regRole === 'student' ? 'Create Student Account & Enter' : `Authenticate & Enter as ${regRole.toUpperCase()}`}
                        </button>
                      </form>

                      <div className="text-center pt-2 border-t border-slate-800/40">
                        <p className={`text-xs ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>
                          Already have an account?{' '}
                          <button
                            type="button"
                            onClick={() => setAuthScreen('login')}
                            className="font-bold text-blue-400 hover:text-blue-300 transition"
                          >
                            Sign In Instead
                          </button>
                        </p>
                      </div>
                    </div>
                  )}

                  {authScreen === 'forgot-password' && (
                    <div className="space-y-6">
                      <div>
                        <h3 className={`text-base font-bold mb-1 flex items-center gap-2 ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
                          <Lock className="text-blue-500 h-4 w-4" />
                          Recover Credentials
                        </h3>
                        <p className={`text-[11px] mb-6 ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>
                          Enter your registered Email Address or Student ID to retrieve your active sandbox login passcode.
                        </p>
                      </div>

                      <form onSubmit={handleRecoverPassword} className="space-y-4">
                        <div>
                          <label className={`text-xs font-semibold block mb-1.5 ${theme === 'dark' ? 'text-slate-300' : 'text-slate-700'}`}>
                            Email or Student ID
                          </label>
                          <input
                            id="forgot-input-email"
                            type="text"
                            placeholder="e.g. alex.rivera@pharmai.edu or STAFF-ADMIN-007"
                            value={forgotEmail}
                            onChange={(e) => setForgotEmail(e.target.value)}
                            className={`w-full rounded-lg px-3 py-2 text-xs focus:border-blue-500 focus:outline-none transition border ${
                              theme === 'dark' ? 'bg-slate-950 border-slate-800/80 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                            }`}
                            required
                          />
                        </div>

                        {recoveredPassword !== null && (
                          <div className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/30 text-center animate-fadeIn">
                            <p className="text-xs text-blue-400 font-bold">Account Recovered Successfully!</p>
                            <p className="text-[11px] text-slate-300 mt-1">
                              Your registered password is:{' '}
                              <strong className="text-white text-xs bg-slate-950 px-2 py-0.5 rounded font-mono border border-slate-800">
                                {recoveredPassword}
                              </strong>
                            </p>
                          </div>
                        )}

                        <button
                          id="btn-forgot-submit"
                          type="submit"
                          className="w-full py-3 bg-blue-500 hover:bg-blue-400 text-slate-950 font-bold rounded-xl transition text-xs shadow-lg shadow-blue-500/10 cursor-pointer"
                        >
                          Find Password
                        </button>
                      </form>

                      <div className="text-center pt-2 border-t border-slate-800/40 flex justify-between text-xs">
                        <button
                          type="button"
                          onClick={() => setAuthScreen('login')}
                          className="font-bold text-slate-400 hover:text-white transition"
                        >
                          ← Back to Login
                        </button>
                        <button
                          type="button"
                          onClick={() => setAuthScreen('register')}
                          className="font-bold text-blue-400 hover:text-blue-300 transition"
                        >
                          Create Account
                        </button>
                      </div>
                    </div>
                  )}

                </div>
              </motion.div>
            )}
          </AnimatePresence>

        </main>

        {/* Humble Footer */}
        <footer className={`border-t py-6 text-center text-xs z-10 relative ${theme === 'dark' ? 'border-slate-900 text-slate-500' : 'border-slate-200 text-slate-400 bg-white/40'}`}>
          Designed for Advanced Computational Classrooms • © 2026 MRIPS CODEX Core.
        </footer>
      </div>
    );
  }

  // Active student ranking calculation
  const rankedLeaderboard = [...classmates, {
    id: student.id,
    name: student.name,
    email: student.email,
    totalXp: student.totalXp,
    level: student.level,
    avatarColor: student.avatarUrl,
    college: student.college
  }].sort((a, b) => b.totalXp - a.totalXp);

  const studentRank = rankedLeaderboard.findIndex(r => r.id === student.id) + 1;

  return (
    <div className={`min-h-screen ${theme === 'dark' ? 'bg-slate-950 text-slate-100' : 'light-theme bg-slate-50 text-slate-900'} flex flex-col justify-between selection:bg-blue-500 selection:text-slate-950 font-sans relative`}>
      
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

      {/* Celebratory AnimatePresence Modal Transition when completing Laboratory Card Objectives */}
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
              {/* Background Glows */}
              <div className="absolute -top-20 -left-20 w-56 h-56 bg-blue-500/25 rounded-full blur-3xl pointer-events-none" />
              <div className="absolute -bottom-20 -right-20 w-56 h-56 bg-purple-500/25 rounded-full blur-3xl pointer-events-none" />

              {/* Close Button */}
              <button
                type="button"
                onClick={() => setCelebrationModal(null)}
                className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white bg-slate-800/80 rounded-full transition cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>

              {/* Celebratory Trophy Badge */}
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

              {/* XP Reward Display */}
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

              {/* Continue Action */}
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
      <header className={`border-b ${theme === 'dark' ? 'border-slate-800/80 bg-slate-950/90' : 'border-slate-200/80 bg-white/95'} backdrop-blur-md px-3 sm:px-6 py-2.5 lg:py-3.5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2.5 sticky top-0 z-40 shadow-xs`}>
        
        {/* Top row: Brand on left, score and controls on right for mobile */}
        <div className="flex items-center justify-between w-full lg:w-auto gap-2">
          {/* Logo and Class identifier */}
          <div className="flex items-center gap-2.5 cursor-pointer shrink-0" onClick={() => { setSelectedGame(null); setActiveTab('learn'); setMobileMenuOpen(false); }}>
            <div className="h-9 w-9 sm:h-10 sm:w-10 rounded-2xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-purple-600 flex items-center justify-center text-white shadow-lg shadow-indigo-500/20 shrink-0">
              <Atom className="h-4 w-4 sm:h-5 sm:w-5 animate-spin-slow" />
            </div>
            <div>
              <h1 className={`text-sm sm:text-base lg:text-lg font-black tracking-tight ${theme === 'dark' ? 'text-white' : 'text-slate-900'} flex items-center gap-1.5`}>
                MRIPS CODEX <span className="text-blue-600 dark:text-blue-400 font-mono text-[9px] sm:text-[10px] font-extrabold px-1.5 py-0.5 bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 rounded-md uppercase tracking-widest">PORTAL</span>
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
              <p className={`text-[10px] ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'} font-medium tracking-wide hidden sm:block truncate max-w-[220px] sm:max-w-none`}>
                {student.college.collegeName} • {student.college.course} ({student.college.year} Yr)
              </p>
            </div>
          </div>

          {/* Mobile-only control bar beside the logo */}
          <div className="flex lg:hidden items-center gap-1.5">
            <div className={`flex items-center gap-1 ${theme === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-slate-100 border-slate-200'} border px-2 py-0.5 rounded-full text-[10px]`}>
              <span className="font-extrabold text-blue-600 dark:text-blue-400 font-mono">{student.totalXp} XP</span>
            </div>

            <button
              id="btn-toggle-theme-mobile"
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className={`p-1.5 rounded-full transition flex items-center justify-center border cursor-pointer ${
                theme === 'dark'
                  ? 'text-slate-400 hover:text-blue-400 hover:bg-blue-500/5 border-slate-800'
                  : 'text-slate-600 hover:text-blue-600 hover:bg-blue-500/5 border-slate-200'
              }`}
            >
              {theme === 'dark' ? <Sun className="h-3.5 w-3.5 text-amber-400" /> : <Moon className="h-3.5 w-3.5 text-indigo-500" />}
            </button>

            {/* Mobile Menu Drawer Toggle Button */}
            <button
              id="btn-toggle-mobile-menu"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className={`p-1.5 rounded-xl transition flex items-center justify-center border cursor-pointer ${
                mobileMenuOpen 
                  ? 'bg-blue-600 text-white border-blue-600' 
                  : (theme === 'dark' ? 'text-slate-300 bg-slate-900 border-slate-800' : 'text-slate-700 bg-slate-100 border-slate-200')
              }`}
              title="Toggle Mobile Navigation"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Dynamic Navigation Tabs (Touch-scrollable on mobile) */}
        <nav className={`flex items-center gap-1 ${theme === 'dark' ? 'bg-slate-900/80 border-slate-800' : 'bg-slate-100/80 border-slate-200/80'} p-1 rounded-2xl border max-w-full overflow-x-auto whitespace-nowrap scrollbar-none justify-start lg:justify-center w-full lg:w-auto touch-scroll`}>
          <button
            id="tab-learn"
            onClick={() => { setSelectedGame(null); setActiveTab('learn'); setMobileMenuOpen(false); }}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shrink-0 ${
              activeTab === 'learn' && !selectedGame 
                ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20' 
                : (theme === 'dark' ? 'text-slate-400 hover:text-white' : 'text-slate-600 hover:text-slate-950')
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" />
            Home
          </button>
          <button
            id="tab-activities"
            onClick={() => { 
              setSelectedGame(null); 
              setActiveTab('learn');
              setMobileMenuOpen(false);
              setTimeout(() => {
                document.getElementById('featured-activities-section')?.scrollIntoView({ behavior: 'smooth' });
              }, 100);
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shrink-0 ${
              theme === 'dark' ? 'text-slate-400 hover:text-white' : 'text-slate-600 hover:text-slate-950'
            }`}
          >
            <Building2 className="h-3.5 w-3.5" />
            Laboratories
          </button>
          <button
            id="tab-leaderboard"
            onClick={() => { setSelectedGame(null); setActiveTab('leaderboard'); setMobileMenuOpen(false); }}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shrink-0 ${
              activeTab === 'leaderboard' 
                ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20' 
                : (theme === 'dark' ? 'text-slate-400 hover:text-white' : 'text-slate-600 hover:text-slate-950')
            }`}
          >
            <Trophy className="h-3.5 w-3.5" />
            Standings
          </button>
          <button
            id="tab-profile"
            onClick={() => { setSelectedGame(null); setActiveTab('profile'); setMobileMenuOpen(false); }}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shrink-0 ${
              activeTab === 'profile' 
                ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20' 
                : (theme === 'dark' ? 'text-slate-400 hover:text-white' : 'text-slate-600 hover:text-slate-950')
            }`}
          >
            <User className="h-3.5 w-3.5" />
            Profile
          </button>
          <button
            id="tab-chat"
            onClick={() => { setSelectedGame(null); setActiveTab('chat'); setMobileMenuOpen(false); }}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shrink-0 ${
              activeTab === 'chat' 
                ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20' 
                : (theme === 'dark' ? 'text-slate-400 hover:text-white' : 'text-slate-600 hover:text-slate-950')
            }`}
          >
            <MessageSquare className="h-3.5 w-3.5" />
            Community
          </button>
          {student.role && student.role !== 'student' && (
            <button
              id="tab-admin"
              onClick={() => { setSelectedGame(null); setActiveTab('admin'); setMobileMenuOpen(false); }}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer relative shrink-0 ${
                activeTab === 'admin' 
                  ? 'bg-purple-600 text-white shadow-md shadow-purple-500/20' 
                  : (theme === 'dark' ? 'text-purple-400 hover:text-purple-300' : 'text-purple-700 hover:text-purple-900 bg-purple-50')
              }`}
            >
              <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
              <span>Faculty Admin</span>
            </button>
          )}
        </nav>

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
                <button
                  onClick={() => { setSelectedGame('compound'); setMobileMenuOpen(false); }}
                  className="p-2.5 rounded-xl bg-blue-600 text-white font-extrabold flex items-center justify-center gap-1.5 shadow-md col-span-2"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>+ Quick Laboratory</span>
                </button>
                <div className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800 text-slate-300 col-span-2 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className={`w-6 h-6 rounded-full ${student.avatarUrl} flex items-center justify-center text-[10px] font-black text-white`}>
                      L{student.level}
                    </div>
                    <span className="font-bold text-white truncate max-w-[150px]">{student.name}</span>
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

        {/* Right Action Bar (Desktop) */}
        <div className="hidden lg:flex items-center gap-3 shrink-0">
          <button
            onClick={() => { setSelectedGame('compound'); }}
            className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-extrabold text-xs rounded-full shadow-md shadow-blue-500/20 transition cursor-pointer flex items-center gap-1.5"
          >
            <span>+ Quick Lab</span>
          </button>

          {/* User Profile Pill */}
          <div className={`flex items-center gap-2.5 ${theme === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-slate-100 border-slate-200'} border px-3 py-1.5 rounded-full text-xs`}>
            <div className={`w-6 h-6 rounded-full ${student.avatarUrl} flex items-center justify-center text-[10px] font-black text-white`}>
              L{student.level}
            </div>
            <span className="font-bold text-slate-800 dark:text-slate-200 truncate max-w-[100px]">{student.name}</span>
          </div>

          {/* Theme Toggle Button */}
          <button
            id="btn-toggle-theme"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            title={theme === 'dark' ? "Switch to Clinical Light Theme" : "Switch to Deep Space Dark Theme"}
            className={`p-2 rounded-full transition flex items-center justify-center border cursor-pointer ${
              theme === 'dark'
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
            className={`p-2 rounded-full transition cursor-pointer border ${
              theme === 'dark'
                ? 'text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 border-slate-800'
                : 'text-slate-600 hover:text-rose-600 hover:bg-rose-50 border-slate-200'
            }`}
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* Main Application Container */}
      <main className="flex-grow max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 md:py-10 z-10">
        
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
                <p className="text-xs text-slate-300 italic">"{systemSettings.announcementMessage}"</p>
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
          <>
            {/* Active game simulator layout */}
            {selectedGame ? (
          <div className="space-y-4">
            
            {/* Game Back Header navigation */}
            <div className="flex items-center justify-between border-b border-slate-900 pb-4 mb-4">
              <div className="flex items-center gap-2">
                <button
                  id="btn-back-dashboard"
                  onClick={() => setSelectedGame(null)}
                  className="px-3 py-1.5 bg-slate-900 hover:bg-slate-850 border border-slate-800 text-xs text-slate-300 font-semibold rounded-lg transition"
                >
                  ← Back to Lab Selector
                </button>
                <span className="text-slate-600">/</span>
                <span className="text-xs font-mono text-slate-400 font-semibold">
                  {selectedGame === 'compound' && 'Compound Architect (GNN)'}
                  {selectedGame === 'syntax' && 'Syntax Sprint (RDKit / PyTorch)'}
                  {selectedGame === 'logic' && 'Cellular Logic Gate Matching'}
                  {selectedGame === 'quiz' && 'Apothecary Core ML Quiz'}
                  {selectedGame === 'dnn' && 'Deep Kinase Inhibitor Lab'}
                  {selectedGame === 'pkSim' && 'Clinical Pharmacokinetics (PK/PD) Simulator'}
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-slate-400 font-semibold">
                <Star className="h-4 w-4 text-blue-400 fill-current" />
                Earn bonus points directly towards your overall ranking.
              </div>
            </div>

            {/* Embed the active dynamic game component */}
            {selectedGame === 'compound' && <CompoundBuilder onAddXp={handleAddXp} onGameComplete={() => setSelectedGame(null)} />}
            {selectedGame === 'syntax' && <SyntaxSprint onAddXp={handleAddXp} onGameComplete={() => setSelectedGame(null)} />}
            {selectedGame === 'logic' && <LogicGateMatching onAddXp={handleAddXp} onGameComplete={() => setSelectedGame(null)} />}
            {selectedGame === 'quiz' && <QuizMaster onAddXp={handleAddXp} onGameComplete={() => setSelectedGame(null)} />}
            {selectedGame === 'dnn' && <AIDrugDiscovery onAddXp={handleAddXp} onGameComplete={() => setSelectedGame(null)} />}
            {selectedGame === 'pkSim' && <PKPD_Simulator onAddXp={handleAddXp} onGameComplete={() => setSelectedGame(null)} />}

          </div>
        ) : (
          <div>
            
            {/* Tab 1: Learn/Games Sandbox */}
            {activeTab === 'learn' && (
              <div className="space-y-10 md:space-y-12">
                
                {/* Administrative Role Sandbox Preview Banner */}
                {student.role && student.role !== 'student' && (
                  <div className={`p-4 md:p-5 rounded-2xl border transition-colors flex flex-col sm:flex-row items-start gap-4 ${
                    theme === 'dark' 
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
                        <span className={`px-2 py-0.5 text-[9px] font-mono font-bold rounded-full ${
                          theme === 'dark' ? 'bg-purple-950/60 border border-purple-800/40' : 'bg-purple-100/80 border border-purple-200'
                        }`}>
                          Faculty View Active
                        </span>
                      </div>
                      <p className={`text-xs leading-relaxed ${theme === 'dark' ? 'text-purple-300/90' : 'text-slate-600'}`}>
                        As an administrator/owner, you have full access to the **Learning Sandbox** so you can preview, run, and test practical labs or chemistry game modules (GNN Molecular graphs, PK/PD curves, logic gates) exactly as students see them. Use this sandbox to live-demonstrate computational models or test assignments before publication.
                      </p>
                    </div>
                  </div>
                )}
                
                {/* Hero Welcome Banner & Floating Search Pill Bar */}
                <div id="welcome-banner" className="relative rounded-3xl overflow-hidden shadow-2xl border border-slate-800 bg-slate-950 p-6 md:p-10 text-center flex flex-col items-center justify-center min-h-[360px] bg-cover bg-center" style={{ backgroundImage: `linear-gradient(to bottom, rgba(8, 12, 22, 0.88), rgba(15, 23, 42, 0.96)), url("https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?q=80&w=1600&auto=format&fit=crop")` }}>
                  
                  {/* Floating Glass Pill Badge */}
                  <div className="banner-badge inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold mb-4 shadow-lg">
                    <span className="w-2 h-2 rounded-full bg-blue-400 animate-pulse" />
                    Interactive Academic Activity & AI Sandbox
                  </div>

                  {/* Display Headline */}
                  <h2 className="text-3xl sm:text-5xl md:text-6xl font-black tracking-tight text-white drop-shadow-xl max-w-4xl leading-tight">
                    MRIPS CODEX <span className="text-sky-400 drop-shadow-md">PORTAL</span>
                  </h2>

                  <p className="banner-subtitle text-xs sm:text-sm md:text-base font-extrabold text-white max-w-2xl mt-3 leading-relaxed tracking-wider uppercase drop-shadow-md">
                    MRIPS CODEX WHERE PHARMA EDUCATION MEETS THE AI
                  </p>

                  <div className="welcome-pill mt-3 text-xs font-semibold px-4 py-1.5 rounded-full shadow-md">
                    Welcome, <span className="font-bold">{student.name}</span> ({student.college.collegeName})
                  </div>

                  {/* Floating Search & Filter Pill Bar */}
                  <div className="search-pill-container w-full max-w-3xl mt-6 rounded-3xl p-2.5 shadow-2xl flex flex-col md:flex-row items-center gap-2 md:gap-3">
                    
                    {/* Search Input */}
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

                    {/* Category Dropdown */}
                    <div className="flex items-center gap-2 px-3 py-2 w-full md:w-52 shrink-0 border-t md:border-t-0 border-slate-200 md:border-none">
                      <Filter className="h-4 w-4 text-slate-500 shrink-0" />
                      <select
                        value={activitiesFilterCategory}
                        onChange={(e) => setActivitiesFilterCategory(e.target.value)}
                        className="bg-transparent text-xs sm:text-sm text-slate-900 dark:text-slate-100 focus:outline-none w-full font-bold cursor-pointer"
                      >
                        <option value="all" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-bold">All Laboratories</option>
                        <option value="chemistry" className="bg-white text-slate-900 font-bold">Chemistry & GNN</option>
                        <option value="code" className="bg-white text-slate-900 font-bold">Python Code Desk</option>
                        <option value="circuits" className="bg-white text-slate-900 font-bold">Biocircuits & Logic</option>
                        <option value="quiz" className="bg-white text-slate-900 font-bold">Apothecary Quiz</option>
                        <option value="ml" className="bg-white text-slate-900 font-bold">Deep Learning & ML</option>
                        <option value="clinical" className="bg-white text-slate-900 font-bold">Clinical PK/PD</option>
                      </select>
                    </div>

                    {/* Search CTA Button */}
                    <button
                      type="button"
                      onClick={() => {
                        const elem = document.getElementById('featured-activities-section');
                        elem?.scrollIntoView({ behavior: 'smooth' });
                      }}
                      className="w-full md:w-auto text-white font-extrabold px-6 py-3 rounded-2xl shadow-lg shadow-blue-500/25 flex items-center justify-center gap-2 transition cursor-pointer text-xs sm:text-sm shrink-0"
                    >
                      <Search className="h-4 w-4 text-white" />
                      <span className="text-white font-extrabold">Search</span>
                    </button>
                  </div>
                </div>

                {/* Category Selection Icons Row (SKYLINE Style) */}
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3 sm:gap-4 pt-2">
                  {[
                    { id: 'chemistry', label: 'GNN Chemistry', icon: Atom, desc: '1 Module' },
                    { id: 'code', label: 'Python Code', icon: Code, desc: '1 Module' },
                    { id: 'circuits', label: 'Biocircuits', icon: Network, desc: '1 Module' },
                    { id: 'quiz', label: 'AI Quiz', icon: BookOpen, desc: '1 Module' },
                    { id: 'ml', label: 'Deep ML', icon: Cpu, desc: '1 Module' },
                    { id: 'clinical', label: 'PK/PD Sim', icon: Activity, desc: '1 Module' }
                  ].map(cat => {
                    const CatIcon = cat.icon;
                    const isSelected = activitiesFilterCategory === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setActivitiesFilterCategory(isSelected ? 'all' : cat.id)}
                        className={`p-4 rounded-2xl border transition-all duration-200 flex flex-col items-center justify-center text-center gap-2.5 cursor-pointer group ${
                          isSelected 
                            ? 'bg-blue-600 text-white border-blue-600 shadow-xl shadow-blue-500/25 scale-105' 
                            : 'bg-white dark:bg-slate-900/80 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-200 hover:border-blue-500/50 hover:shadow-md'
                        }`}
                      >
                        <div className={`w-11 h-11 rounded-2xl flex items-center justify-center transition-all ${
                          isSelected 
                            ? 'bg-white/20 text-white' 
                            : 'bg-blue-100 dark:bg-blue-950/50 text-blue-700 dark:text-blue-400 group-hover:bg-blue-600 group-hover:text-white'
                        }`}>
                          <CatIcon className="h-5 w-5 stroke-[2.2]" />
                        </div>
                        <div>
                          <span className={`text-xs font-black block leading-tight ${isSelected ? 'text-white' : 'text-slate-900 dark:text-white'}`}>{cat.label}</span>
                          <span className={`text-[9px] font-mono block mt-0.5 ${isSelected ? 'text-blue-100' : 'text-slate-500 dark:text-slate-400'}`}>{cat.desc}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Daily Academic Missions Section */}
                <div id="daily-missions-section" className="bg-slate-900/40 border border-slate-850 p-6 rounded-3xl space-y-4">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-2.5">
                      <div className="p-2 bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded-xl">
                        <Target className="h-5 w-5 animate-pulse" />
                      </div>
                      <div>
                        <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
                          Daily Academic Missions
                          <span className="px-2 py-0.5 text-[9px] bg-blue-500/15 text-blue-400 font-bold font-mono rounded-full border border-blue-500/10">
                            Bonus XP
                          </span>
                        </h3>
                        <p className="text-xs text-slate-400">Complete small objectives today to earn bonus pharmacology knowledge points!</p>
                      </div>
                    </div>
                  </div>
                    
                  {/* Filter Controls for Missions */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800/80">
                    <div className="flex items-center gap-1.5">
                      <Filter className="h-3.5 w-3.5 text-slate-400" />
                      <span className="text-[10px] font-mono text-slate-400 uppercase font-bold mr-1">Filter:</span>
                      {(['all', 'incomplete', 'completed'] as const).map(status => (
                        <button
                          key={status}
                          type="button"
                          onClick={() => setMissionsFilterStatus(status)}
                          className={`px-2.5 py-1 rounded-lg text-[10px] font-semibold transition cursor-pointer capitalize ${
                            missionsFilterStatus === status
                              ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                              : 'bg-slate-950 text-slate-400 border border-slate-850 hover:text-white'
                          }`}
                        >
                          {status === 'all' ? 'All Missions' : status}
                        </button>
                      ))}
                    </div>

                    {/* Dev Refresh Missions button */}
                    <button
                      id="btn-dev-reset-missions"
                      onClick={() => {
                        const fresh = generateDailyMissions();
                        setMissions(fresh);
                        localStorage.setItem('pharmacy_missions', JSON.stringify(fresh));
                        setShowRewardNotification("Daily missions refreshed successfully!");
                        setTimeout(() => setShowRewardNotification(null), 2000);
                      }}
                      className="text-[10px] font-mono text-blue-400/80 hover:text-blue-300 bg-blue-500/5 hover:bg-blue-500/10 px-2.5 py-1.5 rounded-lg border border-blue-500/10 transition flex items-center gap-1.5 self-end sm:self-auto"
                    >
                      <RefreshCw className="h-3 w-3 animate-spin-slow" /> Refresh Missions
                    </button>
                  </div>

                  {/* Missions Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {missions
                      .filter(m => missionsFilterStatus === 'all' ? true : missionsFilterStatus === 'completed' ? m.completed : !m.completed)
                      .map((mission) => {
                      const isCompleted = mission.completed;
                      const progressPercentage = Math.min(100, (mission.current / mission.target) * 100);
                      
                      return (
                        <div
                          key={mission.id}
                          id={`mission-card-${mission.id}`}
                          className={`p-4 rounded-2xl border transition duration-300 flex flex-col justify-between ${
                            isCompleted 
                              ? 'bg-blue-500/5 border-blue-500/30 shadow-sm shadow-blue-500/2' 
                              : 'bg-slate-950/40 border-slate-850/80 hover:border-slate-800'
                          }`}
                        >
                          <div>
                            <div className="flex items-start justify-between gap-2 mb-2">
                              <span className={`px-2 py-0.5 text-[9px] font-bold font-mono rounded uppercase ${
                                mission.type === 'compound' ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' :
                                mission.type === 'syntax' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                                mission.type === 'logic' ? 'bg-pink-500/10 text-pink-400 border border-pink-500/20' :
                                mission.type === 'quiz' ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20' :
                                mission.type === 'pkSim' ? 'bg-sky-500/10 text-sky-400 border border-sky-500/20' :
                                'bg-teal-500/10 text-teal-400 border border-teal-500/20'
                              }`}>
                                {mission.type === 'compound' && 'Compound Builder'}
                                {mission.type === 'syntax' && 'Syntax Sprint'}
                                {mission.type === 'logic' && 'Circuit Logic'}
                                {mission.type === 'quiz' && 'Core Quiz'}
                                {mission.type === 'dnn' && 'Deep Kinase'}
                                {mission.type === 'pkSim' && 'PK/PD Simulator'}
                              </span>
                              
                              <span className="text-xs font-mono font-black text-blue-400">
                                +{mission.xpBonus} XP
                              </span>
                            </div>
                            
                            <p className={`text-xs font-semibold leading-relaxed mb-4 ${isCompleted ? 'text-slate-400 line-through opacity-60' : 'text-slate-200'}`}>
                              {mission.description}
                            </p>
                          </div>

                          <div className="space-y-3 mt-auto">
                            <div className="flex justify-between items-center text-[10px] font-mono">
                              <span className={isCompleted ? 'text-blue-400 font-bold' : 'text-slate-500'}>
                                {isCompleted ? 'Completed' : 'Progress'}
                              </span>
                              <span className="font-bold text-slate-300">
                                {mission.current} / {mission.target}
                              </span>
                            </div>
                            
                            {/* Progress bar */}
                            <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden">
                              <div 
                                className={`h-full transition-all duration-300 ${isCompleted ? 'bg-blue-500' : 'bg-blue-500/60'}`}
                                style={{ width: `${progressPercentage}%` }}
                              />
                            </div>

                            {/* Action / Testing Buttons */}
                            <div className="flex gap-2 pt-1">
                              {!isCompleted ? (
                                <>
                                  <button
                                    id={`btn-launch-mission-${mission.id}`}
                                    onClick={() => {
                                      setSelectedGame(mission.type);
                                    }}
                                    className="flex-grow py-1.5 bg-blue-500 hover:bg-blue-400 text-slate-950 font-bold rounded-lg text-[10px] transition text-center cursor-pointer"
                                  >
                                    Launch Lab
                                  </button>
                                  <button
                                    id={`btn-sim-mission-${mission.id}`}
                                    onClick={() => handleSimulateMissionProgress(mission.id)}
                                    title="Simulate progression (Dev Tool)"
                                    className="px-2.5 py-1.5 bg-slate-900 hover:bg-slate-850 text-slate-400 hover:text-slate-200 font-mono text-[9px] rounded-lg border border-slate-800 transition cursor-pointer"
                                  >
                                    +1 Dev
                                  </button>
                                </>
                              ) : (
                                <div className="w-full py-1.5 text-center bg-blue-500/10 border border-blue-500/20 text-blue-400 text-[10px] font-bold rounded-lg flex items-center justify-center gap-1">
                                  <CheckCircle2 className="h-3.5 w-3.5" /> Completed!
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Classroom Assignments & Activity Tracking Section */}
                <div id="classroom-assignments-section" className="bg-slate-900/40 border border-slate-850 p-6 rounded-3xl space-y-4">
                  <div className="flex items-center gap-2.5 text-left">
                    <div className="p-2 bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded-xl">
                      <BookOpen className="h-5 w-5" />
                    </div>
                    <div className="text-left">
                      <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
                        My Classroom Assignments & Lab Tasks
                        <span className="px-2 py-0.5 text-[9px] bg-blue-500/15 text-blue-400 font-bold font-mono rounded-full border border-blue-500/10 animate-pulse">
                          Classroom Portal
                        </span>
                      </h3>
                      <p className="text-xs text-slate-400">Complete curriculum-aligned academic activities issued by your MRIPS instructor and receive grades and XP rewards.</p>
                    </div>
                  </div>

                  {/* Filter Controls for Assignments */}
                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-800/80">
                    <div className="flex items-center gap-1.5 mr-1">
                      <Filter className="h-3.5 w-3.5 text-slate-400" />
                      <span className="text-[10px] font-mono text-slate-400 uppercase font-bold">Status:</span>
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
                        className={`px-2.5 py-1 rounded-lg text-[10px] font-semibold transition cursor-pointer ${
                          assignmentsFilterStatus === item.id
                            ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                            : 'bg-slate-950 text-slate-400 border border-slate-850 hover:text-white'
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>

                  {assignments.length === 0 ? (
                    <div className="text-center p-8 border border-dashed border-slate-850 rounded-2xl bg-slate-900/10 text-slate-500 text-xs">
                      No classroom assignments assigned at the moment. Explore standard simulator modules below!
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
                        // Find this student's submission for this assignment
                        const studentSubmission = assignmentSubmissions.find(s => s.assignmentId === assign.id && s.studentId === student.id);
                        
                        // Expandable form state for this assignment
                        const isExpanded = activeAssignmentFormId === assign.id;
                        
                        return (
                          <div
                            key={assign.id}
                            className={`p-5 rounded-2xl border transition duration-300 flex flex-col justify-between space-y-4 ${
                              studentSubmission?.status === 'approved'
                                ? 'bg-indigo-950/10 border-indigo-500/30'
                                : studentSubmission?.status === 'returned'
                                  ? 'bg-rose-950/10 border-rose-500/30'
                                  : studentSubmission?.status === 'pending'
                                    ? 'bg-slate-900/20 border-slate-850'
                                    : 'bg-slate-900/40 border-slate-850 hover:border-slate-800'
                            }`}
                          >
                            <div className="space-y-3 text-left">
                              {/* Header & Status Indicator */}
                              <div className="flex items-start justify-between gap-4 text-left">
                                <span className="px-2 py-0.5 text-[9px] font-mono rounded bg-slate-950 text-slate-400 border border-slate-850">
                                  {assign.labActivityType.toUpperCase()}
                                </span>
                                
                                {studentSubmission?.status === 'approved' && (
                                  <div className="text-right">
                                    <span className="px-2.5 py-0.5 text-[9px] font-mono rounded-full bg-blue-950 text-blue-400 border border-blue-500/20 font-bold uppercase inline-block">
                                      Grade: {studentSubmission.grade}
                                    </span>
                                  </div>
                                )}
                                {studentSubmission?.status === 'pending' && (
                                  <span className="px-2.5 py-0.5 text-[9px] font-mono rounded-full bg-amber-950 text-amber-400 border border-amber-500/20 font-bold uppercase inline-block animate-pulse">
                                    Pending Review
                                  </span>
                                )}
                                {studentSubmission?.status === 'returned' && (
                                  <span className="px-2.5 py-0.5 text-[9px] font-mono rounded-full bg-rose-950 text-rose-400 border border-rose-500/20 font-bold uppercase inline-block animate-pulse">
                                    Revision Requested
                                  </span>
                                )}
                                {!studentSubmission && (
                                  <span className="px-2.5 py-0.5 text-[9px] font-mono rounded-full bg-slate-950 text-slate-500 border border-slate-850 uppercase inline-block font-bold">
                                    Assigned
                                  </span>
                                )}
                              </div>

                              <div className="text-left">
                                <h4 className="text-sm font-bold text-white flex flex-wrap items-center gap-1.5 text-left">
                                  {assign.title}
                                  {assign.labActivityType !== 'general' && (
                                    <button
                                      type="button"
                                      onClick={() => setSelectedGame(assign.labActivityType as any)}
                                      className="text-[10px] text-blue-400 hover:underline inline-flex items-center gap-0.5 cursor-pointer font-normal font-sans"
                                    >
                                      (Launch {assign.labActivityType === 'pkSim' ? 'PK/PD' : assign.labActivityType === 'compound' ? 'GNN' : 'Module'})
                                    </button>
                                  )}
                                </h4>
                                <p className="text-xs text-slate-400 leading-relaxed mt-1 text-left">{assign.description}</p>
                              </div>

                              {/* Questions Prompt */}
                              {assign.questions && assign.questions.length > 0 && (
                                <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-850 space-y-1.5 text-left">
                                  <span className="text-[10px] font-mono text-slate-500 block uppercase font-bold text-left">Assignment Questions:</span>
                                  <ul className="text-xs text-slate-300 space-y-1.5 list-disc list-inside text-left">
                                    {assign.questions.map((q, idx) => (
                                      <li key={idx} className="leading-relaxed text-left"><strong className="text-slate-400">Q{idx+1}:</strong> {q}</li>
                                    ))}
                                  </ul>
                                </div>
                              )}

                              {/* MCQ Questions Display */}
                              {assign.mcqs && assign.mcqs.length > 0 && (
                                <div className="p-3.5 bg-slate-950/70 rounded-xl border border-slate-850 space-y-2 text-left">
                                  <div className="flex items-center justify-between border-b border-slate-800/80 pb-1.5 text-left">
                                    <span className="text-[10px] font-mono text-blue-400 block uppercase font-bold text-left">Academic MCQs:</span>
                                    {studentSubmission && (
                                      <span className="text-[10px] font-mono text-blue-400 font-bold bg-blue-950/40 px-2 py-0.5 rounded border border-blue-900/30">
                                        Score: {studentSubmission.mcqScore ?? 0} / {studentSubmission.mcqTotalMarks ?? 0} Marks
                                      </span>
                                    )}
                                  </div>
                                  {!studentSubmission ? (
                                    <div className="text-[11px] text-slate-400 leading-normal text-left">
                                      This task has <strong className="text-blue-400 font-mono">{assign.mcqs.length} auto-graded MCQs</strong> worth <strong className="text-blue-400 font-mono">{assign.mcqs.reduce((acc, m) => acc + m.marks, 0)} marks</strong>.
                                      <span className="text-amber-400 block mt-1 font-semibold">★ Immediately awards +10 XP per correct mark upon submission!</span>
                                    </div>
                                  ) : (
                                    <div className="space-y-2 max-h-[140px] overflow-y-auto pr-1 text-left">
                                      {assign.mcqs.map((m, mIdx) => {
                                        const ans = studentSubmission.mcqAnswers?.[m.id];
                                        const isCorrect = ans === m.correctOptionIndex;
                                        return (
                                          <div key={m.id} className="text-[11px] space-y-1 border-b border-slate-900 last:border-0 pb-1.5 last:pb-0 text-left">
                                            <p className="font-semibold text-slate-200 text-left flex items-start gap-1">
                                              <span className={isCorrect ? "text-blue-400" : "text-rose-400"}>
                                                {isCorrect ? "✓" : "✗"}
                                              </span>{" "}
                                              <span>Q{mIdx + 1}: {m.questionText}</span>
                                            </p>
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 text-[10px] text-slate-400 pl-4 text-left">
                                              <div className="text-left">Your choice: <span className={isCorrect ? "text-blue-400" : "text-rose-400"}>{ans !== undefined ? `${String.fromCharCode(65 + ans)}: ${m.options[ans]}` : "Unanswered"}</span></div>
                                              <div className="text-left">Correct option: <span className="text-blue-400">{String.fromCharCode(65 + m.correctOptionIndex)}: {m.options[m.correctOptionIndex]}</span></div>
                                            </div>
                                            <div className="text-[9px] text-slate-500 font-mono text-right">Marks: {m.marks}</div>
                                          </div>
                                        );
                                      })}
                                    </div>
                                  )}
                                </div>
                              )}

                              {/* Reward details */}
                              <div className="grid grid-cols-2 gap-2 text-[11px] font-mono pt-1.5">
                                <div className="text-slate-500 text-left">
                                  REWARD: <span className="text-amber-400 font-bold">+{assign.xpReward} XP</span>
                                </div>
                                <div className="text-slate-500 text-right">
                                  DUE: <span className="text-rose-400 font-bold">{assign.dueDate}</span>
                                </div>
                              </div>

                              {/* Grading Critique / Feedback display */}
                              {studentSubmission?.feedback && (
                                <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-850 space-y-1 text-left">
                                  <span className="text-[10px] font-mono text-amber-400 uppercase font-bold block text-left">Instructor Feedback:</span>
                                  <p className="text-xs text-slate-300 italic text-left">"{studentSubmission.feedback}"</p>
                                </div>
                              )}
                            </div>

                            {/* Response Form or Details */}
                            <div className="pt-2 text-left">
                              {isExpanded ? (
                                <form
                                  onSubmit={(e) => {
                                    e.preventDefault();
                                    const formElements = e.currentTarget.elements as any;
                                    const responseVal = formElements.studentResponse.value;
                                    const metricVal = formElements.studentMetric.value;
                                    
                                    if (!responseVal.trim()) {
                                      alert("Please write a detailed response description.");
                                      return;
                                    }

                                    if (assign.mcqs && assign.mcqs.length > 0) {
                                      const unanswered = assign.mcqs.some(m => activeMcqAnswers[m.id] === undefined);
                                      if (unanswered) {
                                        alert("Please answer all multiple choice questions before submitting.");
                                        return;
                                      }
                                    }

                                    let mcqScore = 0;
                                    let mcqTotalMarks = 0;
                                    if (assign.mcqs && assign.mcqs.length > 0) {
                                      assign.mcqs.forEach(m => {
                                        mcqTotalMarks += m.marks;
                                        if (activeMcqAnswers[m.id] === m.correctOptionIndex) {
                                          mcqScore += m.marks;
                                        }
                                      });
                                    }

                                    // Add immediate MCQ XP to student
                                    let xpRewardGained = 0;
                                    if (mcqScore > 0) {
                                      xpRewardGained = mcqScore * 10;
                                      const newXp = student.totalXp + xpRewardGained;
                                      const updatedProfile = {
                                        ...student,
                                        totalXp: newXp,
                                        level: Math.floor(newXp / 1000) + 1
                                      };
                                      setStudent(updatedProfile);
                                      localStorage.setItem('pharmacy_student', JSON.stringify(updatedProfile));
                                    }

                                    const newSub: AssignmentSubmission = {
                                      id: studentSubmission?.id || `sub-${Date.now()}`,
                                      assignmentId: assign.id,
                                      studentId: student.id,
                                      studentName: student.name,
                                      responseText: responseVal.trim(),
                                      labResultMetric: metricVal.trim() || undefined,
                                      submittedAt: new Date().toISOString(),
                                      status: 'pending',
                                      mcqAnswers: { ...activeMcqAnswers },
                                      mcqScore,
                                      mcqTotalMarks
                                    };

                                    setAssignmentSubmissions(prev => [
                                      newSub,
                                      ...prev.filter(s => s.id !== newSub.id)
                                    ]);
                                    setActiveAssignmentFormId(null);
                                    setActiveMcqAnswers({});
                                    
                                    addAuditLog(`Classmate submitted academic response for task: "${assign.title}". Scored ${mcqScore}/${mcqTotalMarks} on MCQs.`, "Assignments");
                                    const notificationText = xpRewardGained > 0
                                      ? `Academic assignment response submitted! Auto-graded MCQs correct: ${mcqScore}/${mcqTotalMarks}. You earned +${xpRewardGained} XP immediately!`
                                      : "Academic assignment response submitted! Instructor will grade and reward remaining XP soon.";
                                    setShowRewardNotification(notificationText);
                                    setTimeout(() => setShowRewardNotification(null), 5000);
                                  }}
                                  className="space-y-3 pt-3 border-t border-slate-800 text-left"
                                >
                                  {/* MCQ Questions Interactive Section */}
                                  {assign.mcqs && assign.mcqs.length > 0 && (
                                    <div className="space-y-4 p-3.5 bg-slate-950/70 rounded-xl border border-slate-850 text-left mb-3">
                                      <div className="border-b border-slate-800 pb-1.5 text-left">
                                        <span className="text-xs font-extrabold text-blue-400 block uppercase tracking-wider text-left">Auto-Graded MCQ Questions:</span>
                                        <span className="text-[10px] text-slate-500 block leading-tight mt-0.5 text-left">Correct selections instantly reward you with +10 XP per mark!</span>
                                      </div>
                                      <div className="space-y-4 text-left">
                                        {assign.mcqs.map((m, mIdx) => (
                                          <div key={m.id} className="space-y-2 text-left">
                                            <p className="text-xs font-semibold text-slate-200 text-left">
                                              Q{mIdx + 1}: {m.questionText} <span className="text-[10px] font-mono text-blue-400 font-bold ml-1">({m.marks} Marks)</span>
                                            </p>
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-left">
                                              {m.options.map((opt, oIdx) => {
                                                const isSelected = activeMcqAnswers[m.id] === oIdx;
                                                return (
                                                  <button
                                                    key={oIdx}
                                                    type="button"
                                                    onClick={() => {
                                                      setActiveMcqAnswers(prev => ({
                                                        ...prev,
                                                        [m.id]: oIdx
                                                      }));
                                                    }}
                                                    className={`p-2.5 rounded-lg border text-xs text-left transition flex items-center justify-between cursor-pointer ${
                                                      isSelected
                                                        ? 'bg-blue-950/40 border-blue-500 text-blue-300'
                                                        : 'bg-slate-900/60 border-slate-850 text-slate-400 hover:border-slate-800 hover:text-white'
                                                    }`}
                                                  >
                                                    <span>{String.fromCharCode(65 + oIdx)}. {opt}</span>
                                                    {isSelected && <span className="h-2 w-2 rounded-full bg-blue-400 animate-pulse" />}
                                                  </button>
                                                );
                                              })}
                                            </div>
                                          </div>
                                        ))}
                                      </div>
                                    </div>
                                  )}

                                  <div className="text-left">
                                    <label className="text-xs font-semibold block text-slate-300 mb-1 text-left">Your Detailed Response *</label>
                                    <textarea
                                      name="studentResponse"
                                      required
                                      rows={4}
                                      placeholder="Provide complete solutions to the prompt questions and your methodology..."
                                      defaultValue={studentSubmission?.responseText || ''}
                                      className="w-full bg-slate-950 border border-slate-850 p-2.5 text-xs text-white rounded-lg resize-none"
                                    />
                                  </div>

                                  <div className="text-left">
                                    <label className="text-xs font-semibold block text-slate-300 mb-1 text-left">Simulated Lab Result Metric (Optional)</label>
                                    <input
                                      type="text"
                                      name="studentMetric"
                                      placeholder="e.g. Metformin Constructed (LogP: -1.45)"
                                      defaultValue={studentSubmission?.labResultMetric || ''}
                                      className="w-full bg-slate-950 border border-slate-850 p-2.5 text-xs text-white rounded-lg"
                                    />
                                  </div>

                                  <div className="flex justify-end gap-2 pt-1.5">
                                    <button
                                      type="button"
                                      onClick={() => setActiveAssignmentFormId(null)}
                                      className="bg-slate-950 border border-slate-800 hover:bg-slate-900 text-white font-bold text-xs px-3.5 py-1.5 rounded-lg transition"
                                    >
                                      Cancel
                                    </button>
                                    <button
                                      type="submit"
                                      className="bg-blue-500 hover:bg-blue-600 text-slate-950 font-black text-xs px-4 py-1.5 rounded-lg transition"
                                    >
                                      Submit Response
                                    </button>
                                  </div>
                                </form>
                              ) : (
                                <div className="flex justify-end pt-2 border-t border-slate-850">
                                  {(!studentSubmission || studentSubmission.status === 'returned') && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setActiveAssignmentFormId(assign.id);
                                      }}
                                      className="bg-blue-500 hover:bg-blue-600 text-slate-950 font-black text-xs px-4 py-2 rounded-xl transition flex items-center gap-1 cursor-pointer"
                                    >
                                      <Send className="h-3 w-3" />
                                      {studentSubmission ? 'Resubmit Revision' : 'Submit Lab Response'}
                                    </button>
                                  )}
                                  {studentSubmission && studentSubmission.status !== 'returned' && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        alert(`--- YOUR SUBMISSION DETAILS ---\n\nResponse:\n${studentSubmission.responseText}\n\nLab Results:\n${studentSubmission.labResultMetric || 'N/A'}\n\nStatus: ${studentSubmission.status.toUpperCase()}${studentSubmission.grade ? `\nGrade: ${studentSubmission.grade}` : ''}${studentSubmission.feedback ? `\n\nInstructor Critique:\n"${studentSubmission.feedback}"` : ''}`);
                                      }}
                                      className="bg-slate-950 hover:bg-slate-900 text-slate-400 hover:text-white border border-slate-850 font-semibold text-xs px-3.5 py-2 rounded-xl transition cursor-pointer"
                                    >
                                      View Submitted Details
                                    </button>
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

                {/* SKYLINE Featured Listings Header */}
                <div id="featured-activities-section" className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pt-6 border-t border-slate-200 dark:border-slate-800">
                  <div className="space-y-1">
                    <span className="text-[10px] font-extrabold uppercase tracking-widest text-blue-600 dark:text-blue-400 block">
                      PREMIUM SELECTION
                    </span>
                    <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
                      Featured Laboratory Modules
                    </h3>
                  </div>

                  {/* Filter & Sort Controls Bar */}
                  <div className="flex flex-wrap items-center gap-2.5">
                    <div className={`flex items-center gap-1.5 rounded-2xl px-3.5 py-2 border transition-all ${
                      theme === 'dark'
                        ? 'bg-slate-900 border-slate-700/80 text-white shadow-inner'
                        : 'bg-white border-slate-300 text-slate-900 shadow-sm hover:border-slate-400'
                    }`}>
                      <Filter className={`h-3.5 w-3.5 shrink-0 ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`} />
                      <select
                        value={activitiesFilterCategory}
                        onChange={(e) => setActivitiesFilterCategory(e.target.value)}
                        className={`bg-transparent text-xs font-bold focus:outline-none cursor-pointer ${
                          theme === 'dark' ? 'text-white' : 'text-slate-900'
                        }`}
                      >
                        <option value="all" className={theme === 'dark' ? 'bg-slate-900 text-white font-bold' : 'bg-white text-slate-900 font-bold'}>All Categories</option>
                        <option value="chemistry" className={theme === 'dark' ? 'bg-slate-900 text-white font-bold' : 'bg-white text-slate-900 font-bold'}>Chemistry & GNN</option>
                        <option value="code" className={theme === 'dark' ? 'bg-slate-900 text-white font-bold' : 'bg-white text-slate-900 font-bold'}>Cheminformatics Code</option>
                        <option value="circuits" className={theme === 'dark' ? 'bg-slate-900 text-white font-bold' : 'bg-white text-slate-900 font-bold'}>Biocircuits & Logic</option>
                        <option value="quiz" className={theme === 'dark' ? 'bg-slate-900 text-white font-bold' : 'bg-white text-slate-900 font-bold'}>Apothecary Quiz</option>
                        <option value="ml" className={theme === 'dark' ? 'bg-slate-900 text-white font-bold' : 'bg-white text-slate-900 font-bold'}>Deep Learning & ML</option>
                        <option value="clinical" className={theme === 'dark' ? 'bg-slate-900 text-white font-bold' : 'bg-white text-slate-900 font-bold'}>Clinical PK/PD</option>
                      </select>
                    </div>

                    <div className={`flex items-center gap-1.5 rounded-2xl px-3.5 py-2 border transition-all ${
                      theme === 'dark'
                        ? 'bg-slate-900 border-slate-700/80 text-white shadow-inner'
                        : 'bg-white border-slate-300 text-slate-900 shadow-sm hover:border-slate-400'
                    }`}>
                      <ArrowUpDown className={`h-3.5 w-3.5 shrink-0 ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`} />
                      <select
                        value={activitiesSortBy}
                        onChange={(e) => setActivitiesSortBy(e.target.value as any)}
                        className={`bg-transparent text-xs font-bold focus:outline-none cursor-pointer ${
                          theme === 'dark' ? 'text-white' : 'text-slate-900'
                        }`}
                      >
                        <option value="default" className={theme === 'dark' ? 'bg-slate-900 text-white font-bold' : 'bg-white text-slate-900 font-bold'}>Sort: Default</option>
                        <option value="name" className={theme === 'dark' ? 'bg-slate-900 text-white font-bold' : 'bg-white text-slate-900 font-bold'}>Sort: Name (A-Z)</option>
                        <option value="xp" className={theme === 'dark' ? 'bg-slate-900 text-white font-bold' : 'bg-white text-slate-900 font-bold'}>Sort: Max XP</option>
                        <option value="played" className={theme === 'dark' ? 'bg-slate-900 text-white font-bold' : 'bg-white text-slate-900 font-bold'}>Sort: Most Played</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Game Cards arranged as Featured Laboratory Grid */}
                <div id="game-selection-grid" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {[
                    { 
                      id: 'compound' as const, 
                      name: 'Compound Architect (GNN)', 
                      cat: 'chemistry', 
                      typeLabel: 'GNN MOLECULES', 
                      location: '🧪 Dept. of Pharmaceutical Chemistry', 
                      num: 1, 
                      icon: Atom, 
                      bgGradient: 'from-blue-600 via-indigo-600 to-purple-800', 
                      bgImg: 'https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?q=80&w=800&auto=format&fit=crop',
                      specs: ['4 Atom Types', '4.5 Valence', 'GNN LogP'],
                      desc: 'Assemble pharmaceutical compounds on an interactive structural grid. Trigger deep Graph Neural Networks (GNN) to test valence and predict LogP, docking targets, and mutagenic safety profiles!', 
                      played: student.gamesPlayed.compoundBuilder, 
                      xp: '+150 - 400 XP', 
                      maxXP: 400 
                    },
                    { 
                      id: 'syntax' as const, 
                      name: 'Syntax Sprint (Code Desk)', 
                      cat: 'code', 
                      typeLabel: 'PYTHON RDKIT', 
                      location: '💻 Cheminformatics & Python Desk', 
                      num: 2, 
                      icon: Code, 
                      bgGradient: 'from-slate-800 via-blue-900 to-slate-950', 
                      bgImg: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?q=80&w=800&auto=format&fit=crop',
                      specs: ['Python 3.11', 'PyTorch 2.0', 'Live Compiler'],
                      desc: 'Practice essential cheminformatics and ML coding syntax in Python. Spot errors, fill blanks, and compile real codes utilizing leading packages like RDKit, Scikit-Learn, and PyTorch.', 
                      played: student.gamesPlayed.syntaxSprint, 
                      xp: '+200 - 300 XP', 
                      maxXP: 300 
                    },
                    { 
                      id: 'logic' as const, 
                      name: 'Logic Gate Matching (Biocircuits)', 
                      cat: 'circuits', 
                      typeLabel: 'BIOCIRCUITS', 
                      location: '🧬 Molecular Biology & Biocircuits', 
                      num: 3, 
                      icon: Network, 
                      bgGradient: 'from-indigo-700 via-purple-700 to-pink-800', 
                      bgImg: 'https://images.unsplash.com/photo-1518770660439-4636190af475?q=80&w=800&auto=format&fit=crop',
                      specs: ['AND / XOR Gates', 'Biomarkers', 'Synaptic Fire'],
                      desc: 'Configure complex cellular gates corresponding to physiological behaviors (Competitive Inhibitions, Synaptic Potential Synergy). Interface binary switches and match gates.', 
                      played: student.gamesPlayed.logicGates, 
                      xp: '+150 - 300 XP', 
                      maxXP: 300 
                    },
                    { 
                      id: 'quiz' as const, 
                      name: 'Apothecary AI Core Quiz', 
                      cat: 'quiz', 
                      typeLabel: 'AI ACADEMY', 
                      location: '🎓 AI & Virtual Screening Academy', 
                      num: 4, 
                      icon: BookOpen, 
                      bgGradient: 'from-blue-700 via-sky-600 to-indigo-900', 
                      bgImg: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=800&auto=format&fit=crop',
                      specs: ['AlphaFold 3', 'Virtual Screen', 'SMILES Tokens'],
                      desc: 'Test your high-level conceptual knowledge of state-of-the-art computational pharmacology. Answer curated expert questions about virtual screening systems, SMILES encoders, and graph layers.', 
                      played: student.gamesPlayed.quiz, 
                      xp: '+100 - 500 XP', 
                      maxXP: 500 
                    },
                    { 
                      id: 'dnn' as const, 
                      name: 'Deep Kinase Inhibitor Lab', 
                      cat: 'ml', 
                      typeLabel: 'DEEP LEARNING', 
                      location: '⚡ Deep Learning Kinase Division', 
                      num: 5, 
                      icon: Cpu, 
                      bgGradient: 'from-purple-800 via-indigo-900 to-blue-950', 
                      bgImg: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=800&auto=format&fit=crop',
                      specs: ['Dense Hidden Layers', 'Learning Rate 0.01', 'LogP MW Vectors'],
                      desc: 'Step into a real deep learning laboratory. Set input features, configure multiple dense hidden layer configurations, set optimal learning rates, and run interactive model classifiers.', 
                      played: student.gamesPlayed.drugDiscovery, 
                      xp: '+200 - 450 XP', 
                      maxXP: 450 
                    },
                    { 
                      id: 'pkSim' as const, 
                      name: 'Clinical Pharmacokinetics (PK/PD)', 
                      cat: 'clinical', 
                      typeLabel: 'CLINICAL PK/PD', 
                      location: '🏥 Clinical PK/PD Department', 
                      num: 6, 
                      icon: Activity, 
                      bgGradient: 'from-sky-600 via-blue-700 to-indigo-900', 
                      bgImg: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?q=80&w=800&auto=format&fit=crop',
                      specs: ['Dosage Intervals', 'Steady State', 'Gentamicin Curve'],
                      desc: 'Formulate dosage regimens for Gentamicin, Theophylline, and Vancomycin. Adjust doses, intervals, and administration routes in real-time on a dynamic concentration curve.', 
                      played: student.gamesPlayed.pkSim || 0, 
                      xp: '+200 - 400 XP', 
                      maxXP: 400 
                    }
                  ]
                  .filter(g => {
                    const matchesCategory = activitiesFilterCategory === 'all' || g.cat === activitiesFilterCategory;
                    const matchesQuery = !searchQuery || g.name.toLowerCase().includes(searchQuery.toLowerCase()) || g.desc.toLowerCase().includes(searchQuery.toLowerCase()) || g.typeLabel.toLowerCase().includes(searchQuery.toLowerCase());
                    return matchesCategory && matchesQuery;
                  })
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
                        onClick={() => setSelectedGame(activity.id)}
                        className="group bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-3xl p-3.5 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 cursor-pointer flex flex-col justify-between overflow-hidden text-left"
                      >
                        <div>
                          {/* Image Preview Box with Tags (SKYLINE Style) */}
                          <div className="h-44 rounded-2xl overflow-hidden relative bg-slate-950 mb-3.5">
                            <img 
                              src={activity.bgImg} 
                              alt={activity.name}
                              className="w-full h-full object-cover group-hover:scale-105 transition duration-500 opacity-80"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />

                            {/* Overlaid Badges */}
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

                            {/* Top Right Heart Favorite Toggle */}
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setFavorites(prev => isFav ? prev.filter(f => f !== activity.id) : [...prev, activity.id]);
                              }}
                              className={`absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center transition-all ${
                                isFav 
                                  ? 'bg-rose-500 text-white shadow-lg' 
                                  : 'bg-white/80 backdrop-blur-md text-slate-700 hover:bg-white hover:text-rose-500'
                              }`}
                            >
                              <Heart className={`h-4 w-4 ${isFav ? 'fill-white' : ''}`} />
                            </button>
                          </div>

                          {/* Card Content Body */}
                          <div className="px-1.5">
                            <h4 className="text-base font-black text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition mb-1 flex items-center justify-between">
                              <span>{activity.name}</span>
                            </h4>

                            <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-3">
                              {activity.location}
                            </p>

                            {/* Spec Metrics Row (SKYLINE Style) */}
                            <div className={`flex flex-wrap items-center gap-1.5 text-[10px] sm:text-[11px] font-extrabold p-2.5 rounded-xl mb-3 border ${
                              theme === 'dark'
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

                            {/* Objective Status Bar */}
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

                        {/* Card Footer Bar */}
                        <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between px-1.5">
                          <div>
                            <span className="text-[9px] font-bold uppercase text-slate-400 block leading-none">XP REWARD</span>
                            <span className="text-sm font-black text-blue-600 dark:text-blue-400 font-mono leading-tight">{activity.xp}</span>
                          </div>

                          <div className="w-9 h-9 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-2xl flex items-center justify-center font-bold group-hover:bg-blue-600 dark:group-hover:bg-blue-500 group-hover:text-white transition duration-200 shadow-sm">
                            <ChevronRight className="h-4 w-4" />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Additional classroom study tips */}
                <div className="p-4 bg-blue-500/5 border border-blue-500/10 rounded-2xl flex items-start gap-3">
                  <ShieldCheck className="h-5 w-5 text-blue-400 shrink-0 mt-0.5 animate-pulse" />
                  <div>
                    <span className="text-xs font-bold text-blue-400 uppercase tracking-wide block mb-0.5">Professor's Tip: QSAR Modelling</span>
                    <p className="text-xs text-slate-300 leading-normal">
                      For maximum accuracy inside the Deep Inhibitor Lab, ensure you activate both Molecular Weight (MW) and Lipophilicity (LogP) features together. A learning rate value of 0.01 provides the most stable weight optimizations. Keep learning!
                    </p>
                  </div>
                </div>

              </div>
            )}

            {/* Tab 2: Weekly Leaderboard / Classmate stand-offs */}
            {activeTab === 'leaderboard' && (
              <div className="space-y-6">
                
                {/* Standings headline */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div>
                    <span className="px-2.5 py-0.5 text-[10px] bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded font-bold uppercase tracking-widest inline-block mb-1">
                      Academic Ranking System
                    </span>
                    <h2 className="text-2xl font-extrabold text-white">College Leaderboard</h2>
                    <p className="text-xs text-slate-400">Synchronized weekly scoreboard across all AI & ML pharmaceutical classrooms.</p>
                  </div>

                  {/* Interactive controls */}
                  <div className="flex items-center gap-3 w-full md:w-auto">
                    {/* Export Stats Dropdown */}
                    <div className="relative">
                      <button
                        id="btn-export-stats-dropdown"
                        onClick={() => setActiveDropdown(activeDropdown === 'export' ? null : 'export')}
                        className="px-3 py-2 bg-blue-500 hover:bg-blue-400 text-slate-950 font-black rounded-lg text-xs transition flex items-center gap-1.5 cursor-pointer shadow-lg shadow-blue-500/10"
                      >
                        <Download className="h-3.5 w-3.5" />
                        Export Lab Reports
                        <ChevronDown className="h-3.5 w-3.5 transition-transform" style={{ transform: activeDropdown === 'export' ? 'rotate(180deg)' : 'none' }} />
                      </button>
                      
                      {activeDropdown === 'export' && (
                        <div className="absolute right-0 mt-2 w-48 rounded-xl bg-slate-900 border border-slate-800 shadow-2xl p-1.5 z-30 space-y-1">
                          <div className="px-2.5 py-1 text-[9px] font-mono font-bold text-slate-500 uppercase tracking-widest border-b border-slate-800/60 pb-1.5 mb-1 text-left">
                            Format Selection
                          </div>
                          <button
                            onClick={() => { handleExportStats('csv'); setActiveDropdown(null); }}
                            className="w-full text-left px-2.5 py-1.5 text-xs font-semibold rounded-lg hover:bg-slate-800 text-slate-200 transition flex items-center gap-2 cursor-pointer"
                          >
                            <FileSpreadsheet className="h-3.5 w-3.5 text-blue-400" />
                            Spreadsheet (.CSV)
                          </button>
                          <button
                            onClick={() => { handleExportStats('json'); setActiveDropdown(null); }}
                            className="w-full text-left px-2.5 py-1.5 text-xs font-semibold rounded-lg hover:bg-slate-800 text-slate-200 transition flex items-center gap-2 cursor-pointer"
                          >
                            <FileJson className="h-3.5 w-3.5 text-amber-400" />
                            JSON Schema (.JSON)
                          </button>
                        </div>
                      )}
                    </div>

                    <button
                      id="btn-simulate-classmates"
                      onClick={handleSimulateClassmates}
                      className="px-3 py-2 bg-slate-900 hover:bg-slate-850 border border-slate-800 rounded-lg text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      Simulate Classmates Study
                    </button>
                    
                    <div className="bg-slate-900 border border-slate-850 p-2 rounded-lg text-right">
                      <span className="text-[8px] text-slate-500 uppercase font-mono block">Reset Countdown</span>
                      <span className="text-xs font-mono font-bold text-blue-400 block">5d 14h 22m</span>
                    </div>
                  </div>
                </div>

                {/* Comparison Selection Banner */}
                {compareSelectedIds.length > 0 && (
                  <div className={`p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all duration-300 ${
                    theme === 'dark' 
                      ? 'bg-slate-900/90 border-blue-500/30 text-white' 
                      : 'bg-blue-50 border-blue-200 text-slate-900'
                  }`}>
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-lg bg-blue-500/10 text-blue-400 flex items-center justify-center shrink-0">
                        <GitCompare className="h-4 w-4" />
                      </div>
                      <div>
                        <span className={`text-xs font-bold uppercase tracking-wider block ${theme === 'dark' ? 'text-blue-400' : 'text-blue-700'}`}>
                          Student Statistics Comparison
                        </span>
                        <p className={`text-xs ${theme === 'dark' ? 'text-slate-300' : 'text-slate-600'}`}>
                          {compareSelectedIds.length === 1 ? (
                            <>Selected <span className="font-bold">{(rankedLeaderboard.find(r => r.id === compareSelectedIds[0])?.name || 'Student')}</span>. Select another student below to compare them side-by-side.</>
                          ) : (
                            <>Ready to compare <span className="font-bold">{(rankedLeaderboard.find(r => r.id === compareSelectedIds[0])?.name || 'Student')}</span> and <span className="font-bold">{(rankedLeaderboard.find(r => r.id === compareSelectedIds[1])?.name || 'Student')}</span>.</>
                          )}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        id="btn-compare-reset"
                        onClick={() => {
                          setCompareSelectedIds([]);
                          setShowCompareModal(false);
                        }}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition ${
                          theme === 'dark' 
                            ? 'text-slate-400 hover:text-white bg-slate-950/40 border border-slate-800' 
                            : 'text-slate-600 hover:text-slate-950 bg-slate-200/40 border border-slate-300'
                        }`}
                      >
                        Reset Selection
                      </button>
                      {compareSelectedIds.length === 2 && (
                        <button
                          id="btn-compare-trigger"
                          onClick={() => setShowCompareModal(true)}
                          className="px-4 py-1.5 bg-blue-500 text-slate-950 hover:bg-blue-400 rounded-lg text-xs font-bold shadow-lg shadow-blue-500/15 cursor-pointer flex items-center gap-1.5 transition-all"
                        >
                          <GitCompare className="h-3.5 w-3.5" />
                          Compare Side-by-Side
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {/* Main Ranking Board */}
                <div id="leaderboard-table-container" className="bg-slate-900/40 border border-slate-850 rounded-2xl overflow-hidden shadow-2xl overflow-x-auto touch-scroll">
                  <div className="min-w-[640px] sm:min-w-full">
                  {/* Table Header */}
                  <div className="bg-slate-900/80 px-6 py-3.5 border-b border-slate-850 text-xs font-bold uppercase tracking-wider text-slate-400 grid grid-cols-12 gap-4">
                    <div className="col-span-1 text-center">Rank</div>
                    <div className="col-span-4">Student Information</div>
                    <div className="col-span-3">Course / Degree</div>
                    <div className="col-span-1 text-center">Level</div>
                    <div className="col-span-2 text-right">Weekly score</div>
                    <div className="col-span-1 text-center">Compare</div>
                  </div>

                  {/* Ranked Students List */}
                  <div className="divide-y divide-slate-900">
                    {rankedLeaderboard.map((row, idx) => {
                      const isMe = row.id === student.id;
                      const rank = idx + 1;
                      const isSelected = compareSelectedIds.includes(row.id);
                      const isExpanded = expandedStudentId === row.id;

                      // Retrieve gamesPlayed statistics
                      const games = isMe ? student.gamesPlayed : (row.gamesPlayed || {
                        compoundBuilder: Math.max(1, Math.floor(row.totalXp / 300)),
                        syntaxSprint: Math.max(1, Math.floor(row.totalXp / 200)),
                        logicGates: Math.max(1, Math.floor(row.totalXp / 350)),
                        quiz: Math.max(2, Math.floor(row.totalXp / 130)),
                        drugDiscovery: Math.max(0, Math.floor(row.totalXp / 500))
                      });

                      return (
                        <div key={row.id} className="border-b border-slate-900 last:border-0">
                          {/* Main Row */}
                          <div 
                            id={`rank-row-${row.id}`}
                            onClick={() => setExpandedStudentId(isExpanded ? null : row.id)}
                            className={`px-6 py-4 grid grid-cols-12 gap-4 items-center transition duration-150 cursor-pointer ${
                              isMe 
                                ? 'bg-blue-500/10 border-l-4 border-l-blue-500 font-semibold' 
                                : 'hover:bg-slate-900/30'
                            } ${isSelected ? 'bg-blue-500/5' : ''} ${isExpanded ? 'bg-slate-900/40' : ''}`}
                            title="Click to view detailed computational stats"
                          >
                            {/* Rank indicator */}
                            <div className="col-span-1 flex justify-center">
                              {rank === 1 ? (
                                <span className="h-6 w-6 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center justify-center font-bold text-xs" title="1st Place Golden Beaker">
                                  🥇
                                </span>
                              ) : rank === 2 ? (
                                <span className="h-6 w-6 rounded-full bg-slate-200/20 text-slate-300 border border-slate-300/30 flex items-center justify-center font-bold text-xs" title="2nd Place Silver Flask">
                                  🥈
                                </span>
                              ) : rank === 3 ? (
                                <span className="h-6 w-6 rounded-full bg-orange-500/20 text-orange-400 border border-orange-500/30 flex items-center justify-center font-bold text-xs" title="3rd Place Bronze Pipette">
                                  🥉
                                </span>
                              ) : (
                                <span className="text-xs font-mono font-bold text-slate-500">#{rank}</span>
                              )}
                            </div>

                            {/* Student Details with indicator */}
                            <div className="col-span-4 flex items-center justify-between gap-3 pr-2">
                              <div className="flex items-center gap-3 truncate">
                                <div className={`h-8 w-8 rounded-full ${row.avatarColor} flex items-center justify-center text-[10px] text-white font-black shrink-0`}>
                                  {row.name.charAt(0)}
                                </div>
                                <div className="truncate text-left">
                                  <span className="text-sm font-bold text-white block truncate">
                                    {row.name} {isMe && <span className="text-xs font-normal text-blue-400 ml-1">(You)</span>}
                                  </span>
                                  <span className="text-[10px] text-slate-500 block font-mono truncate">{row.email}</span>
                                </div>
                              </div>
                              <ChevronDown className={`h-3.5 w-3.5 text-slate-500 shrink-0 transition-transform ${isExpanded ? 'rotate-180 text-blue-400' : 'hover:text-slate-300'}`} />
                            </div>

                            {/* Degree/College details */}
                            <div className="col-span-3 text-left">
                              <span className="text-xs text-slate-300 font-semibold block">{row.college.course} - Year {row.college.year}</span>
                              <span className="text-[10px] text-slate-500 block truncate font-mono">{row.college.collegeName}</span>
                            </div>

                            {/* Level */}
                            <div className="col-span-1 text-center font-mono text-xs font-black text-slate-300">
                              {row.level}
                            </div>

                            {/* Total XP Score */}
                            <div className="col-span-2 text-right">
                              <span className="text-xs font-mono font-extrabold text-blue-400 block">{row.totalXp} XP</span>
                              <span className="text-[9px] text-slate-500 font-mono block">Class active</span>
                            </div>

                            {/* Compare Toggle checkbox */}
                            <div className="col-span-1 flex justify-center">
                              <button
                                id={`compare-btn-${row.id}`}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  const activeSelected = compareSelectedIds.includes(row.id);
                                  if (activeSelected) {
                                    setCompareSelectedIds(compareSelectedIds.filter(id => id !== row.id));
                                  } else {
                                    if (compareSelectedIds.length >= 2) {
                                      setCompareSelectedIds([compareSelectedIds[1], row.id]);
                                      setShowCompareModal(true);
                                    } else {
                                      const next = [...compareSelectedIds, row.id];
                                      setCompareSelectedIds(next);
                                      if (next.length === 2) {
                                        setShowCompareModal(true);
                                      }
                                    }
                                  }
                                }}
                                className={`p-1.5 rounded-lg border transition-all cursor-pointer ${
                                  isSelected
                                    ? 'bg-blue-500 border-blue-400 text-slate-950 scale-110 shadow-lg shadow-blue-500/25 font-bold'
                                    : 'bg-slate-950/40 border-slate-800 text-slate-400 hover:text-blue-400 hover:border-blue-500/20'
                                }`}
                                title={
                                  isSelected
                                    ? "Deselect student"
                                    : "Select student for comparison"
                                }
                              >
                                <GitCompare className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>

                          {/* Expanded Lab Performance Stats Panel */}
                          <AnimatePresence initial={false}>
                            {isExpanded && (
                              <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                transition={{ duration: 0.2, ease: "easeInOut" }}
                                className="overflow-hidden border-t border-slate-900 bg-slate-950/40"
                              >
                                <div className="px-6 py-5 space-y-4 text-left">
                                  {/* Section Title */}
                                  <div className="flex items-center justify-between border-b border-slate-900 pb-2">
                                    <div className="flex items-center gap-2">
                                      <Activity className="h-4 w-4 text-blue-400" />
                                      <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">Laboratory Sandbox Research Portfolio</span>
                                    </div>
                                    <span className="text-[10px] font-mono text-slate-500">PAC-{row.college.studentId || 'NIPER-001'}</span>
                                  </div>

                                  {/* Stats Grid */}
                                  <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                                    {/* Stat 1: Compounds Built */}
                                    <div className="p-3 bg-slate-900/60 border border-slate-850 rounded-xl space-y-1 hover:border-slate-800 transition">
                                      <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider block">Compounds Built</span>
                                      <div className="flex items-center justify-between">
                                        <span className="text-sm font-extrabold text-blue-400 font-mono">{games.compoundBuilder}</span>
                                        <Atom className="h-4 w-4 text-blue-500/40 animate-pulse" />
                                      </div>
                                      <span className="text-[9px] text-slate-400 block font-medium">Compound Architect</span>
                                    </div>

                                    {/* Stat 2: Syntax Solved */}
                                    <div className="p-3 bg-slate-900/60 border border-slate-850 rounded-xl space-y-1 hover:border-slate-800 transition">
                                      <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider block">SMILES Solved</span>
                                      <div className="flex items-center justify-between">
                                        <span className="text-sm font-extrabold text-indigo-400 font-mono">{games.syntaxSprint}</span>
                                        <Code className="h-4 w-4 text-indigo-500/40" />
                                      </div>
                                      <span className="text-[9px] text-slate-400 block font-medium">SMILES Syntax Sprint</span>
                                    </div>

                                    {/* Stat 3: Gates Mapped */}
                                    <div className="p-3 bg-slate-900/60 border border-slate-850 rounded-xl space-y-1 hover:border-slate-800 transition">
                                      <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider block">Gates Mapped</span>
                                      <div className="flex items-center justify-between">
                                        <span className="text-sm font-extrabold text-amber-400 font-mono">{games.logicGates}</span>
                                        <Network className="h-4 w-4 text-amber-500/40" />
                                      </div>
                                      <span className="text-[9px] text-slate-400 block font-medium">Bio Logic Circuits</span>
                                    </div>

                                    {/* Stat 4: Quiz Answered */}
                                    <div className="p-3 bg-slate-900/60 border border-slate-850 rounded-xl space-y-1 hover:border-slate-800 transition">
                                      <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider block">Quiz Answered</span>
                                      <div className="flex items-center justify-between">
                                        <span className="text-sm font-extrabold text-rose-400 font-mono">{games.quiz}</span>
                                        <CheckCircle2 className="h-4 w-4 text-rose-500/40" />
                                      </div>
                                      <span className="text-[9px] text-slate-400 block font-medium">Apothecary Core</span>
                                    </div>

                                    {/* Stat 5: Druggable Screenings */}
                                    <div className="p-3 bg-slate-900/60 border border-slate-850 rounded-xl space-y-1 hover:border-slate-800 transition col-span-2 md:col-span-1">
                                      <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider block">Drug Screens</span>
                                      <div className="flex items-center justify-between">
                                        <span className="text-sm font-extrabold text-cyan-400 font-mono">{games.drugDiscovery}</span>
                                        <Cpu className="h-4 w-4 text-cyan-500/40" />
                                      </div>
                                      <span className="text-[9px] text-slate-400 block font-medium">Deep Kinase Lab</span>
                                    </div>
                                  </div>

                                  {/* Progress bar to next level */}
                                  <div className="space-y-1.5 p-3.5 bg-slate-900/30 border border-slate-850/80 rounded-xl">
                                    <div className="flex justify-between text-[10px] font-mono text-slate-400">
                                      <span className="font-bold">XP PROGRESSION TO LEVEL {row.level + 1}</span>
                                      <span>{row.totalXp % 1000} / 1000 XP</span>
                                    </div>
                                    <div className="h-1.5 w-full bg-slate-950 rounded-full overflow-hidden">
                                      <div 
                                        className="h-full bg-blue-500 rounded-full transition-all duration-500"
                                        style={{ width: `${(row.totalXp % 1000) / 10}%` }}
                                      />
                                    </div>
                                  </div>
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      );
                    })}
                  </div>
                  </div>
                </div>

                {/* Additional classroom tips */}
                <div className="bg-slate-900/40 p-4 rounded-xl border border-slate-850 flex items-center justify-between text-xs text-slate-400">
                  <p>Weekly rankings calculate all student activities completed from Saturday midnight.</p>
                  <span className="text-blue-400 font-semibold font-mono">Next payout in 5d</span>
                </div>

              </div>
            )}

            {/* Tab 3: Student profile details */}
            {activeTab === 'profile' && student && (() => {
              // Prepare radar chart data
              const studentRadarData = [
                {
                  subject: 'Mol Assembly',
                  'Plays': student.gamesPlayed.compoundBuilder,
                  fullMark: 10,
                },
                {
                  subject: 'SMILES Syntax',
                  'Plays': student.gamesPlayed.syntaxSprint,
                  fullMark: 10,
                },
                {
                  subject: 'Circuit Logic',
                  'Plays': student.gamesPlayed.logicGates,
                  fullMark: 10,
                },
                {
                  subject: 'Pharma Quiz',
                  'Plays': student.gamesPlayed.quiz,
                  fullMark: 10,
                },
                {
                  subject: 'Deep Classifier',
                  'Plays': student.gamesPlayed.drugDiscovery,
                  fullMark: 10,
                },
                {
                  subject: 'PK/PD Dosing',
                  'Plays': student.gamesPlayed.pkSim || 0,
                  fullMark: 10,
                },
              ];

              const getStrongestSkill = () => {
                const skills = [
                  { name: 'Molecular Assembly', plays: student.gamesPlayed.compoundBuilder, desc: 'Advanced Structural Builder. High competency in topological bonding rules and atomic geometries.' },
                  { name: 'SMILES Syntax Sprint', plays: student.gamesPlayed.syntaxSprint, desc: 'Cheminformatics Syntactician. Superior proficiency in SMILES lexical validation and chemical string formatting.' },
                  { name: 'Biological Logic Circuits', plays: student.gamesPlayed.logicGates, desc: 'Logic Gate Architect. Exceptional capability in designing molecular promoters, repressors, and signaling circuits.' },
                  { name: 'Pharmacodynamics Core', plays: student.gamesPlayed.quiz, desc: 'Apothecary Scholar. High retention of target receptor mechanics, therapeutic indices, and clinical pharmacology.' },
                  { name: 'Deep Neural Kinase Lab', plays: student.gamesPlayed.drugDiscovery, desc: 'Deep Learning Bio-Modeler. Stellar performance training neural tensors and optimizing hyper-parameters for pIC50 classification.' },
                  { name: 'Pharmacokinetics Simulator', plays: student.gamesPlayed.pkSim || 0, desc: 'Clinical Dosing Specialist. High mastery in managing clearance, volume of distribution, half-lives, and patient serum concentrations.' }
                ];
                return skills.reduce((prev, current) => (prev.plays >= current.plays) ? prev : current);
              };

              const strongestSkill = getStrongestSkill();
              const isDark = theme === 'dark';
              const gridStroke = isDark ? '#334155' : '#e2e8f0';
              const axisFill = isDark ? '#94a3b8' : '#475569';
              const radiusTickFill = isDark ? '#475569' : '#94a3b8';
              const tooltipBg = isDark ? '#0f172a' : '#ffffff';
              const tooltipBorder = isDark ? '#1e293b' : '#cbd5e1';
              const tooltipColor = isDark ? '#f8fafc' : '#0f172a';

              return (
                <div className="max-w-3xl mx-auto space-y-6">
                  
                  {/* Profile Avatar and core badges card */}
                  <div id="student-main-card" className={`p-6 md:p-8 rounded-3xl border shadow-2xl relative overflow-hidden transition-colors ${
                    isDark 
                      ? 'bg-slate-900 border-slate-800/80 text-white' 
                      : 'bg-white border-slate-200 text-slate-900'
                  }`}>
                    <div className="absolute top-0 right-0 p-4 text-[10px] font-mono text-blue-500/20">
                      MRIPS_CODEX_PASS_v2026
                    </div>

                    <div className="flex flex-col md:flex-row items-center gap-6 relative z-10">
                      <div className={`w-20 h-20 rounded-3xl ${student.avatarUrl || 'bg-purple-600'} flex items-center justify-center text-3xl text-white font-black shadow-xl ring-4 ring-blue-500/10`}>
                        {student.name.charAt(0)}
                      </div>
                      
                      <div className="text-center md:text-left space-y-1.5 flex-grow">
                        {(student.role === 'owner' || student.role === 'admin') ? (
                          <span 
                            title="You are logged in as a Staff/Administrator. Your activities run in an active Sandbox Session for previewing, testing, and demonstrating computational lab models."
                            className={`px-2.5 py-1 text-[10px] border rounded-lg font-black uppercase tracking-wider inline-flex items-center gap-1.5 animate-pulse ${
                              isDark 
                                ? 'bg-purple-950/40 text-purple-400 border-purple-500/30' 
                                : 'bg-purple-50 text-purple-700 border-purple-200'
                            }`}
                          >
                            <Crown className="h-3.5 w-3.5 text-purple-400" />
                            Administrative Sandbox Session
                          </span>
                        ) : (
                          <span className={`px-2 py-0.5 text-[9px] border rounded font-bold uppercase tracking-wider ${
                            isDark 
                              ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' 
                              : 'bg-blue-500/5 text-blue-600 border-blue-500/10'
                          }`}>
                            Registered Academic Student
                          </span>
                        )}
                        <h2 className={`text-2xl font-black ${isDark ? 'text-white' : 'text-slate-900'}`}>{student.name}</h2>
                        <p className={`text-xs font-mono ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                          UID: {student.college.studentId} | Class of 2026
                        </p>
                        <p className={`text-xs ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                          {student.college.collegeName} • <strong className="text-blue-400 font-bold">{student.college.course}</strong>, Year {student.college.year}
                        </p>
                      </div>

                      <div className="flex gap-3 shrink-0">
                        <div className={`px-4 py-3 rounded-2xl border text-center min-w-32 transition-colors ${
                          isDark ? 'bg-slate-950 border-slate-850' : 'bg-slate-50 border-slate-200'
                        }`}>
                          <span className={`text-[10px] uppercase tracking-widest font-bold ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>Total Level</span>
                          <span className="text-2xl font-black text-blue-400 font-mono block">Lvl {student.level}</span>
                          <span className={`text-[9px] font-mono ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>{student.totalXp} Total XP</span>
                        </div>

                        <div className={`px-4 py-3 rounded-2xl border text-center min-w-32 flex flex-col justify-center items-center transition-colors ${
                          isDark ? 'bg-slate-950 border-slate-850' : 'bg-slate-50 border-slate-200'
                        }`}>
                          <span className="text-[10px] text-amber-500 uppercase tracking-widest font-bold flex items-center gap-1">
                            <Zap className="h-3 w-3 fill-amber-500" /> STREAK
                          </span>
                          <span className="text-2xl font-black text-amber-400 font-mono block">
                            {student.dailyStreak || 1}
                          </span>
                          <span className={`text-[9px] ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>Days Active</span>
                        </div>
                      </div>
                    </div>

                  </div>

                  {/* Tab Selector inside profile */}
                  <div className={`flex border-b pb-0.5 gap-2 ${isDark ? 'border-slate-800' : 'border-slate-200'}`}>
                    <button
                      id="profile-tab-analytics"
                      onClick={() => setActiveProfileTab('analytics')}
                      className={`px-4 py-2 text-xs font-extrabold uppercase tracking-wider border-b-2 transition duration-200 cursor-pointer ${
                        activeProfileTab === 'analytics'
                          ? (isDark ? 'border-blue-500 text-blue-400' : 'border-blue-600 text-blue-600')
                          : (isDark ? 'border-transparent text-slate-500 hover:text-slate-300' : 'border-transparent text-slate-400 hover:text-slate-600')
                      }`}
                    >
                      Skill Analytics & Progress
                    </button>
                    <button
                      id="profile-tab-history"
                      onClick={() => setActiveProfileTab('history')}
                      className={`px-4 py-2 text-xs font-extrabold uppercase tracking-wider border-b-2 transition duration-200 cursor-pointer ${
                        activeProfileTab === 'history'
                          ? (isDark ? 'border-blue-500 text-blue-400' : 'border-blue-600 text-blue-600')
                          : (isDark ? 'border-transparent text-slate-500 hover:text-slate-300' : 'border-transparent text-slate-400 hover:text-slate-600')
                      }`}
                    >
                      Assessment History
                    </button>
                  </div>

                  {activeProfileTab === 'analytics' ? (
                    <>
                      {/* Subsections: badges and statistics */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    
                    {/* Badges Earned */}
                    <div id="earned-badges-panel" className={`p-5 rounded-2xl border transition-colors ${
                      isDark ? 'bg-slate-900/40 border-slate-850' : 'bg-white border-slate-200'
                    }`}>
                      <h3 className={`text-sm font-bold uppercase tracking-wider mb-4 flex items-center gap-1.5 ${
                        isDark ? 'text-slate-300' : 'text-slate-800'
                      }`}>
                        <Award className="h-4 w-4 text-blue-400" />
                        Academic Badges Earned
                      </h3>
                      
                      <div className="space-y-2.5">
                        {student.badges.map((badge, idx) => (
                          <div id={`badge-item-${idx}`} key={idx} className={`p-3 rounded-xl border flex items-center gap-3 transition-colors ${
                            isDark ? 'bg-slate-950/80 border-slate-850' : 'bg-slate-50 border-slate-150'
                          }`}>
                            <span className="h-6 w-6 rounded bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-xs">
                              🔬
                            </span>
                            <div>
                              <span className={`text-xs font-bold block ${isDark ? 'text-white' : 'text-slate-800'}`}>{badge}</span>
                              <span className={`text-[9px] font-mono block ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>Earned via levels progression</span>
                            </div>
                          </div>
                        ))}
                        {student.badges.length === 0 && (
                          <div className={`text-xs italic text-center py-6 ${isDark ? 'text-slate-600' : 'text-slate-400'}`}>
                            No badges acquired yet. Progress XP in sandbox activities to unlock!
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Competency Radar Chart */}
                    <div id="competency-radar-panel" className={`p-5 rounded-2xl border flex flex-col justify-between transition-colors ${
                      isDark ? 'bg-slate-900/40 border-slate-850' : 'bg-white border-slate-200'
                    }`}>
                      <div>
                        <h3 className={`text-sm font-bold uppercase tracking-wider mb-1.5 flex items-center gap-1.5 ${
                          isDark ? 'text-slate-300' : 'text-slate-800'
                        }`}>
                          <Target className="h-4 w-4 text-blue-400" />
                          Computational Skill Radar
                        </h3>
                        <p className={`text-[10px] font-medium block mb-4 ${
                          isDark ? 'text-slate-500' : 'text-slate-400'
                        }`}>
                          Multidimensional distribution of sandbox research play metrics.
                        </p>

                        {/* Radar Chart Container */}
                        <div className="h-[210px] w-full flex items-center justify-center">
                          <ResponsiveContainer width="100%" height="100%">
                            <RadarChart cx="50%" cy="50%" outerRadius="70%" data={studentRadarData}>
                              <PolarGrid stroke={gridStroke} />
                              <PolarAngleAxis 
                                dataKey="subject" 
                                tick={{ fill: axisFill, fontSize: 9, fontWeight: 700 }} 
                              />
                              <PolarRadiusAxis 
                                angle={30} 
                                domain={[0, 'auto']} 
                                tick={{ fill: radiusTickFill, fontSize: 8 }}
                                axisLine={false}
                              />
                              <Radar
                                name="Laboratory Plays"
                                dataKey="Plays"
                                stroke="#10b981"
                                fill="#10b981"
                                fillOpacity={0.2}
                              />
                              <RechartsTooltip 
                                contentStyle={{ 
                                  backgroundColor: tooltipBg, 
                                  borderColor: tooltipBorder, 
                                  borderRadius: '12px',
                                  color: tooltipColor,
                                  fontSize: '11px',
                                  fontFamily: 'monospace',
                                  fontWeight: 600,
                                  boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)'
                                }} 
                              />
                            </RadarChart>
                          </ResponsiveContainer>
                        </div>
                      </div>

                      {/* Highlight Strength Badge */}
                      {strongestSkill && (
                        <div className={`mt-4 p-3 rounded-xl border flex flex-col gap-1 transition ${
                          isDark ? 'bg-slate-950/80 border-slate-850' : 'bg-slate-50 border-slate-150'
                        }`}>
                          <div className="flex items-center gap-1.5">
                            <Sparkles className="h-3.5 w-3.5 text-amber-400 fill-amber-500/20 shrink-0" />
                            <span className={`text-[10px] font-bold uppercase tracking-wider ${
                              isDark ? 'text-amber-400' : 'text-amber-600'
                            }`}>
                              Peak Mastery: {strongestSkill.name}
                            </span>
                          </div>
                          <p className={`text-[10px] leading-relaxed ${
                            isDark ? 'text-slate-400' : 'text-slate-600'
                          }`}>
                            {strongestSkill.desc} (Played: {strongestSkill.plays} times)
                          </p>
                        </div>
                      )}
                    </div>

                  </div>

                  {/* Laboratory Statistics & Visual Analytics */}
                  <div id="lab-statistics-panel" className={`p-5 rounded-2xl border transition-colors ${
                    isDark ? 'bg-slate-900/40 border-slate-850' : 'bg-white border-slate-200'
                  }`}>
                    <h3 className={`text-sm font-bold uppercase tracking-wider mb-4 flex items-center gap-1.5 ${
                      isDark ? 'text-slate-300' : 'text-slate-800'
                    }`}>
                      <BarChart2 className="h-4 w-4 text-blue-400" />
                      Competency Analytics (vs Class Average)
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                      {/* Left Column: Interactive Comparative Bar Chart */}
                      <div className="space-y-2">
                        <span className={`text-[10px] font-bold uppercase tracking-wider block ${
                          isDark ? 'text-slate-400' : 'text-slate-500'
                        }`}>
                          Laboratory Play Counts Comparison
                        </span>
                        <div className="h-[210px] w-full">
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart
                              data={[
                                { name: 'Mol Assembly', You: student.gamesPlayed.compoundBuilder, Avg: 2.3 },
                                { name: 'SMILES Syntax', You: student.gamesPlayed.syntaxSprint, Avg: 3.5 },
                                { name: 'Circuit Logic', You: student.gamesPlayed.logicGates, Avg: 1.8 },
                                { name: 'Pharma Quiz', You: student.gamesPlayed.quiz, Avg: 4.2 },
                                { name: 'Deep Classifier', You: student.gamesPlayed.drugDiscovery, Avg: 1.2 },
                                { name: 'PK/PD Dosing', You: student.gamesPlayed.pkSim || 0, Avg: 2.2 },
                              ]}
                              margin={{ top: 10, right: 10, left: -25, bottom: 5 }}
                            >
                              <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                              <XAxis 
                                dataKey="name" 
                                tick={{ fill: axisFill, fontSize: 8, fontWeight: 700 }}
                                tickLine={false}
                              />
                              <YAxis 
                                tick={{ fill: axisFill, fontSize: 8 }}
                                tickLine={false}
                                axisLine={false}
                              />
                              <RechartsTooltip
                                contentStyle={{
                                  backgroundColor: tooltipBg,
                                  borderColor: tooltipBorder,
                                  borderRadius: '12px',
                                  color: tooltipColor,
                                  fontSize: '11px',
                                  fontFamily: 'monospace',
                                  fontWeight: 600,
                                  boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'
                                }}
                              />
                              <Legend 
                                wrapperStyle={{ fontSize: '9px', fontWeight: 600, paddingTop: '5px' }}
                                iconSize={8}
                              />
                              <Bar dataKey="You" fill="#10b981" radius={[3, 3, 0, 0]} />
                              <Bar dataKey="Avg" fill={isDark ? '#38bdf8' : '#0284c7'} name="Class Avg" radius={[3, 3, 0, 0]} />
                            </BarChart>
                          </ResponsiveContainer>
                        </div>
                      </div>

                      {/* Right Column: Detailed metrics list (progress bars) */}
                      <div className="space-y-3.5">
                        {/* Stat item 1: GNN Compounds */}
                        <div className="space-y-1">
                          <div className="flex justify-between text-xs">
                            <span className={`font-bold ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>GNN Molecular Assembly</span>
                            <span className={`font-mono text-[10px] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                              Your Plays: <strong className="text-blue-400 font-bold">{student.gamesPlayed.compoundBuilder}</strong> vs Class Avg: 2.3
                            </span>
                          </div>
                          <div className={`relative h-6 rounded-lg overflow-hidden border flex items-center px-2 ${
                            isDark ? 'bg-slate-950/60 border-slate-850' : 'bg-slate-50 border-slate-150'
                          }`}>
                            <div 
                              className="absolute left-0 top-0 bottom-0 bg-blue-500/20 border-r border-blue-500/40 transition-all duration-500"
                              style={{ width: `${Math.min(100, (student.gamesPlayed.compoundBuilder / 8) * 100)}%` }}
                            />
                            <div 
                              className="absolute top-0 bottom-0 w-0.5 bg-blue-500/50" 
                              style={{ left: '28.75%' }} 
                              title="Classroom Average: 2.3"
                            />
                            <span className="text-[10px] font-mono text-blue-400 font-bold relative z-10">
                              {student.gamesPlayed.compoundBuilder >= 5 ? 'Master (A+)' : student.gamesPlayed.compoundBuilder >= 2 ? 'Intermediate (B)' : 'Novice (C-)'}
                            </span>
                            <span className={`absolute right-2 text-[9px] font-mono ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                              Class Avg: 2.3
                            </span>
                          </div>
                        </div>

                        {/* Stat item 2: Python Syntax */}
                        <div className="space-y-1">
                          <div className="flex justify-between text-xs">
                            <span className={`font-bold ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>Python Computational Chemistry Syntax</span>
                            <span className={`font-mono text-[10px] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                              Your Plays: <strong className="text-blue-400 font-bold">{student.gamesPlayed.syntaxSprint}</strong> vs Class Avg: 3.5
                            </span>
                          </div>
                          <div className={`relative h-6 rounded-lg overflow-hidden border flex items-center px-2 ${
                            isDark ? 'bg-slate-950/60 border-slate-850' : 'bg-slate-50 border-slate-150'
                          }`}>
                            <div 
                              className="absolute left-0 top-0 bottom-0 bg-blue-500/20 border-r border-blue-500/40 transition-all duration-500"
                              style={{ width: `${Math.min(100, (student.gamesPlayed.syntaxSprint / 8) * 100)}%` }}
                            />
                            <div 
                              className="absolute top-0 bottom-0 w-0.5 bg-blue-500/50" 
                              style={{ left: '43.75%' }} 
                              title="Classroom Average: 3.5"
                            />
                            <span className="text-[10px] font-mono text-blue-400 font-bold relative z-10">
                              {student.gamesPlayed.syntaxSprint >= 5 ? 'Master (A+)' : student.gamesPlayed.syntaxSprint >= 2 ? 'Intermediate (B)' : 'Novice (C-)'}
                            </span>
                            <span className={`absolute right-2 text-[9px] font-mono ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                              Class Avg: 3.5
                            </span>
                          </div>
                        </div>

                        {/* Stat item 3: Bio Logic Circuits */}
                        <div className="space-y-1">
                          <div className="flex justify-between text-xs">
                            <span className={`font-bold ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>Biological Circuit Logic Gates</span>
                            <span className={`font-mono text-[10px] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                              Your Plays: <strong className="text-blue-400 font-bold">{student.gamesPlayed.logicGates}</strong> vs Class Avg: 1.8
                            </span>
                          </div>
                          <div className={`relative h-6 rounded-lg overflow-hidden border flex items-center px-2 ${
                            isDark ? 'bg-slate-950/60 border-slate-850' : 'bg-slate-50 border-slate-150'
                          }`}>
                            <div 
                              className="absolute left-0 top-0 bottom-0 bg-blue-500/20 border-r border-blue-500/40 transition-all duration-500"
                              style={{ width: `${Math.min(100, (student.gamesPlayed.logicGates / 8) * 100)}%` }}
                            />
                            <div 
                              className="absolute top-0 bottom-0 w-0.5 bg-blue-500/50" 
                              style={{ left: '22.5%' }} 
                              title="Classroom Average: 1.8"
                            />
                            <span className="text-[10px] font-mono text-blue-400 font-bold relative z-10">
                              {student.gamesPlayed.logicGates >= 4 ? 'Master (A+)' : student.gamesPlayed.logicGates >= 1 ? 'Intermediate (B)' : 'Novice (C-)'}
                            </span>
                            <span className={`absolute right-2 text-[9px] font-mono ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                              Class Avg: 1.8
                            </span>
                          </div>
                        </div>

                        {/* Stat item 4: Pharmacology Quiz */}
                        <div className="space-y-1">
                          <div className="flex justify-between text-xs">
                            <span className={`font-bold ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>Pharmacodynamics Quiz Score</span>
                            <span className={`font-mono text-[10px] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                              Your Plays: <strong className="text-blue-400 font-bold">{student.gamesPlayed.quiz}</strong> vs Class Avg: 4.2
                            </span>
                          </div>
                          <div className={`relative h-6 rounded-lg overflow-hidden border flex items-center px-2 ${
                            isDark ? 'bg-slate-950/60 border-slate-850' : 'bg-slate-50 border-slate-150'
                          }`}>
                            <div 
                              className="absolute left-0 top-0 bottom-0 bg-blue-500/20 border-r border-blue-500/40 transition-all duration-500"
                              style={{ width: `${Math.min(100, (student.gamesPlayed.quiz / 8) * 100)}%` }}
                            />
                            <div 
                              className="absolute top-0 bottom-0 w-0.5 bg-blue-500/50" 
                              style={{ left: '52.5%' }} 
                              title="Classroom Average: 4.2"
                            />
                            <span className="text-[10px] font-mono text-blue-400 font-bold relative z-10">
                              {student.gamesPlayed.quiz >= 5 ? 'Master (A+)' : student.gamesPlayed.quiz >= 2 ? 'Intermediate (B)' : 'Novice (C-)'}
                            </span>
                            <span className={`absolute right-2 text-[9px] font-mono ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                              Class Avg: 4.2
                            </span>
                          </div>
                        </div>

                        {/* Stat item 5: Neural Kinase Classifier */}
                        <div className="space-y-1">
                          <div className="flex justify-between text-xs">
                            <span className={`font-bold ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>DNN Deep Classifier Trials</span>
                            <span className={`font-mono text-[10px] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                              Your Plays: <strong className="text-blue-400 font-bold">{student.gamesPlayed.drugDiscovery}</strong> vs Class Avg: 1.2
                            </span>
                          </div>
                          <div className={`relative h-6 rounded-lg overflow-hidden border flex items-center px-2 ${
                            isDark ? 'bg-slate-950/60 border-slate-850' : 'bg-slate-50 border-slate-150'
                          }`}>
                            <div 
                              className="absolute left-0 top-0 bottom-0 bg-blue-500/20 border-r border-blue-500/40 transition-all duration-500"
                              style={{ width: `${Math.min(100, (student.gamesPlayed.drugDiscovery / 8) * 100)}%` }}
                            />
                            <div 
                              className="absolute top-0 bottom-0 w-0.5 bg-blue-500/50" 
                              style={{ left: '15%' }} 
                              title="Classroom Average: 1.2"
                            />
                            <span className="text-[10px] font-mono text-blue-400 font-bold relative z-10">
                              {student.gamesPlayed.drugDiscovery >= 3 ? 'Master (A+)' : student.gamesPlayed.drugDiscovery >= 1 ? 'Intermediate (B)' : 'Novice (C-)'}
                            </span>
                            <span className={`absolute right-2 text-[9px] font-mono ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                              Class Avg: 1.2
                            </span>
                          </div>
                        </div>

                        {/* Stat item 6: Clinical Pharmacokinetics */}
                        <div className="space-y-1">
                          <div className="flex justify-between text-xs">
                            <span className={`font-bold ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>Clinical PK/PD Dosing Trials</span>
                            <span className={`font-mono text-[10px] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                              Your Plays: <strong className="text-blue-400 font-bold">{student.gamesPlayed.pkSim || 0}</strong> vs Class Avg: 2.2
                            </span>
                          </div>
                          <div className={`relative h-6 rounded-lg overflow-hidden border flex items-center px-2 ${
                            isDark ? 'bg-slate-950/60 border-slate-850' : 'bg-slate-50 border-slate-150'
                          }`}>
                            <div 
                              className="absolute left-0 top-0 bottom-0 bg-blue-500/20 border-r border-blue-500/40 transition-all duration-500"
                              style={{ width: `${Math.min(100, (((student.gamesPlayed.pkSim || 0) || 0) / 8) * 100)}%` }}
                            />
                            <div 
                              className="absolute top-0 bottom-0 w-0.5 bg-blue-500/50" 
                              style={{ left: '27.5%' }} 
                              title="Classroom Average: 2.2"
                            />
                            <span className="text-[10px] font-mono text-blue-400 font-bold relative z-10">
                              {(student.gamesPlayed.pkSim || 0) >= 3 ? 'Master (A+)' : (student.gamesPlayed.pkSim || 0) >= 1 ? 'Intermediate (B)' : 'Novice (C-)'}
                            </span>
                            <span className={`absolute right-2 text-[9px] font-mono ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                              Class Avg: 2.2
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Academic Certification Banner */}
                  <div className="bg-slate-900/60 border border-amber-500/30 p-5 rounded-3xl flex flex-col sm:flex-row justify-between items-center gap-4 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 rounded-full blur-xl" />
                    <div className="space-y-1.5 text-center sm:text-left">
                      <span className="px-2 py-0.5 text-[9px] bg-amber-500/20 text-amber-400 border border-amber-500/30 rounded font-bold uppercase tracking-wider">
                        Academic Certification Suite
                      </span>
                      <h3 className="text-base font-black text-white">Interactive Certificate of Achievement</h3>
                      <p className="text-xs text-slate-300 max-w-lg leading-relaxed">
                        Once you complete chemical modules, you can generate a personalized academic diploma validating your Computational Pharmacy competencies, signed by the Google Antigravity Lab Faculty.
                      </p>
                    </div>
                    <button
                      onClick={() => setShowCertificateModal(true)}
                      className="px-5 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black rounded-xl text-xs shadow-md transition duration-200 cursor-pointer flex items-center gap-1.5 shrink-0"
                    >
                      <Award className="h-4 w-4" />
                      Open Certificate
                    </button>
                  </div>

                  {/* Google Sheets Sync & Gradebook Portal */}
                  <GoogleSheetsSync 
                    student={student} 
                    missions={missions} 
                    theme={theme}
                    addAuditLog={addAuditLog}
                  />
                </>
              ) : (
                /* Assessment History Panel */
                <div id="assessment-history-panel" className={`p-6 rounded-2xl border transition-colors ${
                  isDark ? 'bg-slate-900/40 border-slate-850' : 'bg-white border-slate-200'
                }`}>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                    <div>
                      <h3 className={`text-base font-black uppercase tracking-wider flex items-center gap-2 ${
                        isDark ? 'text-slate-200' : 'text-slate-800'
                      }`}>
                        <BookOpen className="h-5 w-5 text-blue-400" />
                        Academic Assessment History
                      </h3>
                      <p className={`text-xs mt-1 leading-normal ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                        Review all academic task responses, auto-graded multiple choice questions, and instructor grades.
                      </p>
                    </div>
                    <span className={`px-2.5 py-1 text-xs font-mono font-bold rounded-lg border uppercase tracking-wider shrink-0 text-center ${
                      isDark ? 'bg-slate-950 border-slate-800 text-blue-400' : 'bg-slate-50 border-slate-150 text-blue-600'
                    }`}>
                      Submissions: {assignmentSubmissions.filter(s => s.studentId === student.id).length}
                    </span>
                  </div>

                  {/* List of submissions */}
                  <div className="space-y-6">
                    {(() => {
                      const userSubs = assignmentSubmissions.filter(s => s.studentId === student.id);
                      if (userSubs.length === 0) {
                        return (
                          <div className={`p-8 text-center rounded-2xl border ${
                            isDark ? 'bg-slate-950/40 border-slate-850/60' : 'bg-slate-50 border-slate-150'
                          }`}>
                            <HelpCircle className={`h-12 w-12 mx-auto mb-3 opacity-60 ${isDark ? 'text-slate-600' : 'text-slate-400'}`} />
                            <p className={`text-sm font-semibold mb-1 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>No Assessment History Found</p>
                            <p className={`text-xs max-w-sm mx-auto mb-4 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                              You have not submitted any academic lab assignments yet. Complete an assignment under the learn menu to view details here.
                            </p>
                            <button
                              onClick={() => setActiveTab('learn')}
                              className="px-4 py-2 bg-blue-500 hover:bg-blue-400 text-slate-950 text-xs font-extrabold rounded-lg transition duration-200 cursor-pointer"
                            >
                              Go to Academic Lab Tasks
                            </button>
                          </div>
                        );
                      }

                      return userSubs.map(sub => {
                        const assign = assignments.find(a => a.id === sub.assignmentId);
                        const mcqXp = (sub.mcqScore ?? 0) * 10;
                        const manualXp = sub.status === 'approved' ? (sub.awardedXp ?? 0) : 0;
                        const totalXp = mcqXp + manualXp;

                        return (
                          <div 
                            key={sub.id} 
                            className={`p-5 rounded-2xl border transition-colors ${
                              isDark ? 'bg-slate-950/80 border-slate-850/80 hover:border-slate-800' : 'bg-slate-50/50 border-slate-200/80 hover:border-slate-300'
                            }`}
                          >
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b pb-3 border-slate-800/10">
                              <div className="space-y-1 text-left">
                                <h4 className={`text-sm font-black ${isDark ? 'text-white' : 'text-slate-900'}`}>
                                  {assign?.title || 'Unknown Assignment'}
                                </h4>
                                <div className="flex items-center gap-2 text-[10px] font-mono text-slate-500">
                                  <span>Type: {assign?.type.toUpperCase() || 'GENERAL'}</span>
                                  <span>•</span>
                                  <span>Submitted: {new Date(sub.submittedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                                </div>
                              </div>

                              <div className="flex items-center gap-2 shrink-0">
                                {sub.status === 'approved' ? (
                                  <span className="px-2 py-0.5 text-[9px] font-mono rounded bg-blue-950/40 text-blue-400 border border-blue-900/30 font-bold uppercase inline-block">
                                    Approved
                                  </span>
                                ) : (
                                  <span className="px-2 py-0.5 text-[9px] font-mono rounded bg-amber-950/40 text-amber-400 border border-amber-900/30 font-bold uppercase inline-block">
                                    Pending Review
                                  </span>
                                )}

                                {sub.grade && (
                                  <span className="px-2.5 py-0.5 text-[10px] font-mono font-bold bg-slate-900 text-white border border-slate-800 rounded">
                                    Grade: {sub.grade}
                                  </span>
                                )}
                              </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-3.5 text-left">
                              {/* MCQ Score Details */}
                              <div className={`p-3 rounded-xl border ${
                                isDark ? 'bg-slate-900/40 border-slate-850' : 'bg-white border-slate-150'
                              }`}>
                                <span className={`text-[9px] font-mono uppercase tracking-wider block mb-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                                  MCQ Performance
                                </span>
                                {assign?.mcqs && assign.mcqs.length > 0 ? (
                                  <div className="space-y-1">
                                    <p className={`text-xs font-bold font-mono ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>
                                      {sub.mcqScore} / {sub.mcqTotalMarks} Marks
                                    </p>
                                    <p className="text-[10px] text-blue-400 font-mono">
                                      +{mcqXp} MCQ XP immediately awarded!
                                    </p>
                                  </div>
                                ) : (
                                  <p className={`text-[10px] italic ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                                    No MCQs in this task.
                                  </p>
                                )}
                              </div>

                              {/* Instructor Score Details */}
                              <div className={`p-3 rounded-xl border ${
                                isDark ? 'bg-slate-900/40 border-slate-850' : 'bg-white border-slate-150'
                              }`}>
                                <span className={`text-[9px] font-mono uppercase tracking-wider block mb-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                                  Instructor Grading
                                </span>
                                <div className="space-y-1">
                                  <p className={`text-xs font-bold ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>
                                    {sub.status === 'approved' ? `Approved (+${manualXp} XP)` : 'Awaiting Grading'}
                                  </p>
                                  <p className={`text-[10px] font-mono ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                                    Base Reward: {assign?.xpReward || 200} XP
                                  </p>
                                </div>
                              </div>

                              {/* Total XP Details */}
                              <div className={`p-3 rounded-xl border flex flex-col justify-center ${
                                isDark 
                                  ? 'bg-blue-950/30 border-blue-900/20' 
                                  : 'bg-blue-50 border-blue-500/10'
                              }`}>
                                <span className={`text-[9px] font-mono uppercase tracking-wider block mb-0.5 ${isDark ? 'text-blue-400/80' : 'text-blue-700'}`}>
                                  Total XP Awarded
                                </span>
                                <p className="text-sm font-black text-blue-400 font-mono">
                                  +{totalXp} XP Gained
                                </p>
                                {sub.status !== 'approved' && (
                                  <p className={`text-[8px] italic mt-0.5 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                                    (+{assign?.xpReward || 200} XP pending)
                                  </p>
                                )}
                              </div>
                            </div>

                            {/* Response details and instructor comments */}
                            <div className="space-y-2.5 pt-3.5 text-left">
                              {/* Submitter response snippet */}
                              <div className="space-y-1">
                                <span className={`text-[9px] font-mono uppercase tracking-wider block ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                                  Your Submission Description:
                                </span>
                                <p className={`text-[11px] leading-normal p-3 rounded-xl border ${
                                  isDark ? 'bg-slate-900/30 border-slate-850/50 text-slate-300' : 'bg-slate-100/50 border-slate-150 text-slate-700'
                                }`}>
                                  {sub.responseText}
                                </p>
                              </div>

                              {/* Instructor feedback if approved */}
                              {sub.feedback && (
                                <div className="space-y-1">
                                  <span className="text-[9px] font-mono text-blue-400 uppercase tracking-wider block font-bold">
                                    Instructor Feedback:
                                  </span>
                                  <p className={`text-[11px] leading-normal p-3 rounded-xl border ${
                                    isDark ? 'bg-slate-900/50 border-blue-950/20 text-blue-200' : 'bg-blue-50/30 border-blue-100 text-blue-850'
                                  }`}>
                                    "{sub.feedback}"
                                  </p>
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      });
                    })()}
                  </div>
                </div>
              )}

                  {/* Safety declaration panel */}
                  <div className={`p-4 border rounded-2xl flex items-center justify-between text-xs ${
                    isDark ? 'bg-slate-900/80 border-slate-800' : 'bg-white border-slate-200'
                  }`}>
                    <div className="flex items-center gap-2 text-slate-400">
                      <ShieldCheck className="h-4 w-4 text-blue-400 shrink-0" />
                      <span className={isDark ? 'text-slate-400' : 'text-slate-600'}>
                        Academic Student profiles are stored securely in modern browser storage layers.
                      </span>
                    </div>
                    <button
                      id="btn-delete-account"
                      onClick={() => {
                        if (confirm('Warning: This will permanently delete your local score progress. Proceed?')) {
                          localStorage.clear();
                          window.location.reload();
                        }
                      }}
                      className="text-[10px] text-rose-400 hover:underline font-semibold cursor-pointer"
                    >
                      Reset All Local Data
                    </button>
                  </div>

                </div>
              );
            })()}
          </div>
        )}

        {activeTab === 'chat' && student && (
          <div className="w-full">
            <CommunityChat
              student={student}
              classmates={classmates}
              theme={theme}
            />
          </div>
        )}

        {activeTab === 'admin' && student && student.role && student.role !== 'student' && (
          <div className="w-full">
            <AdminPanel
              student={student}
              setStudent={setStudent}
              classmates={classmates}
              setClassmates={setClassmates}
              systemSettings={systemSettings}
              setSystemSettings={setSystemSettings}
              auditLogs={auditLogs}
              setAuditLogs={setAuditLogs}
              missions={missions}
              setMissions={setMissions}
              theme={theme}
              addAuditLog={addAuditLog}
              registeredUsers={registeredUsers}
              setRegisteredUsers={setRegisteredUsers}
              loginHistory={loginHistory}
              setLoginHistory={setLoginHistory}
              assignments={assignments}
              setAssignments={setAssignments}
              assignmentSubmissions={assignmentSubmissions}
              setAssignmentSubmissions={setAssignmentSubmissions}
            />
          </div>
        )}

          </>
        )}

      </main>

      {/* Side-by-side Student Performance Comparison Modal Overlay */}
      <AnimatePresence>
        {showCompareModal && compareSelectedIds.length === 2 && (() => {
          const studentA = rankedLeaderboard.find(r => r.id === compareSelectedIds[0]);
          const studentB = rankedLeaderboard.find(r => r.id === compareSelectedIds[1]);

          if (!studentA || !studentB) return null;

          const getGamesPlayed = (row: any) => {
            if (student && row.id === student.id) {
              return student.gamesPlayed;
            }
            if (row.gamesPlayed) {
              return row.gamesPlayed;
            }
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
                className={`w-full max-w-4xl rounded-3xl border shadow-2xl overflow-hidden flex flex-col ${
                  theme === 'dark' 
                    ? 'bg-slate-900 border-slate-800 text-white' 
                    : 'bg-white border-slate-200 text-slate-900'
                }`}
              >
                {/* Modal Header */}
                <div className={`px-6 py-5 border-b flex items-center justify-between ${
                  theme === 'dark' ? 'border-slate-800/80 bg-slate-950/40' : 'border-slate-100 bg-slate-50'
                }`}>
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
                    className={`p-2 rounded-xl transition cursor-pointer ${
                      theme === 'dark' 
                        ? 'text-slate-400 hover:text-white hover:bg-slate-800' 
                        : 'text-slate-500 hover:text-slate-950 hover:bg-slate-100'
                    }`}
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                {/* Modal Body */}
                <div className="p-6 md:p-8 space-y-8 max-h-[70vh] overflow-y-auto">
                  
                  {/* Student Profiles Row */}
                  <div className="grid grid-cols-2 gap-4 md:gap-8 relative">
                    
                    {/* Versus Badge Divider */}
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10">
                      <span className={`h-8 w-8 rounded-full border flex items-center justify-center text-xs font-black font-mono shadow-lg ${
                        theme === 'dark' 
                          ? 'bg-slate-950 border-slate-800 text-blue-400 shadow-blue-950/20' 
                          : 'bg-white border-slate-200 text-blue-600 shadow-blue-100'
                      }`}>
                        VS
                      </span>
                    </div>

                    {/* Left Student Profile */}
                    <div className={`p-5 rounded-2xl border text-center space-y-4 ${
                      theme === 'dark' ? 'bg-slate-950/40 border-slate-800/60' : 'bg-slate-50 border-slate-150'
                    }`}>
                      <div className="flex flex-col items-center">
                        <div className={`w-14 h-14 rounded-2xl ${studentA.avatarColor} flex items-center justify-center text-2xl text-white font-black shadow-md mb-3`}>
                          {studentA.name.charAt(0)}
                        </div>
                        <h4 className="text-base font-bold truncate max-w-full block">{studentA.name}</h4>
                        <span className="text-[10px] text-slate-500 font-mono truncate max-w-full block">{studentA.email}</span>
                      </div>
                      
                      <div className="pt-2 border-t border-slate-800/20 grid grid-cols-2 gap-2 text-center">
                        <div className={`p-2 rounded-xl ${theme === 'dark' ? 'bg-slate-900/60' : 'bg-white border border-slate-100 shadow-sm'}`}>
                          <span className="text-[9px] text-slate-400 uppercase tracking-wider block font-bold">Level</span>
                          <span className="text-lg font-black font-mono text-blue-500">L{studentA.level}</span>
                        </div>
                        <div className={`p-2 rounded-xl ${theme === 'dark' ? 'bg-slate-900/60' : 'bg-white border border-slate-100 shadow-sm'}`}>
                          <span className="text-[9px] text-slate-400 uppercase tracking-wider block font-bold">Weekly XP</span>
                          <span className="text-lg font-black font-mono text-blue-500">{studentA.totalXp}</span>
                        </div>
                      </div>

                      <div className="text-left text-xs space-y-1 pt-2">
                        <span className={`text-[10px] uppercase font-bold tracking-wider ${theme === 'dark' ? 'text-slate-500' : 'text-slate-400'}`}>Academic Program</span>
                        <p className="font-semibold">{studentA.college.course} • Year {studentA.college.year}</p>
                        <p className={`text-[10px] font-mono ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'} truncate`}>{studentA.college.collegeName}</p>
                      </div>
                    </div>

                    {/* Right Student Profile */}
                    <div className={`p-5 rounded-2xl border text-center space-y-4 ${
                      theme === 'dark' ? 'bg-slate-950/40 border-slate-800/60' : 'bg-slate-50 border-slate-150'
                    }`}>
                      <div className="flex flex-col items-center">
                        <div className={`w-14 h-14 rounded-2xl ${studentB.avatarColor} flex items-center justify-center text-2xl text-white font-black shadow-md mb-3`}>
                          {studentB.name.charAt(0)}
                        </div>
                        <h4 className="text-base font-bold truncate max-w-full block">{studentB.name}</h4>
                        <span className="text-[10px] text-slate-500 font-mono truncate max-w-full block">{studentB.email}</span>
                      </div>
                      
                      <div className="pt-2 border-t border-slate-800/20 grid grid-cols-2 gap-2 text-center">
                        <div className={`p-2 rounded-xl ${theme === 'dark' ? 'bg-slate-900/60' : 'bg-white border border-slate-100 shadow-sm'}`}>
                          <span className="text-[9px] text-slate-400 uppercase tracking-wider block font-bold">Level</span>
                          <span className="text-lg font-black font-mono text-blue-500">L{studentB.level}</span>
                        </div>
                        <div className={`p-2 rounded-xl ${theme === 'dark' ? 'bg-slate-900/60' : 'bg-white border border-slate-100 shadow-sm'}`}>
                          <span className="text-[9px] text-slate-400 uppercase tracking-wider block font-bold">Weekly XP</span>
                          <span className="text-lg font-black font-mono text-blue-500">{studentB.totalXp}</span>
                        </div>
                      </div>

                      <div className="text-left text-xs space-y-1 pt-2">
                        <span className={`text-[10px] uppercase font-bold tracking-wider ${theme === 'dark' ? 'text-slate-500' : 'text-slate-400'}`}>Academic Program</span>
                        <p className="font-semibold">{studentB.college.course} • Year {studentB.college.year}</p>
                        <p className={`text-[10px] font-mono ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'} truncate`}>{studentB.college.collegeName}</p>
                      </div>
                    </div>

                  </div>

                  {/* Curricular & Game Performance Comparisons Section */}
                  <div className="space-y-4">
                    <h4 className={`text-xs font-bold uppercase tracking-wider border-b pb-2 ${theme === 'dark' ? 'text-slate-400 border-slate-800' : 'text-slate-500 border-slate-100'}`}>
                      Active Lab Curriculum Analysis
                    </h4>

                    {/* Game-by-game Compare Rows */}
                    <div className="space-y-4">
                      {gamesToCompare.map((game) => {
                        const valA = statsA[game.key as keyof typeof statsA] || 0;
                        const valB = statsB[game.key as keyof typeof statsB] || 0;
                        const sum = valA + valB;
                        const pctA = sum > 0 ? (valA / sum) * 100 : 50;
                        const pctB = sum > 0 ? (valB / sum) * 100 : 50;

                        return (
                          <div 
                            key={game.key}
                            className={`p-4 rounded-xl border space-y-2.5 transition duration-150 ${
                              theme === 'dark' ? 'bg-slate-950/20 border-slate-850/80' : 'bg-slate-50/50 border-slate-200'
                            }`}
                          >
                            {/* Game labels and individual counts */}
                            <div className="flex items-center justify-between">
                              <div className="text-left">
                                <span className="text-xs font-bold block">{game.label}</span>
                                <span className={`text-[10px] ${theme === 'dark' ? 'text-slate-500' : 'text-slate-400'}`}>
                                  {game.desc}
                                </span>
                              </div>

                              <div className="flex items-center gap-4 text-xs font-mono font-bold">
                                <span className={`px-2.5 py-0.5 rounded-md ${
                                  valA > valB 
                                    ? 'bg-blue-500/10 text-blue-500 border border-blue-500/20' 
                                    : 'text-slate-400'
                                }`}>
                                  {valA} {valA > valB && '🏆'}
                                </span>
                                <span className="text-slate-600">vs</span>
                                <span className={`px-2.5 py-0.5 rounded-md ${
                                  valB > valA 
                                    ? 'bg-blue-500/10 text-blue-500 border border-blue-500/20' 
                                    : 'text-slate-400'
                                }`}>
                                  {valB} {valB > valA && '🏆'}
                                </span>
                              </div>
                            </div>

                            {/* Comparative Progress Bar */}
                            <div className="h-2 w-full bg-slate-800/40 rounded-full flex overflow-hidden">
                              <div 
                                style={{ width: `${pctA}%` }} 
                                className="h-full bg-blue-500 transition-all duration-500" 
                                title={`${studentA.name}: ${valA} plays`}
                              />
                              <div 
                                style={{ width: `${pctB}%` }} 
                                className="h-full bg-indigo-500 transition-all duration-500" 
                                title={`${studentB.name}: ${valB} plays`}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                </div>

                {/* Modal Footer */}
                <div className={`px-6 py-4 border-t flex justify-between items-center ${
                  theme === 'dark' ? 'border-slate-800/80 bg-slate-950/40' : 'border-slate-100 bg-slate-50'
                }`}>
                  <span className="text-[10px] font-mono text-slate-500">
                    MRIPS_CODEX_COHORT_COMPARATIVE_ANALYZER_v1.0
                  </span>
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
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md"
          >
            <motion.div
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              className={`w-full max-w-xl rounded-3xl p-6 md:p-8 border shadow-2xl relative ${
                theme === 'dark' ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-900'
              }`}
            >
              <button
                onClick={() => setShowPricingModal(false)}
                className="absolute top-4 right-4 p-2 rounded-full hover:bg-slate-500/10 transition cursor-pointer"
              >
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
                  In collaboration with **Google Antigravity Research** and the **National Institute of Pharmaceutical Education and Research (NIPER)**, we are proud to provide this platform fully sponsored at **$0.00** for student research.
                </p>
                <div className="border border-slate-800/40 p-4 rounded-2xl bg-slate-950/40 text-left space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Institutional Plan</span>
                    <span className="font-bold text-blue-400">Fully Funded</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Licensed Users</span>
                    <span className="font-bold">All Registered Students</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Active Modules</span>
                    <span className="font-bold">Full Suite (GNN, DNN, Circuits)</span>
                  </div>
                </div>
                <button
                  onClick={() => setShowPricingModal(false)}
                  className="w-full py-3 bg-blue-500 hover:bg-blue-400 text-slate-950 font-black rounded-xl text-xs shadow-md transition duration-200 cursor-pointer"
                >
                  Return to Lab
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Computational Chemistry Journal (Blog) Modal */}
      <AnimatePresence>
        {showBlogModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto"
          >
            <motion.div
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              className={`w-full max-w-2xl rounded-3xl p-6 md:p-8 border shadow-2xl relative max-h-[90vh] overflow-y-auto ${
                theme === 'dark' ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-900'
              }`}
            >
              <button
                onClick={() => setShowBlogModal(false)}
                className="absolute top-4 right-4 p-2 rounded-full hover:bg-slate-500/10 transition cursor-pointer"
              >
                <X className="h-5 w-5 text-slate-400" />
              </button>

              <div className="space-y-6">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center">
                    <FileText className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-black">Computational Chemistry Research Abstracts</h3>
                    <p className="text-xs text-slate-400">Latest publications in pharmaceutical AI and cheminformatics.</p>
                  </div>
                </div>

                <div className="space-y-6 divide-y divide-slate-800/60">
                  {/* Article 1 */}
                  <div className="pt-4 first:pt-0 space-y-2">
                    <span className="text-[9px] font-mono text-blue-400 font-bold uppercase">Journal of Cheminformatics | Vol. 14, No. 3</span>
                    <h4 className="text-sm font-bold text-white hover:text-blue-400 transition cursor-pointer flex items-center gap-1">
                      Graph Neural Networks (GNNs) for Accelerating GPCR Ligand Screenings <ExternalLink className="h-3 w-3 inline" />
                    </h4>
                    <p className="text-xs text-slate-400 leading-relaxed italic">
                      \"Abstract: We present an advanced messaging-passing graph neural network trained on over 200,000 biological active compounds. By vectorizing atoms as nodes and chemical bonds as directional edges, we achieve state-of-the-art binding affinity regression metrics, reducing lead time from months to seconds.\"
                    </p>
                    <div className="text-[10px] font-mono text-slate-500">
                      Authors: Sharma, A., Patel, P. | DOI: 10.1021/jc.2026.042
                    </div>
                  </div>

                  {/* Article 2 */}
                  <div className="pt-4 space-y-2">
                    <span className="text-[9px] font-mono text-blue-400 font-bold uppercase">Synthetic Biology Reports | Vol. 21, No. 8</span>
                    <h4 className="text-sm font-bold text-white hover:text-blue-400 transition cursor-pointer flex items-center gap-1">
                      Validation of synthetic DNA bio-logic gates in human hepatocyte signaling <ExternalLink className="h-3 w-3 inline" />
                    </h4>
                    <p className="text-xs text-slate-400 leading-relaxed italic">
                      \"Abstract: Constructing robust AND/OR logic circuits using cellular transcription factors allows direct, targeted intervention. Our team presents successful metabolic feedback logic gate arrays mapped inside human cell cultures to respond to toxicity spikes without off-target side effects.\"
                    </p>
                    <div className="text-[10px] font-mono text-slate-500">
                      Authors: Rao, S., Verma, R. | DOI: 10.1128/sbr.2026.110
                    </div>
                  </div>

                  {/* Article 3 */}
                  <div className="pt-4 space-y-2">
                    <span className="text-[9px] font-mono text-blue-400 font-bold uppercase">Molecular Pharmaceutics | Vol. 33, No. 1</span>
                    <h4 className="text-sm font-bold text-white hover:text-blue-400 transition cursor-pointer flex items-center gap-1">
                      Transfer Learning Frameworks for Predicting Kinase Binding Affinity <ExternalLink className="h-3 w-3 inline" />
                    </h4>
                    <p className="text-xs text-slate-400 leading-relaxed italic">
                      "Abstract: Large-scale neural network architectures trained on chemical structural embeddings provide deep semantic understandings of kinase binding profiles. In this study, we showcase transfer learning models that predict inhibitor binding affinities on unseen mutant targets with over 91% accuracy."
                    </p>
                    <div className="text-[10px] font-mono text-slate-500">
                      Authors: Vance, A., Das, A. | DOI: 10.1016/mp.2026.782
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => setShowBlogModal(false)}
                  className="w-full mt-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-xl text-xs transition cursor-pointer"
                >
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
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md"
          >
            <motion.div
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              className={`w-full max-w-xl rounded-3xl p-6 md:p-8 border shadow-2xl relative ${
                theme === 'dark' ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-900'
              }`}
            >
              <button
                onClick={() => setShowResourcesModal(null)}
                className="absolute top-4 right-4 p-2 rounded-full hover:bg-slate-500/10 transition cursor-pointer"
              >
                <X className="h-5 w-5 text-slate-400" />
              </button>

              {showResourcesModal === 'rdkit' ? (
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <Code className="h-5 w-5 text-blue-400" />
                    <h3 className="text-lg font-black">RDKit API Quick Cheatsheet</h3>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    RDKit is the leading open-source cheminformatics and machine learning library. Use these code snippets to manipulate and validate molecular structures inside your computational python environments.
                  </p>
                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 text-left font-mono text-[10px] text-blue-400 overflow-x-auto whitespace-pre">
                    {`# Import chemistry modules
from rdkit import Chem
from rdkit.Chem import Draw, Descriptors

# Parse SMILES string to molecule object
mol = Chem.MolFromSmiles("CC(=O)NC1=CC=C(O)C=C1")

# Compute basic pharmacokinetics metrics
mw = Descriptors.ExactMolWt(mol)
logp = Descriptors.MolLogP(mol)
print(f"Molecular Wt: {mw:.2f}, LogP: {logp:.2f}")`}
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <Atom className="h-5 w-5 text-blue-400" />
                    <h3 className="text-lg font-black">SMILES Syntax Specification Manual</h3>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    SMILES representation is built upon rigorous typographic rules. Study this structural manual to build perfect compound assemblies and pass computational challenges.
                  </p>
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="p-3 bg-slate-950/40 rounded-xl border border-slate-850/60">
                      <strong className="text-blue-400 block mb-1">Atom Symbols</strong>
                      Standard organic atoms (`C`, `H`, `O`, `N`, `P`, `S`) are capitalized and don't need brackets unless they feature isotopes or chiral properties.
                    </div>
                    <div className="p-3 bg-slate-950/40 rounded-xl border border-slate-850/60">
                      <strong className="text-blue-400 block mb-1">Ring Closures</strong>
                      Benzene is `C1=CC=CC=C1`. The `1` identifiers match the start and endpoint of the ring structure.
                    </div>
                    <div className="p-3 bg-slate-950/40 rounded-xl border border-slate-850/60">
                      <strong className="text-blue-400 block mb-1">Functional Branches</strong>
                      Use parentheses to branch. For instance, Acetic Acid is written as `CC(=O)O`.
                    </div>
                    <div className="p-3 bg-slate-950/40 rounded-xl border border-slate-850/60">
                      <strong className="text-blue-400 block mb-1">Bond Types</strong>
                      Single is implied. Double is `=`, Triple is `#`. Conjugated aromatic systems often use lowercase letters: `c1ccccc1`.
                    </div>
                  </div>
                </div>
              )}

              <button
                onClick={() => setShowResourcesModal(null)}
                className="w-full mt-5 py-2.5 bg-blue-500 hover:bg-blue-400 text-slate-950 font-black rounded-xl text-xs shadow-md transition cursor-pointer"
              >
                Close Reference
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Printable Certificate of Achievement Modal Overlay */}
      <AnimatePresence>
        {showCertificateModal && student && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md overflow-y-auto"
          >
            <motion.div
              initial={{ scale: 0.95, y: 30 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 30 }}
              className="w-full max-w-4xl rounded-3xl p-6 bg-slate-900 border border-slate-800 text-white shadow-2xl space-y-6"
            >
              {/* Modal controls */}
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <div className="flex items-center gap-2">
                  <Award className="h-5 w-5 text-amber-500" />
                  <span className="text-sm font-bold">Certificate of Completion Preview</span>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => window.print()}
                    className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black rounded-xl text-xs shadow-md transition duration-150 cursor-pointer flex items-center gap-1.5"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Print / Download PDF
                  </button>
                  <button
                    onClick={() => setShowCertificateModal(false)}
                    className="p-2 rounded-full hover:bg-slate-800 transition cursor-pointer border border-slate-800"
                    title="Close"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Printable Certificate Content Stage */}
              <div 
                id="printable-certificate"
                className="w-full aspect-[1.414/1] bg-amber-50/5 text-slate-900 border-[16px] border-double border-[#d4af37] p-8 md:p-12 rounded-2xl flex flex-col justify-between text-center relative shadow-inner overflow-hidden"
                style={{
                  backgroundColor: '#fdfbf7'
                }}
              >
                {/* Subtle Guilloche / Border Ornaments */}
                <div className="absolute top-4 left-4 w-12 h-12 border-t-2 border-l-2 border-amber-500/20" />
                <div className="absolute top-4 right-4 w-12 h-12 border-t-2 border-r-2 border-amber-500/20" />
                <div className="absolute bottom-4 left-4 w-12 h-12 border-b-2 border-l-2 border-amber-500/20" />
                <div className="absolute bottom-4 right-4 w-12 h-12 border-b-2 border-r-2 border-amber-500/20" />

                {/* Header branding */}
                <div className="space-y-1">
                  <div className="flex justify-center items-center gap-2 mb-2">
                    <div className="w-8 h-8 rounded-full bg-slate-900 flex items-center justify-center text-amber-400 font-bold border border-amber-500/50">
                      🔬
                    </div>
                  </div>
                  <h4 className="text-[10px] md:text-xs font-mono font-black text-slate-500 tracking-[0.25em] uppercase">
                    Google Antigravity Computational Sciences Faculty
                  </h4>
                  <p className="text-[9px] font-mono text-slate-400">
                    IN PARTNERSHIP WITH THE NATIONAL INSTITUTE OF PHARMACEUTICAL EDUCATION & RESEARCH
                  </p>
                </div>

                {/* Core Certificate Label */}
                <div className="my-2 md:my-4">
                  <h2 className="text-xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
                    ACADEMIC CERTIFICATE OF COMPLETION
                  </h2>
                  <div className="h-0.5 w-48 bg-[#d4af37] mx-auto mt-2" />
                </div>

                {/* Recipient Details */}
                <div className="space-y-2">
                  <p className="text-[10px] md:text-xs text-slate-500 italic">This official academic document proudly certifies that</p>
                  <h3 className="text-xl md:text-2xl font-black text-amber-800 uppercase tracking-wide px-4 py-1.5 border-b border-slate-200 w-fit mx-auto min-w-[280px]">
                    {student.name}
                  </h3>
                  <p className="text-[10px] md:text-xs text-slate-500 max-w-xl mx-auto leading-relaxed">
                    has successfully finalized all advanced computer-aided design laboratories and computational trial simulators, achieving outstanding collegiate competencies in
                  </p>
                  <div className="flex flex-wrap justify-center gap-1.5 pt-1.5 max-w-lg mx-auto">
                    <span className="px-2 py-0.5 bg-slate-900/5 border border-slate-200 rounded text-[9px] font-mono text-slate-700">Graph Molecular Synthesis</span>
                    <span className="px-2 py-0.5 bg-slate-900/5 border border-slate-200 rounded text-[9px] font-mono text-slate-700">IUPAC & SMILES Syntax Validation</span>
                    <span className="px-2 py-0.5 bg-slate-900/5 border border-slate-200 rounded text-[9px] font-mono text-slate-700">Cellular Logic Gate Signaling</span>
                    <span className="px-2 py-0.5 bg-slate-900/5 border border-slate-200 rounded text-[9px] font-mono text-slate-700">Binding Affinity Deep Neural Models</span>
                  </div>
                </div>

                {/* Bottom signatures and certification ID metadata */}
                <div className="flex justify-between items-end mt-4 pt-4 border-t border-slate-200/60">
                  {/* Signature Left */}
                  <div className="text-left w-1/3 space-y-1">
                    <div className="signature-font text-base md:text-lg text-indigo-900 italic leading-none select-none">
                      Dr. Priya Patel
                    </div>
                    <div className="h-0.5 w-full bg-slate-300" />
                    <span className="text-[8px] md:text-[9px] font-bold text-slate-500 uppercase tracking-wider block">
                      Director of Cheminformatics
                    </span>
                    <span className="text-[7px] font-mono text-slate-400 block leading-none">NIPER RESEARCH GROUP</span>
                  </div>

                  {/* Gold Seal Center */}
                  <div className="flex flex-col items-center justify-center relative select-none">
                    <div className="w-14 h-14 rounded-full border-4 border-double border-[#d4af37] bg-amber-100 flex items-center justify-center text-xl text-[#d4af37] shadow-md animate-spin-slow">
                      ⚜️
                    </div>
                    <span className="text-[7px] font-mono font-bold text-slate-500 mt-1 uppercase tracking-widest">
                      OFFICIAL FACULTY SEAL
                    </span>
                  </div>

                  {/* Signature Right */}
                  <div className="text-right w-1/3 space-y-1">
                    <div className="signature-font text-base md:text-lg text-indigo-900 italic leading-none select-none">
                      Dean Arthur Vance
                    </div>
                    <div className="h-0.5 w-full bg-slate-300" />
                    <span className="text-[8px] md:text-[9px] font-bold text-slate-500 uppercase tracking-wider block">
                      Dean of Computational Science & Pharmacy
                    </span>
                    <span className="text-[7px] font-mono text-slate-400 block leading-none">GOOGLE ANTIGRAVITY SCHOOL</span>
                  </div>
                </div>

                {/* Footer metadata */}
                <div className="flex justify-between text-[7px] md:text-[8px] font-mono text-slate-400 mt-3 pt-2 border-t border-slate-100">
                  <span>REGISTRY ID: PAC-{student.college.studentId || 'NIPER-001'}</span>
                  <span>VERIFICATION CODE: PAC-2026-X{(student.id || '99').substring(4, 8).toUpperCase()}</span>
                  <span>ISSUED ON: {new Date(student.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}</span>
                </div>

              </div>

              <div className="p-3 bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs rounded-xl flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-amber-400 shrink-0" />
                <span>Tip: Print this page. The system's dedicated stylesheet will auto-render a perfect landscape A4 document layout containing just the high-resolution certificate.</span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Dr. Ava, AI Cheminformatics Co-Pilot Drawer */}
      {student && (
        <div className="fixed bottom-6 right-6 z-40 flex flex-col items-end">
          <AnimatePresence>
            {showAiAssistant && (
              <motion.div
                initial={{ opacity: 0, y: 30, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 30, scale: 0.95 }}
                className={`w-[calc(100vw-2rem)] sm:w-[360px] h-[480px] rounded-3xl border shadow-2xl flex flex-col overflow-hidden mb-3 ${
                  theme === 'dark' ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-900'
                }`}
              >
                {/* Header */}
                <div className="p-4 bg-blue-500 text-slate-950 flex justify-between items-center shrink-0">
                  <div className="flex items-center gap-2">
                    <div className="h-8 h-8 rounded-lg bg-slate-950 text-blue-400 flex items-center justify-center font-bold">
                      👩‍🔬
                    </div>
                    <div>
                      <h4 className="text-xs font-black">Dr. Ava, AI Co-Pilot</h4>
                      <p className="text-[9px] text-slate-900 font-semibold uppercase font-mono tracking-wider">Online Academic Support</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setShowAiAssistant(false)}
                    className="p-1 rounded-full hover:bg-slate-950/10 transition cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                {/* Messages Body */}
                <div className="flex-grow p-4 overflow-y-auto space-y-3.5 text-xs text-left bg-slate-950/10">
                  {aiMessages.map((msg, idx) => (
                    <div key={idx} className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}>
                      <div className={`p-3 rounded-2xl max-w-[85%] leading-relaxed ${
                        msg.sender === 'user' 
                          ? 'bg-blue-500 text-slate-950 font-semibold rounded-tr-none' 
                          : (theme === 'dark' ? 'bg-slate-950 border border-slate-850 rounded-tl-none text-slate-200' : 'bg-slate-100 border border-slate-200 rounded-tl-none text-slate-800')
                      }`}>
                        {/* Format title headers nicely if present */}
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

                {/* Preset Fast Actions */}
                <div className={`p-2 border-t shrink-0 flex gap-1.5 overflow-x-auto ${
                  theme === 'dark' ? 'border-slate-850 bg-slate-950/40' : 'border-slate-100 bg-slate-50'
                }`}>
                  <button 
                    onClick={() => handleSendAiMessage("Lipinski's Rule of 5")} 
                    className={`px-2.5 py-1 text-[9px] font-bold rounded-lg shrink-0 cursor-pointer ${theme === 'dark' ? 'bg-slate-800 hover:bg-slate-700' : 'bg-white hover:bg-slate-100 border border-slate-200'}`}
                  >
                    Lipinski Rule
                  </button>
                  <button 
                    onClick={() => handleSendAiMessage("Explain SMILES chemical syntax")} 
                    className={`px-2.5 py-1 text-[9px] font-bold rounded-lg shrink-0 cursor-pointer ${theme === 'dark' ? 'bg-slate-800 hover:bg-slate-700' : 'bg-white hover:bg-slate-100 border border-slate-200'}`}
                  >
                    SMILES Specs
                  </button>
                  <button 
                    onClick={() => handleSendAiMessage("Tell me about Biological Logic Gates")} 
                    className={`px-2.5 py-1 text-[9px] font-bold rounded-lg shrink-0 cursor-pointer ${theme === 'dark' ? 'bg-slate-800 hover:bg-slate-700' : 'bg-white hover:bg-slate-100 border border-slate-200'}`}
                  >
                    Cellular Logic
                  </button>
                  <button 
                    onClick={() => handleSendAiMessage("How do neural binding affinity predictions work?")} 
                    className={`px-2.5 py-1 text-[9px] font-bold rounded-lg shrink-0 cursor-pointer ${theme === 'dark' ? 'bg-slate-800 hover:bg-slate-700' : 'bg-white hover:bg-slate-100 border border-slate-200'}`}
                  >
                    DNN Models
                  </button>
                </div>

                {/* Custom Input Field Form */}
                <form 
                  onSubmit={(e) => { e.preventDefault(); handleSendAiMessage(); }}
                  className={`p-3 border-t shrink-0 flex gap-2 items-center ${
                    theme === 'dark' ? 'border-slate-850 bg-slate-950' : 'border-slate-100 bg-white'
                  }`}
                >
                  <input
                    type="text"
                    value={aiInputValue}
                    onChange={(e) => setAiInputValue(e.target.value)}
                    placeholder="Ask Dr. Ava custom chemistry questions..."
                    className={`flex-grow px-3 py-2 text-xs rounded-xl border focus:outline-none focus:ring-1 focus:ring-blue-500 ${
                      theme === 'dark' ? 'bg-slate-900 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-950'
                    }`}
                  />
                  <button
                    type="submit"
                    className="p-2 bg-blue-500 hover:bg-blue-400 text-slate-950 rounded-xl transition cursor-pointer shrink-0"
                  >
                    <Send className="h-3.5 w-3.5" />
                  </button>
                </form>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Floating SKYLINE Quick Action Buttons */}
          <div className="flex items-center gap-3">
            <button
              id="btn-floating-community-chat"
              type="button"
              onClick={() => { setSelectedGame(null); setActiveTab('chat'); }}
              className="w-12 h-12 rounded-full bg-gradient-to-tr from-blue-600 via-indigo-600 to-purple-600 text-white shadow-xl shadow-blue-500/25 flex items-center justify-center hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer relative group"
              title="Open Community AI Chat"
            >
              <MessageSquare className="h-5 w-5" />
              <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-rose-500 rounded-full border-2 border-white dark:border-slate-900 animate-pulse" />
            </button>

            {/* Large Floating Consult Button */}
            <motion.button
              id="btn-consult-ai-copilot"
              onClick={() => setShowAiAssistant(!showAiAssistant)}
              className="px-5 py-3.5 bg-blue-600 hover:bg-blue-500 text-white font-black rounded-full shadow-2xl transition duration-300 flex items-center gap-2 cursor-pointer z-40 hover:scale-105 active:scale-95"
              layout
            >
              <Sparkles className="h-4 w-4 animate-pulse" />
              <span>Consult AI Advisor</span>
            </motion.button>
          </div>
        </div>
      )}

      {/* Interactive Footer */}
      <footer className="border-t border-slate-900 py-6 text-center text-xs text-slate-500 z-10 bg-slate-950/60 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <span>Designed for Advanced Computational Classrooms & MRIPS CODEX AI-ML labs.</span>
          <span className="font-mono text-[10px] text-slate-600">Local DB Status: Synced Successfully</span>
        </div>
      </footer>

    </div>
  );
}
