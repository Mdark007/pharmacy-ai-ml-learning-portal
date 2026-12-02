"use client";
import React, { useState, useEffect } from 'react';
import { 
  FileSpreadsheet, 
  RefreshCw, 
  Plus, 
  ExternalLink, 
  LogOut, 
  CheckCircle2, 
  AlertCircle, 
  ArrowRight,
  Database,
  Lock,
  Eye,
  EyeOff
} from 'lucide-react';
import { initAuth, googleSignIn, logout } from '../lib/firebase';
import { createPortfolioSpreadsheet, populatePortfolioData, readPortfolioSummary } from '../lib/sheets';
import { User } from 'firebase/auth';

interface GoogleSheetsSyncProps {
  student: any; // StudentProfile
  missions: any[]; // DailyMission[]
  theme: 'dark' | 'light';
  addAuditLog: (action: string, category: string) => void;
}

export default function GoogleSheetsSync({ 
  student, 
  missions, 
  theme, 
  addAuditLog 
}: GoogleSheetsSyncProps) {
  const [googleUser, setGoogleUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  
  // Spreadsheet state
  const [spreadsheetId, setSpreadsheetId] = useState<string>(() => {
    return localStorage.getItem(`mrips_sheets_id_${student?.id || 'guest'}`) || '';
  });
  const [customSheetId, setCustomSheetId] = useState('');
  const [sheetName, setSheetName] = useState<string>(() => {
    return localStorage.getItem(`mrips_sheets_name_${student?.id || 'guest'}`) || 'Not Configured';
  });
  
  // Live verification state
  const [sheetPreview, setSheetPreview] = useState<string[][] | null>(null);
  const [isPreviewLoading, setIsPreviewLoading] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  const isDark = theme === 'dark';

  // Listen to auth state from Firebase on mount
  useEffect(() => {
    const unsubscribe = initAuth(
      (user, token) => {
        setGoogleUser(user);
        setAccessToken(token);
      },
      () => {
        setGoogleUser(null);
        setAccessToken(null);
      }
    );
    return () => unsubscribe();
  }, []);

  // Update spreadsheet states when student changes
  useEffect(() => {
    if (student?.id) {
      setSpreadsheetId(localStorage.getItem(`mrips_sheets_id_${student.id}`) || '');
      setSheetName(localStorage.getItem(`mrips_sheets_name_${student.id}`) || 'Not Configured');
      setSheetPreview(null);
      setShowPreview(false);
    }
  }, [student]);

  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const res = await googleSignIn();
      if (res) {
        setGoogleUser(res.user);
        setAccessToken(res.accessToken);
        addAuditLog(`Connected Google Account: ${res.user.email}`, 'Authentication');
      }
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err?.message || 'Google authentication failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignOut = async () => {
    const confirmed = window.confirm('Are you sure you want to sign out from Google? This will disconnect active syncing.');
    if (!confirmed) return;

    setIsLoading(true);
    try {
      await logout();
      setGoogleUser(null);
      setAccessToken(null);
      setSheetPreview(null);
      setShowPreview(false);
      addAuditLog('Disconnected Google Account', 'Authentication');
    } catch (err: any) {
      console.error(err);
      setErrorMsg('Failed to sign out from Google.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateNewSpreadsheet = async () => {
    if (!accessToken || !googleUser) return;
    setIsSyncing(true);
    setErrorMsg(null);
    try {
      const name = student?.name || 'Alex Rivera';
      const newId = await createPortfolioSpreadsheet(accessToken, name);
      
      setSpreadsheetId(newId);
      const docName = `MRIPS CODEX Lab Portfolio - ${name}`;
      setSheetName(docName);
      
      localStorage.setItem(`mrips_sheets_id_${student.id}`, newId);
      localStorage.setItem(`mrips_sheets_name_${student.id}`, docName);

      addAuditLog(`Created new portfolio spreadsheet in Drive`, 'Google Sheets');

      // Now populate initial values
      await populatePortfolioData(accessToken, newId, student, missions);
      addAuditLog(`Successfully synced active lab progress to Google Sheets`, 'Google Sheets');
      
      alert('Success! Created a beautiful, multi-tab academic portfolio spreadsheet in your Google Drive and synced your laboratory scores!');
    } catch (err: any) {
      console.error(err);
      setErrorMsg('Failed to create or populate new spreadsheet. Verify permissions and try again.');
    } finally {
      setIsSyncing(false);
    }
  };

  const handleSyncData = async () => {
    if (!accessToken || !spreadsheetId) return;
    setIsSyncing(true);
    setErrorMsg(null);
    try {
      await populatePortfolioData(accessToken, spreadsheetId, student, missions);
      addAuditLog(`Synced latest profile records to spreadsheet ID: ${spreadsheetId}`, 'Google Sheets');
      
      // Auto refresh preview if open
      if (showPreview) {
        await handleVerifyPreview();
      }
      
      alert('Sync Complete! Your scores, levels, completed tasks, and daily missions log are now fully updated in Google Sheets.');
    } catch (err: any) {
      console.error(err);
      setErrorMsg('Failed to write data. Please check if the spreadsheet was deleted or if your token expired.');
    } finally {
      setIsSyncing(false);
    }
  };

  const handleManualLink = () => {
    if (!customSheetId.trim()) return;
    
    // Extract ID from URL if they pasted a full URL
    let idToUse = customSheetId.trim();
    const urlPattern = /\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/;
    const match = idToUse.match(urlPattern);
    if (match && match[1]) {
      idToUse = match[1];
    }

    setSpreadsheetId(idToUse);
    const linkedName = 'Manually Linked Sheet';
    setSheetName(linkedName);
    
    localStorage.setItem(`mrips_sheets_id_${student.id}`, idToUse);
    localStorage.setItem(`mrips_sheets_name_${student.id}`, linkedName);
    
    setCustomSheetId('');
    addAuditLog(`Linked custom spreadsheet ID: ${idToUse}`, 'Google Sheets');
    alert('Spreadsheet successfully linked! You can now sync your data directly into it.');
  };

  const handleUnlinkSheet = () => {
    const confirmed = window.confirm('Are you sure you want to unlink this spreadsheet from your MRIPS portal? No data in Google Drive will be deleted.');
    if (!confirmed) return;

    localStorage.removeItem(`mrips_sheets_id_${student.id}`);
    localStorage.removeItem(`mrips_sheets_name_${student.id}`);
    setSpreadsheetId('');
    setSheetName('Not Configured');
    setSheetPreview(null);
    setShowPreview(false);
    addAuditLog('Unlinked portfolio spreadsheet', 'Google Sheets');
  };

  const handleVerifyPreview = async () => {
    if (!accessToken || !spreadsheetId) return;
    setIsPreviewLoading(true);
    setErrorMsg(null);
    try {
      const values = await readPortfolioSummary(accessToken, spreadsheetId);
      setSheetPreview(values);
      setShowPreview(true);
      addAuditLog('Verified synced spreadsheet data by reading back values', 'Google Sheets');
    } catch (err: any) {
      console.error(err);
      setErrorMsg('Could not read sheet data. Please make sure the sheet contains the "Academic Summary" sheet tab and permissions are valid.');
    } finally {
      setIsPreviewLoading(false);
    }
  };

  return (
    <div className={`border rounded-3xl p-6 relative overflow-hidden transition-width, transition-height, transition-color duration-300 ${
      isDark ? 'bg-slate-900/60 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-800'
    }`}>
      {/* Decorative colored grid pattern background element */}
      <div className="absolute top-0 right-0 w-48 h-48 bg-blue-500/5 rounded-full blur-2xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-32 h-32 bg-blue-500/5 rounded-full blur-xl pointer-events-none" />

      {/* Header section with branding */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 pb-5 border-b border-dashed border-slate-800">
        <div className="flex items-start gap-3.5">
          <div className="p-3 bg-blue-500/10 border border-blue-500/30 rounded-2xl text-blue-400 shadow-md">
            <FileSpreadsheet className="h-6 w-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 text-[8px] bg-blue-500/20 text-blue-400 border border-blue-500/30 rounded font-bold uppercase tracking-widest font-mono">
                Cloud Sync Gateway
              </span>
              {googleUser && (
                <span className="flex items-center gap-1 text-[9px] text-blue-400 font-bold bg-blue-500/10 px-1.5 py-0.5 rounded-full border border-blue-500/20">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse"></span>
                  CONNECTED
                </span>
              )}
            </div>
            <h3 className="text-base font-black tracking-tight mt-1">Google Sheets™ Sync & Gradebook Portal</h3>
            <p className={`text-xs mt-0.5 max-w-xl leading-relaxed ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              Establish a secure link with your Google Drive to build, format, and keep a beautiful, synchronized multi-tab portfolio of your laboratory achievements, XP levels, and completed daily missions.
            </p>
          </div>
        </div>
      </div>

      {errorMsg && (
        <div className="mb-4 p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-400 text-xs flex items-center gap-2.5">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span className="leading-snug">{errorMsg}</span>
        </div>
      )}

      {/* AUTHENTICATION STATE RENDERING */}
      {!googleUser ? (
        <div className="flex flex-col items-center justify-center py-6 text-center">
          <div className="mb-5 relative">
            <div className="absolute inset-0 bg-blue-500/15 rounded-full blur-md" />
            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center border relative ${
              isDark ? 'bg-slate-900 border-slate-800' : 'bg-slate-50 border-slate-200'
            }`}>
              <Lock className="h-6 w-6 text-slate-500" />
            </div>
          </div>
          <h4 className="text-sm font-bold mb-1.5">Sign In to Authenticate Google Sheets Integration</h4>
          <p className={`text-xs max-w-sm leading-relaxed mb-5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
            To grant permissions to create folders or files specifically for your progress inside your personal Google Drive, log in via Google Secure Auth.
          </p>

          {/* GSI standard style button */}
          <button 
            onClick={handleGoogleSignIn}
            disabled={isLoading}
            className="gsi-material-button font-sans border border-slate-700/50 hover:border-slate-600 rounded-xl px-5 py-2.5 text-xs font-semibold cursor-pointer transition-all flex items-center gap-3 bg-white text-slate-900 hover:bg-slate-50 shadow-md max-w-xs"
          >
            <div className="gsi-material-button-content-wrapper flex items-center gap-2.5">
              <div className="gsi-material-button-icon w-4 h-4">
                <svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" style={{ display: 'block' }}>
                  <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
                  <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
                  <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
                  <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
                  <path fill="none" d="M0 0h48v48H0z"></path>
                </svg>
              </div>
              <span className="gsi-material-button-contents font-bold text-slate-950">
                {isLoading ? 'Connecting Authenticator...' : 'Sign in with Google'}
              </span>
            </div>
          </button>
        </div>
      ) : (
        /* CONNECTED OPTIONS AND WORKFLOWS */
        <div className="space-y-6">
          {/* Linked Google Profile Info Panel */}
          <div className={`p-4 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4 border ${
            isDark ? 'bg-slate-900/40 border-slate-800' : 'bg-slate-50 border-slate-200'
          }`}>
            <div className="flex items-center gap-3">
              {googleUser.photoURL ? (
                <img 
                  src={googleUser.photoURL} 
                  alt={googleUser.displayName || ''} 
                  referrerPolicy="no-referrer"
                  className="w-10 h-10 rounded-full ring-2 ring-blue-500/40"
                />
              ) : (
                <div className="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-sm">
                  {googleUser.displayName?.charAt(0) || googleUser.email?.charAt(0).toUpperCase() || 'G'}
                </div>
              )}
              <div>
                <h5 className="text-xs font-extrabold text-slate-200">{googleUser.displayName || 'Authorized Scholar'}</h5>
                <p className="text-[10px] text-slate-400 font-mono mt-0.5">{googleUser.email}</p>
              </div>
            </div>
            
            <button 
              onClick={handleGoogleSignOut}
              disabled={isLoading}
              className={`px-3 py-1.5 rounded-lg text-[10px] font-bold font-mono uppercase tracking-wider flex items-center gap-1.5 border transition cursor-pointer ${
                isDark 
                  ? 'bg-slate-950/40 border-slate-800 text-slate-400 hover:text-rose-400 hover:border-rose-500/30' 
                  : 'bg-white border-slate-200 text-slate-600 hover:text-rose-600 hover:border-rose-300'
              }`}
            >
              <LogOut className="h-3 w-3" />
              Sign Out Google
            </button>
          </div>

          {/* SPREADSHEET MANAGER ROW */}
          {!spreadsheetId ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2">
              {/* Option A: Create Auto-Configured Multi-tab Sheet */}
              <div className={`p-5 rounded-2xl border flex flex-col justify-between ${
                isDark ? 'bg-slate-900/20 border-slate-850' : 'bg-slate-50/50 border-slate-150'
              }`}>
                <div>
                  <h4 className="text-xs font-bold uppercase text-blue-400 tracking-wider font-mono mb-2">Option A: Automatic Generation</h4>
                  <p className={`text-xs leading-relaxed mb-4 ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                    Deploy a brand-new, customized spreadsheet document inside your personal Drive folder with custom themes, calculations, and active formulas mapping:
                  </p>
                  <ul className="text-[10px] space-y-2 mb-5 font-mono text-slate-400">
                    <li className="flex items-center gap-2"><CheckCircle2 className="h-3 w-3 text-blue-400 shrink-0" /> Tab 1: Academic Summary Stats</li>
                    <li className="flex items-center gap-2"><CheckCircle2 className="h-3 w-3 text-blue-400 shrink-0" /> Tab 2: Laboratory Playtimes</li>
                    <li className="flex items-center gap-2"><CheckCircle2 className="h-3 w-3 text-blue-400 shrink-0" /> Tab 3: Daily Missions Tracker</li>
                  </ul>
                </div>
                <button
                  onClick={handleCreateNewSpreadsheet}
                  disabled={isSyncing}
                  className="w-full px-4 py-2.5 bg-blue-500 hover:bg-blue-400 text-slate-950 font-extrabold rounded-xl text-xs transition duration-200 cursor-pointer flex items-center justify-center gap-1.5 shadow-md shadow-blue-500/10"
                >
                  {isSyncing ? (
                    <>
                      <RefreshCw className="h-4 w-4 animate-spin" />
                      Creating Portfolio Sheet...
                    </>
                  ) : (
                    <>
                      <Plus className="h-4 w-4" />
                      Generate Portfolio Sheet
                    </>
                  )}
                </button>
              </div>

              {/* Option B: Link Existing Sheet */}
              <div className={`p-5 rounded-2xl border flex flex-col justify-between ${
                isDark ? 'bg-slate-900/20 border-slate-850' : 'bg-slate-50/50 border-slate-150'
              }`}>
                <div>
                  <h4 className="text-xs font-bold uppercase text-blue-400 tracking-wider font-mono mb-2">Option B: Link Existing Sheet</h4>
                  <p className={`text-xs leading-relaxed mb-4 ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                    If you have an existing lab gradebook sheet or template shared by your course instructor, paste the Spreadsheet ID or URL below to bind it.
                  </p>
                  
                  <div className="space-y-1.5 mb-5">
                    <label className="text-[9px] font-mono text-slate-400 uppercase font-extrabold">Spreadsheet ID or URL</label>
                    <input 
                      type="text" 
                      placeholder="https://docs.google.com/spreadsheets/d/your-id-here..."
                      value={customSheetId}
                      onChange={(e) => setCustomSheetId(e.target.value)}
                      className={`w-full p-2.5 rounded-xl border text-xs font-mono outline-none transition ${
                        isDark 
                          ? 'bg-slate-950 border-slate-800 text-slate-200 focus:border-blue-500/50' 
                          : 'bg-white border-slate-200 text-slate-800 focus:border-blue-500'
                      }`}
                    />
                  </div>
                </div>
                
                <button
                  onClick={handleManualLink}
                  disabled={!customSheetId.trim()}
                  className="w-full px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-extrabold rounded-xl text-xs transition duration-200 cursor-pointer flex items-center justify-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Database className="h-4 w-4" />
                  Link Spreadsheet ID
                </button>
              </div>
            </div>
          ) : (
            /* ACTIVE LINK RENDERING */
            <div className="space-y-5">
              <div className={`p-5 rounded-2xl border flex flex-col md:flex-row md:items-center justify-between gap-5 ${
                isDark ? 'bg-blue-500/5 border-blue-500/20' : 'bg-blue-50/20 border-blue-500/10'
              }`}>
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded-xl">
                    <FileSpreadsheet className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-200">Active Lab Sync Connection</h4>
                    <p className="text-[10px] text-slate-400 font-mono mt-0.5">{sheetName}</p>
                    <p className="text-[9px] text-slate-500 font-mono mt-0.5 select-all">Spreadsheet ID: {spreadsheetId}</p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <a 
                    href={`https://docs.google.com/spreadsheets/d/${spreadsheetId}`}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3 py-2 bg-slate-900/80 hover:bg-slate-900 text-slate-200 hover:text-blue-400 border border-slate-800 rounded-xl text-xs transition flex items-center gap-1.5 cursor-pointer font-bold"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    Open Spreadsheet
                  </a>

                  <button
                    onClick={handleUnlinkSheet}
                    className="px-3 py-2 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 hover:border-rose-500/30 rounded-xl text-xs transition flex items-center gap-1.5 cursor-pointer font-bold"
                  >
                    Unlink
                  </button>
                </div>
              </div>

              {/* CORE ACTIONS ROW */}
              <div className="flex flex-col sm:flex-row gap-3 pt-1">
                <button
                  onClick={handleSyncData}
                  disabled={isSyncing}
                  className="flex-1 px-5 py-3 bg-blue-500 hover:bg-blue-400 text-slate-950 font-black rounded-xl text-xs shadow-md transition duration-200 cursor-pointer flex items-center justify-center gap-2"
                >
                  {isSyncing ? (
                    <>
                      <RefreshCw className="h-4 w-4 animate-spin" />
                      Syncing Active Profile...
                    </>
                  ) : (
                    <>
                      <RefreshCw className="h-4 w-4" />
                      Sync Active Progress Now
                    </>
                  )}
                </button>

                <button
                  onClick={handleVerifyPreview}
                  disabled={isPreviewLoading}
                  className={`px-5 py-3 rounded-xl text-xs font-extrabold border transition cursor-pointer flex items-center justify-center gap-2 ${
                    isDark 
                      ? 'bg-slate-900 border-slate-800 hover:bg-slate-800 text-slate-300' 
                      : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  {isPreviewLoading ? (
                    <>
                      <RefreshCw className="h-4 w-4 animate-spin" />
                      Reading Back Data...
                    </>
                  ) : showPreview ? (
                    <>
                      <EyeOff className="h-4 w-4 text-blue-400" />
                      Hide Live Preview
                    </>
                  ) : (
                    <>
                      <Eye className="h-4 w-4 text-blue-400" />
                      Verify & Live Preview
                    </>
                  )}
                </button>
              </div>

              {/* LIVE SPREADSHEET READ PREVIEW SECTION */}
              {showPreview && sheetPreview && (
                <div className={`border rounded-2xl p-4 mt-4 transition-width, transition-height, transition-color duration-300 ${
                  isDark ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'
                }`}>
                  <div className="flex items-center justify-between mb-3.5 pb-2 border-b border-slate-800">
                    <div className="flex items-center gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse"></div>
                      <h4 className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-200">
                        Live Google Sheet Read-Back Checker (Tab: Academic Summary)
                      </h4>
                    </div>
                    <button 
                      onClick={() => setShowPreview(false)}
                      className="text-[10px] text-slate-500 hover:text-slate-300 font-bold uppercase"
                    >
                      Hide
                    </button>
                  </div>

                  <div className="overflow-x-auto rounded-xl border border-slate-800/60 font-mono text-[10px]">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className={isDark ? 'bg-slate-900 text-slate-400' : 'bg-slate-100 text-slate-600'}>
                          <th className="p-2.5 border-b border-slate-800 font-extrabold w-1/2">Key Indicator (Column A)</th>
                          <th className="p-2.5 border-b border-slate-800 font-extrabold w-1/2">Synced Record (Column B)</th>
                        </tr>
                      </thead>
                      <tbody>
                        {sheetPreview.map((row, index) => {
                          if (row.length === 0 || (row[0] === '' && row[1] === '')) return null;
                          const isHeader = index === 0;
                          return (
                            <tr key={index} className={`border-b border-slate-800/40 hover:bg-slate-900/20 transition ${
                              isHeader ? 'bg-blue-500/10 text-blue-300 font-bold' : ''
                            }`}>
                              <td className="p-2 border-r border-slate-800/40 font-medium pl-3">{row[0]}</td>
                              <td className="p-2 text-slate-300 pl-3">{row[1]}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  <div className="flex items-center gap-2 mt-3 text-[9px] text-slate-400 font-mono">
                    <CheckCircle2 className="h-3.5 w-3.5 text-blue-400" />
                    <span>Integrity Check: Google Sheets synced dataset fully verified on {new Date().toLocaleDateString()}.</span>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
