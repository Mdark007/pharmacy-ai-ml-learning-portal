"use client";
import React from 'react';
import Link from 'next/link';
import { ShieldAlert } from 'lucide-react';
import { useApp } from '../../../providers/AppProvider';
import { useDashboard } from '../DashboardContext';
import AdminPanel from '../../../components/AdminPanel';
import PortalMasterCms from '../../../components/PortalMasterCms';

export default function AdminPage() {
  const { student, setStudent, theme } = useApp();
  const {
    classmates, setClassmates,
    systemSettings, setSystemSettings,
    auditLogs, setAuditLogs, addAuditLog,
    missions, setMissions,
    registeredUsers, setRegisteredUsers,
    loginHistory, setLoginHistory,
    assignments, setAssignments,
    assignmentSubmissions, setAssignmentSubmissions
  } = useDashboard();

  if (!student) return null;

  if (!student.role || student.role === 'student') {
    return (
      <div className="p-8 rounded-3xl border border-rose-500/30 bg-rose-950/10 text-center space-y-4 max-w-lg mx-auto my-8">
        <ShieldAlert className="h-10 w-10 text-rose-500 mx-auto" />
        <h2 className="text-lg font-black">Faculty Access Required</h2>
        <p className="text-xs text-slate-400">
          This tab is reserved for instructors, moderators, and administrators.
        </p>
        <Link href="/dashboard/" className="inline-block px-5 py-2.5 bg-blue-600 text-white rounded-xl text-xs font-bold">
          Return to Home
        </Link>
      </div>
    );
  }

  return (
    <div className="w-full space-y-8">
      <PortalMasterCms />
      <AdminPanel
        student={student}
        setStudent={setStudent}
        classmates={classmates}
        setClassmates={setClassmates}
        systemSettings={systemSettings}
        setSystemSettings={setSystemSettings}
        auditLogs={auditLogs}
        setAuditLogs={setAuditLogs}
        missions={missions}
        setMissions={setMissions}
        theme={theme}
        addAuditLog={addAuditLog}
        registeredUsers={registeredUsers}
        setRegisteredUsers={setRegisteredUsers}
        loginHistory={loginHistory}
        setLoginHistory={setLoginHistory}
        assignments={assignments}
        setAssignments={setAssignments}
        assignmentSubmissions={assignmentSubmissions}
        setAssignmentSubmissions={setAssignmentSubmissions}
      />
    </div>
  );
}
