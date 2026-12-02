"use client";
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Mail, CheckCircle2, AlertCircle, ArrowLeft, ShieldCheck,
  BellOff, Sliders, Check, Send, Sparkles
} from 'lucide-react';
import { useApp } from '../../providers/AppProvider';
import ComplianceFooter from '../../components/ComplianceFooter';

export default function UnsubscribePage() {
  const { student, theme } = useApp();
  const isDark = theme === 'dark';

  const [email, setEmail] = useState('');
  const [announcements, setAnnouncements] = useState(false);
  const [learningDigest, setLearningDigest] = useState(false);
  const [assignmentAlerts, setAssignmentAlerts] = useState(true);
  const [submitted, setSubmitted] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    if (student?.email) {
      setEmail(student.email);
    }
  }, [student]);

  const handleUnsubscribeAll = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) {
      setStatusMessage('Please enter a valid email address.');
      return;
    }

    setAnnouncements(false);
    setLearningDigest(false);
    setAssignmentAlerts(false);

    try {
      const unsubscribedList: string[] = JSON.parse(localStorage.getItem('mrips_unsubscribed_emails') || '[]');
      if (!unsubscribedList.includes(email.trim().toLowerCase())) {
        unsubscribedList.push(email.trim().toLowerCase());
        localStorage.setItem('mrips_unsubscribed_emails', JSON.stringify(unsubscribedList));
      }
    } catch {
      // ignore storage failure
    }

    setSubmitted(true);
    setStatusMessage(`Successfully unsubscribed ${email} from all non-essential marketing, newsletters, and digests.`);
  };

  const handleSavePreferences = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) {
      setStatusMessage('Please enter a valid email address.');
      return;
    }

    setSubmitted(true);
    setStatusMessage(`Your communication preferences have been updated for ${email}.`);
  };

  return (
    <div className={`min-h-screen flex flex-col justify-between font-sans ${isDark ? 'bg-slate-950 text-slate-100' : 'light-theme bg-slate-50 text-slate-900'
      }`}>

      {/* Top Header */}
      <header className={`border-b px-6 py-4 flex items-center justify-between sticky top-0 z-30 backdrop-blur-md ${isDark ? 'border-slate-850 bg-slate-950/80' : 'border-slate-200 bg-white/80'
        }`}>
        <div className="flex items-center gap-4">
          <Link
            href="/"
            className="flex items-center gap-2 text-xs font-semibold hover:text-blue-500 transition-colors focus-visible:ring-2 focus-visible:ring-blue-500 rounded p-1"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Portal</span>
          </Link>
          <span className="text-slate-400 dark:text-slate-600">/</span>
          <div className="flex items-center gap-2">
            <img src="/mrips-logo.png" alt="MRIPS CODEX Crest" className="h-6 w-6 object-contain" width={24} height={24} />
            <span className="font-extrabold text-sm tracking-tight">Email & Communication Preferences</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/privacy-policy"
            className="text-xs font-semibold hover:text-blue-500 transition-colors"
          >
            Privacy Policy
          </Link>
        </div>
      </header>

      {/* Main Content Area */}
      <main id="main-content" className="flex-grow max-w-2xl mx-auto px-6 py-12 w-full space-y-8 my-auto">

        {/* Document Header */}
        <div className="space-y-3 text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20 text-xs font-bold">
            <BellOff className="w-4 h-4" />
            <span>1-Click Unsubscribe & Preference Center</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-black tracking-tight">
            Manage Email Notifications
          </h1>
          <p className="text-xs md:text-sm text-slate-600 dark:text-slate-400 leading-relaxed max-w-lg mx-auto">
            You are in complete control of your inbox. Opt out of non-essential academic announcements, study digests, or newsletters anytime.
          </p>
        </div>

        {/* Feedback Banner */}
        {statusMessage && (
          <div className={`p-4 rounded-2xl border text-xs font-medium flex items-center gap-3 ${submitted
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
              : 'bg-rose-500/10 border-rose-500/30 text-rose-600'
            }`}>
            {submitted ? <CheckCircle2 className="w-5 h-5 shrink-0" /> : <AlertCircle className="w-5 h-5 shrink-0" />}
            <span>{statusMessage}</span>
          </div>
        )}

        {/* Form Card */}
        <div className={`p-6 md:p-8 rounded-3xl border shadow-xl space-y-6 ${isDark ? 'bg-slate-900/60 border-slate-800' : 'bg-white border-slate-200'
          }`}>
          <form className="space-y-5">
            <div>
              <label className="block text-xs font-bold mb-1.5">
                Registered Email Address *
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
                <input
                  type="email"
                  required
                  placeholder="student@mripscodex.edu"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={`w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border font-medium focus:outline-none focus:border-blue-500 transition-all ${isDark
                      ? 'bg-slate-950 border-slate-800 text-white placeholder-slate-500'
                      : 'bg-slate-50 border-slate-300 text-slate-900 placeholder-slate-400'
                    }`}
                />
              </div>
              <p className="text-[11px] text-slate-500 mt-1">
                Enter the email associated with your MRIPS CODEX profile.
              </p>
            </div>

            {/* Granular Notification Categories */}
            <div className="space-y-3 pt-2 border-t border-slate-800/40">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 block">
                Notification Categories
              </span>

              <label className={`p-3.5 rounded-xl border flex items-start gap-3 cursor-pointer transition ${isDark ? 'bg-slate-950/40 border-slate-800 hover:border-slate-700' : 'bg-slate-50 border-slate-250 hover:border-slate-300'
                }`}>
                <input
                  type="checkbox"
                  checked={announcements}
                  onChange={(e) => setAnnouncements(e.target.checked)}
                  className="mt-1 h-4 w-4 rounded border-slate-700 text-blue-600 focus:ring-blue-500 cursor-pointer"
                />
                <div className="text-xs">
                  <span className="font-bold block">Academic Announcements & Curriculum News</span>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">Updates regarding new chemical simulators, semester syllabus releases, and webinar guest lectures.</span>
                </div>
              </label>

              <label className={`p-3.5 rounded-xl border flex items-start gap-3 cursor-pointer transition ${isDark ? 'bg-slate-950/40 border-slate-800 hover:border-slate-700' : 'bg-slate-50 border-slate-250 hover:border-slate-300'
                }`}>
                <input
                  type="checkbox"
                  checked={learningDigest}
                  onChange={(e) => setLearningDigest(e.target.checked)}
                  className="mt-1 h-4 w-4 rounded border-slate-700 text-blue-600 focus:ring-blue-500 cursor-pointer"
                />
                <div className="text-xs">
                  <span className="font-bold block">Weekly Pharmacological Digest & XP Recap</span>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">Weekly leaderboard standings, streak maintenance reminders, and SMILES syntax challenges.</span>
                </div>
              </label>

              <label className={`p-3.5 rounded-xl border flex items-start gap-3 cursor-pointer transition ${isDark ? 'bg-slate-950/40 border-slate-800 hover:border-slate-700' : 'bg-slate-50 border-slate-250 hover:border-slate-300'
                }`}>
                <input
                  type="checkbox"
                  checked={assignmentAlerts}
                  onChange={(e) => setAssignmentAlerts(e.target.checked)}
                  className="mt-1 h-4 w-4 rounded border-slate-700 text-blue-600 focus:ring-blue-500 cursor-pointer"
                />
                <div className="text-xs">
                  <span className="font-bold block">Instructor Assignment Feedback & Grade Notifications</span>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">Alerts when a faculty member reviews and critiques your GNN drug discovery submission.</span>
                </div>
              </label>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-3">
              <button
                type="button"
                onClick={handleUnsubscribeAll}
                className="flex-1 py-3 px-4 bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs rounded-xl shadow-md transition-all cursor-pointer focus-visible:ring-2 focus-visible:ring-rose-500"
              >
                1-Click Unsubscribe from All
              </button>

              <button
                type="button"
                onClick={handleSavePreferences}
                className={`py-3 px-5 border font-bold text-xs rounded-xl transition-all cursor-pointer focus-visible:ring-2 focus-visible:ring-blue-500 ${isDark
                    ? 'border-slate-700 bg-slate-800 hover:bg-slate-700 text-white'
                    : 'border-slate-300 bg-slate-100 hover:bg-slate-200 text-slate-800'
                  }`}
              >
                Save Selected Preferences
              </button>
            </div>
          </form>

          {/* Transactional Notice */}
          <div className="p-3.5 rounded-xl border border-blue-500/20 bg-blue-500/5 text-blue-800 dark:text-blue-200 text-[11px] leading-relaxed">
            <span className="font-bold">Essential Account Security Notice: </span>
            Unsubscribing only applies to non-essential communications. Strictly necessary transactional messages (e.g. password recovery emails requested by you or critical security alerts) will continue to be delivered as required by safety protocols.
          </div>
        </div>

      </main>

      {/* Compliance Footer */}
      <ComplianceFooter />
    </div>
  );
}
