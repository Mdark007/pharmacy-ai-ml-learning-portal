"use client";
import React from 'react';
import Link from 'next/link';
import {
  Cookie, Lock, Sliders, ShieldCheck, CheckCircle2,
  ArrowLeft, Info, Settings2, Trash2, Globe
} from 'lucide-react';
import { useApp } from '../../providers/AppProvider';
import ComplianceFooter from '../../components/ComplianceFooter';

export default function CookiePolicyPage() {
  const { theme } = useApp();
  const isDark = theme === 'dark';

  const handleOpenCookiePreferences = () => {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('mrips-open-cookie-preferences'));
    }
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
            <span className="font-extrabold text-sm tracking-tight">Cookie & Storage Policy</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleOpenCookiePreferences}
            className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-full shadow-sm transition-all flex items-center gap-1.5 focus-visible:ring-2 focus-visible:ring-blue-500 cursor-pointer"
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>Open Cookie Preferences</span>
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main id="main-content" className="flex-grow max-w-5xl mx-auto px-6 py-12 w-full space-y-10">

        {/* Document Header */}
        <div className="space-y-4 text-center max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20 text-xs font-bold">
            <Cookie className="w-4 h-4" />
            <span>Cookie & Browser Storage Transparency</span>
          </div>
          <h1 className="text-3xl md:text-5xl font-black tracking-tight">
            Cookie & Local Storage Policy
          </h1>
          <p className="text-sm md:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
            Effective Date: August 11, 2026 | Last Updated: November 21, 2026
          </p>
          <p className="text-xs text-slate-500 leading-relaxed">
            This Cookie Policy describes how MRIPS CODEX uses cookies, HTML5 web storage (localStorage and sessionStorage), and similar technologies when you interact with our educational computational sandbox.
          </p>
        </div>

        {/* Action Callout: Manage Preferences Now */}
        <div className={`p-6 rounded-3xl border flex flex-col sm:flex-row items-center justify-between gap-4 ${isDark ? 'bg-slate-900/60 border-slate-800' : 'bg-white border-slate-200'
          } shadow-sm`}>
          <div className="space-y-1 text-center sm:text-left">
            <h3 className="font-bold text-sm">Need to update your cookie consent choices?</h3>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              You can adjust functional and diagnostic cookie permissions at any time. Strictly necessary cookies remain active to protect your account.
            </p>
          </div>
          <button
            type="button"
            onClick={handleOpenCookiePreferences}
            className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow-sm transition-all shrink-0 cursor-pointer focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            Manage Consent
          </button>
        </div>

        {/* Section 1: What Are Cookies and Local Storage */}
        <section className={`p-6 md:p-8 rounded-3xl border space-y-4 ${isDark ? 'bg-slate-900/40 border-slate-800' : 'bg-white border-slate-200'
          }`}>
          <h2 className="text-xl font-bold flex items-center gap-2.5">
            <Info className="w-5 h-5 text-blue-500" />
            <span>1. What Are Cookies & Web Storage?</span>
          </h2>
          <p className="text-xs md:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Cookies are small data files placed on your device by websites that you visit. In addition to HTTP cookies, modern web applications utilize <strong>HTML5 Local Storage</strong> and <strong>Session Storage</strong>. Unlike cookies, localStorage items do not travel in HTTP request headers on every server call, reducing network overhead and improving data security.
          </p>
          <p className="text-xs md:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            MRIPS CODEX primarily utilizes secure HTML5 localStorage to ensure that students can build complex molecular candidates and run pharmacokinetic curves without losing progress if their network disconnects.
          </p>
        </section>

        {/* Section 2: Storage Key Inventory */}
        <section className={`p-6 md:p-8 rounded-3xl border space-y-5 ${isDark ? 'bg-slate-900/40 border-slate-800' : 'bg-white border-slate-200'
          }`}>
          <h2 className="text-xl font-bold flex items-center gap-2.5">
            <Settings2 className="w-5 h-5 text-emerald-500" />
            <span>2. Detailed Inventory of Storage Keys Used by MRIPS CODEX</span>
          </h2>
          <p className="text-xs md:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            The table below provides full transparency into all storage keys set by our domain:
          </p>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className={`border-b ${isDark ? 'border-slate-800 bg-slate-950/60 text-slate-300' : 'border-slate-200 bg-slate-100 text-slate-800'}`}>
                  <th className="p-3 font-bold">Key Name</th>
                  <th className="p-3 font-bold">Storage Type</th>
                  <th className="p-3 font-bold">Category</th>
                  <th className="p-3 font-bold">Purpose</th>
                  <th className="p-3 font-bold">Duration</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/40">
                <tr>
                  <td className="p-3 font-mono font-bold text-blue-500">firebase:authUser:*</td>
                  <td className="p-3">IndexedDB / LocalStorage</td>
                  <td className="p-3 font-bold text-emerald-500">Strictly Necessary</td>
                  <td className="p-3 text-slate-600 dark:text-slate-300">Stores Firebase authentication tokens to keep you logged in securely between page loads</td>
                  <td className="p-3 font-mono text-[11px]">Session / Until Logout</td>
                </tr>
                <tr>
                  <td className="p-3 font-mono font-bold text-blue-500">mrips_cookie_consent</td>
                  <td className="p-3">LocalStorage</td>
                  <td className="p-3 font-bold text-emerald-500">Strictly Necessary</td>
                  <td className="p-3 text-slate-600 dark:text-slate-300">Records your cookie and privacy consent preferences</td>
                  <td className="p-3 font-mono text-[11px]">12 Months</td>
                </tr>
                <tr>
                  <td className="p-3 font-mono font-bold text-blue-500">pharmai_theme</td>
                  <td className="p-3">LocalStorage</td>
                  <td className="p-3 font-bold text-blue-500">Functional</td>
                  <td className="p-3 text-slate-600 dark:text-slate-300">Remembers whether you selected Dark Mode or Clinical Light Mode</td>
                  <td className="p-3 font-mono text-[11px]">Persistent</td>
                </tr>
                <tr>
                  <td className="p-3 font-mono font-bold text-blue-500">pharmacy_student</td>
                  <td className="p-3">LocalStorage</td>
                  <td className="p-3 font-bold text-blue-500">Functional</td>
                  <td className="p-3 text-slate-600 dark:text-slate-300">Caches your current student profile so the sandbox launches instantly without network latency</td>
                  <td className="p-3 font-mono text-[11px]">Until Logout</td>
                </tr>
                <tr>
                  <td className="p-3 font-mono font-bold text-blue-500">pharmacy_missions</td>
                  <td className="p-3">LocalStorage</td>
                  <td className="p-3 font-bold text-blue-500">Functional</td>
                  <td className="p-3 text-slate-600 dark:text-slate-300">Preserves daily challenge targets (e.g. solve 2 SMILES challenges) during your active day</td>
                  <td className="p-3 font-mono text-[11px]">24 Hours</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* Section 3: Browser Controls */}
        <section className={`p-6 md:p-8 rounded-3xl border space-y-4 ${isDark ? 'bg-slate-900/40 border-slate-800' : 'bg-white border-slate-200'
          }`}>
          <h2 className="text-xl font-bold flex items-center gap-2.5">
            <Globe className="w-5 h-5 text-indigo-500" />
            <span>3. How to Manage or Delete Browser Storage</span>
          </h2>
          <p className="text-xs md:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            In addition to our on-page preferences modal, you can delete or block cookies and localStorage directly via your web browser settings:
          </p>
          <ul className="list-disc pl-5 text-xs md:text-sm text-slate-600 dark:text-slate-300 space-y-2">
            <li><strong>Google Chrome:</strong> Settings → Privacy & Security → Third-party cookies → See all site data and permissions → Search for &quot;mripscodex&quot; → Clear data.</li>
            <li><strong>Mozilla Firefox:</strong> Settings → Privacy & Security → Cookies and Site Data → Manage Data.</li>
            <li><strong>Apple Safari:</strong> Preferences → Privacy → Manage Website Data.</li>
            <li><strong>Microsoft Edge:</strong> Settings → Cookies and Site Permissions → Manage and delete cookies and site data.</li>
          </ul>
          <p className="text-xs text-slate-500 leading-relaxed">
            <em>Note: Clearing strictly necessary cookies will log you out of the computational portal and require re-authentication.</em>
          </p>
        </section>

      </main>

      {/* Compliance Footer */}
      <ComplianceFooter />
    </div>
  );
}
