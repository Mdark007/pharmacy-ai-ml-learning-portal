"use client";
import React from 'react';
import Link from 'next/link';
import {
  HelpCircle, Search, ChevronDown, ChevronUp, ArrowLeft,
  BookOpen, Code, Atom, Network, Cpu, ShieldCheck,
  Mail, Phone, MapPin, UserCheck, Download, Trash2,
  RefreshCw, Lock, Award, Settings, BellOff
} from 'lucide-react';
import { useApp } from '../../providers/AppProvider';
import ComplianceFooter from '../../components/ComplianceFooter';

interface FAQItem {
  id: string;
  category: string;
  question: string;
  answer: string;
}

const faqs: FAQItem[] = [
  // Account & Authentication
  {
    id: 'account-1',
    category: 'Account & Authentication',
    question: 'How do I create an account on MRIPS CODEX?',
    answer: 'Click "Register" on the homepage or navigate to /register. Fill in your full name, institutional email address, college name, course (B.Pharm, Pharm.D, M.Pharm, or PhD), and year. You will receive an email verification link to activate your account. No credit card or payment information is required.'
  },
  {
    id: 'account-2',
    category: 'Account & Authentication',
    question: 'I did not receive the email verification link. What should I do?',
    answer: 'Check your spam or junk folder. If not found, use the "Resend Verification Email" option on the login page. Ensure your institutional email domain is not blocking portal emails. Contact mrips_mrgi@yahoo.co.in if the issue persists.'
  },
  {
    id: 'account-3',
    category: 'Account & Authentication',
    question: 'Can I use a personal email address instead of my college email?',
    answer: 'We strongly recommend using your institutional email address for academic verification and instructor communications. Personal emails are accepted but may limit access to certain faculty-managed features like assignment grading and institutional leaderboards.'
  },
  {
    id: 'account-4',
    category: 'Account & Authentication',
    question: 'How do I reset my password?',
    answer: 'On the login page, click "Forgot Password." Enter your registered email address, student ID, or full name. A password reset link will be sent to your email. The link expires after 1 hour for security.'
  },
  {
    id: 'account-5',
    category: 'Account & Authentication',
    question: 'What are the different user roles and their permissions?',
    answer: 'Student: Access to all 6 computational labs, daily missions, assignments, and leaderboards. Lecturer: All student permissions plus assignment creation, grading, and class analytics (requires access key). Moderator: Read-only monitoring access. Admin: System settings, user management, XP multipliers. Owner: Full system control including factory reset.'
  },

  // Computational Labs & Activities
  {
    id: 'labs-1',
    category: 'Computational Labs & Activities',
    question: 'What are the 6 core computational laboratories?',
    answer: '1) Compound Builder - Assemble drug molecules from chemical elements. 2) Syntax Sprint - Validate SMILES and IUPAC nomenclature. 3) Logic Gates - Design digital circuits for signaling pathways. 4) Core Quiz - Pharmacodynamics and clinical metrics assessment. 5) Deep Kinase Lab - Train neural networks for kinase inhibition prediction. 6) PK-Simulator - Pharmacokinetic modeling (ADME properties).'
  },
  {
    id: 'labs-2',
    category: 'Computational Labs & Activities',
    question: 'Are the simulation results clinically accurate?',
    answer: 'No. All outputs are computational simulations for educational purposes only. Graph neural network predictions, QSAR regressions, and PK curves do not constitute medical advice, clinical diagnostics, or therapeutic recommendations. Physical laboratory validation under institutional review is always required.'
  },
  {
    id: 'labs-3',
    category: 'Computational Labs & Activities',
    question: 'How do I earn XP and level up?',
    answer: 'Complete daily missions, submit assignments, and finish lab simulations. Each activity awards XP: Compound Builder (100 XP), Syntax Sprint (80 XP), Logic Gates (60 XP), Core Quiz (50 XP), Deep Kinase Lab (150 XP), PK-Simulator (120 XP). Every 1,000 XP increases your level by 1.'
  },
  {
    id: 'labs-4',
    category: 'Computational Labs & Activities',
    question: 'What are daily missions and how do they work?',
    answer: 'Daily missions are automated challenges refreshed every 24 hours. They include targets like "Complete 2 Syntax Sprints" or "Earn 200 XP in Compound Builder." Completing missions grants bonus XP and maintains your daily streak. Streak rewards increase with consecutive days.'
  },
  {
    id: 'labs-5',
    category: 'Computational Labs & Activities',
    question: 'Can I retry a simulation if I get a low score?',
    answer: 'Yes. All computational labs allow unlimited retries. Each attempt is logged for progress tracking. Your highest score is recorded for leaderboards, but all attempts contribute to your XP total.'
  },

  // Assignments & Grading
  {
    id: 'assign-1',
    category: 'Assignments & Grading',
    question: 'How do I submit an assignment?',
    answer: 'Navigate to the Assignments section from your dashboard. Click on an active assignment to view details. For coding tasks, use the provided code template. For MCQs, select your answers. For essays, type your response. Click "Submit" before the due date.'
  },
  {
    id: 'assign-2',
    category: 'Assignments & Grading',
    question: 'What happens after I submit an assignment?',
    answer: 'Your submission enters "Pending" status. Faculty reviewers evaluate coding tasks against expected output, grade MCQs automatically, and review essays manually. Once graded, you receive XP rewards, a letter grade (A+ to F), and detailed feedback. Returned submissions can be revised and resubmitted.'
  },
  {
    id: 'assign-3',
    category: 'Assignments & Grading',
    question: 'Can I see my classmates\' scores on the leaderboard?',
    answer: 'Yes. The leaderboard displays anonymized rankings based on total XP. You can see your position relative to peers in your course and year. Faculty can view detailed class analytics including individual scores if permitted by institutional policy.'
  },

  // Technical & Data
  {
    id: 'tech-1',
    category: 'Technical & Data',
    question: 'Which browsers are supported?',
    answer: 'Chrome 90+, Firefox 88+, Safari 14+, Edge 90+. The platform uses modern web technologies (ES2020, CSS Grid, IndexedDB). Enable JavaScript and cookies for full functionality. Mobile browsers are supported but desktop is recommended for complex simulations.'
  },
  {
    id: 'tech-2',
    category: 'Technical & Data',
    question: 'Is my data secure?',
    answer: 'Yes. Firebase Auth handles authentication with bcrypt/scrypt password hashing. Firestore stores academic data with TLS 1.3 encryption. No payment data is collected. Third-party SDKs are audited (see Privacy Policy). You control your data via the DSAR portal.'
  },
  {
    id: 'tech-3',
    category: 'Technical & Data',
    question: 'How do I export my data?',
    answer: 'Visit the Data Diligent Request portal (/data-request) and click "Download My Data (JSON)." This exports your profile, simulation history, assignment submissions, badge collection, and preferences in a machine-readable format compliant with GDPR Article 20.'
  },
  {
    id: 'tech-4',
    category: 'Technical & Data',
    question: 'Can I delete my account permanently?',
    answer: 'Yes. Two options: 1) Instant local deletion via /data-request removes browser cache and session data. 2) Formal DSAR request for server-side database erasure (processed within 30 days per statutory requirements). Both options are available in the Data Diligent Request portal.'
  },
  {
    id: 'tech-5',
    category: 'Technical & Data',
    question: 'Does the platform work offline?',
    answer: 'Core authentication requires internet. However, once loaded, the computational sandboxes cache to localStorage and can function temporarily offline. Progress syncs automatically when connectivity is restored. Daily missions and streak tracking require periodic online verification.'
  },

  // Privacy & Compliance
  {
    id: 'priv-1',
    category: 'Privacy & Compliance',
    question: 'Is MRIPS CODEX GDPR compliant?',
    answer: 'Yes. We implement GDPR Articles 5-32: data minimization, purpose limitation, storage limitation, integrity/confidentiality, accountability. DPO designated. DSAR portal for Articles 15-22. Third-party subprocessors audited. No automated decision-making with legal effects.'
  },
  {
    id: 'priv-2',
    category: 'Privacy & Compliance',
    question: 'What cookies and local storage does the platform use?',
    answer: 'Strictly Necessary: firebase:authUser (authentication tokens), mrips_cookie_consent (consent record). Functional: pharmai_theme (dark/light preference), pharmacy_student (profile cache), pharmacy_missions (daily targets). No marketing, analytics, or tracking cookies. Full inventory in Cookie Policy.'
  },
  {
    id: 'priv-3',
    category: 'Privacy & Compliance',
    question: 'How do I unsubscribe from emails?',
    answer: 'Visit /unsubscribe or click the unsubscribe link in any email. You can manage granular preferences: Academic Announcements, Weekly Digest, Assignment Alerts. Transactional emails (password reset, security alerts) cannot be disabled.'
  },

  // Institutional & Access
  {
    id: 'inst-1',
    category: 'Institutional & Access',
    question: 'How does my college get institutional access?',
    answer: 'Institutional partnerships provide dedicated deployments, custom domains, SSO integration, and faculty admin panels. Contact billing@mripscodex.edu for licensing agreements. 30-day satisfaction guarantee on paid deployments.'
  },
  {
    id: 'inst-2',
    category: 'Institutional & Access',
    question: 'Can faculty create custom assignments?',
    answer: 'Yes. Lecturer role (requires institutional access key) can create coding tasks with templates, MCQ quizzes, essay prompts, and simulation challenges. Assignments support due dates, XP rewards, and automated grading for code/MCQ types.'
  },
  {
    id: 'inst-3',
    category: 'Institutional & Access',
    question: 'Is there a mobile app?',
    answer: 'Currently web-only (Progressive Web App). Installable via browser "Add to Home Screen" on mobile. Native iOS/Android apps are on the roadmap. The web app provides full functionality including offline caching.'
  },

  // Troubleshooting
  {
    id: 'trouble-1',
    category: 'Troubleshooting',
    question: 'The simulation is not loading. What should I do?',
    answer: '1) Refresh the page. 2) Clear browser cache and cookies for mripscodex domain. 3) Disable browser extensions (ad blockers, privacy tools). 4) Try incognito/private mode. 5) Check internet connection. 6) If persistent, contact support with browser version and error message from console (F12).'
  },
  {
    id: 'trouble-2',
    category: 'Troubleshooting',
    question: 'My XP or progress disappeared after login.',
    answer: 'This usually indicates a localStorage sync issue. Try: 1) Logout and login again. 2) Use /data-request "Download My Data" to verify server-side records. 3) If data exists on server but not locally, it will resync automatically. 4) Contact mrips_mrgi@yahoo.co.in with your student ID if unresolved.'
  },
  {
    id: 'trouble-3',
    category: 'Troubleshooting',
    question: 'The theme switch is not working properly.',
    answer: 'Theme preference is saved to localStorage (pharmai_theme). If switching fails: 1) Clear localStorage for this domain. 2) Check browser console for errors. 3) Ensure JavaScript is enabled. 4) The system defaults to dark mode if no preference is stored.'
  },
];

