export interface CollegeDetails {
  collegeName: string;
  studentId: string;
  course: 'B.Pharm' | 'M.Pharm' | 'Pharm.D' | 'PhD';
  year: 1 | 2 | 3 | 4 | 5 | 6;
  specialization?: string;
  semester?: number;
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
  role?: 'student' | 'moderator' | 'admin' | 'owner' | 'lecturer';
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

export interface FillInBlankQuestion {
  id: string;
  prompt: string; // e.g. "Aspirin irreversibly inhibits the ____ enzyme."
  correctAnswer: string;
  marks: number;
}

export interface ShortAnswerQuestion {
  id: string;
  questionText: string;
  modelAnswer?: string;
  marks: number; // defaults to 2 for 2-mark questions
}

export interface Assignment {
  id: string;
  title: string;
  description: string;
  assignedTo: string; // 'all' or a specific student ID
  labActivityType: 'compound' | 'syntax' | 'logic' | 'quiz' | 'dnn' | 'pkSim' | 'general';
  taskCategory?: 'coding' | 'essay' | 'mcq' | 'fill_blanks' | 'two_marks' | 'simulation' | 'mixed';
  subjectCode?: string;
  subjectName?: string;
  targetCourse?: string;
  attachmentUrl?: string;
  codeTemplate?: string;
  programmingLanguage?: string;
  expectedOutput?: string;
  xpReward: number;
  dueDate: string;
  status: 'active' | 'archived';
  questions?: string[];
  mcqs?: MCQQuestion[];
  fillInBlanks?: FillInBlankQuestion[];
  twoMarkQuestions?: ShortAnswerQuestion[];
  createdAt: string;
}

export interface AssignmentSubmission {
  id: string;
  assignmentId: string;
  studentId: string;
  studentName: string;
  responseText: string;
  submittedCode?: string;
  executionOutput?: string;
  labResultMetric?: string;
  attachmentUrl?: string;
  submittedAt: string;
  status: 'pending' | 'approved' | 'returned';
  grade?: string;
  feedback?: string;
  awardedXp?: number;
  mcqAnswers?: { [questionId: string]: number };
  mcqScore?: number;
  mcqTotalMarks?: number;
  fillBlankAnswers?: { [questionId: string]: string };
  fillBlankScore?: number;
  fillBlankTotalMarks?: number;
  shortAnswers?: { [questionId: string]: string };
}

export interface SubjectNote {
  id: string;
  title: string;
  subjectCode: string;
  subjectName: string;
  course: string;
  semester: number;
  unit?: string;
  content: string;
  resourceUrl?: string;
  authorId: string;
  authorName: string;
  authorRole?: string;
  createdAt: string;
  likes: number;
  likedBy: string[];
  pinned?: boolean;
  verified?: boolean;
}

export interface LabConfig {
  id: string;
  name: string;
  cat: string;
  typeLabel: string;
  location: string;
  desc: string;
  specs: string[];
  bgImg: string;
  altText?: string;
  xp: string;
  maxXP: number;
  href?: string;
  enabled: boolean;
  isCustom?: boolean;
}

export interface CustomSubjectEntry {
  code: string;
  name: string;
  course: string;
  semester: number;
  description: string;
  branches: string[];
  notes: string;
  labType?: 'compound' | 'syntax' | 'logic' | 'quiz' | 'dnn' | 'pkSim';
  labName?: string;
  disabled?: boolean;
}



