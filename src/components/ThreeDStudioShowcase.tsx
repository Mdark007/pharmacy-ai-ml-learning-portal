"use client";
import React, { useState, useRef, Component, ReactNode } from 'react';
import dynamic from 'next/dynamic';
import { Atom, Box, Layers, Sparkles, ExternalLink, RotateCw, AlertTriangle } from 'lucide-react';

const ThreeMoleculeLabWidget = dynamic(
  () => import('./ThreeMolecularCanvas').then((mod) => mod.ThreeMoleculeLabWidget),
  {
    ssr: false,
    loading: () => (
      <div className="h-[360px] w-full rounded-3xl border border-slate-200 dark:border-slate-800 flex flex-col items-center justify-center gap-2 text-xs text-slate-500 dark:text-slate-400">
        <div className="w-7 h-7 rounded-full border-2 border-[#007c8c] border-t-transparent animate-spin" />
        <span>Loading Three.js 3D Engine...</span>
      </div>
    ),
  }
);

const SplineScene = dynamic(() => import('@splinetool/react-spline'), {
  ssr: false,
  loading: () => (
    <div className="h-full w-full flex flex-col items-center justify-center gap-2 text-xs text-slate-500 dark:text-slate-400">
      <div className="w-8 h-8 rounded-full border-2 border-[#007c8c] border-t-transparent animate-spin" />
      <span>Loading Spline 3D Runtime...</span>
    </div>
  ),
});

interface ErrorBoundaryState {
  hasError: boolean;
}

class SplineErrorBoundary extends Component<{ children: ReactNode; fallbackUrl: string }, ErrorBoundaryState> {
  constructor(props: { children: ReactNode; fallbackUrl: string }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="h-full w-full flex flex-col items-center justify-center p-6 text-center gap-3">
          <AlertTriangle className="h-7 w-7 text-amber-500" />
          <p className="text-xs font-bold text-slate-700 dark:text-slate-200">
            Could not load remote Spline scene ({this.props.fallbackUrl}).
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 max-w-md">
            Ensure internet access is available or paste a valid public <code>https://prod.spline.design/.../scene.splinecode</code> URL above.
          </p>
        </div>
      );
    }
    return this.props.children;
  }
}

interface SketchfabModel {
  id: string;
  title: string;
  subtitle: string;
  category: string;
}

const SKETCHFAB_MODELS: SketchfabModel[] = [
  {
    id: '0db10bb37ae64a25b716d707f8c4b31f',
    title: 'Aspirin 3D Molecule',
    subtitle: 'Acetylsalicylic acid crystal & bond visualization',
    category: 'Pharmacology',
  },
  {
    id: 'b308bcc3edb2480f8ffd7c4f38ff10f5',
    title: 'Caffeine Molecule 3D',
    subtitle: 'Methylxanthine CNS stimulant 3D molecular scaffold',
    category: 'Medicinal Chem',
  },
  {
    id: '3dfaec90034f42d49d4a11e3d619c2f9',
    title: 'DNA Double Helix (Animated)',
    subtitle: 'Base-pair helical pharmacology & genomics model',
    category: 'Biochemistry',
  },
];

const DEFAULT_SPLINE_URL = 'https://prod.spline.design/6Wq1Q7YGyM-iab9i/scene.splinecode';

interface ThreeDStudioShowcaseProps {
  theme: 'dark' | 'light';
  compact?: boolean;
}

/**
 * Interactive 3D Visualization Studio uniting Three.js, Sketchfab, and Spline inside MRIPS CODEX.
 */