const categories = [...new Set(faqs.map(f => f.category))];

export default function FAQsPage() {
  const { theme } = useApp();
  const isDark = theme === 'dark';
  const [searchQuery, setSearchQuery] = React.useState('');
  const [expandedItems, setExpandedItems] = React.useState<Set<string>>(new Set());
  const [activeCategory, setActiveCategory] = React.useState<string>('all');

  const filteredFAQs = faqs.filter(faq =>
    faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
    faq.answer.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const groupedFAQs = categories.reduce((acc, cat) => {
    acc[cat] = filteredFAQs.filter(f => f.category === cat);
    return acc;
  }, {} as Record<string, FAQItem[]>);

  const toggleExpand = (id: string) => {
    setExpandedItems(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <div className={`min-h-screen flex flex-col justify-between font-sans ${isDark ? 'bg-slate-950 text-slate-100' : 'light-theme bg-slate-50 text-slate-900'}`}>

      {/* Top Header */}
      <header className={`border-b px-6 py-4 flex items-center justify-between sticky top-0 z-30 backdrop-blur-md ${isDark ? 'border-slate-850 bg-slate-950/80' : 'border-slate-200 bg-white/80'}`}>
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
            <span className="font-extrabold text-sm tracking-tight">Frequently Asked Questions</span>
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
            <HelpCircle className="w-4 h-4" />
            <span>Self-Service Knowledge Base</span>
          </div>
          <h1 className="text-3xl md:text-5xl font-black tracking-tight">
            Frequently Asked Questions
          </h1>
          <p className="text-sm md:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
            Find answers to common questions about accounts, computational labs, assignments, data privacy, and technical issues. Use search or browse by category.
          </p>
        </div>

        {/* Search Bar */}
        <div className={`p-6 rounded-3xl border ${isDark ? 'bg-slate-900/60 border-slate-800' : 'bg-white border-slate-200'} shadow-sm`}>
          <div className="relative max-w-2xl mx-auto">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" aria-hidden="true" />
            <input
              type="search"
              placeholder="Search questions... (e.g., password, XP, assignment, verification)"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={`w-full pl-12 pr-4 py-3.5 text-base rounded-xl border font-medium focus:outline-none focus:border-blue-500 transition-all ${isDark ? 'bg-slate-950 border-slate-800 text-white placeholder-slate-500' : 'bg-slate-50 border-slate-300 text-slate-900 placeholder-slate-400'}`}
              aria-label="Search FAQs"
            />
          </div>
          <p className="text-center text-xs text-slate-500 mt-2">
            {filteredFAQs.length} of {faqs.length} questions match your search
          </p>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap justify-center gap-2">
          <button
            onClick={() => setActiveCategory('all')}
            className={`px-4 py-2 text-xs font-semibold rounded-full transition-all ${
              activeCategory === 'all'
                ? 'bg-blue-600 text-white shadow-md'
                : isDark
                ? 'bg-slate-900/60 border-slate-800 text-slate-300 hover:bg-slate-800'
                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            All Categories
          </button>
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-2 text-xs font-semibold rounded-full transition-all ${
                activeCategory === cat
                  ? 'bg-blue-600 text-white shadow-md'
                  : isDark
                  ? 'bg-slate-900/60 border-slate-800 text-slate-300 hover:bg-slate-800'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* FAQ Sections */}
        <div className="space-y-8">
          {Object.entries(groupedFAQs).map(([category, items]) => {
            if (activeCategory !== 'all' && activeCategory !== category) return null;
            if (items.length === 0) return null;

            return (
              <section key={category} className={`p-6 md:p-8 rounded-3xl border space-y-4 ${isDark ? 'bg-slate-900/40 border-slate-800' : 'bg-white border-slate-200'}`}>
                <h2 className="text-xl font-bold flex items-center gap-2.5">
                  <HelpCircle className="w-5 h-5 text-blue-500" />
                  <span>{category}</span>
                  <span className={`text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-blue-500/10 text-blue-500 font-bold border border-blue-500/20`}>
                    {items.length}
                  </span>
                </h2>

                <div className="space-y-3">
                  {items.map(faq => (
                    <details
                      key={faq.id}
                      className={`group rounded-2xl border transition-all ${isDark ? 'bg-slate-950/60 border-slate-800' : 'bg-slate-50 border-slate-200'}`}
                      open={expandedItems.has(faq.id)}
                      onToggle={() => toggleExpand(faq.id)}
                    >
                      <summary className="p-5 flex items-center justify-between gap-4 cursor-pointer list-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-xl">
                        <span className="flex-1 text-left font-medium text-sm pr-4">
                          {faq.question}
                        </span>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className={`text-[10px] uppercase font-mono px-2 py-0.5 rounded ${isDark ? 'bg-slate-900 text-slate-400' : 'bg-slate-100 text-slate-600'}`}>
                            {faq.category}
                          </span>
                          <ChevronDown className={`w-5 h-5 transition-transform duration-200 ${expandedItems.has(faq.id) ? 'rotate-180' : ''} text-slate-400`} aria-hidden="true" />
                        </div>
                      </summary>
                      <div className={`px-5 pb-5 pt-0 border-t ${isDark ? 'border-slate-800' : 'border-slate-200'}`}>
                        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                          {faq.answer}
                        </p>
                      </div>
                    </details>
                  ))}
                </div>
              </section>
            );
          })}
        </div>

        {/* Contact CTA */}
        <div className={`p-8 rounded-3xl border text-center ${isDark ? 'bg-slate-900/60 border-slate-800' : 'bg-white border-slate-200'} shadow-lg`}>
          <div className="space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-blue-500/10 text-blue-500 flex items-center justify-center mx-auto">
              <Mail className="w-7 h-7" />
            </div>
            <h3 className="text-lg font-bold">Still Have Questions?</h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto">
              Contact our support team for personalized assistance with account issues, technical problems, or institutional inquiries.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
              <a
                href="mailto:mrips_mrgi@yahoo.co.in"
                className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow-sm transition-all flex items-center gap-2"
              >
                <Mail className="w-4 h-4" />
                <span>Email Support</span>
              </a>
              <a
                href="/data-request"
                className={`px-5 py-2.5 border font-bold text-xs rounded-xl transition-all ${isDark ? 'border-slate-700 bg-slate-800 hover:bg-slate-700 text-white' : 'border-slate-300 bg-slate-100 hover:bg-slate-200 text-slate-800'}`}
              >
                <UserCheck className="w-4 h-4" />
                <span>Data Request (DSAR)</span>
              </a>
            </div>
            <p className="text-[11px] text-slate-500">
              Contact Us: 9391679108 / 7207034235 • mrips_mrgi@yahoo.co.in | Tele-MANAS Helpline: 14416 / 1-800-891-4416 | Malla Reddy Institute of Pharmaceutical Sciences, Secunderabad, Telangana, India
            </p>
          </div>
        </div>

      </main>

      {/* Compliance Footer */}
      <ComplianceFooter />
    </div>
  );
}