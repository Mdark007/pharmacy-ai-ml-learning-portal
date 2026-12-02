"use client";
import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Atom, RotateCcw, Pause, Play, Sparkles, Maximize2 } from 'lucide-react';

interface ThemeProps {
  theme: 'dark' | 'light';
}

/**
 * Full-viewport subtle Three.js WebGL molecular lattice & double-helix ambient backdrop.
 * Reacts smoothly to pointer parallax and page scroll while cleaning up WebGL resources cleanly.
 */
export const ThreeMolecularBackdrop: React.FC<ThemeProps> = ({ theme }) => {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.set(0, 0, 14);

    // Lighting
    const ambient = new THREE.AmbientLight(0xffffff, theme === 'dark' ? 0.7 : 0.9);
    scene.add(ambient);
    const keyLight = new THREE.DirectionalLight(0x00a8be, 1.4);
    keyLight.position.set(6, 8, 10);
    scene.add(keyLight);

    const group = new THREE.Group();
    scene.add(group);

    // Build molecular neural network nodes & covalent edges
    const nodeCount = reducedMotion ? 24 : 52;
    const nodePositions: THREE.Vector3[] = [];
    const sphereGeo = new THREE.SphereGeometry(0.11, 12, 12);
    const tealMat = new THREE.MeshStandardMaterial({
      color: theme === 'dark' ? 0x2dd4bf : 0x007c8c,
      emissive: theme === 'dark' ? 0x0d9488 : 0x004c56,
      emissiveIntensity: theme === 'dark' ? 0.55 : 0.2,
      roughness: 0.3,
      metalness: 0.25,
    });
    const navyMat = new THREE.MeshStandardMaterial({
      color: theme === 'dark' ? 0x60a5fa : 0x0d2d7c,
      emissive: theme === 'dark' ? 0x1d4ed8 : 0x091d52,
      emissiveIntensity: theme === 'dark' ? 0.45 : 0.15,
      roughness: 0.35,
      metalness: 0.2,
    });

    const nodeMeshes: THREE.Mesh[] = [];
    for (let i = 0; i < nodeCount; i++) {
      // Spiral + organic cloud distribution centered slightly to the sides so center text remains ultra crisp
      const angle = i * 0.42;
      const radius = 3.2 + (i % 5) * 1.15;
      const x = Math.cos(angle) * radius * 1.45;
      const y = ((i / nodeCount) - 0.5) * 11;
      const z = Math.sin(angle) * radius * 0.85 - 1.5;

      const pos = new THREE.Vector3(x, y, z);
      nodePositions.push(pos);

      const mesh = new THREE.Mesh(sphereGeo, i % 3 === 0 ? navyMat : tealMat);
      mesh.position.copy(pos);
      const scale = 0.65 + (i % 4) * 0.25;
      mesh.scale.setScalar(scale);
      group.add(mesh);
      nodeMeshes.push(mesh);
    }

    // Connect nearby atoms with subtle covalent bond lines
    const linePoints: number[] = [];
    for (let i = 0; i < nodePositions.length; i++) {
      for (let j = i + 1; j < nodePositions.length; j++) {
        if (nodePositions[i].distanceTo(nodePositions[j]) < 3.45) {
          linePoints.push(
            nodePositions[i].x, nodePositions[i].y, nodePositions[i].z,
            nodePositions[j].x, nodePositions[j].y, nodePositions[j].z
          );
        }
      }
    }

    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(linePoints, 3));
    const lineMat = new THREE.LineBasicMaterial({
      color: theme === 'dark' ? 0x2dd4bf : 0x007c8c,
      transparent: true,
      opacity: theme === 'dark' ? 0.22 : 0.14,
    });
    const bondLines = new THREE.LineSegments(lineGeo, lineMat);
    group.add(bondLines);

    // Floating micro-particle dust field
    const dustCount = reducedMotion ? 40 : 140;
    const dustPositions = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      dustPositions[i * 3] = (Math.random() - 0.5) * 26;
      dustPositions[i * 3 + 1] = (Math.random() - 0.5) * 16;
      dustPositions[i * 3 + 2] = (Math.random() - 0.5) * 10 - 2;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
    const dustMat = new THREE.PointsMaterial({
      color: theme === 'dark' ? 0x38bdf8 : 0x0d2d7c,
      size: 0.06,
      transparent: true,
      opacity: theme === 'dark' ? 0.45 : 0.22,
    });
    const dustField = new THREE.Points(dustGeo, dustMat);
    scene.add(dustField);

    const mouse = { x: 0, y: 0 };
    const onPointerMove = (e: MouseEvent) => {
      mouse.x = (e.clientX / window.innerWidth - 0.5) * 2;
      mouse.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('mousemove', onPointerMove, { passive: true });

    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', onResize);

    let frameId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      const scrollFactor = window.scrollY * 0.0008;

      if (!reducedMotion) {
        group.rotation.y = t * 0.08 + mouse.x * 0.22 + scrollFactor;
        group.rotation.x = Math.sin(t * 0.15) * 0.08 - mouse.y * 0.14;
        dustField.rotation.y = -t * 0.03;
      }

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('mousemove', onPointerMove);
      window.removeEventListener('resize', onResize);
      sphereGeo.dispose();
      tealMat.dispose();
      navyMat.dispose();
      lineGeo.dispose();
      lineMat.dispose();
      dustGeo.dispose();
      dustMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [theme]);

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-0 overflow-hidden opacity-85"
    />
  );
};

