"use client";
import React from 'react';
import { useApp } from '../../../providers/AppProvider';
import { useDashboard } from '../DashboardContext';
import CommunityChat from '../../../components/CommunityChat';

export default function CommunityPage() {
  const { student, theme } = useApp();
  const { classmates } = useDashboard();

  if (!student) return null;

  return (
    <div data-gsap-hero className="w-full">
      <CommunityChat
        student={student}
        classmates={classmates}
        theme={theme}
      />
    </div>
  );
}