export const ThreeDStudioShowcase: React.FC<ThreeDStudioShowcaseProps> = ({ theme, compact = false }) => {
  const [activeEngine, setActiveEngine] = useState<'three' | 'sketchfab' | 'spline'>('three');
  const [selectedSketchfabId, setSelectedSketchfabId] = useState<string>(SKETCHFAB_MODELS[0].id);
  const [customSketchfabInput, setCustomSketchfabInput] = useState('');
  const [splineUrl, setSplineUrl] = useState(DEFAULT_SPLINE_URL);
  const [splineInput, setSplineInput] = useState(DEFAULT_SPLINE_URL);
  const [splineLoaded, setSplineLoaded] = useState(false);
  const splineAppRef = useRef<any>(null);

  const activeSketchfabModel = SKETCHFAB_MODELS.find((m) => m.id === selectedSketchfabId);

  const handleLoadCustomSketchfab = (e: React.FormEvent) => {
    e.preventDefault();
    const raw = customSketchfabInput.trim();
    if (!raw) return;
    // Extract 32-char Sketchfab model UID from URL or raw UID
    const match = raw.match(/([a-f0-9]{32})/i);
    if (match?.[1]) {
      setSelectedSketchfabId(match[1]);
    }
  };

  const handleLoadCustomSpline = (e: React.FormEvent) => {
    e.preventDefault();
    const raw = splineInput.trim();
    if (raw.startsWith('https://')) {
      setSplineLoaded(false);
      setSplineUrl(raw);
    }
  };

  const handleTriggerSplinePulse = () => {
    try {
      const app = splineAppRef.current;
      if (!app) return;
      if (typeof app.emitEvent === 'function') {
        app.emitEvent('mouseHover', 'Cube');
      }
      if (typeof app.setZoom === 'function') {
        app.setZoom(1.08);
        setTimeout(() => app.setZoom(1), 350);
      }
    } catch {
      // Safe fallback when custom scenes don't expose named objects
    }
  };

  return (
    <section
      data-gsap-reveal
      className={`w-full rounded-3xl border p-4 sm:p-6 shadow-xl transition-colors ${theme === 'dark'
          ? 'bg-slate-900/75 border-slate-800/90 backdrop-blur-md'
          : 'bg-white/90 border-slate-200 backdrop-blur-md'
        }`}
    >
      {/* Header + 3D Engine Switcher */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 mb-5 border-b border-slate-200 dark:border-slate-800">
        <div className="text-left space-y-1">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-teal-500/10 border border-teal-500/20 text-[#007c8c] dark:text-teal-300 text-[10px] font-black uppercase tracking-widest">
            <Sparkles className="h-3 w-3" />
            <span>Interactive 3D &amp; Motion Suite</span>
          </div>
          <h3 className={`text-lg sm:text-xl font-black tracking-tight ${theme === 'dark' ? 'text-white' : 'text-[#0d2d7c]'}`}>
            MRIPS CODEX 3D Molecular Studio
          </h3>
          {!compact && (
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Explore interactive WebGL compounds in Three.js, curated Sketchfab pharmacology models, and Spline 3D scenes.
            </p>
          )}
        </div>

        {/* Engine Selector Tabs */}
        <div
          role="tablist"
          aria-label="3D Engine Selector"
          className={`inline-flex flex-wrap items-center gap-1.5 p-1.5 rounded-2xl border ${theme === 'dark' ? 'bg-slate-950/80 border-slate-800' : 'bg-slate-100 border-slate-200'
            }`}
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeEngine === 'three'}
            onClick={() => setActiveEngine('three')}
            className={`px-3.5 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition cursor-pointer ${activeEngine === 'three'
                ? 'bg-[#007c8c] text-white shadow-md'
                : theme === 'dark'
                  ? 'text-slate-300 hover:text-white'
                  : 'text-slate-700 hover:text-slate-950'
              }`}
          >
            <Atom className="h-3.5 w-3.5" />
            <span>Three.js Lab</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeEngine === 'sketchfab'}
            onClick={() => setActiveEngine('sketchfab')}
            className={`px-3.5 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition cursor-pointer ${activeEngine === 'sketchfab'
                ? 'bg-[#0d2d7c] text-white shadow-md'
                : theme === 'dark'
                  ? 'text-slate-300 hover:text-white'
                  : 'text-slate-700 hover:text-slate-950'
              }`}
          >
            <Box className="h-3.5 w-3.5" />
            <span>Sketchfab 3D</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeEngine === 'spline'}
            onClick={() => setActiveEngine('spline')}
            className={`px-3.5 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition cursor-pointer ${activeEngine === 'spline'
                ? 'bg-gradient-to-r from-[#0d2d7c] to-[#007c8c] text-white shadow-md'
                : theme === 'dark'
                  ? 'text-slate-300 hover:text-white'
                  : 'text-slate-700 hover:text-slate-950'
              }`}
          >
            <Layers className="h-3.5 w-3.5" />
            <span>Spline 3D</span>
          </button>
        </div>
      </div>

      {/* Engine 1: Three.js WebGL Interactive Engine */}
      {activeEngine === 'three' && <ThreeMoleculeLabWidget theme={theme} />}

      {/* Engine 2: Sketchfab Pharmacology & Bio 3D Models */}
      {activeEngine === 'sketchfab' && (
        <div className="space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {SKETCHFAB_MODELS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setSelectedSketchfabId(m.id)}
                  className={`px-3 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${selectedSketchfabId === m.id
                      ? 'bg-[#0d2d7c] text-white border-[#0d2d7c] shadow-sm'
                      : theme === 'dark'
                        ? 'bg-slate-950 border-slate-800 text-slate-300 hover:border-teal-500/40'
                        : 'bg-slate-50 border-slate-200 text-slate-800 hover:border-[#007c8c]'
                    }`}
                >
                  {m.title}
                </button>
              ))}
            </div>

            <form onSubmit={handleLoadCustomSketchfab} className="flex items-center gap-2">
              <input
                type="text"
                value={customSketchfabInput}
                onChange={(e) => setCustomSketchfabInput(e.target.value)}
                placeholder="Paste Sketchfab URL or 32-char UID..."
                className={`px-3 py-1.5 rounded-xl border text-xs w-56 focus:outline-none focus:ring-2 focus:ring-[#007c8c] ${theme === 'dark'
                    ? 'bg-slate-950 border-slate-800 text-white placeholder:text-slate-500'
                    : 'bg-white border-slate-300 text-slate-900 placeholder:text-slate-400'
                  }`}
              />
              <button
                type="submit"
                className="px-3 py-1.5 rounded-xl bg-[#007c8c] hover:bg-[#006674] text-white text-xs font-bold cursor-pointer transition"
              >
                Load
              </button>
            </form>
          </div>

          <div className="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-950 h-[360px] sm:h-[420px] relative shadow-inner">
            <iframe
              key={selectedSketchfabId}
              title={activeSketchfabModel?.title || 'Sketchfab 3D Model'}
              src={`https://sketchfab.com/models/${selectedSketchfabId}/embed?autospin=0.4&autostart=1&ui_theme=${theme}&transparent=0`}
              className="w-full h-full border-0"
              allow="autoplay; fullscreen; xr-spatial-tracking"
              allowFullScreen
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-400 px-1">
            <div>
              <strong className="text-slate-900 dark:text-white">{activeSketchfabModel?.title || 'Custom Sketchfab Model'}</strong>
              {activeSketchfabModel && <span> — {activeSketchfabModel.subtitle}</span>}
            </div>
            <a
              href={`https://sketchfab.com/models/${selectedSketchfabId}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-bold text-[#007c8c] dark:text-teal-400 hover:underline"
            >
              <span>Open on Sketchfab</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </div>
      )}

      {/* Engine 3: Spline 3D Scene Runtime */}
      {activeEngine === 'spline' && (
        <div className="space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="text-left">
              <span className="text-xs font-black text-slate-900 dark:text-white block">
                Interactive Spline WebGL Runtime (<code>@splinetool/react-spline</code>)
              </span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                Interact with the 3D scene directly or load your own exported <code>scene.splinecode</code> URL.
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleTriggerSplinePulse}
                className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5 cursor-pointer hover:border-[#007c8c]"
              >
                <RotateCw className="h-3.5 w-3.5" />
                <span>Pulse Scene</span>
              </button>

              <form onSubmit={handleLoadCustomSpline} className="flex items-center gap-2">
                <input
                  type="url"
                  value={splineInput}
                  onChange={(e) => setSplineInput(e.target.value)}
                  placeholder="https://prod.spline.design/.../scene.splinecode"
                  className={`px-3 py-1.5 rounded-xl border text-xs w-60 focus:outline-none focus:ring-2 focus:ring-[#007c8c] ${theme === 'dark'
                      ? 'bg-slate-950 border-slate-800 text-white placeholder:text-slate-500'
                      : 'bg-white border-slate-300 text-slate-900 placeholder:text-slate-400'
                    }`}
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded-xl bg-[#007c8c] hover:bg-[#006674] text-white text-xs font-bold cursor-pointer transition"
                >
                  Load Scene
                </button>
              </form>
            </div>
          </div>

          <div className="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-gradient-to-br from-slate-100 to-teal-50 dark:from-slate-950 dark:to-slate-900 h-[360px] sm:h-[420px] relative shadow-inner">
            <SplineErrorBoundary fallbackUrl={splineUrl}>
              <SplineScene
                scene={splineUrl}
                onLoad={(spline: any) => {
                  splineAppRef.current = spline;
                  setSplineLoaded(true);
                }}
              />
            </SplineErrorBoundary>
            {splineLoaded && (
              <span className="absolute bottom-3 left-3 px-2.5 py-1 rounded-full bg-white/90 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-700 text-[10px] font-mono font-bold text-[#007c8c] dark:text-teal-300 pointer-events-none">
                SPLINE SCENE ACTIVE
              </span>
            )}
          </div>
        </div>
      )}
    </section>
  );
};
