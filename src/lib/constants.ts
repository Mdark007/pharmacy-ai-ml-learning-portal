import { StudentProfile, DailyMission } from './types';

export const INITIAL_CLASSMATES: any[] = [];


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

