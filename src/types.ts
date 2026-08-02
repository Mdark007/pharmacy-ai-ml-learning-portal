export interface CollegeDetails {
  collegeName: string;
  studentId: string;
  course: 'B.Pharm' | 'M.Pharm' | 'Pharm.D' | 'PhD';
  year: 1 | 2 | 3 | 4 | 5 | 6;
  specialization?: string;
}

export interface StudentProfile {
  id: string;
  name: string;
  email: string;
  avatarUrl: string;
  college: CollegeDetails;
  totalXp: number;
  level: number;
  badges: string[];
  gamesPlayed: {
    compoundBuilder: number;
    syntaxSprint: number;
    logicGates: number;
    quiz: number;
    drugDiscovery: number;
    pkSim?: number; // Optional for backwards compatibility
  };
  createdAt: string;
  dailyStreak?: number;
  lastLoginDate?: string;
  role?: 'student' | 'moderator' | 'admin' | 'owner';
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

export interface SyntaxChallenge {
  id: string;
  title: string;
  description: string;
  codeTemplate: string;
  correctAnswer: string;
  options: string[];
  simulatedOutput: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Expert';
  points: number;
}

export interface MoleculeTarget {
  name: string;
  formula: string;
  description: string;
  structureHint: string;
  atoms: { id: string; type: 'C' | 'H' | 'O' | 'N' | 'S'; x: number; y: number }[];
  bonds: { from: string; to: string }[];
  points: number;
}

export interface LogicGateChallenge {
  id: string;
  title: string;
  inputs: { name: string; value: boolean }[];
  targetOutputs: boolean[];
  gatesRequired: ('AND' | 'OR' | 'NOT' | 'XOR')[];
  description: string;
  points: number;
}

export interface DailyMission {
  id: string;
  description: string;
  target: number;
  current: number;
  xpBonus: number;
  completed: boolean;
  type: 'compound' | 'syntax' | 'logic' | 'quiz' | 'dnn' | 'pkSim';
}

export interface MCQQuestion {
  id: string;
  questionText: string;
  options: string[]; // 4 options
  correctOptionIndex: number; // 0-3
  marks: number;
}

export interface Assignment {
  id: string;
  title: string;
  description: string;
  assignedTo: string; // 'all' or a specific student ID
  labActivityType: 'compound' | 'syntax' | 'logic' | 'quiz' | 'dnn' | 'pkSim' | 'general';
  xpReward: number;
  dueDate: string;
  status: 'active' | 'archived';
  questions?: string[];
  mcqs?: MCQQuestion[];
  createdAt: string;
}

export interface AssignmentSubmission {
  id: string;
  assignmentId: string;
  studentId: string;
  studentName: string;
  responseText: string;
  labResultMetric?: string;
  submittedAt: string;
  status: 'pending' | 'approved' | 'returned';
  grade?: string;
  feedback?: string;
  awardedXp?: number;
  mcqAnswers?: { [questionId: string]: number };
  mcqScore?: number;
  mcqTotalMarks?: number;
}


