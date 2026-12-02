"use client";
import React from 'react';
import Link from 'next/link';
import {
  ShieldCheck, Lock, HeartHandshake, Cookie, FileText,
  HelpCircle, ExternalLink, Mail, Phone, MapPin, Building,
  Sliders, UserCheck, RefreshCw, CheckCircle2
} from 'lucide-react';
import { useApp } from '../providers/AppProvider';

export const ComplianceFooter: React.FC = () => {
  const { theme } = useApp();
  const isDark = theme === 'dark';

  const handleOpenCookiePreferences = () => {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('mrips-open-cookie-preferences'));
    }
  };

  return (
    <footer
      role="contentinfo"
      aria-label="Site Footer"
      className={`border-t z-20 relative transition-colors duration-200 ${isDark
          ? 'bg-slate-950/90 border-slate-850 text-slate-300'
          : 'bg-slate-100/90 border-slate-300 text-slate-800'
        }`}
    >
      {/* Top Banner: Transparency & Official Campus Strip */}
      <div className={`border-b py-3 px-6 text-xs ${isDark
          ? 'border-slate-850/80 bg-[#004b57]/30 text-slate-300'
          : 'border-teal-200/80 bg-teal-50/70 text-slate-800'
        }`}>
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3 text-center md:text-left">
          <div className="flex items-center gap-2">
            <span className="flex h-2 w-2 rounded-full bg-[#007c8c] animate-pulse" aria-hidden="true" />
            <span className="font-bold text-[#007c8c] dark:text-teal-300">Zero Hidden Fees Guarantee:</span>
            <span>MRIPS CODEX is 100% sponsored for registered students and researchers at $0.00. No credit card required.</span>
          </div>
          <div className="flex items-center gap-4 text-[11px]">
            <a
              href="https://mrips.edu.in/campus-life/"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:underline font-semibold text-[#0d2d7c] dark:text-teal-300 focus-visible:ring-2 focus-visible:ring-[#007c8c] rounded px-1"
            >
              Campus Life (MRIPS)
            </a>
            <span className="text-slate-400 dark:text-slate-600" aria-hidden="true">•</span>
            <Link
              href="/data-request"
              className="hover:underline font-semibold text-[#0d2d7c] dark:text-teal-300 focus-visible:ring-2 focus-visible:ring-[#007c8c] rounded px-1"
            >
              Data Subject Request (DSAR)
            </Link>
          </div>
        </div>
      </div>

      {/* Main Footer Links & Business Info */}
      <div className="max-w-7xl mx-auto px-6 py-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">

          {/* Col 1 & 2: Organization Identity & Contact */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-2.5">
              <img
                src="/mrips-logo.png"
                alt="MRIPS CODEX Official Academic Institution Logo"
                className="h-8 w-8 object-contain drop-shadow"
                width={32}
                height={32}
              />
              <div>
                <span className={`text-base font-black tracking-tight ${isDark ? 'text-white' : 'text-[#0d2d7c]'}`}>
                  MRIPS CODEX
                </span>
                <span className="block text-[10px] uppercase font-bold tracking-wider text-[#007c8c] dark:text-teal-300">
                  Malla Reddy Institute of Pharmaceutical Sciences
                </span>
              </div>
            </div>

            <p className={`text-xs leading-relaxed ${isDark ? 'text-slate-400' : 'text-slate-700'}`}>
              Step into a world of innovation and growth at MRIPS. Our vibrant campus life fosters academic excellence, cultural diversity, and personal development alongside AI modeling, chemical structure builders, and biological logic circuitry.
            </p>

            {/* Official Institutional Details */}
            <div className={`p-3.5 rounded-xl border text-xs space-y-2 ${isDark ? 'bg-slate-900/60 border-slate-850' : 'bg-white border-slate-250 shadow-sm'
              }`}>
              <div className="font-bold text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Institutional Contact &amp; Business Details
              </div>
              <div className="flex items-start gap-2 text-[11px]">
                <MapPin className="w-3.5 h-3.5 mt-0.5 text-blue-500 shrink-0" aria-hidden="true" />
                <span>Malla Reddy Institute of Pharmaceutical Sciences, Maisammaguda, Dhulapally, Post via Hakimpet, Secunderabad - 500100, Telangana, India</span>
              </div>
              <div className="flex items-center gap-2 text-[11px]">
                <Phone className="w-3.5 h-3.5 text-blue-500 shrink-0" aria-hidden="true" />
                <span>
                  Contact Us:{' '}
                  <a href="tel:9391679108" className="text-blue-600 dark:text-blue-400 hover:underline font-medium">9391679108</a>
                  {' / '}
                  <a href="tel:7207034235" className="text-blue-600 dark:text-blue-400 hover:underline font-medium">7207034235</a>
                </span>
              </div>
              <div className="flex items-center gap-2 text-[11px]">
                <Mail className="w-3.5 h-3.5 text-blue-500 shrink-0" aria-hidden="true" />
                <span>Email: <a href="mailto:mrips_mrgi@yahoo.co.in" className="text-blue-600 dark:text-blue-400 hover:underline">mrips_mrgi@yahoo.co.in</a></span>
              </div>
              <div className="flex items-center gap-2 text-[11px]">
                <ExternalLink className="w-3.5 h-3.5 text-blue-500 shrink-0" aria-hidden="true" />
                <span>Official Portal: <a href="https://mrips.edu.in" target="_blank" rel="noopener noreferrer" className="text-blue-600 dark:text-blue-400 hover:underline">mrips.edu.in</a></span>
              </div>
              <div className="flex items-start gap-2 text-[11px]">
                <HeartHandshake className="w-3.5 h-3.5 mt-0.5 text-emerald-500 shrink-0" aria-hidden="true" />
                <span>
                  Tele-MANAS Helpline Numbers:{' '}
                  <strong className="font-mono">14416</strong>
                  {' • '}
                  <strong className="font-mono">1-800-891-4416</strong>
                </span>
              </div>
            </div>
          </div>

          {/* Col 3: Legal & Regulatory */}
          <div className="space-y-3">
            <h3 className={`text-xs font-bold uppercase tracking-wider ${isDark ? 'text-white' : 'text-slate-900'}`}>
              Legal & Policies
            </h3>
            <ul className="space-y-2 text-xs">
              <li>
                <Link
                  href="/privacy-policy"
                  className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors focus-visible:ring-2 focus-visible:ring-blue-500 rounded"
                >
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link
                  href="/terms-of-service"
                  className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors focus-visible:ring-2 focus-visible:ring-blue-500 rounded"
                >
                  Terms of Service
                </Link>
              </li>
              <li>
                <a
                  href="https://mrips.edu.in/campus-life/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors focus-visible:ring-2 focus-visible:ring-blue-500 rounded inline-flex items-center gap-1"
                >
                  <span>Campus Life</span>
                  <ExternalLink className="w-3 h-3 text-blue-500" aria-hidden="true" />
                </a>
              </li>
              <li>
                <Link
                  href="/cookie-policy"
                  className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors focus-visible:ring-2 focus-visible:ring-blue-500 rounded"
                >
                  Cookie & Storage Policy
                </Link>
              </li>
              <li>
                <Link
                  href="/privacy-policy#sdk-audit"
                  className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors focus-visible:ring-2 focus-visible:ring-blue-500 rounded"
                >
                  Third-Party SDK Audit
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 4: Privacy Rights & Preferences */}
          <div className="space-y-3">
            <h3 className={`text-xs font-bold uppercase tracking-wider ${isDark ? 'text-white' : 'text-slate-900'}`}>
              Data Privacy & Rights
            </h3>
            <ul className="space-y-2 text-xs">
              <li>
                <Link
                  href="/data-request"
                  className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors focus-visible:ring-2 focus-visible:ring-blue-500 rounded flex items-center gap-1.5"
                >
                  <UserCheck className="w-3.5 h-3.5 text-blue-500" aria-hidden="true" />
                  <span>Data Diligent Request (DSAR)</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/data-request#export"
                  className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors focus-visible:ring-2 focus-visible:ring-blue-500 rounded"
                >
                  Download My Data (JSON)
                </Link>
              </li>
              <li>
                <Link
                  href="/unsubscribe"
                  className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors focus-visible:ring-2 focus-visible:ring-blue-500 rounded"
                >
                  Unsubscribe & Communications
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  onClick={handleOpenCookiePreferences}
                  className="text-left hover:text-blue-600 dark:hover:text-blue-400 transition-colors focus-visible:ring-2 focus-visible:ring-blue-500 rounded flex items-center gap-1 cursor-pointer"
                >
                  <Sliders className="w-3 h-3 text-slate-400" aria-hidden="true" />
                  <span>Manage Cookie Preferences</span>
                </button>
              </li>
              <li>
                <Link
                  href="/privacy-policy#retention"
                  className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors focus-visible:ring-2 focus-visible:ring-blue-500 rounded"
                >
                  Data Retention & Minimization
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 5: Licensing & Attribution */}
          <div className="space-y-3">
            <h3 className={`text-xs font-bold uppercase tracking-wider ${isDark ? 'text-white' : 'text-slate-900'}`}>
              Licensing & Credits
            </h3>
            <ul className="space-y-2 text-xs">
              <li>
                <Link
                  href="/licensing"
                  className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors focus-visible:ring-2 focus-visible:ring-blue-500 rounded"
                >
                  Font & Image Licenses
                </Link>
              </li>
              <li>
                <Link
                  href="/licensing#inter-font"
                  className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors focus-visible:ring-2 focus-visible:ring-blue-500 rounded"
                >
                  Inter Font (SIL OFL 1.1)
                </Link>
              </li>
              <li>
                <Link
                  href="/licensing#unsplash"
                  className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors focus-visible:ring-2 focus-visible:ring-blue-500 rounded"
                >
                  Unsplash License Notice
                </Link>
              </li>
              <li>
                <Link
                  href="/licensing#open-data"
                  className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors focus-visible:ring-2 focus-visible:ring-blue-500 rounded"
                >
                  PubChem & ChEMBL Open Data
                </Link>
              </li>
              <li>
                <Link
                  href="/licensing#dmca"
                  className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors focus-visible:ring-2 focus-visible:ring-blue-500 rounded"
                >
                  DMCA & IP Inquiries
                </Link>
              </li>
            </ul>
          </div>

        </div>

        {/* Pharmacological & Medical Simulation Disclaimer */}
        <div className={`mt-8 pt-6 border-t text-[11px] leading-relaxed ${isDark ? 'border-slate-850 text-slate-400' : 'border-slate-250 text-slate-700'
          }`}>
          <div className={`p-3.5 rounded-xl border mb-6 ${isDark ? 'border-amber-500/20 bg-amber-500/5 text-amber-200/90' : 'border-amber-300 bg-amber-50 text-amber-950'}`}>
            <span className="font-bold">Important Academic &amp; Medical Simulation Notice: </span>
            MRIPS CODEX is an educational computational sandbox engineered exclusively for pharmacy training, academic coursework, and scientific research. Graph neural network (GNN) molecular outputs, quantitative structure-activity relationship (QSAR) regressions, biological circuit logic maps, and pharmacokinetic decay curves are computational simulations intended for pedagogical instruction. They do not constitute medical advice, clinical diagnostics, toxicological clearance, or therapeutic prescribing recommendations. Always refer to certified clinical pharmacopeia and institutional review boards for physical laboratory trials.
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
            <div>
              <p>Copyright © 2025 | Malla Reddy Institute of Pharmaceutical Sciences. All rights reserved.</p>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
                Approved by PCI &amp; UGC, New Delhi • A Constituent Unit of Malla Reddy Vishwavidyapeeth - (Deemed to be University), Hyderabad • QCI-NABET &amp; ISO 9001:2015 Certified.
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs font-medium">
              <span className="inline-flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>WCAG 2.1 AA Compliant</span>
              </span>
              <span className="inline-flex items-center gap-1.5 text-blue-600 dark:text-blue-400">
                <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                <span>GDPR / CCPA / DPDP 2023 Aligned</span>
              </span>
            </div>
          </div>
        </div>

      </div>
    </footer>
  );
};

export default ComplianceFooter;
