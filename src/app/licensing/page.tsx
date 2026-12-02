"use client";
import React from 'react';
import Link from 'next/link';
import {
  FileCheck, Image, Type, Code2, Database, ShieldCheck,
  ArrowLeft, ExternalLink, Mail, Building
} from 'lucide-react';
import { useApp } from '../../providers/AppProvider';
import ComplianceFooter from '../../components/ComplianceFooter';

export default function LicensingPage() {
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
            <span className="font-extrabold text-sm tracking-tight">Image & Font Licensing Disclosures</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/terms-of-service"
            className="text-xs font-semibold hover:text-blue-500 transition-colors"
          >
            Terms of Service
          </Link>
        </div>
      </header>

      {/* Main Content Area */}
      <main id="main-content" className="flex-grow max-w-5xl mx-auto px-6 py-12 w-full space-y-10">

        {/* Document Header */}
        <div className="space-y-4 text-center max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20 text-xs font-bold">
            <FileCheck className="w-4 h-4" />
            <span>Open Source & Creative Commons Attributions</span>
          </div>
          <h1 className="text-3xl md:text-5xl font-black tracking-tight">
            Font, Image & Asset Licensing
          </h1>
          <p className="text-sm md:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
            Last Updated: November 21, 2026 | Full Open Access Compliance Audit
          </p>
          <p className="text-xs text-slate-500 leading-relaxed">
            MRIPS CODEX adheres to rigorous intellectual property ethics. All typography, iconography, photographic assets, and chemical reference libraries utilized across this platform are licensed under verified open-source or royalty-free licenses.
          </p>
        </div>

        {/* Section 1: Font Licensing (Inter) */}
        <section id="inter-font" className={`p-6 md:p-8 rounded-3xl border space-y-4 ${isDark ? 'bg-slate-900/40 border-slate-800' : 'bg-white border-slate-200'
          }`}>
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold flex items-center gap-2.5">
              <Type className="w-5 h-5 text-blue-500" />
              <span>1. Typography: Inter Font Family</span>
            </h2>
            <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-blue-500/10 text-blue-500 font-bold border border-blue-500/20">
              SIL Open Font License 1.1
            </span>
          </div>

          <div className="space-y-2 text-xs md:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            <p><strong>Typeface:</strong> Inter Variable Font Family</p>
            <p><strong>Designer / Creator:</strong> Rasmus Andersson (<a href="https://rsms.me/inter/" target="_blank" rel="noopener noreferrer" className="text-blue-500 underline">rsms.me/inter</a>)</p>
            <p><strong>License:</strong> SIL Open Font License, Version 1.1 (<a href="https://openfontlicense.org" target="_blank" rel="noopener noreferrer" className="text-blue-500 underline">OFL-1.1</a>)</p>
            <p>
              <strong>License Grant:</strong> The Inter font software is provided free of charge, with the right to use, study, copy, merge, embed, modify, redistribute, and sell modified and unmodified copies of the font software, subject to the conditions of the OFL.
            </p>
          </div>
        </section>

        {/* Section 2: Iconography (Lucide Icons) */}
        <section className={`p-6 md:p-8 rounded-3xl border space-y-4 ${isDark ? 'bg-slate-900/40 border-slate-800' : 'bg-white border-slate-200'
          }`}>
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold flex items-center gap-2.5">
              <Code2 className="w-5 h-5 text-indigo-500" />
              <span>2. Iconography: Lucide React</span>
            </h2>
            <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-500 font-bold border border-indigo-500/20">
              ISC License
            </span>
          </div>

          <div className="space-y-2 text-xs md:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            <p><strong>Library:</strong> Lucide Icons (<a href="https://lucide.dev" target="_blank" rel="noopener noreferrer" className="text-blue-500 underline">lucide.dev</a>)</p>
            <p><strong>License:</strong> ISC License (Copyright © Lucide Contributors & Cole Bemis)</p>
            <p>
              <strong>Permission Notice:</strong> Permission to use, copy, modify, and/or distribute this software for any purpose with or without fee is hereby granted, provided that the copyright notice and permission notice appear in all copies.
            </p>
          </div>
        </section>

        {/* Section 3: Photography Licensing (Unsplash) */}
        <section id="unsplash" className={`p-6 md:p-8 rounded-3xl border space-y-5 ${isDark ? 'bg-slate-900/40 border-slate-800' : 'bg-white border-slate-200'
          }`}>
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold flex items-center gap-2.5">
              <Image className="w-5 h-5 text-emerald-500" />
              <span>3. Photography & Lab Preview Images (Unsplash License)</span>
            </h2>
            <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-500 font-bold border border-emerald-500/20">
              Unsplash Commercial & Academic Free License
            </span>
          </div>

          <p className="text-xs md:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            All laboratory simulation hero imagery is sourced from Unsplash under the terms of the <a href="https://unsplash.com/license" target="_blank" rel="noopener noreferrer" className="text-blue-500 underline font-semibold">Unsplash Free License</a>. Unsplash grants an irrevocable, nonexclusive, worldwide copyright license to download, copy, modify, distribute, and perform photos from Unsplash for free, including for commercial purposes, without permission from or attributing the photographer or Unsplash.
          </p>

          {/* Specific Photo Attributions Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className={`border-b ${isDark ? 'border-slate-800 bg-slate-950/60 text-slate-300' : 'border-slate-200 bg-slate-100 text-slate-800'}`}>
                  <th className="p-3 font-bold">Simulator Lab</th>
                  <th className="p-3 font-bold">Subject Matter</th>
                  <th className="p-3 font-bold">Source ID</th>
                  <th className="p-3 font-bold">Attribution / Credit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/40">
                <tr>
                  <td className="p-3 font-bold text-blue-500">Compound Builder</td>
                  <td className="p-3">Laboratory Glassware & Molecular Reagents</td>
                  <td className="p-3 font-mono text-[11px]">photo-1532187863486</td>
                  <td className="p-3">Unsplash Open Science Collection</td>
                </tr>
                <tr>
                  <td className="p-3 font-bold text-blue-500">Syntax Sprint</td>
                  <td className="p-3">Terminal Code & Chemical Informatics</td>
                  <td className="p-3 font-mono text-[11px]">photo-1555066931</td>
                  <td className="p-3">Unsplash Technology Collection</td>
                </tr>
                <tr>
                  <td className="p-3 font-bold text-blue-500">Circuit Logic</td>
                  <td className="p-3">Integrated Microcircuitry & Logic Architecture</td>
                  <td className="p-3 font-mono text-[11px]">photo-1518770660439</td>
                  <td className="p-3">Unsplash Computational Collection</td>
                </tr>
                <tr>
                  <td className="p-3 font-bold text-blue-500">Core Quiz</td>
                  <td className="p-3">Clinical Pharmacy Study & Research Laptop</td>
                  <td className="p-3 font-mono text-[11px]">photo-1516321318423</td>
                  <td className="p-3">Unsplash Academic Collection</td>
                </tr>
                <tr>
                  <td className="p-3 font-bold text-blue-500">Deep Kinase Lab</td>
                  <td className="p-3">Deep Neural Network Topologies & Abstract Tensor Surfaces</td>
                  <td className="p-3 font-mono text-[11px]">photo-1618005182384</td>
                  <td className="p-3">Unsplash AI & Machine Learning Collection</td>
                </tr>
                <tr>
                  <td className="p-3 font-bold text-blue-500">PK/PD Simulator</td>
                  <td className="p-3">Clinical Pharmacokinetics Patient Infusion & Diagnostic Monitoring</td>
                  <td className="p-3 font-mono text-[11px]">photo-1576091160399</td>
                  <td className="p-3">Unsplash Clinical Healthcare Collection</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* Section 4: Open Chemical & Biological Databases */}
        <section id="open-data" className={`p-6 md:p-8 rounded-3xl border space-y-4 ${isDark ? 'bg-slate-900/40 border-slate-800' : 'bg-white border-slate-200'
          }`}>
          <h2 className="text-xl font-bold flex items-center gap-2.5">
            <Database className="w-5 h-5 text-purple-500" />
            <span>4. Chemical Structures & Biological Open Data</span>
          </h2>
          <p className="text-xs md:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Educational chemical formulas, SMILES canonical syntax, LogP constants, and target protein receptor geometries referenced in MRIPS CODEX are sourced from public academic databases:
          </p>
          <ul className="list-disc pl-5 text-xs md:text-sm text-slate-600 dark:text-slate-300 space-y-1.5">
            <li><strong>PubChem:</strong> National Center for Biotechnology Information (NCBI) / National Library of Medicine (NLM). Public Domain.</li>
            <li><strong>ChEMBL:</strong> European Bioinformatics Institute (EMBL-EBI). Available under Creative Commons Attribution-ShareAlike 3.0 Unported (CC BY-SA 3.0).</li>
            <li><strong>Protein Data Bank (PDB):</strong> Worldwide Protein Data Bank (wwPDB). Public Domain (CC0).</li>
          </ul>
        </section>

        {/* Section 5: Institutional Trademarks & DMCA */}
        <section id="dmca" className={`p-6 md:p-8 rounded-3xl border space-y-4 ${isDark ? 'bg-slate-900/40 border-slate-800' : 'bg-white border-slate-200'
          }`}>
          <h2 className="text-xl font-bold flex items-center gap-2.5">
            <Mail className="w-5 h-5 text-amber-500" />
            <span>5. DMCA Notices & Intellectual Property Contact</span>
          </h2>
          <p className="text-xs md:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            The MRIPS CODEX name, logo, crest, and portal branding are associated with Malla Reddy Institute of Pharmaceutical Sciences (MRIPS).
          </p>
          <p className="text-xs md:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            If you are a copyright owner or an agent thereof and believe that any content or asset hosted on this educational portal infringes upon your copyright, please submit an official DMCA / IP notice to our desk:
          </p>
          <div className="text-xs text-slate-600 dark:text-slate-300 space-y-1">
            <p><strong>Designated Contact:</strong> Office of Academic Copyright &amp; Intellectual Property</p>
            <p><strong>Email:</strong> <a href="mailto:mrips_mrgi@yahoo.co.in" className="text-blue-500 underline">mrips_mrgi@yahoo.co.in</a></p>
            <p><strong>Phone:</strong> 9391679108 / 7207034235</p>
            <p><strong>Campus Address:</strong> Malla Reddy Institute of Pharmaceutical Sciences, Maisammaguda, Dhulapally, Post via Hakimpet, Secunderabad - 500100, Telangana, India</p>
          </div>
        </section>

      </main>

      {/* Compliance Footer */}
      <ComplianceFooter />
    </div>
  );
}
