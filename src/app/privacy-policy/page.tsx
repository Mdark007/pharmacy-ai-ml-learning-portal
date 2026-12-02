"use client";
import React from 'react';
import Link from 'next/link';
import {
  ShieldCheck, Lock, Eye, Database, Server, RefreshCw,
  UserCheck, AlertCircle, CheckCircle2, ChevronRight, ArrowLeft,
  Mail, Building, FileText, Download, Phone, MapPin
} from 'lucide-react';
import { useApp } from '../../providers/AppProvider';
import ComplianceFooter from '../../components/ComplianceFooter';

export default function PrivacyPolicyPage() {
  const { theme } = useApp();
  const isDark = theme === 'dark';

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
            <span className="font-extrabold text-sm tracking-tight">MRIPS CODEX Privacy Center</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/data-request"
            className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-full shadow-sm transition-all flex items-center gap-1.5 focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            <UserCheck className="w-3.5 h-3.5" />
            <span>Exercise Data Rights (DSAR)</span>
          </Link>
        </div>
      </header>

      {/* Main Content Area */}
      <main id="main-content" className="flex-grow max-w-5xl mx-auto px-6 py-12 w-full space-y-12">

        {/* Document Header */}
        <div className="space-y-4 text-center max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20 text-xs font-bold">
            <ShieldCheck className="w-4 h-4" />
            <span>Statutory Privacy Compliance • GDPR, CCPA, & DPDP Act 2023</span>
          </div>
          <h1 className="text-3xl md:text-5xl font-black tracking-tight">
            Privacy Policy & Data Transparency
          </h1>
          <p className="text-sm md:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
            Effective Date: August 11, 2026 | Last Comprehensive Legal Audit: November 21, 2026
          </p>
          <p className="text-xs text-slate-500 leading-relaxed">
            MRIPS CODEX (&quot;we&quot;, &quot;us&quot;, or &quot;our&quot;) is committed to complete transparency, data minimization, and unwavering academic privacy. This policy outlines exactly what data we collect, why we collect it, how it is secured, and your full statutory rights.
          </p>
        </div>

        {/* Quick Summary Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className={`p-5 rounded-2xl border ${isDark ? 'bg-slate-900/60 border-slate-800' : 'bg-white border-slate-200'} shadow-sm space-y-2`}>
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-sm">Data Minimization</h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-normal">
              We collect only the bare essential information needed to maintain your student profile and save computational simulation lab scores.
            </p>
          </div>

          <div className={`p-5 rounded-2xl border ${isDark ? 'bg-slate-900/60 border-slate-800' : 'bg-white border-slate-200'} shadow-sm space-y-2`}>
            <div className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-500 flex items-center justify-center">
              <Lock className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-sm">No Commercial Monetization</h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-normal">
              Zero marketing trackers. Zero ad networks. We never sell, rent, or trade student records or molecular research data to any third party.
            </p>
          </div>

          <div className={`p-5 rounded-2xl border ${isDark ? 'bg-slate-900/60 border-slate-800' : 'bg-white border-slate-200'} shadow-sm space-y-2`}>
            <div className="w-8 h-8 rounded-lg bg-purple-500/10 text-purple-500 flex items-center justify-center">
              <UserCheck className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-sm">Full Data Sovereignty</h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-normal">
              Export your entire academic portfolio as JSON or request permanent account erasure with 1-click in our Data Subject Request portal.
            </p>
          </div>
        </div>

        {/* Section 1: Data Controller & Business Details */}
        <section className={`p-6 md:p-8 rounded-3xl border space-y-4 ${isDark ? 'bg-slate-900/40 border-slate-800' : 'bg-white border-slate-200'
          }`}>
          <h2 className="text-xl font-bold flex items-center gap-2.5">
            <Building className="w-5 h-5 text-blue-500" />
            <span>1. Data Controller & Business Identity</span>
          </h2>
          <p className="text-xs md:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            The data controller responsible for the processing of your personal data under the Digital Personal Data Protection Act (DPDP Act, India 2023), General Data Protection Regulation (GDPR, EU 2016/679), and California Consumer Privacy Act (CCPA/CPRA) is:
          </p>

          <div className={`p-4 rounded-xl border text-xs space-y-1.5 font-mono ${isDark ? 'bg-slate-950 border-slate-800 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-800'
            }`}>
            <p><span className="font-bold text-blue-500">Legal Entity:</span> Malla Reddy Institute of Pharmaceutical Sciences (MRIPS CODEX)</p>
            <p><span className="font-bold text-blue-500">Department:</span> Department of Pharmaceutical Chemistry &amp; Computational AI Sandbox</p>
            <p><span className="font-bold text-blue-500">Campus Address:</span> Maisammaguda, Dhulapally, Post via Hakimpet, Secunderabad - 500100, Telangana, India</p>
            <p><span className="font-bold text-blue-500">Institutional Phone:</span> +91 9391679108 / +91 7207034235</p>
            <p><span className="font-bold text-blue-500">General Contact:</span> mrips_mrgi@yahoo.co.in</p>
            <p><span className="font-bold text-blue-500">Official Website:</span> https://mrips.edu.in</p>
            <p><span className="font-bold text-blue-500">Institutional Affiliation:</span> A Constituent Unit of Malla Reddy Vishwavidyapeeth - (Deemed to be University), Hyderabad • Approved by PCI &amp; UGC, New Delhi</p>
          </div>
        </section>

        {/* Section 2: What We Collect & Why (Don't Collect Unnecessary Data) */}
        <section className={`p-6 md:p-8 rounded-3xl border space-y-5 ${isDark ? 'bg-slate-900/40 border-slate-800' : 'bg-white border-slate-200'
          }`}>
          <h2 className="text-xl font-bold flex items-center gap-2.5">
            <Database className="w-5 h-5 text-emerald-500" />
            <span>2. Categories of Data Collected & Purpose (Strict Data Minimization)</span>
          </h2>
          <p className="text-xs md:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            In compliance with statutory Data Minimization principles, we collect only data that is strictly necessary for your educational experience:
          </p>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className={`border-b ${isDark ? 'border-slate-800 bg-slate-950/60 text-slate-300' : 'border-slate-200 bg-slate-100 text-slate-800'}`}>
                  <th className="p-3 font-bold">Category</th>
                  <th className="p-3 font-bold">Data Fields</th>
                  <th className="p-3 font-bold">Lawful Purpose</th>
                  <th className="p-3 font-bold">Legal Basis</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/40">
                <tr>
                  <td className="p-3 font-bold text-blue-500">Account Credentials</td>
                  <td className="p-3 text-slate-600 dark:text-slate-300">Full Name, Email Address, Password hash (via Google Firebase Auth; passwords are encrypted with bcrypt/scrypt and NEVER stored in plaintext)</td>
                  <td className="p-3 text-slate-600 dark:text-slate-300">Identity authentication, account security, password reset delivery</td>
                  <td className="p-3 font-mono text-[11px]">Contractual Necessity</td>
                </tr>
                <tr>
                  <td className="p-3 font-bold text-blue-500">Academic Profile</td>
                  <td className="p-3 text-slate-600 dark:text-slate-300">College Name, Course (B.Pharm, Pharm.D, M.Pharm), Semester, Optional Student ID</td>
                  <td className="p-3 text-slate-600 dark:text-slate-300">Curriculum alignment, displaying relevant pharmaceutical modules, semester-specific grading</td>
                  <td className="p-3 font-mono text-[11px]">Legitimate Educational Interest</td>
                </tr>
                <tr>
                  <td className="p-3 font-bold text-blue-500">Simulation & Lab Metrics</td>
                  <td className="p-3 text-slate-600 dark:text-slate-300">XP points, level tier, daily mission streaks, chemical compound submissions (SMILES formulas, LogP, molecular weight), quiz scores</td>
                  <td className="p-3 text-slate-600 dark:text-slate-300">Educational progress tracking, peer leaderboard rank, instructor grading critiques</td>
                  <td className="p-3 font-mono text-[11px]">Explicit Consent</td>
                </tr>
                <tr>
                  <td className="p-3 font-bold text-blue-500">Technical State</td>
                  <td className="p-3 text-slate-600 dark:text-slate-300">UI theme selection (dark/light), cookie preferences state</td>
                  <td className="p-3 text-slate-600 dark:text-slate-300">Preserving interface preferences locally in browser localStorage</td>
                  <td className="p-3 font-mono text-[11px]">Consent / Functionality</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className={`p-4 rounded-xl border border-rose-500/20 bg-rose-500/5 text-rose-800 dark:text-rose-200 text-xs space-y-1`}>
            <span className="font-bold">What We Explicitly DO NOT Collect:</span>
            <p>We do not collect payment card numbers, credit history, biometric information, precise geolocation/GPS, national ID numbers (e.g. Aadhaar/SSN), or personal social media handles.</p>
          </div>
        </section>

        {/* Section 3: Third Party SDK & Subprocessor Audit */}
        <section id="sdk-audit" className={`p-6 md:p-8 rounded-3xl border space-y-5 ${isDark ? 'bg-slate-900/40 border-slate-800' : 'bg-white border-slate-200'
          }`}>
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold flex items-center gap-2.5">
              <Server className="w-5 h-5 text-indigo-500" />
              <span>3. Comprehensive Third-Party SDK & Subprocessor Audit</span>
            </h2>
            <span className="text-[10px] uppercase font-mono px-2 py-1 rounded bg-indigo-500/10 text-indigo-500 font-bold">
              Audited 2026
            </span>
          </div>

          <p className="text-xs md:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Every external library, API, and SDK utilized within MRIPS CODEX has been comprehensively audited to ensure it contains zero hidden data exfiltration, advertising beacons, or tracking spyware:
          </p>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className={`border-b ${isDark ? 'border-slate-800 bg-slate-950/60 text-slate-300' : 'border-slate-200 bg-slate-100 text-slate-800'}`}>
                  <th className="p-3 font-bold">Subprocessor / SDK</th>
                  <th className="p-3 font-bold">Provider</th>
                  <th className="p-3 font-bold">Purpose</th>
                  <th className="p-3 font-bold">Data Transferred</th>
                  <th className="p-3 font-bold">Privacy Safeguard</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/40">
                <tr>
                  <td className="p-3 font-bold">Firebase Auth & Firestore</td>
                  <td className="p-3">Google Cloud LLC</td>
                  <td className="p-3">User login authentication, profile storage, and academic assignment synchronization</td>
                  <td className="p-3">Email, display name, encrypted password hash, academic progress metrics</td>
                  <td className="p-3 font-mono text-[11px] text-emerald-500">ISO 27001, SOC 2/3, TLS 1.3 Encryption</td>
                </tr>
                <tr>
                  <td className="p-3 font-bold">Google Gemini API (@google/genai)</td>
                  <td className="p-3">Google LLC</td>
                  <td className="p-3">AI Pharmacist Tutor questions & academic search grounding</td>
                  <td className="p-3">Pharmaceutical prompt message entered by the student. No user PII or account details are passed</td>
                  <td className="p-3 font-mono text-[11px] text-emerald-500">Enterprise API: Prompts are not used to train models</td>
                </tr>
                <tr>
                  <td className="p-3 font-bold">Google Sheets API</td>
                  <td className="p-3">Google LLC</td>
                  <td className="p-3">Optional instructor gradebook backup (only invoked when an instructor explicitly syncs sheets)</td>
                  <td className="p-3">Assignment grades and submission timestamps exported directly to instructor&apos;s own Google Drive</td>
                  <td className="p-3 font-mono text-[11px] text-emerald-500">OAuth 2.0 user-authorized scope only</td>
                </tr>
                <tr>
                  <td className="p-3 font-bold">Unsplash CDN</td>
                  <td className="p-3">Unsplash Inc.</td>
                  <td className="p-3">Educational module thumbnail imagery</td>
                  <td className="p-3">Browser fetches static image file only; no cookies transmitted</td>
                  <td className="p-3 font-mono text-[11px] text-emerald-500">referrerPolicy=&quot;no-referrer&quot; enforced</td>
                </tr>
                <tr>
                  <td className="p-3 font-bold">Google Fonts (Inter)</td>
                  <td className="p-3">Google LLC</td>
                  <td className="p-3">Web typography delivery</td>
                  <td className="p-3">Standard HTTP GET request for font glyphs</td>
                  <td className="p-3 font-mono text-[11px] text-emerald-500">No cookies or tracking pixels</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className={`p-4 rounded-xl border border-emerald-500/20 bg-emerald-500/5 text-emerald-800 dark:text-emerald-200 text-xs flex items-start gap-2.5`}>
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold">Zero Advertising SDKs: </span>
              MRIPS CODEX contains NO Meta/Facebook Pixel, NO TikTok Pixel, NO programmatic ad exchanges, NO tracking telemetry, and NO third-party data brokers.
            </div>
          </div>
        </section>

        {/* Section 4: Data Retention & Minimization */}
        <section id="retention" className={`p-6 md:p-8 rounded-3xl border space-y-4 ${isDark ? 'bg-slate-900/40 border-slate-800' : 'bg-white border-slate-200'
          }`}>
          <h2 className="text-xl font-bold flex items-center gap-2.5">
            <RefreshCw className="w-5 h-5 text-amber-500" />
            <span>4. Data Retention & Deletion Schedule</span>
          </h2>
          <p className="text-xs md:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            We retain your educational data strictly for as long as your academic profile is active:
          </p>
          <ul className="list-disc pl-5 text-xs md:text-sm text-slate-600 dark:text-slate-300 space-y-2">
            <li><strong>Active Enrolled Students:</strong> Account profiles and lab simulation history are retained for the duration of your academic degree program (up to 4 years for B.Pharm/Pharm.D) to enable progress charting.</li>
            <li><strong>Inactivity Expiry:</strong> Accounts that remain dormant without login activity for twenty-four (24) consecutive months are scheduled for automated anonymization and deletion.</li>
            <li><strong>Immediate Right to Erasure:</strong> You may request instantaneous account deletion at any time via the <Link href="/data-request" className="text-blue-500 underline font-semibold">Data Diligent Request portal</Link>. Upon submission, all database records, chat logs, and local caches are erased within 48 hours.</li>
          </ul>
        </section>

        {/* Section 5: Statutory User Rights */}
        <section className={`p-6 md:p-8 rounded-3xl border space-y-4 ${isDark ? 'bg-slate-900/40 border-slate-800' : 'bg-white border-slate-200'
          }`}>
          <h2 className="text-xl font-bold flex items-center gap-2.5">
            <UserCheck className="w-5 h-5 text-blue-500" />
            <span>5. Your Statutory Privacy Rights (GDPR, CCPA, & DPDP Act 2023)</span>
          </h2>
          <p className="text-xs md:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Regardless of your geographical location, MRIPS CODEX extends complete data protection rights to all users:
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className={`p-4 rounded-xl border ${isDark ? 'bg-slate-950/60 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
              <h4 className="font-bold text-blue-500 mb-1">Right to Access & Portability</h4>
              <p className="text-slate-600 dark:text-slate-400">Download a full machine-readable JSON archive of all profile information and simulation scores via our DSAR portal.</p>
            </div>
            <div className={`p-4 rounded-xl border ${isDark ? 'bg-slate-950/60 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
              <h4 className="font-bold text-blue-500 mb-1">Right to Rectification</h4>
              <p className="text-slate-600 dark:text-slate-400">Correct any inaccurate or incomplete college name, course enrollment, semester, or personal details at any time.</p>
            </div>
            <div className={`p-4 rounded-xl border ${isDark ? 'bg-slate-950/60 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
              <h4 className="font-bold text-blue-500 mb-1">Right to Erasure (&quot;Be Forgotten&quot;)</h4>
              <p className="text-slate-600 dark:text-slate-400">Permanently delete your account, simulation scores, chat messages, and all personal identifiers from our systems.</p>
            </div>
            <div className={`p-4 rounded-xl border ${isDark ? 'bg-slate-950/60 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
              <h4 className="font-bold text-blue-500 mb-1">Right to Withdraw Consent & Unsubscribe</h4>
              <p className="text-slate-600 dark:text-slate-400">Withdraw marketing or educational digest communication consent with 1-click on our <Link href="/unsubscribe" className="text-blue-500 underline">Unsubscribe page</Link>.</p>
            </div>
          </div>
        </section>

        {/* Section 6: Grievance Officer & Contact */}
        <section className={`p-6 md:p-8 rounded-3xl border space-y-4 ${isDark ? 'bg-slate-900/40 border-slate-800' : 'bg-white border-slate-200'
          }`}>
          <h2 className="text-xl font-bold flex items-center gap-2.5">
            <Mail className="w-5 h-5 text-teal-500" />
            <span>6. Data Protection Officer (DPO) & Grievance Redressal</span>
          </h2>
          <p className="text-xs md:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            In accordance with Rule 5(9) of the Information Technology Rules and the DPDP Act 2023, our designated Grievance Officer and Data Protection Officer is:
          </p>
          <div className="text-xs text-slate-600 dark:text-slate-300 space-y-1">
            <p><strong>Officer:</strong> Grievance Redressal &amp; Data Protection Cell — Malla Reddy Institute of Pharmaceutical Sciences</p>
            <p><strong>Email:</strong> <a href="mailto:mrips_mrgi@yahoo.co.in" className="text-blue-500 underline">mrips_mrgi@yahoo.co.in</a></p>
            <p><strong>Phone:</strong> 9391679108 / 7207034235</p>
            <p><strong>Physical Mail:</strong> Malla Reddy Institute of Pharmaceutical Sciences, Maisammaguda, Dhulapally, Post via Hakimpet, Secunderabad - 500100, Telangana, India</p>
            <p><strong>Response SLA:</strong> We formally acknowledge all privacy inquiries within 48 business hours and resolve statutory DSAR requests within thirty (30) calendar days.</p>
          </div>
        </section>

      </main>

      {/* Compliance Footer */}
      <ComplianceFooter />
    </div>
  );
}
