/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { LanguageProvider } from './contexts/LanguageContext';
import { PollutionReport, ReportStatus } from './types';
import { INITIAL_REPORTS } from './data/mockData';
import Navbar from './components/Navbar';
import HomeView from './components/HomeView';
import ReportPollutionView from './components/ReportPollutionView';
import LiveMapView from './components/LiveMapView';
import DashboardView from './components/DashboardView';
import ReportDetailsView from './components/ReportDetailsView';
import AboutView from './components/AboutView';
import ContactView from './components/ContactView';
import AIPredictionsView from './components/AIPredictionsView';
import { Shield, Mail, Phone, Calendar, Clock } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

function AppContent() {
  const [reports, setReports] = useState<PollutionReport[]>(INITIAL_REPORTS);
  const [currentTab, setCurrentTab] = useState<string>('home');
  const [selectedReportId, setSelectedReportId] = useState<string | null>(null);

  // Sync reports from Express + Firestore backend on mount
  useEffect(() => {
    fetch('/api/reports')
      .then((res) => {
        if (!res.ok) throw new Error('API server returned error');
        return res.json();
      })
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setReports(data);
        }
      })
      .catch((err) => {
        console.warn('Could not sync with backend reports collection. Using local mock reports.', err);
      });
  }, []);

  // Active unread alerts tracker (high-severity unassigned incidents)
  const unreadAlertsCount = reports.filter(
    (r) => r.aiAnalysis.severity === 'high' && r.status === 'submitted'
  ).length;

  const handleAddReport = (newReport: PollutionReport) => {
    // Optimistic local state update
    setReports((prev) => [newReport, ...prev]);

    // POST to Express API
    fetch('/api/reports', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newReport),
    })
      .then((res) => {
        if (!res.ok) throw new Error('Server create report failed');
        return res.json();
      })
      .then((saved) => {
        console.log('[API] Saved successfully to Firestore:', saved);
        // Match the correct ID generated or finalized by server
        setReports((prev) =>
          prev.map((r) => (r.id === newReport.id ? saved : r))
        );
      })
      .catch((err) => {
        console.error('[API] Error saving new report to Firestore:', err);
      });
  };

  const handleUpdateReportStatus = (
    id: string,
    status: ReportStatus,
    comments?: string,
    resolutionImg?: string
  ) => {
    // Optimistic local update
    setReports((prev) =>
      prev.map((r) => {
        if (r.id === id) {
          const updatedReport: PollutionReport = {
            ...r,
            status,
            updatedAt: new Date().toISOString(),
          };
          if (status === 'resolved') {
            updatedReport.resolutionDetails = {
              resolvedAt: new Date().toISOString(),
              resolvedBy: 'Officer Lakshmi (Zonal Health Inspector)',
              comments: comments || 'Sanitized and inspected.',
              resolutionImageUrl: resolutionImg,
            };
          }
          return updatedReport;
        }
        return r;
      })
    );

    // PATCH to Express API
    fetch(`/api/reports/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        status,
        comments,
        resolutionImageUrl: resolutionImg,
      }),
    })
      .then((res) => {
        if (!res.ok) throw new Error('Server status update failed');
        return res.json();
      })
      .then((updated) => {
        console.log('[API] Status updated in Firestore:', updated);
        setReports((prev) => prev.map((r) => (r.id === id ? updated : r)));
      })
      .catch((err) => {
        console.error('[API] Error updating status in Firestore:', err);
      });
  };

  // Safe navigation back handler
  const handleDetailsBack = () => {
    setCurrentTab('dashboard');
    setSelectedReportId(null);
  };

  const renderActiveView = () => {
    let view;
    switch (currentTab) {
      case 'home':
        view = (
          <HomeView
            reports={reports}
            setCurrentTab={setCurrentTab}
            setSelectedReportId={(id) => {
              setSelectedReportId(id);
              setCurrentTab('details');
            }}
          />
        );
        break;
      case 'report':
        view = (
          <ReportPollutionView
            onAddReport={handleAddReport}
            setCurrentTab={setCurrentTab}
            setSelectedReportId={(id) => {
              setSelectedReportId(id);
              setCurrentTab('details');
            }}
          />
        );
        break;
      case 'map':
        view = (
          <LiveMapView
            reports={reports}
            setCurrentTab={setCurrentTab}
            setSelectedReportId={(id) => {
              setSelectedReportId(id);
              setCurrentTab('details');
            }}
          />
        );
        break;
      case 'dashboard':
        view = (
          <DashboardView
            reports={reports}
            setCurrentTab={setCurrentTab}
            setSelectedReportId={(id) => {
              setSelectedReportId(id);
              setCurrentTab('details');
            }}
          />
        );
        break;
      case 'predictions':
        view = (
          <AIPredictionsView
            reports={reports}
            setCurrentTab={setCurrentTab}
          />
        );
        break;
      case 'details':
        view = selectedReportId ? (
          <ReportDetailsView
            reportId={selectedReportId}
            reports={reports}
            onUpdateReportStatus={handleUpdateReportStatus}
            onBack={handleDetailsBack}
          />
        ) : (
          <div className="py-12 text-center text-slate-500 font-mono text-sm">
            Please select a ticket first.
          </div>
        );
        break;
      case 'about':
        view = <AboutView />;
        break;
      case 'contact':
        view = <ContactView />;
        break;
      default:
        view = (
          <HomeView
            reports={reports}
            setCurrentTab={setCurrentTab}
            setSelectedReportId={(id) => {
              setSelectedReportId(id);
              setCurrentTab('details');
            }}
          />
        );
        break;
    }

    return (
      <AnimatePresence mode="wait">
        <motion.div
          key={currentTab + (currentTab === 'details' ? `-${selectedReportId}` : '')}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
        >
          {view}
        </motion.div>
      </AnimatePresence>
    );
  };

  return (
    <div className="min-h-screen bg-[#020617] font-sans antialiased flex flex-col justify-between">
      {/* Navbar Header */}
      <Navbar
        currentTab={currentTab}
        setCurrentTab={(tab) => {
          setCurrentTab(tab);
          // Reset details context if selecting other streams
          if (tab !== 'details') setSelectedReportId(null);
        }}
        unreadCount={unreadAlertsCount}
      />

      {/* Primary Dynamic Main Body */}
      <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        {renderActiveView()}
      </main>

      {/* Aesthetic Footer */}
      <footer className="border-t border-slate-900 bg-[#070b13] text-slate-500 py-10 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center space-x-2">
            <Shield className="h-5 w-5 text-emerald-500/80" />
            <span className="font-sans font-bold text-slate-300 text-sm tracking-wide">
              EcoGuardian AI
            </span>
            <span className="text-slate-700">|</span>
            <span className="text-xs font-mono">Team Nocturne AI</span>
          </div>

          <p className="text-[11px] font-mono leading-relaxed text-center md:text-left max-w-md">
            Developed for Google's Build with AI Challenge. Combining Gemini Multimodal Vision and advanced geohashing to resolve hyper-local environmental violations in Indian municipalities.
          </p>

          <div className="flex flex-col sm:flex-row items-center gap-4 text-xs font-mono">
            <span className="flex items-center space-x-1.5">
              <Clock className="h-3.5 w-3.5 text-emerald-500" />
              <span>Zonal Clock: Bengaluru, IN</span>
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <AppContent />
    </LanguageProvider>
  );
}

