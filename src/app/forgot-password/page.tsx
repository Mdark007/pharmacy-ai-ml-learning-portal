"use client";
import { AuthCard } from '../../components/AuthCard';
import { AntigravityBackground } from '../../components/AntigravityBackground';
import { useApp } from '../../providers/AppProvider';

export default function ForgotPasswordPage() {
  const { theme } = useApp();
  return (
    <div className="min-h-screen relative flex items-center justify-center p-4 bg-white dark:bg-[#0a0a0a]">
      <div className="absolute inset-0 z-0">
        <AntigravityBackground theme={theme} />
      </div>
      <div className="relative z-10 w-full max-w-md">
        <AuthCard initialMode="forgot_password" />
      </div>
    </div>
  );
}