type PresetKey = 'aspirin' | 'caffeine' | 'nanocarrier';

interface AtomSpec {
  pos: [number, number, number];
  el: 'C' | 'O' | 'N' | 'H' | 'P';
}

interface MoleculePreset {
  id: PresetKey;
  name: string;
  formula: string;
  role: string;
  atoms: AtomSpec[];
  bonds: [number, number][];
}

const ELEMENT_COLORS: Record<AtomSpec['el'], { color: number; radius: number }> = {
  C: { color: 0x334155, radius: 0.34 },
  O: { color: 0xef4444, radius: 0.36 },
  N: { color: 0x3b82f6, radius: 0.35 },
  H: { color: 0xe2e8f0, radius: 0.21 },
  P: { color: 0x00a8be, radius: 0.42 },
};

const PRESETS: Record<PresetKey, MoleculePreset> = {
  aspirin: {
    id: 'aspirin',
    name: 'Acetylsalicylic Acid (Aspirin)',
    formula: 'C₉H₈O₄ • MW 180.16 g/mol',
    role: 'Irreversible COX-1 / COX-2 Inhibitor (Analgesic & Antiplatelet)',
    atoms: [
      // Benzene ring (0-5)
      { pos: [0, 0, 0], el: 'C' },
      { pos: [1.2, 0.7, 0], el: 'C' },
      { pos: [1.2, 2.1, 0], el: 'C' },
      { pos: [0, 2.8, 0], el: 'C' },
      { pos: [-1.2, 2.1, 0], el: 'C' },
      { pos: [-1.2, 0.7, 0], el: 'C' },
      // Carboxylic acid group at C2 (6-8)
      { pos: [2.5, 2.8, 0.2], el: 'C' },
      { pos: [3.5, 2.1, 0.6], el: 'O' },
      { pos: [2.6, 4.1, -0.1], el: 'O' },
      // Ester / Acetyl group at C1 (9-12)
      { pos: [2.4, -0.05, -0.15], el: 'O' },
      { pos: [3.5, -0.7, 0.35], el: 'C' },
      { pos: [3.4, -1.9, 0.7], el: 'O' },
      { pos: [4.8, -0.05, 0.55], el: 'C' },
      // Hydrogens (13-16)
      { pos: [0, -1.0, 0], el: 'H' },
      { pos: [0, 3.8, 0], el: 'H' },
      { pos: [-2.1, 2.6, 0], el: 'H' },
      { pos: [-2.1, 0.2, 0], el: 'H' },
    ],
    bonds: [
      [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0],
      [2, 6], [6, 7], [6, 8],
      [1, 9], [9, 10], [10, 11], [10, 12],
      [0, 13], [3, 14], [4, 15], [5, 16],
    ],
  },
  caffeine: {
    id: 'caffeine',
    name: 'Caffeine Alkaloid',
    formula: 'C₈H₁₀N₄O₂ • MW 194.19 g/mol',
    role: 'Central Nervous System Stimulant (Adenosine A2A Antagonist)',
    atoms: [
      // Pyrimidinedione + Imidazole fused purine core
      { pos: [-1.1, 0.7, 0], el: 'N' },   // 0 N1
      { pos: [-1.1, -0.7, 0], el: 'C' },  // 1 C2
      { pos: [0.1, -1.4, 0], el: 'N' },   // 2 N3
      { pos: [1.3, -0.7, 0], el: 'C' },   // 3 C4
      { pos: [1.3, 0.7, 0], el: 'C' },    // 4 C5
      { pos: [0.1, 1.4, 0], el: 'C' },    // 5 C6
      { pos: [2.6, 1.1, 0.1], el: 'N' },  // 6 N7
      { pos: [3.4, 0.0, 0.1], el: 'C' },  // 7 C8
      { pos: [2.6, -1.1, 0.05], el: 'N' },// 8 N9
      // Carbonyl oxygens & methyl carbons
      { pos: [-2.2, -1.35, 0], el: 'O' }, // 9 O2
      { pos: [0.1, 2.65, 0], el: 'O' },   // 10 O6
      { pos: [-2.3, 1.4, 0.15], el: 'C' },// 11 N1-Me
      { pos: [0.1, -2.8, 0.15], el: 'C' },// 12 N3-Me
      { pos: [3.0, 2.45, 0.25], el: 'C' },// 13 N7-Me
    ],
    bonds: [
      [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0],
      [4, 6], [6, 7], [7, 8], [8, 3],
      [1, 9], [5, 10], [0, 11], [2, 12], [6, 13],
    ],
  },
  nanocarrier: {
    id: 'nanocarrier',
    name: 'Liposomal mRNA Nanocarrier Lattice',
    formula: 'PEG-Lipid Shell • 85 nm Diameter',
    role: 'Targeted Oncology & Vaccine Delivery Vehicle',
    atoms: [
      { pos: [0, 0, 0], el: 'P' },
      { pos: [1.9, 0.9, 0.4], el: 'C' },
      { pos: [-1.9, 0.9, -0.4], el: 'C' },
      { pos: [0.9, 1.9, -0.9], el: 'N' },
      { pos: [-0.9, 1.9, 0.9], el: 'O' },
      { pos: [1.9, -0.9, -0.4], el: 'O' },
      { pos: [-1.9, -0.9, 0.4], el: 'N' },
      { pos: [0.9, -1.9, 0.9], el: 'C' },
      { pos: [-0.9, -1.9, -0.9], el: 'C' },
      { pos: [0, 0, 2.1], el: 'P' },
      { pos: [0, 0, -2.1], el: 'P' },
    ],
    bonds: [
      [0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [0, 6], [0, 7], [0, 8], [0, 9], [0, 10],
      [1, 3], [3, 4], [4, 2], [2, 6], [6, 8], [8, 7], [7, 5], [5, 1],
      [9, 1], [9, 4], [9, 6], [9, 7],
      [10, 2], [10, 3], [10, 5], [10, 8],
    ],
  },
};

/**
 * Interactive Three.js WebGL 3D Pharmaceutical Molecule & Nanocarrier Viewer with OrbitControls.
 */
export const ThreeMoleculeLabWidget: React.FC<ThemeProps> = ({ theme }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);

  const [presetKey, setPresetKey] = useState<PresetKey>('aspirin');
  const [autoSpin, setAutoSpin] = useState(true);
  const [wireframe, setWireframe] = useState(false);

  const autoSpinRef = useRef(autoSpin);
  autoSpinRef.current = autoSpin;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    } catch {
      return;
    }

    const width = container.clientWidth || 560;
    const height = container.clientHeight || 360;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 1.5, 9.5);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.enablePan = false;
    controls.minDistance = 4;
    controls.maxDistance = 18;
    controlsRef.current = controls;

    // Studio Lighting
    scene.add(new THREE.AmbientLight(0xffffff, 0.8));
    const dir1 = new THREE.DirectionalLight(0xffffff, 1.3);
    dir1.position.set(6, 10, 8);
    scene.add(dir1);
    const dir2 = new THREE.DirectionalLight(0x00a8be, 0.9);
    dir2.position.set(-7, -5, -4);
    scene.add(dir2);

    const molGroup = new THREE.Group();
    scene.add(molGroup);

    const preset = PRESETS[presetKey];

    // Center molecule geometry
    const centroid = new THREE.Vector3();
    preset.atoms.forEach((a) => centroid.add(new THREE.Vector3(...a.pos)));
    centroid.divideScalar(preset.atoms.length);

    const disposables: Array<{ dispose: () => void }> = [];

    preset.atoms.forEach((atom) => {
      const spec = ELEMENT_COLORS[atom.el];
      const geo = new THREE.SphereGeometry(spec.radius, 24, 24);
      const mat = new THREE.MeshStandardMaterial({
        color: spec.color,
        roughness: 0.25,
        metalness: 0.2,
        wireframe,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(atom.pos[0] - centroid.x, atom.pos[1] - centroid.y, atom.pos[2] - centroid.z);
      molGroup.add(mesh);
      disposables.push(geo, mat);
    });

    const bondMat = new THREE.MeshStandardMaterial({
      color: theme === 'dark' ? 0x94a3b8 : 0x64748b,
      roughness: 0.4,
      metalness: 0.3,
      wireframe,
    });
    disposables.push(bondMat);

    const up = new THREE.Vector3(0, 1, 0);
    preset.bonds.forEach(([i, j]) => {
      const start = new THREE.Vector3(...preset.atoms[i].pos).sub(centroid);
      const end = new THREE.Vector3(...preset.atoms[j].pos).sub(centroid);
      const dir = new THREE.Vector3().subVectors(end, start);
      const len = dir.length();
      const bondGeo = new THREE.CylinderGeometry(0.085, 0.085, len, 12);
      const bond = new THREE.Mesh(bondGeo, bondMat);
      bond.position.copy(start).add(end).multiplyScalar(0.5);
      bond.quaternion.setFromUnitVectors(up, dir.normalize());
      molGroup.add(bond);
      disposables.push(bondGeo);
    });

    // Subtle orbital ring
    const ringGeo = new THREE.TorusGeometry(4.2, 0.018, 12, 72);
    const ringMat = new THREE.MeshBasicMaterial({
      color: theme === 'dark' ? 0x2dd4bf : 0x007c8c,
      transparent: true,
      opacity: 0.35,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = Math.PI / 2.6;
    molGroup.add(ring);
    disposables.push(ringGeo, ringMat);

    const resizeObserver = new ResizeObserver(() => {
      if (!container) return;
      const w = container.clientWidth || 560;
      const h = container.clientHeight || 360;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    let frameId = 0;
    const animate = () => {
      frameId = requestAnimationFrame(animate);
      if (autoSpinRef.current) {
        molGroup.rotation.y += 0.007;
        molGroup.rotation.x = Math.sin(Date.now() * 0.0005) * 0.14;
      }
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      controls.dispose();
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
    };
  }, [presetKey, theme, wireframe]);

  const activePreset = PRESETS[presetKey];

  const handleResetView = () => {
    if (cameraRef.current && controlsRef.current) {
      cameraRef.current.position.set(0, 1.5, 9.5);
      controlsRef.current.target.set(0, 0, 0);
      controlsRef.current.update();
    }
  };

  return (
    <div className={`rounded-3xl border overflow-hidden shadow-lg flex flex-col ${theme === 'dark' ? 'bg-slate-900/80 border-slate-800' : 'bg-white border-slate-200'}`}>
      {/* Top Toolbar */}
      <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-[#007c8c]/15 text-[#007c8c] dark:text-teal-300">
            <Atom className="h-4 w-4" />
          </div>
          <div className="text-left">
            <h4 className="text-xs sm:text-sm font-black text-slate-900 dark:text-white flex items-center gap-1.5">
              Three.js WebGL Molecular Engine
              <span className="px-2 py-0.5 text-[9px] font-mono rounded-full bg-teal-500/15 text-[#007c8c] dark:text-teal-300 border border-teal-500/25">REAL-TIME 3D</span>
            </h4>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">Drag to rotate 360° • Scroll to zoom</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(['aspirin', 'caffeine', 'nanocarrier'] as PresetKey[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setPresetKey(key)}
              className={`px-3 py-1.5 rounded-xl text-[11px] font-bold transition cursor-pointer ${presetKey === key
                  ? 'bg-[#007c8c] text-white shadow-sm'
                  : theme === 'dark'
                    ? 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
            >
              {key === 'aspirin' ? 'Aspirin' : key === 'caffeine' ? 'Caffeine' : 'Liposome'}
            </button>
          ))}
        </div>
      </div>

      {/* WebGL Canvas */}
      <div className="relative h-[320px] sm:h-[360px] w-full bg-gradient-to-br from-slate-100 via-teal-50/40 to-blue-50/50 dark:from-slate-950 dark:via-slate-900 dark:to-[#071f2e]">
        <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

        {/* Overlay Controls */}
        <div className="absolute bottom-3 right-3 flex items-center gap-1.5 z-10">
          <button
            type="button"
            onClick={() => setAutoSpin((s) => !s)}
            className="px-2.5 py-1.5 rounded-xl bg-white/90 dark:bg-slate-900/90 backdrop-blur border border-slate-200 dark:border-slate-700 text-[11px] font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1 shadow-sm cursor-pointer hover:border-[#007c8c]"
          >
            {autoSpin ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
            <span>{autoSpin ? 'Pause' : 'Spin'}</span>
          </button>
          <button
            type="button"
            onClick={() => setWireframe((w) => !w)}
            className="px-2.5 py-1.5 rounded-xl bg-white/90 dark:bg-slate-900/90 backdrop-blur border border-slate-200 dark:border-slate-700 text-[11px] font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1 shadow-sm cursor-pointer hover:border-[#007c8c]"
          >
            <Maximize2 className="h-3 w-3" />
            <span>{wireframe ? 'Solid' : 'Wireframe'}</span>
          </button>
          <button
            type="button"
            onClick={handleResetView}
            title="Reset Camera"
            className="p-1.5 rounded-xl bg-white/90 dark:bg-slate-900/90 backdrop-blur border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 shadow-sm cursor-pointer hover:border-[#007c8c]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Atom Legend */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 pointer-events-none">
          {[
            { label: 'C', dot: 'bg-slate-700' },
            { label: 'O', dot: 'bg-red-500' },
            { label: 'N', dot: 'bg-blue-500' },
            { label: 'H', dot: 'bg-slate-200 border border-slate-400' },
            { label: 'P', dot: 'bg-[#00a8be]' },
          ].map((el) => (
            <span key={el.label} className="px-2 py-0.5 rounded-full bg-white/85 dark:bg-slate-900/85 border border-slate-200 dark:border-slate-700 text-[10px] font-mono font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1">
              <span className={`w-2 h-2 rounded-full ${el.dot}`} />
              {el.label}
            </span>
          ))}
        </div>
      </div>

      {/* Footer Info */}
      <div className="px-5 py-3 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-left bg-slate-50/70 dark:bg-slate-950/60">
        <div>
          <span className="text-xs font-black text-[#0d2d7c] dark:text-white block">{activePreset.name}</span>
          <span className="text-[11px] text-slate-600 dark:text-slate-400">{activePreset.role}</span>
        </div>
        <span className="text-[11px] font-mono font-bold px-2.5 py-1 rounded-full bg-[#007c8c]/10 text-[#007c8c] dark:text-teal-300 border border-[#007c8c]/20 flex items-center gap-1">
          <Sparkles className="h-3 w-3" />
          {activePreset.formula}
        </span>
      </div>
    </div>
  );
};
