import React from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { PollutionReport } from '../types';
import { Camera, Brain, Map, AlertTriangle, ArrowRight, Zap, CheckCircle, Clock } from 'lucide-react';

interface HomeViewProps {
  reports: PollutionReport[];
  setCurrentTab: (tab: string) => void;
  setSelectedReportId: (id: string) => void;
}

export default function HomeView({ reports, setCurrentTab, setSelectedReportId }: HomeViewProps) {
  const { t } = useLanguage();

  const handleReportClick = (id: string) => {
    setSelectedReportId(id);
    setCurrentTab('details');
  };

  const recentReports = reports.slice(0, 3);

  const stats = [
    { label: 'Hyperlocal Reports Filed', value: '142+', icon: Camera, color: 'text-emerald-400' },
    { label: 'Gemini AI Verifications', value: '98.6%', icon: Brain, color: 'text-blue-400' },
    { label: 'Avg Resolution Speed', value: '4.8 hrs', icon: Clock, color: 'text-amber-400' },
    { label: 'Active Ward Patrols', value: '12 Crews', icon: Zap, color: 'text-purple-400' },
  ];

  const steps = [
    {
      title: t.snapPhoto,
      desc: 'Take an instant picture of illegal waste piles, garbage burning fires, heavy sand/cement dust, or yellow smoke chimneys.',
      icon: Camera,
      color: 'from-emerald-500/10 to-emerald-500/5',
      iconColor: 'text-emerald-400'
    },
    {
      title: t.aiTriage,
      desc: 'Gemini 3.5 Flash instantly inspects the image buffer, determines the category, rates severity, and drafts specialized municipal work instructions.',
      icon: Brain,
      color: 'from-blue-500/10 to-blue-500/5',
      iconColor: 'text-blue-400'
    },
    {
      title: '3. Real-Time Mapping',
      desc: 'Geolocated coordinates place the report onto our GIS system, updating administrative queues instantly with spatial pins.',
      icon: Map,
      color: 'from-amber-500/10 to-amber-500/5',
      iconColor: 'text-amber-400'
    },
    {
      title: '4. Predictive Alerts',
      desc: 'Machine learning aggregates clusters, alerting municipal officers with 24-hour predictive warnings to dispatch sanitation Bobcat loaders.',
      icon: AlertTriangle,
      color: 'from-rose-500/10 to-rose-500/5',
      iconColor: 'text-rose-400'
    }
  ];

  return (
    <div className="space-y-16 py-8">
      {/* Hero Section */}
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-emerald-500/5 via-slate-900/0 to-slate-900/0 pointer-events-none" />
        
        <div className="text-center space-y-6 max-w-4xl mx-auto pt-8">
          <div className="inline-flex items-center space-x-2 px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-full text-xs font-mono text-emerald-400 uppercase tracking-wide">
            <span className="flex h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span>Google Build with AI Hackathon Project</span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-sans font-bold text-white tracking-tight leading-[1.1]">
            {t.heroTitle}
          </h1>

          <p className="text-base sm:text-lg text-slate-400 leading-relaxed max-w-3xl mx-auto">
            {t.heroSub}
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <button
              onClick={() => setCurrentTab('report')}
              className="w-full sm:w-auto px-6 py-3.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold rounded-xl flex items-center justify-center space-x-2 cursor-pointer transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98] shadow-[0_4px_20px_rgba(16,185,129,0.2)] hover:shadow-[0_4px_25px_rgba(16,185,129,0.35)]"
              id="hero-report-btn"
            >
              <Camera className="h-5 w-5" />
              <span>{t.reportPollution}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              onClick={() => setCurrentTab('map')}
              className="w-full sm:w-auto px-6 py-3.5 bg-slate-900 hover:bg-slate-800 text-white border border-slate-800 hover:border-slate-600 font-semibold rounded-xl flex items-center justify-center space-x-2 cursor-pointer transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98]"
              id="hero-map-btn"
            >
              <Map className="h-5 w-5 text-emerald-400" />
              <span>{t.liveMap}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Bento Grid Metrics */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((stat, idx) => (
            <div
              key={idx}
              className="bg-slate-900/40 backdrop-blur-sm border border-slate-800/80 rounded-2xl p-6 flex flex-col justify-between hover:border-emerald-500/20 hover:bg-slate-900/70 hover:translate-y-[-2px] transition-all duration-300 shadow-md hover:shadow-[0_4px_20px_rgba(16,185,129,0.05)]"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">
                  {stat.label}
                </span>
                <stat.icon className={`h-4.5 w-4.5 ${stat.color}`} />
              </div>
              <div className="mt-4">
                <span className="text-2xl sm:text-3xl font-bold text-white font-sans tracking-tight">
                  {stat.value}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Process Flow Stages */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="text-center space-y-2">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            How EcoGuardian AI Safeguards Streets
          </h2>
          <p className="text-slate-400 text-sm max-w-xl mx-auto">
            A zero-friction, state-of-the-art workflow connecting local actions with municipal field responders.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {steps.map((step, idx) => (
            <div
              key={idx}
              className={`bg-gradient-to-br ${step.color} border border-slate-800/80 rounded-2xl p-6 space-y-4 hover:border-slate-700 hover:translate-y-[-2px] transition-all duration-300 shadow-md`}
            >
              <div className="p-3 bg-slate-950/60 w-fit rounded-xl border border-slate-800">
                <step.icon className={`h-5 w-5 ${step.iconColor}`} />
              </div>
              <div className="space-y-2">
                <h3 className="font-sans font-semibold text-white text-sm">
                  {step.title}
                </h3>
                <p className="text-[11px] text-slate-400 leading-relaxed font-sans">
                  {step.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Live Feed */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              {t.recentIncidents}
            </h2>
            <p className="text-xs text-slate-400">
              Latest municipal complaints received and triaged in Indiranagar Ward.
            </p>
          </div>
          <button
            onClick={() => setCurrentTab('map')}
            className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 flex items-center space-x-1"
          >
            <span>View All Map Pins</span>
            <ArrowRight className="h-3 w-3" />
          </button>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {recentReports.map((report) => {
            const isHigh = report.aiAnalysis.severity === 'high';
            const isResolved = report.status === 'resolved';
            const isDispatched = report.status === 'dispatched';

            return (
              <div
                key={report.id}
                onClick={() => handleReportClick(report.id)}
                className="bg-slate-900/30 hover:bg-[#0c1324] backdrop-blur-sm border border-slate-800/80 hover:border-emerald-500/30 rounded-2xl overflow-hidden cursor-pointer group transition-all duration-300 flex flex-col h-full shadow-lg hover:shadow-[0_8px_30px_rgba(16,185,129,0.06)] hover:translate-y-[-4px]"
                id={`report-card-${report.id}`}
              >
                {/* Thumbnail */}
                <div className="relative h-44 bg-slate-950 overflow-hidden">
                  <img
                    src={report.imageUrl}
                    alt={report.aiAnalysis.category}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-3 right-3 flex space-x-1">
                    <span className={`px-2 py-0.5 rounded-md text-[9px] font-mono tracking-wide capitalize font-bold ${
                      isHigh ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30' : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                    }`}>
                      {report.aiAnalysis.severity} severity
                    </span>
                  </div>
                  <div className="absolute bottom-3 left-3">
                    <span className="px-2 py-0.5 rounded bg-slate-950/80 backdrop-blur-sm text-[9px] font-mono text-slate-400 border border-slate-800/60">
                      ID: {report.id}
                    </span>
                  </div>
                </div>

                {/* Content details */}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono font-bold text-emerald-400 uppercase tracking-wider">
                        {report.aiAnalysis.category.replace('_', ' ')}
                      </span>
                      <span className="text-[10px] text-slate-500 font-mono">
                        {new Date(report.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                      </span>
                    </div>

                    <h3 className="font-sans font-semibold text-white text-sm line-clamp-1 group-hover:text-emerald-400 transition-colors duration-200">
                      {report.landmark}
                    </h3>

                    <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                      {report.userDescription || 'No detail provided by the reporter.'}
                    </p>
                  </div>

                  {/* Operational Status */}
                  <div className="pt-4 border-t border-slate-800/60 flex items-center justify-between text-[11px] font-mono">
                    <div className="flex items-center space-x-1.5">
                      {isResolved ? (
                        <CheckCircle className="h-4 w-4 text-emerald-400" />
                      ) : isDispatched ? (
                        <Zap className="h-4 w-4 text-amber-400 animate-pulse" />
                      ) : (
                        <Clock className="h-4 w-4 text-slate-400" />
                      )}
                      <span className={isResolved ? 'text-emerald-400 font-bold' : isDispatched ? 'text-amber-400 font-bold' : 'text-slate-500'}>
                        {isResolved ? t.resolved : isDispatched ? t.dispatched : t.submitted}
                      </span>
                    </div>
                    <span className="text-emerald-400 group-hover:text-emerald-300 font-bold flex items-center space-x-0.5">
                      <span>Inspect</span>
                      <ArrowRight className="h-3 w-3 group-hover:translate-x-1 transition-transform duration-200" />
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
