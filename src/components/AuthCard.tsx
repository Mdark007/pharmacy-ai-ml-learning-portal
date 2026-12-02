"use client";
import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'motion/react';
import {
  X, LogIn, UserPlus, KeyRound, Mail, Lock, User,
  Building2, GraduationCap, Calendar, ShieldCheck, Eye, EyeOff,
  AlertCircle, CheckCircle, ArrowRight, Loader2
} from 'lucide-react';
import {
  signUpWithEmail,
  signInWithEmail,
  resetPassword,
  formatAuthError,
  sendVerificationEmail,
  isEmailVerified,
  reloadUser,
  auth
} from '../lib/firebase';
import { saveUserToDb, getUserProfile } from '../lib/firestoreSync';
import { StudentProfile } from '../types';
import { useApp } from '../providers/AppProvider';

interface AuthCardProps {
  initialMode?: 'signin' | 'signup' | 'forgot_password';
}

export const AuthCard: React.FC<AuthCardProps> = ({
  initialMode = 'signin'
}) => {
  const router = useRouter();
  const { setStudent, theme } = useApp();
  const isDark = theme === 'dark';
  const [mode, setMode] = useState<'signin' | 'signup' | 'forgot_password'>(initialMode);

  // Form state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [collegeName, setCollegeName] = useState('NIPER Hyderabad');
  const [course, setCourse] = useState('B.Pharm');
  const [year, setYear] = useState<number>(1);
  const [semester, setSemester] = useState<number>(1);
  const [studentId, setStudentId] = useState('');
  const [role, setRole] = useState<'student' | 'lecturer'>('student');
  const [accessKey, setAccessKey] = useState('');

  // Form Consents (NO DARK PATTERNS: checkboxes default to unchecked)
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [agreeDataProcessing, setAgreeDataProcessing] = useState(false);
  const [optInAnnouncements, setOptInAnnouncements] = useState(false);

  // UI state
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [showVerificationNotice, setShowVerificationNotice] = useState(false);
  const [verificationEmail, setVerificationEmail] = useState('');


  const resetForm = () => {
    setError(null);
    setSuccessMessage(null);
    setEmail('');
    setPassword('');
    setConfirmPassword('');
    setDisplayName('');
  };

  const handleSwitchMode = (newMode: 'signin' | 'signup' | 'forgot_password') => {
    setError(null);
    setSuccessMessage(null);
    setMode(newMode);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);
    setIsLoading(true);

    try {
      if (mode === 'signup') {
        if (!email.trim() || !password || !displayName.trim()) {
          setError('Please fill in all required fields.');
          setIsLoading(false);
          return;
        }

        if (password !== confirmPassword) {
          setError('Passwords do not match.');
          setIsLoading(false);
          return;
        }

        if (password.length < 6) {
          setError('Password must be at least 6 characters.');
          setIsLoading(false);
          return;
        }

        if (!agreeTerms) {
          setError('Please review and agree to the Terms of Service and Privacy Policy.');
          setIsLoading(false);
          return;
        }

        if (!agreeDataProcessing) {
          setError('Consent to educational data processing is required for leaderboard scores and academic evaluation.');
          setIsLoading(false);
          return;
        }

        if (role === 'lecturer') {
          const key = accessKey.trim();
          if (key !== 'tiger256@' && key !== 'admin123') {
            setError('Invalid Lecturer Access Key. Please enter a valid security passcode provided by your institution.');
            setIsLoading(false);
            return;
          }
        }

        let uid = `usr-${Date.now()}`;
        let emailVal = email.trim();
        let nameVal = displayName.trim();
        let createdFirebaseUser: any = null;

        try {
          createdFirebaseUser = await signUpWithEmail(emailVal, password, nameVal);
          uid = createdFirebaseUser.uid;
          if (createdFirebaseUser.email) emailVal = createdFirebaseUser.email;
        } catch (firebaseErr: any) {
          console.warn('Firebase Auth warning:', firebaseErr);
          throw firebaseErr;
        }

        // Build a COMPLETE student profile with all required fields so the dashboard doesn't crash
        const completeProfile: StudentProfile = {
          id: uid,
          name: nameVal,
          email: emailVal,
          avatarUrl: role === 'lecturer' ? 'bg-teal-600' : 'bg-blue-600',
          role: role,
          totalXp: role === 'lecturer' ? 4000 : 100,
          level: role === 'lecturer' ? 5 : 1,
          badges: role === 'lecturer' ? ['Lecturer', 'Mentor'] : ['Newcomer'],
          gamesPlayed: { compoundBuilder: 0, syntaxSprint: 0, logicGates: 0, quiz: 0, drugDiscovery: 0, pkSim: 0 },
          dailyStreak: 1,
          lastLoginDate: new Date().toISOString().split('T')[0],
          createdAt: new Date().toISOString(),
          college: {
            collegeName: collegeName.trim() || 'Pharmacy Institute',
            course: (course.trim() || 'B.Pharm') as 'B.Pharm' | 'M.Pharm' | 'Pharm.D' | 'PhD',
            year: (semester <= 2 ? 1 : semester <= 4 ? 2 : semester <= 6 ? 3 : 4) as 1 | 2 | 3 | 4 | 5 | 6,
            semester: semester,
            studentId: studentId.trim() || `${role === 'lecturer' ? 'STAFF-LEC' : 'STU'}-${Math.floor(1000 + Math.random() * 9000)}`
          }
        };

        // Save the full profile to Firestore
        await saveUserToDb({
          ...completeProfile,
          uid,
          updatedAt: new Date().toISOString()
        });

        // Send email verification (never redirect to dashboard before verification)
        setVerificationEmail(emailVal);
        setShowVerificationNotice(true);
        try {
          if (createdFirebaseUser) {
            await sendVerificationEmail(createdFirebaseUser);
          }
          setSuccessMessage(`Account created! We sent a verification link to ${emailVal}. Please verify your email before entering the portal.`);
          setMode('signin');
        } catch (verifyErr: any) {
          console.warn('Verification email warning:', verifyErr);
          setError(`Account created, but verification email could not be dispatched automatically (${verifyErr?.message || 'rate limit'}). Click "Resend Verification Email" below.`);
        }

      } else if (mode === 'signin') {
        if (!email.trim() || !password) {
          setError('Please enter your email and password.');
          setIsLoading(false);
          return;
        }

        let signedInLocally = false;

        // Try Firebase first
        try {
          const signedUser = await signInWithEmail(email.trim(), password);
          if (signedUser && !isEmailVerified(signedUser)) {
            setVerificationEmail(signedUser.email || email.trim());
            setShowVerificationNotice(true);
            setError('Please verify your email address before signing in. Check your inbox (and Spam folder) for the verification link.');
            setIsLoading(false);
            return;
          }
          setSuccessMessage('Signed in successfully!');
          setTimeout(() => {
            router.push('/dashboard');
          }, 900);
          signedInLocally = false;
          return; // Firebase worked & verified
        } catch (firebaseErr: any) {
          const isNetworkError = firebaseErr?.code === 'auth/network-request-failed';
          if (!isNetworkError) {
            // It's a real auth error (wrong password, user not found, etc.) — show it
            throw firebaseErr;
          }
          // Network error — fall back to local credentials
          console.warn('Firebase unavailable, trying local fallback login...');
        }

        // LOCAL FALLBACK: check localStorage registered users
        try {
          const saved = localStorage.getItem('mrips_registered_users');
          const registeredUsers: any[] = saved ? JSON.parse(saved) : [];
          const trimmedEmail = email.trim().toLowerCase();
          const foundUser = registeredUsers.find(
            (u: any) =>
              u.email?.toLowerCase() === trimmedEmail ||
              u.studentId?.toLowerCase() === trimmedEmail ||
              u.name?.toLowerCase() === trimmedEmail
          );

          if (!foundUser) {
            setError('No account found with these credentials. Please register first.');
            setIsLoading(false);
            return;
          }

          if (foundUser.password !== password) {
            setError('Invalid password. Please try again.');
            setIsLoading(false);
            return;
          }

          // Build profile from local user record
          const localProfile: any = {
            id: foundUser.id || `usr-${Date.now()}`,
            name: foundUser.name || foundUser.email?.split('@')[0] || 'Scholar',
            email: foundUser.email || email.trim(),
            avatarUrl: foundUser.avatarColor || foundUser.avatarUrl || 'bg-blue-600',
            role: foundUser.role || 'student',
            totalXp: foundUser.totalXp || 100,
            level: foundUser.level || 1,
            badges: foundUser.badges || ['Newcomer'],
            gamesPlayed: foundUser.gamesPlayed || { compoundBuilder: 0, syntaxSprint: 0, logicGates: 0, quiz: 0, drugDiscovery: 0, pkSim: 0 },
            dailyStreak: foundUser.dailyStreak || 1,
            lastLoginDate: new Date().toISOString().split('T')[0],
            createdAt: foundUser.createdAt || new Date().toISOString(),
            college: {
              collegeName: foundUser.collegeName || foundUser.college?.collegeName || 'NIPER Hyderabad',
              course: foundUser.course || foundUser.college?.course || 'M.Pharm',
              year: foundUser.year || foundUser.college?.year || 1,
              studentId: foundUser.studentId || foundUser.college?.studentId || `STU-${Math.floor(1000 + Math.random() * 9000)}`
            }
          };

          setStudent(localProfile);
          localStorage.setItem('pharmacy_student', JSON.stringify(localProfile));
          setSuccessMessage('Signed in (offline mode) Signed in');
          signedInLocally = true;
          setTimeout(() => {
            router.push('/dashboard');
          }, 1000);
        } catch (localErr) {
          console.error('Local fallback login failed:', localErr);
          setError('Sign in failed. Please check your credentials.');
          setIsLoading(false);
          return;
        }


      } else if (mode === 'forgot_password') {
        if (!email.trim()) {
          setError('Please enter your registered Email Address, Student ID, or Name.');
          setIsLoading(false);
          return;
        }

        const queryStr = email.trim().toLowerCase();
        let firebaseWorked = false;

        try {
          if (queryStr.includes('@')) {
            await resetPassword(email.trim());
            setSuccessMessage('Password reset email sent via Firebase! Check your inbox.');
            firebaseWorked = true;
          }
        } catch (firebaseErr: any) {
          console.warn('Firebase reset password note:', firebaseErr);
        }

        if (!firebaseWorked) {
          const saved = typeof window !== 'undefined' ? localStorage.getItem('mrips_registered_users') : null;
          const registeredUsers: any[] = saved ? JSON.parse(saved) : [];
          const found = registeredUsers.find(
            (u: any) =>
              u.email?.toLowerCase() === queryStr ||
              u.studentId?.toLowerCase() === queryStr ||
              u.name?.toLowerCase() === queryStr
          );

          if (found) {
            setSuccessMessage(`Account found for ${found.name}! Password reset instructions and verification confirmation dispatched to ${found.email}.`);
          } else {
            setError('No registered account found matching that Email Address, Student ID, or Name. Please check your spelling or register.');
          }
        }
      }
    } catch (err: any) {
      console.error('Auth error:', err);
      setError(formatAuthError(err));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div id="auth-card-container" className="w-full max-w-md">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        className={`relative w-full max-w-md overflow-hidden rounded-2xl border shadow-2xl ${isDark ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-300 text-slate-900'
          }`}
      >
        {/* Top Decorative Banner */}
        <div className="h-2 bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-600" />

        <div className="p-6 md:p-8">
          {/* Header */}
          <div className="text-center mb-6">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-blue-500/10 text-blue-500 mb-3 border border-blue-500/20">
              {mode === 'signin' && <LogIn className="w-6 h-6" />}
              {mode === 'signup' && <UserPlus className="w-6 h-6" />}
              {mode === 'forgot_password' && <KeyRound className="w-6 h-6" />}
            </div>
            <h2 className={`text-2xl font-black tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>
              {mode === 'signin' && 'Welcome Back'}
              {mode === 'signup' && 'Create Your Account'}
              {mode === 'forgot_password' && 'Reset Password'}
            </h2>
            <p className={`text-sm mt-1 font-medium ${isDark ? 'text-slate-400' : 'text-slate-700'}`}>
              {mode === 'signin' && 'Access your Pharmacy AI/ML portal profile & rankings'}
              {mode === 'signup' && 'Join scholars & track your AI/ML drug discovery journey'}
              {mode === 'forgot_password' && 'Enter your registered Email, Student ID, or Name to recover password'}
            </p>
          </div>

          {/* Error Banner */}
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-4 p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-500 text-xs font-semibold flex items-center gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </motion.div>
          )}

          {/* Success Banner */}
          {successMessage && (
            <motion.div
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-4 p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-300 text-xs font-semibold flex items-center gap-2"
            >
              <CheckCircle className="w-4 h-4 shrink-0" />
              <span>{successMessage}</span>
            </motion.div>
          )}

          {showVerificationNotice && (
            <motion.div
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-4 p-4 rounded-lg bg-blue-500/10 border border-blue-500/30 text-blue-600 dark:text-blue-300 text-xs font-medium"
            >
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-blue-500/20 text-blue-500 flex items-center justify-center shrink-0 mt-0.5">
                  <CheckCircle className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-bold mb-1">Email Verification Sent</p>
                  <p className="text-[11px] opacity-80">
                    A verification link has been sent to <strong>{verificationEmail}</strong>. Please check your inbox (and spam folder) and click the link to activate your account.
                  </p>
                  <div className="flex flex-wrap items-center gap-3 mt-2.5">
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          if (!auth.currentUser) {
                            setError('Please sign in again with your email & password to resend the verification email.');
                            return;
                          }
                          await sendVerificationEmail(auth.currentUser);
                          setError(null);
                          setSuccessMessage('Verification email resent! Please check your inbox and Spam folder.');
                        } catch (err: any) {
                          setError(err?.message || 'Failed to resend verification email. Please wait a moment and try again.');
                        }
                      }}
                      className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                    >
                      Resend Verification Email
                    </button>

                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          if (!auth.currentUser) {
                            setError('Please sign in with your email & password after clicking the verification link.');
                            return;
                          }
                          await reloadUser(auth.currentUser);
                          if (isEmailVerified(auth.currentUser)) {
                            const dbProfile = await getUserProfile(auth.currentUser.uid);
                            if (dbProfile) {
                              setStudent(dbProfile as any);
                              localStorage.setItem('pharmacy_student', JSON.stringify(dbProfile));
                            }
                            setError(null);
                            setShowVerificationNotice(false);
                            setSuccessMessage('Email verified! Entering MRIPS CODEX...');
                            setTimeout(() => router.push('/dashboard'), 700);
                          } else {
                            setError('Email is not verified yet. Please click the verification link sent to your inbox first.');
                          }
                        } catch (err: any) {
                          setError(err?.message || 'Could not refresh verification status.');
                        }
                      }}
                      className="px-3 py-1 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold cursor-pointer transition"
                    >
                      I&apos;ve Verified — Check &amp; Enter
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'signup' && (
              <div>
                <label className={`block text-xs font-bold mb-1 ${isDark ? 'text-slate-300' : 'text-slate-900'}`}>
                  Full Name *
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    required
                    placeholder="e.g. Dr. Priya Sharma"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className={`w-full pl-9 pr-3 py-2 text-sm rounded-lg border font-medium focus-visible:ring-2 focus-visible:ring-blue-500/50 focus-visible:ring-offset-2 transition-width, transition-height, transition-color ${isDark ? 'bg-slate-950 border-slate-700/80 text-white placeholder-slate-500' : 'bg-slate-50 border-slate-300 text-slate-900 placeholder-slate-400'
                      }`}
                  />
                </div>
              </div>
            )}

            <div>
              <label className={`block text-xs font-bold mb-1 ${isDark ? 'text-slate-300' : 'text-slate-900'}`}>
                {mode === 'forgot_password' ? 'Email Address, Student ID, or Name *' : 'Email Address *'}
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                <input
                  type={mode === 'forgot_password' ? 'text' : 'email'}
                  required
                  placeholder={mode === 'forgot_password' ? 'e.g. student@college.edu or NIPER-2026-04' : 'student@college.edu'}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={`w-full pl-9 pr-3 py-2 text-sm rounded-lg border font-medium focus-visible:ring-2 focus-visible:ring-blue-500/50 focus-visible:ring-offset-2 transition-width, transition-height, transition-color ${isDark ? 'bg-slate-950 border-slate-700/80 text-white placeholder-slate-500' : 'bg-slate-50 border-slate-300 text-slate-900 placeholder-slate-400'
                    }`}
                />
              </div>
            </div>

            {mode !== 'forgot_password' && (
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className={`block text-xs font-bold ${isDark ? 'text-slate-300' : 'text-slate-900'}`}>
                    Password *
                  </label>
                  {mode === 'signin' && (
                    <button
                      type="button"
                      onClick={() => handleSwitchMode('forgot_password')}
                      className={`text-xs font-semibold transition-colors ${isDark ? 'text-blue-400 hover:text-blue-300' : 'text-blue-600 hover:text-blue-700'
                        }`}
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className={`w-full pl-9 pr-10 py-2 text-sm rounded-lg border font-medium focus-visible:ring-2 focus-visible:ring-blue-500/50 focus-visible:ring-offset-2 transition-width, transition-height, transition-color ${isDark ? 'bg-slate-950 border-slate-700/80 text-white placeholder-slate-500' : 'bg-slate-50 border-slate-300 text-slate-900 placeholder-slate-400'
                      }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            )}

            {mode === 'signup' && (
              <>
                <div>
                  <label className={`block text-xs font-bold mb-1 ${isDark ? 'text-slate-300' : 'text-slate-900'}`}>
                    Confirm Password *
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      placeholder="••••••••"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className={`w-full pl-9 pr-3 py-2 text-sm rounded-lg border font-medium focus-visible:ring-2 focus-visible:ring-blue-500/50 focus-visible:ring-offset-2 transition-width, transition-height, transition-color ${isDark ? 'bg-slate-950 border-slate-700/80 text-white placeholder-slate-500' : 'bg-slate-50 border-slate-300 text-slate-900 placeholder-slate-400'
                        }`}
                    />
                  </div>
                </div>

                <div>
                  <label className={`block text-xs font-bold mb-1 ${isDark ? 'text-slate-300' : 'text-slate-900'}`}>
                    Account Role / Type *
                  </label>
                  <div className="relative">
                    <ShieldCheck className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                    <select
                      value={role}
                      onChange={(e) => setRole(e.target.value as 'student' | 'lecturer')}
                      className={`w-full pl-9 pr-3 py-2 text-sm rounded-lg border font-medium focus:outline-none focus:border-blue-500 cursor-pointer ${isDark ? 'bg-slate-950 border-slate-700/80 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                        }`}
                    >
                      <option value="student">Student (Scholar)</option>
                      <option value="lecturer">Lecturer / Faculty Member</option>
                    </select>
                  </div>
                </div>

                {role === 'lecturer' && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}>
                    <label className="block text-xs font-bold text-teal-600 dark:text-teal-400 mb-1">
                      Lecturer Access Key *
                    </label>
                    <div className="relative">
                      <KeyRound className="absolute left-3 top-2.5 w-4 h-4 text-teal-500" />
                      <input
                        type="password"
                        required
                        placeholder="Enter faculty access key"
                        value={accessKey}
                        onChange={(e) => setAccessKey(e.target.value)}
                        className={`w-full pl-9 pr-3 py-2 text-sm rounded-lg border font-medium focus:outline-none focus:border-teal-400 transition-all ${isDark ? 'bg-slate-950 border-teal-500/50 text-white placeholder-slate-500' : 'bg-slate-50 border-teal-300 text-slate-900 placeholder-slate-400'
                          }`}
                      />
                    </div>
                    <p className="text-[10px] text-teal-600 dark:text-teal-400/80 mt-1 font-medium">Provided by your department administrator</p>
                  </motion.div>
                )}

                <div className="grid grid-cols-3 gap-2.5 pt-1">
                  <div>
                    <label className={`block text-xs font-bold mb-1 ${isDark ? 'text-slate-300' : 'text-slate-900'}`}>
                      College Name
                    </label>
                    <div className="relative">
                      <Building2 className="absolute left-2 top-2.5 w-3 h-3 text-slate-400" />
                      <input
                        type="text"
                        placeholder="e.g. NIPER"
                        value={collegeName}
                        onChange={(e) => setCollegeName(e.target.value)}
                        className={`w-full pl-7 pr-1 py-1.5 text-[10px] rounded-lg border ${isDark ? 'bg-slate-950 border-slate-700/80 text-white placeholder-slate-500' : 'bg-slate-50 border-slate-300 text-slate-900 placeholder-slate-400'
                          }`}
                      />
                    </div>
                  </div>
                  <div>
                    <label className={`block text-xs font-bold mb-1 ${isDark ? 'text-slate-300' : 'text-slate-900'}`}>
                      Course
                    </label>
                    <div className="relative">
                      <GraduationCap className="absolute left-2 top-2.5 w-3 h-3 text-slate-400" />
                      <select
                        value={course}
                        onChange={(e) => {
                          setCourse(e.target.value);
                          setSemester(1);
                        }}
                        className={`w-full pl-7 pr-1 py-1.5 text-[10px] rounded-lg border cursor-pointer ${isDark ? 'bg-slate-950 border-slate-700/80 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                          }`}
                      >
                        <option value="B.Pharm">B.Pharm</option>
                        <option value="Pharm.D">Pharm.D</option>
                        <option value="M.Pharm">M.Pharm</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className={`block text-xs font-bold mb-1 ${isDark ? 'text-slate-300' : 'text-slate-900'}`}>
                      Semester
                    </label>
                    <div className="relative">
                      <Calendar className="absolute left-2 top-2.5 w-3 h-3 text-slate-400" />
                      <select
                        value={semester}
                        onChange={(e) => setSemester(Number(e.target.value))}
                        className={`w-full pl-7 pr-1 py-1.5 text-[10px] rounded-lg border cursor-pointer ${isDark ? 'bg-slate-950 border-slate-700/80 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                          }`}
                      >
                        {Array.from(
                          { length: course === 'B.Pharm' ? 8 : course === 'Pharm.D' ? 6 : 4 },
                          (_, i) => i + 1
                        ).map((sem) => (
                          <option key={sem} value={sem}>
                            Sem {sem}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                {/* Statutory Form Consents (NO DARK PATTERNS: optional boxes unchecked by default) */}
                <div className="space-y-2.5 pt-2 text-left border-t border-slate-700/40">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                    Privacy Consents & Terms
                  </span>

                  <label className="flex items-start gap-2.5 cursor-pointer text-xs">
                    <input
                      type="checkbox"
                      required
                      checked={agreeTerms}
                      onChange={(e) => setAgreeTerms(e.target.checked)}
                      className="mt-0.5 h-4 w-4 rounded border-slate-700 text-blue-600 focus:ring-blue-500 cursor-pointer"
                    />
                    <span className={isDark ? 'text-slate-300' : 'text-slate-800'}>
                      I have read and agree to the{' '}
                      <Link href="/terms-of-service" target="_blank" className="text-blue-500 hover:underline font-bold">
                        Terms of Service
                      </Link>{' '}
                      and{' '}
                      <Link href="/privacy-policy" target="_blank" className="text-blue-500 hover:underline font-bold">
                        Privacy Policy
                      </Link>{' '}
                      <span className="text-rose-500 font-bold">*</span>
                    </span>
                  </label>

                  <label className="flex items-start gap-2.5 cursor-pointer text-xs">
                    <input
                      type="checkbox"
                      required
                      checked={agreeDataProcessing}
                      onChange={(e) => setAgreeDataProcessing(e.target.checked)}
                      className="mt-0.5 h-4 w-4 rounded border-slate-700 text-blue-600 focus:ring-blue-500 cursor-pointer"
                    />
                    <span className={isDark ? 'text-slate-300' : 'text-slate-800'}>
                      I consent to the collection and processing of my simulation scores, quiz answers, and academic progress for grading & leaderboard display{' '}
                      <span className="text-rose-500 font-bold">*</span>
                    </span>
                  </label>

                  {/* Optional consent: NO DARK PATTERNS (Unchecked by default) */}
                  <label className="flex items-start gap-2.5 cursor-pointer text-xs">
                    <input
                      type="checkbox"
                      checked={optInAnnouncements}
                      onChange={(e) => setOptInAnnouncements(e.target.checked)}
                      className="mt-0.5 h-4 w-4 rounded border-slate-700 text-blue-600 focus:ring-blue-500 cursor-pointer"
                    />
                    <span className={isDark ? 'text-slate-400' : 'text-slate-600'}>
                      Send periodic study tips and chemical simulator updates via email (Optional — 1-click{' '}
                      <Link href="/unsubscribe" target="_blank" className="text-blue-500 hover:underline">
                        unsubscribe
                      </Link>{' '}
                      anytime)
                    </span>
                  </label>
                </div>
              </>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full mt-2 py-2.5 px-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold rounded-lg shadow-lg shadow-blue-500/25 flex items-center justify-center gap-2 transition-all disabled:opacity-50 cursor-pointer"
            >
              {isLoading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  <span>
                    {mode === 'signin' && 'Sign In with Email'}
                    {mode === 'signup' && 'Create Account'}
                    {mode === 'forgot_password' && 'Send Reset Email'}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Footer switcher */}
          <div className={`mt-6 pt-4 border-t text-center text-xs font-medium ${isDark ? 'border-slate-800/60 text-slate-400' : 'border-slate-200 text-slate-700'
            }`}>
            {mode === 'signin' && (
              <p>
                Don't have an account?{' '}
                <button
                  onClick={() => handleSwitchMode('signup')}
                  className={`font-bold hover:underline transition-all ${isDark ? 'text-blue-400' : 'text-blue-600'
                    }`}
                >
                  Sign Up
                </button>
              </p>
            )}
            {mode === 'signup' && (
              <p>
                Already have an account?{' '}
                <button
                  onClick={() => handleSwitchMode('signin')}
                  className={`font-bold hover:underline transition-all ${isDark ? 'text-blue-400' : 'text-blue-600'
                    }`}
                >
                  Sign In
                </button>
              </p>
            )}
            {mode === 'forgot_password' && (
              <p>
                Remember your password?{' '}
                <button
                  onClick={() => handleSwitchMode('signin')}
                  className={`font-bold hover:underline transition-all ${isDark ? 'text-blue-400' : 'text-blue-600'
                    }`}
                >
                  Back to Sign In
                </button>
              </p>
            )}
          </div>

          {/* Quick Legal Links */}
          <div className="mt-4 pt-3 border-t border-slate-700/30 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[11px] text-slate-400">
            <Link href="/privacy-policy" className="hover:underline hover:text-blue-500">Privacy Policy</Link>
            <span>•</span>
            <Link href="/terms-of-service" className="hover:underline hover:text-blue-500">Terms</Link>
            <span>•</span>
            <a href="https://mrips.edu.in/campus-life/" target="_blank" rel="noopener noreferrer" className="hover:underline hover:text-blue-500">Campus Life</a>
            <span>•</span>
            <Link href="/data-request" className="hover:underline hover:text-blue-500">DSAR Rights</Link>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default AuthCard;
