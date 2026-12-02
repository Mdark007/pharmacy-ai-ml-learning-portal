"use client";
import React, { useState, useEffect } from 'react';
import { Cookie, Settings, Check, X } from 'lucide-react';
import { useApp } from '../providers/AppProvider';

export const CookieConsentBanner: React.FC = () => {
  const { theme } = useApp();
  const isDark = theme === 'dark';
  const [showBanner, setShowBanner] = useState(false);
  const [consent, setConsent] = useState<{ necessary: boolean; functional: boolean; analytics: boolean }>({
    necessary: true,
    functional: false,
    analytics: false
  });

  useEffect(() => {
    const saved = localStorage.getItem('mrips_cookie_consent');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setConsent(parsed);
        setShowBanner(false);
      } catch {
        setShowBanner(true);
      }
    } else {
      setShowBanner(true);
    }
  }, []);

  const handleAcceptAll = () => {
    const newConsent = { necessary: true, functional: true, analytics: true };
    setConsent(newConsent);
    localStorage.setItem('mrips_cookie_consent', JSON.stringify(newConsent));
    setShowBanner(false);
  };

  const handleRejectAll = () => {
    const newConsent = { necessary: true, functional: false, analytics: false };
    setConsent(newConsent);
    localStorage.setItem('mrips_cookie_consent', JSON.stringify(newConsent));
    setShowBanner(false);
  };

  const handleSavePreferences = () => {
    localStorage.setItem('mrips_cookie_consent', JSON.stringify(consent));
    setShowBanner(false);
  };

  if (!showBanner) return null;

  return (
    <div
      role="dialog"
      aria-labelledby="cookie-consent-title"
      aria-describedby="cookie-consent-description"
      className={`fixed bottom-0 left-0 right-0 z-50 p-4 md:p-6 ${isDark ? 'bg-slate-950/95 border-t border-slate-800' : 'bg-white/95 border-t border-slate-200'} backdrop-blur-xl shadow-2xl animate-slide-up`}
    >
      <div className="max-w-4xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${isDark ? 'bg-slate-900 border border-slate-800' : 'bg-slate-100 border border-slate-200'}`}>
              <Cookie className="w-5 h-5 text-blue-600" aria-hidden="true" />
            </div>
            <div>
              <h3 id="cookie-consent-title" className={`font-bold text-sm ${isDark ? 'text-white' : 'text-slate-900'}`}>
                Cookie & Storage Consent
              </h3>
              <p id="cookie-consent-description" className={`text-xs mt-0.5 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                We use cookies and local storage for authentication, preferences, and analytics. Customize your choices below.
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
            <button
              onClick={handleAcceptAll}
              className={`px-4 py-2 text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 ${isDark ? 'bg-blue-600 hover:bg-blue-500 text-white' : 'bg-blue-600 hover:bg-blue-500 text-white'}`}
            >
              <Check className="w-3.5 h-3.5" />
              <span>Accept All</span>
            </button>
            <button
              onClick={handleRejectAll}
              className={`px-4 py-2 text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 ${isDark ? 'bg-slate-800 hover:bg-slate-700 text-slate-300' : 'bg-slate-200 hover:bg-slate-300 text-slate-800'}`}
            >
              <X className="w-3.5 h-3.5" />
              <span>Reject Optional</span>
            </button>
            <button
              onClick={handleSavePreferences}
              className={`px-4 py-2 text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 ${isDark ? 'border-slate-700 bg-slate-800 hover:bg-slate-700 text-white' : 'border-slate-300 bg-slate-100 hover:bg-slate-200 text-slate-800'}`}
            >
              <Settings className="w-3.5 h-3.5" />
              <span>Save Preferences</span>
            </button>
          </div>
        </div>

        <div className={`mt-4 pt-4 border-t flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs ${isDark ? 'border-slate-800' : 'border-slate-200'}`}>
          <div className="space-y-2">
            <label className={`flex items-center gap-2 cursor-pointer ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
              <input
                type="checkbox"
                checked={consent.necessary}
                disabled
                className="h-4 w-4 rounded border-slate-700 text-blue-600 focus:ring-blue-500"
              />
              <span>Strictly Necessary (Authentication, Security, Preferences)</span>
            </label>
            <label className={`flex items-center gap-2 cursor-pointer ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
              <input
                type="checkbox"
                checked={consent.functional}
                onChange={(e) => setConsent(prev => ({ ...prev, functional: e.target.checked }))}
                className="h-4 w-4 rounded border-slate-700 text-blue-600 focus:ring-blue-500"
              />
              <span>Functional (Theme, Language, Dashboard State)</span>
            </label>
            <label className={`flex items-center gap-2 cursor-pointer ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
              <input
                type="checkbox"
                checked={consent.analytics}
                onChange={(e) => setConsent(prev => ({ ...prev, analytics: e.target.checked }))}
                className="h-4 w-4 rounded border-slate-700 text-blue-600 focus:ring-blue-500"
              />
              <span>Analytics (Usage Statistics, Performance)</span>
            </label>
          </div>

          <div className="text-right">
            <a
              href="/cookie-policy"
              className={`text-xs font-semibold underline hover:text-blue-500 ${isDark ? 'text-blue-400' : 'text-blue-600'}`}
            >
              Read Cookie Policy
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CookieConsentBanner;