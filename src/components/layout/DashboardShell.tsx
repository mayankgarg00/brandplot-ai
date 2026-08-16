'use client';

import { ReactNode } from 'react';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';

interface DashboardShellProps {
  children: ReactNode;
  title?: string;
  description?: string;
  actions?: ReactNode;
}

export function DashboardShell({ children, title, description, actions }: DashboardShellProps) {
  return (
    <>
      <Sidebar />
      <div className="main-content">
        <Topbar title={title} description={description} actions={actions} />
        <main className="page-content animate-fade-in">
          {children}
        </main>
      </div>
    </>
  );
}
