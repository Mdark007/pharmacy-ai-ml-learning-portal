"use client";
import React from 'react';
import Link from 'next/link';
import {
  FileText, ShieldAlert, Award, BookOpen, AlertCircle,
  CheckCircle2, ArrowLeft, Building, Lock, Scale
} from 'lucide-react';
import { useApp } from '../../providers/AppProvider';
import ComplianceFooter from '../../components/ComplianceFooter';

export default function TermsOfServicePage() {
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
            <span className="font-extrabold text-sm tracking-tight">Terms of Service</span>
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
      <main id="main-content" className="flex-grow max-w-5xl mx-auto px-6 py-12 w-full space-y-10">

        {/* Document Header */}
        <div className="space-y-4 text-center max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20 text-xs font-bold">
            <Scale className="w-4 h-4" />
            <span>Academic Sandbox User Agreement</span>
          </div>
          <h1 className="text-3xl md:text-5xl font-black tracking-tight">
            Terms of Service
          </h1>
          <p className="text-sm md:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
            Effective Date: August 11, 2026 | Last Updated: November 21, 2026
          </p>
          <p className="text-xs text-slate-500 leading-relaxed">
            Please read these Terms of Service carefully before utilizing the MRIPS CODEX computational learning portal. By accessing, registering, or interacting with the sandbox simulators, you agree to be bound by these academic terms.
          </p>
        </div>

        {/* Essential Disclaimers Box: No Unsupported Claims & Medical Disclaimer */}
        <div className={`p-6 rounded-3xl border border-amber-500/30 bg-amber-500/10 text-amber-900 dark:text-amber-200 text-xs md:text-sm space-y-2`}>
          <div className="flex items-center gap-2 font-bold text-base">
            <ShieldAlert className="w-5 h-5 text-amber-600 dark:text-amber-400" />
            <span>Mandatory Academic & Pharmacological Disclaimer</span>
          </div>
          <p className="leading-relaxed">
            MRIPS CODEX is an educational simulation sandbox created exclusively for academic learning, curriculum study, and pedagogical research in pharmacy and cheminformatics. <strong>No content, automated neural network prediction, pharmacokinetic curve, or compound structure generated within this portal constitutes medical advice, clinical diagnostics, treatment guidelines, or real-world drug synthesis protocols.</strong> MRIPS CODEX disclaims any unsupported or guaranteed outcomes. Physical laboratory validation under institutional safety review is always mandatory.
          </p>
        </div>

        {/* Section 1: Academic License Grant */}
        <section className={`p-6 md:p-8 rounded-3xl border space-y-4 ${isDark ? 'bg-slate-900/40 border-slate-800' : 'bg-white border-slate-200'
          }`}>
          <h2 className="text-xl font-bold flex items-center gap-2.5">
            <BookOpen className="w-5 h-5 text-blue-500" />
            <span>1. Educational License & Scope of Access</span>
          </h2>
          <p className="text-xs md:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Subject to your compliance with these Terms, Malla Reddy Institute of Pharmaceutical Sciences grants you a non-exclusive, non-transferable, revocable license to access the computational modules (Compound Architect, Syntax Sprint, Bio-Circuit Logic, Core Quiz, Deep Kinase Lab, and PK/PD Simulator) solely for non-commercial educational instruction and academic research.
          </p>
          <ul className="list-disc pl-5 text-xs md:text-sm text-slate-600 dark:text-slate-300 space-y-1.5">
            <li><strong>Sponsored Student Tier:</strong> All registered students receive full uninhibited access to all 6 core laboratories at <strong>$0.00</strong> (fully funded by university academic sponsorship).</li>
            <li><strong>No Commercial Resale:</strong> You may not sublicense, sell, rent, lease, or commercially exploit any software algorithms or curated problem sets from this portal.</li>
          </ul>
        </section>

        {/* Section 2: Acceptable Use & Academic Honesty */}
        <section className={`p-6 md:p-8 rounded-3xl border space-y-4 ${isDark ? 'bg-slate-900/40 border-slate-800' : 'bg-white border-slate-200'
          }`}>
          <h2 className="text-xl font-bold flex items-center gap-2.5">
            <Award className="w-5 h-5 text-emerald-500" />
            <span>2. Academic Integrity & Acceptable Use</span>
          </h2>
          <p className="text-xs md:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Users must adhere to the highest standards of scientific ethics and collegiate conduct. You agree not to:
          </p>
          <ul className="list-disc pl-5 text-xs md:text-sm text-slate-600 dark:text-slate-300 space-y-2">
            <li>Use automated bots, scripts, or scrapers to falsely generate XP points, manipulate leaderboard rankings, or harvest curriculum datasets.</li>
            <li>Submit malicious chemical SMILES syntax, arbitrary code injection, or payloads intended to disrupt sandbox execution.</li>
            <li>Share faculty access passcodes (e.g. Lecturer Access Keys) with unauthorized student accounts.</li>
            <li>Engage in harassment, abusive conduct, or inappropriate language in the peer community discussion channels.</li>
            <li>Attempt to bypass or reverse engineer authentication safeguards or Firestore security rules.</li>
          </ul>
        </section>

        {/* Section 3: Intellectual Property */}
        <section className={`p-6 md:p-8 rounded-3xl border space-y-4 ${isDark ? 'bg-slate-900/40 border-slate-800' : 'bg-white border-slate-200'
          }`}>
          <h2 className="text-xl font-bold flex items-center gap-2.5">
            <Lock className="w-5 h-5 text-indigo-500" />
            <span>3. Intellectual Property Rights</span>
          </h2>
          <p className="text-xs md:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            The portal architecture, user interface graphics, proprietary algorithms, problem banks, and institutional trademarks are the intellectual property of MRIPS CODEX and its academic licensors.
          </p>
          <p className="text-xs md:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            <strong>Student Intellectual Property:</strong> Any original chemical compound hypotheses, novel SMILES design sequences, or research abstracts formulated by you within the computational sandbox remain your academic work product. By submitting assignments, you grant MRIPS CODEX a royalty-free license solely to evaluate, grade, and display your progress on course leaderboards.
          </p>
        </section>

        {/* Section 4: Limitation of Liability */}
        <section className={`p-6 md:p-8 rounded-3xl border space-y-4 ${isDark ? 'bg-slate-900/40 border-slate-800' : 'bg-white border-slate-200'
          }`}>
          <h2 className="text-xl font-bold flex items-center gap-2.5">
            <Scale className="w-5 h-5 text-amber-500" />
            <span>4. Limitation of Liability & Warranty Disclaimer</span>
          </h2>
          <p className="text-xs md:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            THE PLATFORM IS PROVIDED ON AN &quot;AS IS&quot; AND &quot;AS AVAILABLE&quot; BASIS WITHOUT WARRANTIES OF ANY KIND, EXPRESS OR IMPLIED. MRIPS CODEX DOES NOT WARRANT THAT THE SIMULATORS WILL BE UNINTERRUPTED OR ERROR-FREE, OR THAT COMPUTATIONAL KINASE PREDICTIONS WILL CORRESPOND TO PHYSICAL IN VITRO OR IN VIVO BINDING AFFINITIES.
          </p>
          <p className="text-xs md:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            IN NO EVENT SHALL MRIPS CODEX, ITS FACULTY, OR INSTITUTIONAL AFFILIATES BE LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL, OR CONSEQUENTIAL DAMAGES ARISING OUT OF THE USE OF OR INABILITY TO USE THE PLATFORM.
          </p>
        </section>

        {/* Section 5: Governing Law */}
        <section className={`p-6 md:p-8 rounded-3xl border space-y-4 ${isDark ? 'bg-slate-900/40 border-slate-800' : 'bg-white border-slate-200'
          }`}>
          <h2 className="text-xl font-bold flex items-center gap-2.5">
            <Building className="w-5 h-5 text-blue-500" />
            <span>5. Governing Law & Institutional Jurisdiction</span>
          </h2>
          <p className="text-xs md:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            These Terms shall be governed by and construed in accordance with the laws of India. Any legal dispute, controversy, or claim arising under these Terms shall be subject to the exclusive jurisdiction of the competent courts in Hyderabad / Secunderabad, Telangana, India.
          </p>
          <p className="text-xs md:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Questions regarding these Terms of Service should be directed to <a href="mailto:mrips_mrgi@yahoo.co.in" className="text-blue-500 underline">mrips_mrgi@yahoo.co.in</a> or <a href="tel:9391679108" className="text-blue-500 underline">9391679108</a> / <a href="tel:7207034235" className="text-blue-500 underline">7207034235</a>.
          </p>
        </section>

      </main>

      {/* Compliance Footer */}
      <ComplianceFooter />
    </div>
  );
}
