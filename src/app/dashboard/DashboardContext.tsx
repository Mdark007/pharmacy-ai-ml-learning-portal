"use client";
import React, { createContext, useContext, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '../../providers/AppProvider';
import { StudentProfile, DailyMission, Assignment, AssignmentSubmission, SubjectNote } from '../../types';
import {
  subscribeAssignments,
  subscribeSubmissions,
  saveSubmissionToDb,
  subscribeNotes,
  saveNoteToDb,
  deleteNoteFromDb,
  subscribePortalConfig,
  savePortalConfigToDb
} from '../../lib/firestoreSync';
import {
  LabGameId,
  INITIAL_CLASSMATES,
  generateDailyMissions,
  triggerCelebrationConfetti,
  CurriculumSubject,
  mergeLabModules,
  mergeSubjectsWithAdmin
} from './curriculumData';

export interface CelebrationModalState {
  title: string;
  subtitle: string;
  xpEarned: number;
  activityName?: string;
  badgeUnlocked?: string;
}

interface DashboardContextType {
  registeredUsers: any[];
  setRegisteredUsers: React.Dispatch<React.SetStateAction<any[]>>;
  classmates: any[];
  setClassmates: React.Dispatch<React.SetStateAction<any[]>>;
  rankedLeaderboard: any[];
  compareSelectedIds: string[];
  setCompareSelectedIds: React.Dispatch<React.SetStateAction<string[]>>;
  expandedStudentId: string | null;
  setExpandedStudentId: React.Dispatch<React.SetStateAction<string | null>>;
  showCompareModal: boolean;
  setShowCompareModal: React.Dispatch<React.SetStateAction<boolean>>;
  missions: DailyMission[];
  setMissions: React.Dispatch<React.SetStateAction<DailyMission[]>>;
  activitiesSortBy: 'default' | 'name' | 'xp' | 'played';
  setActivitiesSortBy: React.Dispatch<React.SetStateAction<'default' | 'name' | 'xp' | 'played'>>;
  activitiesFilterCategory: string;
  setActivitiesFilterCategory: React.Dispatch<React.SetStateAction<string>>;
  searchQuery: string;
  setSearchQuery: React.Dispatch<React.SetStateAction<string>>;
  favorites: string[];
  setFavorites: React.Dispatch<React.SetStateAction<string[]>>;
  selectedCurriculumSubject: CurriculumSubject | null;
  setSelectedCurriculumSubject: React.Dispatch<React.SetStateAction<CurriculumSubject | null>>;
  selectedSubjectCode: string;
  setSelectedSubjectCode: React.Dispatch<React.SetStateAction<string>>;
  assignmentsFilterStatus: 'all' | 'pending' | 'approved' | 'returned' | 'assigned';
  setAssignmentsFilterStatus: React.Dispatch<React.SetStateAction<'all' | 'pending' | 'approved' | 'returned' | 'assigned'>>;
  missionsFilterStatus: 'all' | 'incomplete' | 'completed';
  setMissionsFilterStatus: React.Dispatch<React.SetStateAction<'all' | 'incomplete' | 'completed'>>;
  celebrationModal: CelebrationModalState | null;
  setCelebrationModal: React.Dispatch<React.SetStateAction<CelebrationModalState | null>>;
  systemSettings: any;
  setSystemSettings: React.Dispatch<React.SetStateAction<any>>;
  auditLogs: any[];
  setAuditLogs: React.Dispatch<React.SetStateAction<any[]>>;
  addAuditLog: (action: string, category: string, userName?: string, userRole?: string) => void;
  loginHistory: any[];
  setLoginHistory: React.Dispatch<React.SetStateAction<any[]>>;
  assignments: Assignment[];
  setAssignments: React.Dispatch<React.SetStateAction<Assignment[]>>;
  assignmentSubmissions: AssignmentSubmission[];
  setAssignmentSubmissions: React.Dispatch<React.SetStateAction<AssignmentSubmission[]>>;
  notes: SubjectNote[];
  setNotes: React.Dispatch<React.SetStateAction<SubjectNote[]>>;
  addSubjectNote: (note: SubjectNote) => void;
  updateSubjectNote: (note: SubjectNote) => void;
  deleteSubjectNote: (noteId: string) => void;
  toggleNoteLike: (noteId: string) => void;
  effectiveLabs: ReturnType<typeof mergeLabModules>;
  effectiveSubjects: CurriculumSubject[];
  showPricingModal: boolean;
  setShowPricingModal: React.Dispatch<React.SetStateAction<boolean>>;
  showBlogModal: boolean;
  setShowBlogModal: React.Dispatch<React.SetStateAction<boolean>>;
  showResourcesModal: string | null;
  setShowResourcesModal: React.Dispatch<React.SetStateAction<string | null>>;
  showCertificateModal: boolean;
  setShowCertificateModal: React.Dispatch<React.SetStateAction<boolean>>;
  showAiAssistant: boolean;
  setShowAiAssistant: React.Dispatch<React.SetStateAction<boolean>>;
  aiInputValue: string;
  setAiInputValue: React.Dispatch<React.SetStateAction<string>>;
  aiMessages: { sender: 'user' | 'ai'; text: string; time: string }[];
  showRewardNotification: string | null;
  setShowRewardNotification: React.Dispatch<React.SetStateAction<string | null>>;
  handleLogout: () => Promise<void>;
  handleAddXp: (xp: number, gameId?: LabGameId) => void;
  handleSimulateMissionProgress: (missionId: string) => void;
  handleSimulateClassmates: () => void;
  handleExportStats: (format: 'csv' | 'json') => void;
  handleSimulateStreakIncrement: () => void;
  handleSendAiMessage: (customText?: string) => void;
  launchLab: (labId: LabGameId) => void;
  saveSubmissionToDb: typeof saveSubmissionToDb;
}

const DashboardContext = createContext<DashboardContextType | undefined>(undefined);

export function DashboardProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { student, setStudent, logout } = useApp();

  const [registeredUsers, setRegisteredUsers] = useState<any[]>(() => {
    if (typeof window === 'undefined') return [];
    const saved = localStorage.getItem('mrips_registered_users');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { console.error(e); }
    }
    return [];
  });

  useEffect(() => {
    localStorage.setItem('mrips_registered_users', JSON.stringify(registeredUsers));
  }, [registeredUsers]);

  const [classmates, setClassmates] = useState<any[]>(INITIAL_CLASSMATES);

  const studentXp = student ? (student.totalXp ?? student.xp ?? 0) : 0;

  const rankedLeaderboard = student
    ? [...classmates, {
        id: student.id,
        name: student.name,
        email: student.email,
        totalXp: studentXp,
        level: student.level || 1,
        avatarColor: student.avatarUrl || student.avatarColor || 'bg-blue-600',
        college: {
          collegeName: student.college?.collegeName || student.college?.name || 'MRIPS CODEX Lab',
          course: student.college?.course || 'B.Pharm',
          year: student.college?.year || 1,
          studentId: student.college?.studentId || student.studentId || 'NIPER-001'
        },
        gamesPlayed: student.gamesPlayed || { compoundBuilder: 0, syntaxSprint: 0, logicGates: 0, quiz: 0, drugDiscovery: 0, pkSim: 0 }
      }].sort((a, b) => (b.totalXp ?? 0) - (a.totalXp ?? 0))
    : classmates;

  const [compareSelectedIds, setCompareSelectedIds] = useState<string[]>([]);
  const [expandedStudentId, setExpandedStudentId] = useState<string | null>(null);
  const [showCompareModal, setShowCompareModal] = useState(false);
  const [missions, setMissions] = useState<DailyMission[]>([]);

  const [activitiesSortBy, setActivitiesSortBy] = useState<'default' | 'name' | 'xp' | 'played'>('default');
  const [activitiesFilterCategory, setActivitiesFilterCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [favorites, setFavorites] = useState<string[]>([]);
  const [selectedCurriculumSubject, setSelectedCurriculumSubject] = useState<CurriculumSubject | null>(null);
  const [selectedSubjectCode, setSelectedSubjectCode] = useState<string>('all');
  const [assignmentsFilterStatus, setAssignmentsFilterStatus] = useState<'all' | 'pending' | 'approved' | 'returned' | 'assigned'>('all');
  const [missionsFilterStatus, setMissionsFilterStatus] = useState<'all' | 'incomplete' | 'completed'>('all');

  const [celebrationModal, setCelebrationModal] = useState<CelebrationModalState | null>(null);

  const [systemSettings, setSystemSettings] = useState(() => {
    const defaults = {
      xpMultiplier: 1,
      maintenanceMode: false,
      leaderboardFrozen: false,
      announcementMessage: 'Sandbox operational. Double XP active for special sessions!',
      portalTitle: 'MALLA REDDY INSTITUTE OF PHARMACEUTICAL SCIENCES',
      portalSubtitle: 'MRIPS CODEX WHERE PHARMA EDUCATION MEETS AI',
      heroBadgeText: 'AI & ML Portal',
      studyTipTitle: "Professor's Tip: QSAR Modelling",
      studyTipBody: 'For maximum accuracy inside the Deep Inhibitor Lab, ensure you activate both Molecular Weight (MW) and Lipophilicity (LogP) features together. A learning rate value of 0.01 provides the most stable weight optimizations. Keep learning!',
      disabledTabs: [] as string[],
      customLabs: [] as any[],
      customSubjects: [] as any[]
    };
    if (typeof window === 'undefined') return defaults;
    const saved = localStorage.getItem('pharmacy_system_settings');
    if (saved) {
      try { return { ...defaults, ...JSON.parse(saved) }; } catch (e) { console.error(e); }
    }
    return defaults;
  });

  useEffect(() => {
    localStorage.setItem('pharmacy_system_settings', JSON.stringify(systemSettings));
  }, [systemSettings]);

  const [auditLogs, setAuditLogs] = useState<any[]>(() => {
    if (typeof window === 'undefined') return [];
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
      const updated = [newLog, ...prev].slice(0, 500);
      localStorage.setItem('pharmacy_audit_logs', JSON.stringify(updated));
      return updated;
    });
  };

  const [loginHistory, setLoginHistory] = useState<any[]>(() => {
    if (typeof window === 'undefined') return [];
    const saved = localStorage.getItem('mrips_login_history');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { console.error(e); }
    }
    return [];
  });

  const [assignments, setAssignments] = useState<Assignment[]>(() => {
    if (typeof window === 'undefined') return [];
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
    if (typeof window === 'undefined') return [];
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

  const [notes, setNotes] = useState<SubjectNote[]>(() => {
    const starterNotes: SubjectNote[] = [
      {
        id: 'note-001',
        title: 'Acetylcholine & Neuromuscular Junction Quick Revision',
        subjectCode: 'BP101T',
        subjectName: 'Human anatomy and physiology-1',
        course: 'B.Pharm',
        semester: 1,
        unit: 'Unit 2 • Nervous Tissue & Synapses',
        content: '1. Action potential reaches presynaptic terminal -> Ca2+ voltage-gated channels open.\n2. Synaptic vesicles fuse and release Acetylcholine (ACh) into synaptic cleft.\n3. ACh binds to Nicotinic (Nm) receptors on motor end plate -> Na+ influx triggers muscle contraction.\n4. Acetylcholinesterase (AChE) breaks down ACh to terminate the signal.',
        authorId: 'faculty-seed',
        authorName: 'Dr. Ava Albus',
        authorRole: 'lecturer',
        createdAt: new Date(Date.now() - 86400000).toISOString(),
        likes: 12,
        likedBy: [],
        pinned: true,
        verified: true
      },
      {
        id: 'note-002',
        title: 'Normality vs Molarity & Indicator pH Table',
        subjectCode: 'BP102T',
        subjectName: 'pharmaceutical analysis',
        course: 'B.Pharm',
        semester: 1,
        unit: 'Unit 1 • Acid-Base Titrations',
        content: '• Molarity (M) = moles of solute / liter of solution.\n• Normality (N) = M × n-factor (acidic/basic equivalents).\n• Phenolphthalein range: pH 8.3 (colorless) to 10.0 (pink) — best for weak acid vs strong base.\n• Methyl Orange range: pH 3.1 (red) to 4.4 (yellow) — best for strong acid vs weak base.',
        authorId: 'student-seed',
        authorName: 'Ananya Sharma',
        authorRole: 'student',
        createdAt: new Date(Date.now() - 43200000).toISOString(),
        likes: 8,
        likedBy: [],
        pinned: false,
        verified: true
      }
    ];
    if (typeof window === 'undefined') return starterNotes;
    const saved = localStorage.getItem('mrips_subject_notes');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { console.error(e); }
    }
    return starterNotes;
  });

  useEffect(() => {
    localStorage.setItem('mrips_subject_notes', JSON.stringify(notes));
  }, [notes]);

  useEffect(() => {
    const unsubAssignments = subscribeAssignments((dbAssignments) => {
      if (dbAssignments && dbAssignments.length > 0) {
        setAssignments(dbAssignments);
      }
    });
    const unsubSubmissions = subscribeSubmissions((dbSubmissions) => {
      if (dbSubmissions && dbSubmissions.length > 0) {
        setAssignmentSubmissions(dbSubmissions);
      }
    });
    const unsubNotes = subscribeNotes((dbNotes) => {
      if (dbNotes && dbNotes.length > 0) {
        setNotes(dbNotes);
      }
    });
    const unsubConfig = subscribePortalConfig((dbConfig) => {
      if (dbConfig) {
        setSystemSettings((prev: any) => ({ ...prev, ...dbConfig }));
      }
    });
    return () => {
      unsubAssignments();
      unsubSubmissions();
      unsubNotes();
      unsubConfig();
    };
  }, []);

  const addSubjectNote = (note: SubjectNote) => {
    setNotes((prev) => [note, ...prev]);
    saveNoteToDb(note);
    addAuditLog(`Shared subject note "${note.title}" for ${note.subjectCode} (${note.subjectName}).`, 'Notes');
  };

  const updateSubjectNote = (note: SubjectNote) => {
    setNotes((prev) => prev.map((n) => (n.id === note.id ? note : n)));
    saveNoteToDb(note);
  };

  const deleteSubjectNote = (noteId: string) => {
    setNotes((prev) => prev.filter((n) => n.id !== noteId));
    deleteNoteFromDb(noteId);
  };

  const toggleNoteLike = (noteId: string) => {
    if (!student) return;
    setNotes((prev) =>
      prev.map((n) => {
        if (n.id !== noteId) return n;
        const alreadyLiked = (n.likedBy || []).includes(student.id);
        const likedBy = alreadyLiked
          ? n.likedBy.filter((id) => id !== student.id)
          : [...(n.likedBy || []), student.id];
        const updated = { ...n, likedBy, likes: likedBy.length };
        saveNoteToDb(updated);
        return updated;
      })
    );
  };

  const [showPricingModal, setShowPricingModal] = useState(false);
  const [showBlogModal, setShowBlogModal] = useState(false);
  const [showResourcesModal, setShowResourcesModal] = useState<string | null>(null);
  const [showCertificateModal, setShowCertificateModal] = useState(false);

  const [showAiAssistant, setShowAiAssistant] = useState(false);
  const [aiInputValue, setAiInputValue] = useState('');
  const [aiMessages, setAiMessages] = useState<{ sender: 'user' | 'ai'; text: string; time: string }[]>([
    {
      sender: 'ai',
      text: "Hello! I'm **Dr. Ava**, your AI Cheminformatics Co-Pilot. Ask me anything about drug design, SMILES syntax, Lipinski's Rule of 5, biological logic circuits, or neural network binding models!",
      time: new Date().toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })
    }
  ]);

  const [showRewardNotification, setShowRewardNotification] = useState<string | null>(null);

  // Initialize daily streak & missions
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
      try {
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
        }

        if (resetMissions || loadedMissions.length === 0) {
          const fresh = generateDailyMissions();
          setMissions(fresh);
          localStorage.setItem('pharmacy_missions', JSON.stringify(fresh));
        } else {
          setMissions(loadedMissions);
        }
      } catch {
        // Ignore parse errors
      }
    } else if (loadedMissions.length === 0) {
      const fresh = generateDailyMissions();
      setMissions(fresh);
      localStorage.setItem('pharmacy_missions', JSON.stringify(fresh));
    } else {
      setMissions(loadedMissions);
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
                drugDiscovery: Math.max(0, Math.floor(cm.totalXp / 500)),
                pkSim: Math.max(0, Math.floor(cm.totalXp / 600))
              }
            };
          }
          return cm;
        });
        setClassmates(upgraded);
        localStorage.setItem('pharmacy_classmates', JSON.stringify(upgraded));
      } catch {
        setClassmates(INITIAL_CLASSMATES);
        localStorage.setItem('pharmacy_classmates', JSON.stringify(INITIAL_CLASSMATES));
      }
    }
  }, [setStudent]);

  useEffect(() => {
    if (classmates.length > 0) {
      localStorage.setItem('pharmacy_classmates', JSON.stringify(classmates));
    }
  }, [classmates]);

  const handleLogout = async () => {
    await logout();
    setMissions([]);
    router.replace('/login');
  };

  const handleAddXp = (xp: number, gameId?: LabGameId) => {
    if (!student) return;

    const multiplier = systemSettings?.xpMultiplier || 1;
    const multipliedXp = xp * multiplier;

    let bonusXpFromMissions = 0;
    const newlyCompletedMissions: string[] = [];

    const updatedMissions = missions.map(m => {
      if (gameId && m.type === gameId && !m.completed) {
        const nextCurrent = Math.min(m.target, m.current + 1);
        const newlyCompleted = nextCurrent >= m.target;
        if (newlyCompleted) {
          bonusXpFromMissions += m.xpBonus * multiplier;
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

    if (updatedMissions.some((m, i) => m.current !== missions[i]?.current)) {
      setMissions(updatedMissions);
      localStorage.setItem('pharmacy_missions', JSON.stringify(updatedMissions));
    }

    const baseTotalXp = student.totalXp ?? student.xp ?? 0;
    const currentXp = baseTotalXp + multipliedXp + bonusXpFromMissions;
    const currentLevel = Math.floor(currentXp / 1000) + 1;

    const existingBadges = student.badges || [];
    const updatedBadges = [...existingBadges];
    if (currentLevel >= 2 && !updatedBadges.includes('SMILES Alchemist')) {
      updatedBadges.push('SMILES Alchemist');
    }
    if (currentLevel >= 3 && !updatedBadges.includes('QSAR Predictor')) {
      updatedBadges.push('QSAR Predictor');
    }
    if (currentLevel >= 4 && !updatedBadges.includes('Deep Pharmacologist')) {
      updatedBadges.push('Deep Pharmacologist');
    }

    const existingGames = student.gamesPlayed || {
      compoundBuilder: 0,
      syntaxSprint: 0,
      logicGates: 0,
      quiz: 0,
      drugDiscovery: 0,
      pkSim: 0
    };

    const updatedGames = { ...existingGames };
    if (gameId === 'compound') updatedGames.compoundBuilder = (updatedGames.compoundBuilder || 0) + 1;
    if (gameId === 'syntax') updatedGames.syntaxSprint = (updatedGames.syntaxSprint || 0) + 1;
    if (gameId === 'logic') updatedGames.logicGates = (updatedGames.logicGates || 0) + 1;
    if (gameId === 'quiz') updatedGames.quiz = (updatedGames.quiz || 0) + 1;
    if (gameId === 'dnn') updatedGames.drugDiscovery = (updatedGames.drugDiscovery || 0) + 1;
    if (gameId === 'pkSim') updatedGames.pkSim = (updatedGames.pkSim || 0) + 1;

    const updatedProfile: StudentProfile = {
      ...student,
      totalXp: currentXp,
      level: currentLevel,
      badges: updatedBadges,
      gamesPlayed: updatedGames
    };

    setStudent(updatedProfile);
    localStorage.setItem('pharmacy_student', JSON.stringify(updatedProfile));

    const gameLabel = gameId === 'compound' ? 'Compound Architect' :
      gameId === 'syntax' ? 'Syntax Sprint' :
        gameId === 'logic' ? 'Circuit Logic' :
          gameId === 'quiz' ? 'Core Quiz' :
            gameId === 'dnn' ? 'Deep Kinase Lab' : 'PK/PD Simulator';
    addAuditLog(`Completed ${gameLabel} simulation activity, earning ${multipliedXp} XP (applied multiplier: ${multiplier}x).`, "Learning", student.name, student.role);

    triggerCelebrationConfetti();
    setCelebrationModal({
      title: `${gameLabel} Objectives Mastered! 🎉`,
      subtitle: `Congratulations! You successfully completed all learning objectives for ${gameLabel} and logged your performance in the MRIPS database.`,
      xpEarned: multipliedXp + bonusXpFromMissions,
      activityName: gameLabel,
      badgeUnlocked: updatedBadges.length > existingBadges.length ? updatedBadges[updatedBadges.length - 1] : undefined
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
      const baseXp = student.totalXp ?? student.xp ?? 0;
      const newXp = baseXp + bonusXp;
      const newLevel = Math.floor(newXp / 1000) + 1;

      const existingBadges = student.badges || [];
      const updatedBadges = [...existingBadges];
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
        badgeUnlocked: updatedBadges.length > existingBadges.length ? updatedBadges[updatedBadges.length - 1] : undefined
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

  const handleSimulateClassmates = () => {
    const updated = classmates.map(c => {
      const addedXp = Math.floor(Math.random() * 150) + 50;
      const newXp = (c.totalXp || 0) + addedXp;

      const currentGames = c.gamesPlayed || {
        compoundBuilder: Math.max(1, Math.floor(newXp / 300)),
        syntaxSprint: Math.max(1, Math.floor(newXp / 200)),
        logicGates: Math.max(1, Math.floor(newXp / 350)),
        quiz: Math.max(2, Math.floor(newXp / 130)),
        drugDiscovery: Math.max(0, Math.floor(newXp / 500)),
        pkSim: Math.max(0, Math.floor(newXp / 600))
      };

      const gameKeys = ['compoundBuilder', 'syntaxSprint', 'logicGates', 'quiz', 'drugDiscovery', 'pkSim'] as const;
      const gameToIncrement = gameKeys[Math.floor(Math.random() * gameKeys.length)];
      const updatedGames = {
        ...currentGames,
        [gameToIncrement]: (currentGames[gameToIncrement] || 0) + (Math.random() > 0.3 ? 1 : 0)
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

  const handleExportStats = (format: 'csv' | 'json') => {
    if (!student) return;

    const exportData = rankedLeaderboard.map((row, idx) => {
      const isMe = row.id === student.id;
      const games = isMe ? (student.gamesPlayed || {}) : (row.gamesPlayed || {
        compoundBuilder: Math.max(1, Math.floor(row.totalXp / 300)),
        syntaxSprint: Math.max(1, Math.floor(row.totalXp / 200)),
        logicGates: Math.max(1, Math.floor(row.totalXp / 350)),
        quiz: Math.max(2, Math.floor(row.totalXp / 130)),
        drugDiscovery: Math.max(0, Math.floor(row.totalXp / 500)),
        pkSim: Math.max(0, Math.floor(row.totalXp / 600))
      });

      return {
        Rank: idx + 1,
        StudentID: row.college?.studentId || 'NIPER-001',
        Name: row.name,
        Email: row.email,
        Course: row.college?.course || 'B.Pharm',
        Year: row.college?.year || 1,
        CollegeName: row.college?.collegeName || 'MRIPS CODEX Lab',
        Level: row.level,
        TotalXP: row.totalXp,
        CompoundsBuilt: games.compoundBuilder || 0,
        SMILESChallengesSolved: games.syntaxSprint || 0,
        LogicGatesMapped: games.logicGates || 0,
        QuizAnswersCorrect: games.quiz || 0,
        DrugInhibitorsDiscovered: games.drugDiscovery || 0,
        IsActiveUser: isMe ? "YES" : "NO"
      };
    });

    if (format === 'json') {
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(exportData, null, 2));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute("href", dataStr);
      downloadAnchor.setAttribute("download", `pharmai_lab_stats_${new Date().toISOString().slice(0, 10)}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
    } else if (exportData.length > 0) {
      const headers = Object.keys(exportData[0]).join(",");
      const rows = exportData.map(item =>
        Object.values(item).map(val => {
          const str = String(val);
          if (str.includes(",") || str.includes("\"") || str.includes("\n")) {
            return `"${str.replace(/"/g, '""')}"`;
          }
          return str;
        }).join(",")
      ).join("\n");

      const csvContent = "data:text/csv;charset=utf-8,\uFEFF" + encodeURIComponent(headers + "\n" + rows);
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute("href", csvContent);
      downloadAnchor.setAttribute("download", `pharmai_lab_stats_${new Date().toISOString().slice(0, 10)}.csv`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
    }
  };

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
        replyText = "### Academic Support & Simulation Guidance\n\nThank you for reaching out! In the **MRIPS CODEX Portal**, we combine computational science with advanced pharmaceutical curricula:\n\n*   **Interactive Sandbox**: Explore dedicated tabs for Missions, Assignments, Curriculum Subjects, and Interactive Labs.\n*   **Comparative Leaderboard**: Track your weekly progress compared to classmate standings.\n*   **Academic Portfolio**: View your earned badges, daily streak metrics, and comparative competence charts in your Profile Card.\n\nCould you specify which module or pharmaceutical concept you are working on? I would be glad to guide you through it.";
      }

      const aiMsg = {
        sender: 'ai' as const,
        text: replyText,
        time: new Date().toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })
      };
      setAiMessages(prev => [...prev, aiMsg]);
    }, 1000);
  };

  const launchLab = (labId: LabGameId) => {
    router.push(`/dashboard/labs/${labId}/`);
  };

  const effectiveLabs = mergeLabModules(student, systemSettings?.customLabs);
  const effectiveSubjects = mergeSubjectsWithAdmin(
    student?.college?.course || 'B.Pharm',
    student?.college?.semester || 1,
    systemSettings?.customSubjects
  );

  // Sync portal configuration changes automatically when staff modifies systemSettings
  useEffect(() => {
    if (student?.role && student.role !== 'student') {
      savePortalConfigToDb(systemSettings);
    }
  }, [systemSettings, student?.role]);

  return (
    <DashboardContext.Provider value={{
      registeredUsers, setRegisteredUsers,
      classmates, setClassmates,
      rankedLeaderboard,
      compareSelectedIds, setCompareSelectedIds,
      expandedStudentId, setExpandedStudentId,
      showCompareModal, setShowCompareModal,
      missions, setMissions,
      activitiesSortBy, setActivitiesSortBy,
      activitiesFilterCategory, setActivitiesFilterCategory,
      searchQuery, setSearchQuery,
      favorites, setFavorites,
      selectedCurriculumSubject, setSelectedCurriculumSubject,
      selectedSubjectCode, setSelectedSubjectCode,
      assignmentsFilterStatus, setAssignmentsFilterStatus,
      missionsFilterStatus, setMissionsFilterStatus,
      celebrationModal, setCelebrationModal,
      systemSettings, setSystemSettings,
      auditLogs, setAuditLogs, addAuditLog,
      loginHistory, setLoginHistory,
      assignments, setAssignments,
      assignmentSubmissions, setAssignmentSubmissions,
      notes, setNotes, addSubjectNote, updateSubjectNote, deleteSubjectNote, toggleNoteLike,
      effectiveLabs, effectiveSubjects,
      showPricingModal, setShowPricingModal,
      showBlogModal, setShowBlogModal,
      showResourcesModal, setShowResourcesModal,
      showCertificateModal, setShowCertificateModal,
      showAiAssistant, setShowAiAssistant,
      aiInputValue, setAiInputValue, aiMessages,
      showRewardNotification, setShowRewardNotification,
      handleLogout,
      handleAddXp,
      handleSimulateMissionProgress,
      handleSimulateClassmates,
      handleExportStats,
      handleSimulateStreakIncrement,
      handleSendAiMessage,
      launchLab,
      saveSubmissionToDb
    }}>
      {children}
    </DashboardContext.Provider>
  );
}

export function useDashboard() {
  const ctx = useContext(DashboardContext);
  if (!ctx) {
    throw new Error('useDashboard must be used within a DashboardProvider');
  }
  return ctx;
}
