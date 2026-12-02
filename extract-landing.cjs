const fs = require('fs');

const appContent = fs.readFileSync('src/app/ClientMainApp.tsx', 'utf8');

const landingStart = appContent.indexOf('const landingUI = (');
const landingEnd = appContent.indexOf('const dashboardUI = (');
let landingJSX = appContent.substring(landingStart, landingEnd);

// Replace landingUI assignment with return
landingJSX = landingJSX.replace('const landingUI = (', 'return (');
const lastSemi = landingJSX.lastIndexOf(';');
if (lastSemi > -1) {
  landingJSX = landingJSX.substring(0, lastSemi) + landingJSX.substring(lastSemi + 1);
}

const newPageContent = `"use client";
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { 
  Trophy, Award, BookOpen, Cpu, Network, Atom, Code, 
  Brain, Zap, LayoutDashboard, ChevronRight, CheckCircle, 
  Play, Activity, FileText, Settings, LogOut, ArrowRight, 
  Users, MessageSquare, Star, Sparkles, Shield, FlaskConical,
  TrendingUp, Layers, RefreshCw, Dna, Info, Target, Focus, Menu, X
} from 'lucide-react';
import { AntigravityBackground } from '../components/AntigravityBackground';
import { useApp } from '../providers/AppProvider';

export default function LandingPage() {
  const router = useRouter();
  const { student } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showCompareModal, setShowCompareModal] = useState(false);

  // If already logged in, they can go to dashboard
  useEffect(() => {
    if (student) {
      router.push('/dashboard');
    }
  }, [student, router]);

` + landingJSX + `
}
`;

let fixedJSX = newPageContent.replace(/onClick=\{.*?setIsAuthModalOpen\(true\).*?'signin'\).*?\}/g, 'onClick={() => router.push(\'/login\')}');
fixedJSX = fixedJSX.replace(/onClick=\{.*?setIsAuthModalOpen\(true\).*?'signup'\).*?\}/g, 'onClick={() => router.push(\'/register\')}');
fixedJSX = fixedJSX.replace(/onClick=\{.*?setIsAuthModalOpen\(true\).*?\}/g, 'onClick={() => router.push(\'/register\')}');

fs.writeFileSync('src/app/page.tsx', fixedJSX);
