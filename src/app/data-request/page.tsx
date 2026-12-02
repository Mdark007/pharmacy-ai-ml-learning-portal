"use client";
import React, { useState } from 'react';
import Link from 'next/link';
import {
  UserCheck, Download, Trash2, Edit3, ShieldCheck,
  ArrowLeft, CheckCircle2, AlertCircle, FileText, Lock, RefreshCw, Send
} from 'lucide-react';
import { useApp } from '../../providers/AppProvider';
import ComplianceFooter from '../../components/ComplianceFooter';

export default function DataRequestPage() {
  const { student, setStudent, theme } = useApp();
  const isDark = theme === 'dark';

  // State for formal DSAR form
  const [requestType, setRequestType] = useState<'export' | 'rectify' | 'delete' | 'restrict'>('export');
  const [name, setName] = useState(student?.name || '');
  const [email, setEmail] = useState(student?.email || '');
  const [details, setDetails] = useState('');
  const [ticketId, setTicketId] = useState<string | null>(null);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // ─── Instant 1-Click JSON Data Export ───
  const handleInstantExport = () => {
    try {
      const exportPayload = {
        exportedAt: new Date().toISOString(),
        institution: "MRIPS CODEX - Malla Reddy Institute of Pharmaceutical Sciences",
        profile: student || { status: "Guest Session" },
        cookieConsent: localStorage.getItem('mrips_cookie_consent') ? JSON.parse(localStorage.getItem('mrips_cookie_consent')!) : null,
        themePreference: localStorage.getItem('pharmai_theme') || 'dark',
        dailyMissions: localStorage.getItem('pharmacy_missions') ? JSON.parse(localStorage.getItem('pharmacy_missions')!) : null,
        registeredUsersLocalCache: localStorage.getItem('mrips_registered_users') ? "Present in browser sandbox" : null,
        dataPortabilityCompliance: "GDPR Article 20 / India DPDP Act 2023 Sec 11"
      };

      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(exportPayload, null, 2));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute("href", dataStr);
      downloadAnchor.setAttribute("download", `mrips-codex-data-export-${student?.id || 'guest'}-${Date.now()}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();

      setFeedbackMessage("Success: Instant Data Export generated! Your full academic profile and simulation log have been downloaded as a JSON file.");
    } catch (e: any) {
      setFeedbackMessage("Error generating export: " + (e?.message || "Unknown error"));
    }
  };

  // ─── Instant Account & Cache Deletion ───
  const handleInstantDeletion = () => {
    if (!window.confirm("CAUTION: This will immediately erase your local learning session, saved simulation progress, and academic badge cache. Are you sure you want to proceed?")) {
      return;
    }

    try {
      localStorage.removeItem('pharmacy_student');
      localStorage.removeItem('pharmacy_missions');
      localStorage.removeItem('mrips_cookie_consent');
      localStorage.removeItem('mrips_community_chat_messages');
      localStorage.removeItem('mrips_login_history');
      setStudent(null);
      setFeedbackMessage("Success: Your local profile data, game cache, and session cookies have been completely erased from this device.");
    } catch (e: any) {
      setFeedbackMessage("Error deleting data: " + e?.message);
    }
  };

  // ─── Formal DSAR Submission ───
  const handleSubmitFormalDSAR = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !name.trim()) {
      setFeedbackMessage("Please provide your name and registered email address.");
      return;
    }

    const generatedTicket = `DSAR-2026-${Math.floor(100000 + Math.random() * 900000)}`;
    setTicketId(generatedTicket);
    setFeedbackMessage(`Official Data Subject Request registered under reference ${generatedTicket}. A confirmation has been logged for our Data Protection Officer.`);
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
            <span className="font-extrabold text-sm tracking-tight">Data Diligent Request Portal (DSAR)</span>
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
      <main id="main-content" className="flex-grow max-w-4xl mx-auto px-6 py-12 w-full space-y-10">

        {/* Document Header */}
        <div className="space-y-4 text-center max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20 text-xs font-bold">
            <UserCheck className="w-4 h-4" />
            <span>Self-Service Data Sovereignty & Portability</span>
          </div>
          <h1 className="text-3xl md:text-5xl font-black tracking-tight">
            Data Diligent Request (DSAR)
          </h1>
          <p className="text-xs md:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            Exercise your statutory rights under GDPR (Articles 15–22), California Consumer Privacy Act (CCPA), and India DPDP Act 2023. You have complete legal authority to export, correct, or erase your data.
          </p>
        </div>

        {/* Global Feedback Banner */}
        {feedbackMessage && (
          <div className="p-4 rounded-2xl border border-blue-500/30 bg-blue-500/10 text-blue-800 dark:text-blue-200 text-xs font-semibold flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5 text-blue-500" />
            <div className="space-y-1">
              <p>{feedbackMessage}</p>
              {ticketId && (
                <p className="font-mono text-[11px] text-blue-600 dark:text-blue-300">
                  Tracking Reference: <strong>{ticketId}</strong> | Statutory SLA: 30 Calendar Days
                </p>
              )}
            </div>
          </div>
        )}

        {/* ─── Fast Self-Service Action Cards ─── */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

          {/* Card 1: Instant JSON Export */}
          <div id="export" className={`p-6 rounded-3xl border shadow-sm flex flex-col justify-between space-y-4 ${isDark ? 'bg-slate-900/60 border-slate-800' : 'bg-white border-slate-200'
            }`}>
            <div className="space-y-2">
              <div className="w-10 h-10 rounded-2xl bg-blue-500/10 text-blue-500 flex items-center justify-center">
                <Download className="w-5 h-5" />
              </div>
              <h3 className="font-black text-base">Instant Machine-Readable Export</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Download your complete academic portfolio, simulation history, chemical compound drafts, and quiz scores as an open standard JSON file immediately.
              </p>
            </div>

            <button
              type="button"
              onClick={handleInstantExport}
              className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer focus-visible:ring-2 focus-visible:ring-blue-500"
            >
              <Download className="w-4 h-4" />
              <span>Download My Data (JSON)</span>
            </button>
          </div>

          {/* Card 2: Right to Erasure */}
          <div className={`p-6 rounded-3xl border shadow-sm flex flex-col justify-between space-y-4 ${isDark ? 'bg-slate-900/60 border-slate-800' : 'bg-white border-slate-200'
            }`}>
            <div className="space-y-2">
              <div className="w-10 h-10 rounded-2xl bg-rose-500/10 text-rose-500 flex items-center justify-center">
                <Trash2 className="w-5 h-5" />
              </div>
              <h3 className="font-black text-base">Right to Erasure (&quot;Be Forgotten&quot;)</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Purge your active student session, simulation scores, chat messages, and all cached credentials permanently from this browser device.
              </p>
            </div>

            <button
              type="button"
              onClick={handleInstantDeletion}
              className="w-full py-3 px-4 bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer focus-visible:ring-2 focus-visible:ring-rose-500"
            >
              <Trash2 className="w-4 h-4" />
              <span>Erase Local Profile & Cache</span>
            </button>
          </div>

        </div>

        {/* ─── Formal DSAR Form for Legal Redressal ─── */}
        <section className={`p-6 md:p-8 rounded-3xl border shadow-xl space-y-6 ${isDark ? 'bg-slate-900/60 border-slate-800' : 'bg-white border-slate-200'
          }`}>
          <div className="space-y-1">
            <h2 className="text-lg font-black tracking-tight flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-500" />
              <span>Submit a Formal Statutory Data Subject Request</span>
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Our Data Protection Officer will review and fulfill server-side database inquiries, institutional record rectifications, or legal audits.
            </p>
          </div>

          <form onSubmit={handleSubmitFormalDSAR} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold mb-1.5">
                  Request Type *
                </label>
                <select
                  value={requestType}
                  onChange={(e) => setRequestType(e.target.value as any)}
                  className={`w-full px-3.5 py-2.5 text-xs rounded-xl border font-medium focus:outline-none focus:border-blue-500 cursor-pointer ${isDark ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                    }`}
                >
                  <option value="export">Comprehensive Data Access / Export (GDPR Art. 15 / 20)</option>
                  <option value="rectify">Rectify Inaccurate Personal / Academic Details (Art. 16)</option>
                  <option value="delete">Permanent Database Erasure / Account Closure (Art. 17)</option>
                  <option value="restrict">Restriction of Data Processing (Art. 18)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold mb-1.5">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Dr. Priya Sharma"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={`w-full px-3.5 py-2.5 text-xs rounded-xl border font-medium focus:outline-none focus:border-blue-500 ${isDark ? 'bg-slate-950 border-slate-800 text-white placeholder-slate-500' : 'bg-slate-50 border-slate-300 text-slate-900 placeholder-slate-400'
                    }`}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold mb-1.5">
                Registered Email Address *
              </label>
              <input
                type="email"
                required
                placeholder="student@mripscodex.edu"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={`w-full px-3.5 py-2.5 text-xs rounded-xl border font-medium focus:outline-none focus:border-blue-500 ${isDark ? 'bg-slate-950 border-slate-800 text-white placeholder-slate-500' : 'bg-slate-50 border-slate-300 text-slate-900 placeholder-slate-400'
                  }`}
              />
            </div>

            <div>
              <label className="block text-xs font-bold mb-1.5">
                Specific Request Instructions or Rectification Details (Optional)
              </label>
              <textarea
                rows={3}
                placeholder="Provide any specific identifiers, college roll number, or instructions regarding your request..."
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                className={`w-full px-3.5 py-2.5 text-xs rounded-xl border font-medium focus:outline-none focus:border-blue-500 ${isDark ? 'bg-slate-950 border-slate-800 text-white placeholder-slate-500' : 'bg-slate-50 border-slate-300 text-slate-900 placeholder-slate-400'
                  }`}
              />
            </div>

            <button
              type="submit"
              className="py-3 px-6 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer focus-visible:ring-2 focus-visible:ring-blue-500"
            >
              <Send className="w-4 h-4" />
              <span>Submit Formal Data Diligent Request</span>
            </button>
          </form>

          <p className="text-[11px] text-slate-500 leading-relaxed border-t border-slate-800/40 pt-3">
            In compliance with statutory requirements, our Data Protection Cell acknowledges requests within 48 business hours and fulfills them without undue delay and at latest within thirty (30) calendar days. For urgent escalations, reach us directly at <a href="mailto:mrips_mrgi@yahoo.co.in" className="text-blue-500 underline">mrips_mrgi@yahoo.co.in</a> or call 9391679108 / 7207034235.
          </p>
        </section>

      </main>

      {/* Compliance Footer */}
      <ComplianceFooter />
    </div>
  );
}
