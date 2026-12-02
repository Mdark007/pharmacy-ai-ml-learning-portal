"use client";
import React, { createContext, useContext, useState, useEffect } from 'react';
import { onAuthChange, logout as firebaseLogout } from '../lib/firebase';
import { getUserProfile, subscribeUserProfile } from '../lib/firestoreSync';

// Default demo accounts removed for production - only real authenticated users allowed
const DEFAULT_DEMO_USERS = [];

// Define context type
interface AppContextType {
  student: any | null;
  setStudent: React.Dispatch<React.SetStateAction<any | null>>;
  firebaseUser: any | null;
  theme: 'light' | 'dark';
  setTheme: React.Dispatch<React.SetStateAction<'light' | 'dark'>>;
  activeTab: string;
  setActiveTab: React.Dispatch<React.SetStateAction<string>>;
  logout: () => Promise<void>;
  isLoading: boolean;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [student, setStudent] = useState<any | null>(null);
  const [firebaseUser, setFirebaseUser] = useState<any | null>(null);
  const [theme, setTheme] = useState<'light' | 'dark'>('dark');
  const [themeLoaded, setThemeLoaded] = useState(false);
  const [activeTab, setActiveTab] = useState('learn');
  // Start with isLoading=false — we resolve immediately from localStorage
  const [isLoading, setIsLoading] = useState(true);

  // ─── STEP 1: Immediately seed demo users & restore session from localStorage ───
  useEffect(() => {
    const savedTheme = localStorage.getItem('pharmai_theme');
    if (savedTheme === 'light' || savedTheme === 'dark') {
      setTheme(savedTheme);
    }
    setThemeLoaded(true);
    // Clear old demo users session from local storage to start fresh with clean database
    const hasCleared = localStorage.getItem('mrips_db_cleared_v1');
    if (!hasCleared) {
      localStorage.removeItem('pharmacy_student');
      localStorage.removeItem('mrips_registered_users');
      localStorage.removeItem('mrips_community_chat_messages');
      localStorage.removeItem('mrips_login_history');
      localStorage.removeItem('mrips_assignments');
      localStorage.removeItem('mrips_assignment_submissions');
      localStorage.setItem('mrips_db_cleared_v1', 'true');
    }

    // Seed demo users if not present
    if (!localStorage.getItem('mrips_registered_users')) {
      localStorage.setItem('mrips_registered_users', JSON.stringify(DEFAULT_DEMO_USERS));
    }

    // Restore student session from cache immediately (no Firebase wait)
    const cached = localStorage.getItem('pharmacy_student');
    if (cached) {
      try {
        const parsed = JSON.parse(cached);
        if (parsed && parsed.id) {
          setStudent(parsed);
        }
      } catch {
        localStorage.removeItem('pharmacy_student');
      }
    } else {
      // Default guest scholar session for instant interactive access
      const GUEST_SCHOLAR = {
        id: 'guest_scholar_' + Date.now(),
        name: 'Scholar Guest',
        email: 'scholar@mripscodex.edu',
        role: 'student',
        studentId: 'MRIPS-2026-001',
        college: {
          name: 'MRIPS CODEX AI-ML Lab',
          course: 'B.Pharm',
          year: 1,
          semester: 1
        },
        xp: 350,
        level: 2,
        streakDays: 3,
        avatarUrl: 'bg-blue-600',
        badges: ['Newcomer', 'Pioneer Scholar'],
        gamesPlayed: { compoundBuilder: 1, syntaxSprint: 1, logicGates: 1, quiz: 1, drugDiscovery: 0, pkSim: 0 },
        isDemo: true
      };
      setStudent(GUEST_SCHOLAR);
    }

    // Loading is done — we either have a student from cache or we don't
    setIsLoading(false);
  }, []);

  // ─── STEP 2: Apply theme to document ───
  useEffect(() => {
    if (!themeLoaded) return;
    localStorage.setItem('pharmai_theme', theme);
    document.body.classList.remove('dark');
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
      document.documentElement.classList.remove('light-theme');
    } else {
      document.documentElement.classList.remove('dark');
      document.documentElement.classList.add('light-theme');
    }
  }, [theme, themeLoaded]);

  // ─── STEP 3: Firebase auth runs in BACKGROUND — updates student if it resolves ───
  // This does NOT block the UI. If Firebase is offline, the app still works via localStorage.
  useEffect(() => {
    const unsub = onAuthChange(async (user) => {
      setFirebaseUser(user);
      if (user) {
        // Require email verification for email/password accounts before hydrating profile into portal
        const isPasswordProvider = user.providerData?.some((p) => p.providerId === 'password');
        if (isPasswordProvider && !user.emailVerified) {
          return;
        }

        // Firebase resolved with a verified logged-in user — enrich the profile from Firestore
        try {
          const dbProfile = await getUserProfile(user.uid);
          if (dbProfile) {
            setStudent((prev: any) => {
              const enriched = {
                ...(prev || {}),
                ...dbProfile,
                id: user.uid,
                email: user.email || prev?.email || '',
                name: user.displayName || dbProfile.name || prev?.name || 'Scholar',
                avatarUrl: dbProfile.avatarUrl || (dbProfile as any).avatarColor || prev?.avatarUrl || 'bg-blue-600',
                college: { ...(prev?.college || {}), ...(dbProfile.college || {}) },
                gamesPlayed: { compoundBuilder: 0, syntaxSprint: 0, logicGates: 0, quiz: 0, drugDiscovery: 0, pkSim: 0, ...(prev?.gamesPlayed || {}), ...(dbProfile.gamesPlayed || {}) },
                badges: dbProfile.badges || prev?.badges || ['Newcomer'],
              };
              localStorage.setItem('pharmacy_student', JSON.stringify(enriched));
              return enriched;
            });
          }
        } catch {
          // Firestore unavailable — keep existing localStorage student
        }
      }
      // NOTE: If user is null (Firebase says signed out), we do NOT clear the student here.
      // The student is only cleared on explicit logout(). This prevents Firebase auth failure
      // from logging out a user who has a valid local session.
    });
    return () => unsub();
  }, []);

  // ─── STEP 4: Persist student to localStorage on every change ───
  useEffect(() => {
    if (student) {
      try {
        localStorage.setItem('pharmacy_student', JSON.stringify(student));
      } catch { /* ignore storage errors */ }
    }
  }, [student]);

  // ─── STEP 5: Real-time Firestore profile sync ───
  useEffect(() => {
    if (!student?.id) return;
    try {
      const unsub = subscribeUserProfile(student.id, (profileData) => {
        if (profileData) {
          setStudent((prev: any) => ({ ...prev, ...profileData }));
        }
      });
      return () => unsub();
    } catch {
      return () => {};
    }
  }, [student?.id]);

  // ─── Logout: clears both Firebase session and local cache ───
  const logout = async () => {
    try { await firebaseLogout(); } catch { /* ignore firebase errors on logout */ }
    setStudent(null);
    setFirebaseUser(null);
    localStorage.removeItem('pharmacy_student');
    localStorage.removeItem('pharmacy_missions');
  };

  return (
    <AppContext.Provider value={{
      student, setStudent,
      firebaseUser,
      theme, setTheme,
      activeTab, setActiveTab,
      logout,
      isLoading
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
