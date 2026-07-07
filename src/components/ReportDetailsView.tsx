import React, { useState } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { PollutionReport, ReportStatus } from '../types';
import { ArrowLeft, Clock, Shield, Sparkles, CheckCircle, Flame, AlertTriangle, FileText, Check, Loader2 } from 'lucide-react';

interface ReportDetailsViewProps {
  reportId: string;
  reports: PollutionReport[];
  onUpdateReportStatus: (id: string, status: ReportStatus, comments?: string, resolutionImg?: string) => void;
  onBack: () => void;
}

export default function ReportDetailsView({
  reportId,
  reports,
  onUpdateReportStatus,
  onBack,
}: ReportDetailsViewProps) {
  const { t } = useLanguage();

  const report = reports.find((r) => r.id === reportId);

  // Resolution simulation state
  const [resolutionComments, setResolutionComments] = useState('');
  const [resolving, setResolving] = useState(false);
  const [loadingAction, setLoadingAction] = useState(false);

  if (!report) {
    return (
      <div className="py-12 text-center text-white space-y-4">
        <p className="text-slate-400 font-mono text-sm">Ticket not found or deleted.</p>
        <button onClick={onBack} className="px-4 py-2 bg-emerald-500 rounded-xl text-slate-950 font-bold text-xs">
          Go Back
        </button>
      </div>
    );
  }

  const isSubmitted = report.status === 'submitted';
  const isDispatched = report.status === 'dispatched';
  const isResolved = report.status === 'resolved';

  const handleDispatch = () => {
    setLoadingAction(true);
    setTimeout(() => {
      onUpdateReportStatus(report.id, 'dispatched');
      setLoadingAction(false);
    }, 1500);
  };

  const handleResolve = (e: React.FormEvent) => {
    e.preventDefault();
    setResolving(true);
    setTimeout(() => {
      // Use clean street asset as mock resolution aftermath image
      const resolutionImg = 'https://images.unsplash.com/photo-1618477388954-7852f32655ec?auto=format&fit=crop&w=800&q=80';
      onUpdateReportStatus(
        report.id,
        'resolved',
        resolutionComments || 'Action complete. Street swept and debris cleared.',
        resolutionImg
      );
      setResolving(false);
    }, 1500);
  };

  return (
    <div className="max-w-5xl mx-auto py-8 px-4 text-white space-y-8">
      {/* Detail Header / Nav Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800 pb-6">
        <button
          onClick={onBack}
          className="flex items-center space-x-2 text-xs font-mono text-slate-400 hover:text-white transition-colors"
          id="detail-back-btn"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Grid Queue</span>
        </button>

        <div className="flex items-center space-x-3 text-xs font-mono">
          <span className="text-slate-500">Ticket ID:</span>
          <span className="text-slate-200 font-bold bg-slate-900 border border-slate-800 px-2.5 py-1 rounded-lg">
            {report.id}
          </span>
          <span className="text-slate-500">•</span>
          <span className="text-slate-400 font-medium">{report.wardName}</span>
        </div>
      </div>

      <div className="grid md:grid-cols-5 gap-8">
        {/* Left Side (3 Cols): visual and details */}
        <div className="md:col-span-3 space-y-6">
          {/* Main Display container */}
          <div className="bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl relative">
            <div className="aspect-[4/3] bg-slate-900 flex items-center justify-center relative">
              <img
                src={report.imageUrl}
                alt={report.aiAnalysis.category}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute bottom-4 left-4">
                <span className="px-3 py-1.5 bg-slate-950/80 backdrop-blur-sm border border-slate-800 text-xs font-mono text-rose-400 rounded-xl font-bold uppercase tracking-wider">
                  Before Incident View
                </span>
              </div>
            </div>

            {/* Incident descriptors */}
            <div className="p-6 space-y-4 bg-slate-900/40">
              <div className="flex items-center justify-between text-xs font-mono text-slate-500 border-b border-slate-800/60 pb-3">
                <span className="flex items-center space-x-1">
                  <Clock className="h-3.5 w-3.5 text-emerald-400" />
                  <span>Submitted: {new Date(report.createdAt).toLocaleString()}</span>
                </span>
                <span>Reporter ID: {report.reporterUid}</span>
              </div>

              <div className="space-y-1.5">
                <p className="text-[10px] font-mono text-slate-500 uppercase tracking-wide font-bold">Reported Landmark Node</p>
                <p className="text-sm text-slate-200 font-sans font-semibold">{report.landmark}</p>
              </div>

              <div className="space-y-1.5">
                <p className="text-[10px] font-mono text-slate-500 uppercase tracking-wide font-bold">User Description Text</p>
                <p className="text-xs text-slate-300 leading-relaxed font-sans">
                  {report.userDescription || 'No text descriptions provided by the anonymous reporter.'}
                </p>
              </div>
            </div>
          </div>

          {/* After image view (Visible if resolved) */}
          {isResolved && report.resolutionDetails && (
            <div className="bg-slate-900/60 border border-emerald-500/20 rounded-2xl overflow-hidden animate-in fade-in duration-300">
              <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-emerald-950/10">
                <span className="text-xs font-mono font-bold text-emerald-400 flex items-center space-x-1.5 uppercase">
                  <CheckCircle className="h-4 w-4" />
                  <span>After Resolution View (Sanitized Site)</span>
                </span>
                <span className="text-[10px] font-mono text-slate-500">
                  Resolved: {report.resolutionDetails.resolvedAt ? new Date(report.resolutionDetails.resolvedAt).toLocaleString() : ''}
                </span>
              </div>

              <div className="grid sm:grid-cols-5 gap-5 p-5">
                {report.resolutionDetails.resolutionImageUrl && (
                  <div className="sm:col-span-2 aspect-[4/3] rounded-xl overflow-hidden border border-slate-850">
                    <img
                      src={report.resolutionDetails.resolutionImageUrl}
                      alt="Resolved aftermath"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
                <div className="sm:col-span-3 space-y-3 flex flex-col justify-center">
                  <div className="space-y-1">
                    <p className="text-[9px] font-mono text-slate-500 uppercase tracking-wider">Assigned Official Inspector</p>
                    <p className="text-xs text-slate-300 font-bold font-mono">
                      {report.resolutionDetails.resolvedBy || 'Officer Lakshmi (Zonal Inspector)'}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[9px] font-mono text-slate-500 uppercase tracking-wider">Resolution Audit Notes</p>
                    <p className="text-xs text-slate-300 italic leading-relaxed">
                      "{report.resolutionDetails.comments}"
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Side (2 Cols): AI Insights and Actions */}
        <div className="md:col-span-2 space-y-6">
          {/* Gemini Block */}
          <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950/10 border border-slate-800 rounded-2xl p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div className="flex items-center space-x-2">
                <Sparkles className="h-5 w-5 text-emerald-400" />
                <span className="font-sans font-bold text-white text-sm">Gemini AI Audit Report</span>
              </div>
              <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded text-[10px] font-mono font-bold">
                Verification: ACTIVE
              </span>
            </div>

            <div className="space-y-4">
              {/* Category */}
              <div className="space-y-1">
                <p className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">Identified Category</p>
                <div className="flex items-center space-x-1.5 text-slate-200">
                  <Flame className="h-4.5 w-4.5 text-emerald-400" />
                  <p className="text-xs font-bold capitalize">
                    {report.aiAnalysis.category.replace('_', ' ')}
                  </p>
                </div>
              </div>

              {/* Severity */}
              <div className="space-y-1">
                <p className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">Severity Level Rating</p>
                <div className="flex items-center space-x-2 text-slate-200">
                  <AlertTriangle className={`h-4.5 w-4.5 ${report.aiAnalysis.severity === 'high' ? 'text-rose-500 animate-pulse' : 'text-amber-500'}`} />
                  <p className="text-xs font-bold capitalize font-mono">
                    {report.aiAnalysis.severity === 'high' ? 'High Risk Danger' : 'Medium Priority Nuisance'}
                  </p>
                </div>
              </div>

              {/* Explanation */}
              <div className="space-y-1.5 bg-slate-950/60 p-3 rounded-xl border border-slate-850">
                <p className="text-[9px] font-mono text-slate-400 uppercase tracking-wide font-bold">AI Hazard Evaluation</p>
                <p className="text-[11px] text-slate-300 leading-normal">
                  {report.aiAnalysis.harmExplanation}
                </p>
              </div>

              {/* Action checklist */}
              <div className="space-y-1.5 bg-slate-950/60 p-3 rounded-xl border border-slate-850">
                <p className="text-[9px] font-mono text-slate-400 uppercase tracking-wide font-bold flex items-center space-x-1">
                  <FileText className="h-3.5 w-3.5 text-emerald-400" />
                  <span>Municipal Dispatch Guidance</span>
                </p>
                <p className="text-[11px] text-slate-300 leading-normal">
                  {report.aiAnalysis.recommendedAction}
                </p>
              </div>
            </div>
          </div>

          {/* Workflow Control Box */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 space-y-4">
            <h2 className="font-sans font-semibold text-sm flex items-center space-x-2 border-b border-slate-800 pb-3">
              <Shield className="h-4.5 w-4.5 text-emerald-400" />
              <span>Officer Workflow Control</span>
            </h2>

            {/* Submitted state actions */}
            {isSubmitted && (
              <div className="space-y-3">
                <p className="text-xs text-slate-400 leading-normal">
                  This incident is currently in the **Submitted queue**. Verify details and click below to assign local ward sanitation workers.
                </p>
                <button
                  onClick={handleDispatch}
                  disabled={loadingAction}
                  className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold rounded-xl transition-all flex items-center justify-center space-x-1.5 disabled:opacity-50 shadow-[0_4px_10px_rgba(16,185,129,0.1)]"
                  id="dispatch-crew-btn"
                >
                  {loadingAction ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Clock className="h-4 w-4" />
                  )}
                  <span>{loadingAction ? 'Updating Ticket...' : 'Dispatch Sanitation Crew'}</span>
                </button>
              </div>
            )}

            {/* Dispatched state actions */}
            {isDispatched && (
              <form onSubmit={handleResolve} className="space-y-4">
                <div className="space-y-1.5">
                  <p className="text-xs text-slate-400 leading-normal">
                    Sanitation crew is currently on-site. Resolve the incident once cleanup has finished.
                  </p>
                  <label className="text-[10px] font-mono text-slate-500 uppercase tracking-wide font-bold">Resolution Field Notes</label>
                  <textarea
                    required
                    value={resolutionComments}
                    onChange={(e) => setResolutionComments(e.target.value)}
                    rows={3}
                    placeholder="Describe field action... e.g. Trash fire successfully doused with 500L water spray. Sand stockpiles covered."
                    className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none transition-all resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={resolving}
                  className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold rounded-xl transition-all flex items-center justify-center space-x-1.5 disabled:opacity-50"
                  id="resolve-incident-btn"
                >
                  {resolving ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Check className="h-4.5 w-4.5" />
                  )}
                  <span>{resolving ? 'Submitting Report...' : 'Mark Incident Resolved'}</span>
                </button>
              </form>
            )}

            {/* Resolved state details */}
            {isResolved && (
              <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl flex items-center space-x-2.5">
                <CheckCircle className="h-5 w-5 text-emerald-400 shrink-0" />
                <div>
                  <p className="text-xs font-bold text-emerald-400">Resolution SLA Complete</p>
                  <p className="text-[10px] text-slate-400 font-mono mt-0.5">This ticket has been officially closed, validated, and public notification issued.</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
