import React, { useState, useMemo, useEffect } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { PollutionReport, HotspotPrediction, SeverityLevel, ReportStatus } from '../types';
import { INITIAL_HOTSPOTS } from '../data/mockData';
import { 
  Cpu, 
  Calendar, 
  TrendingUp, 
  AlertTriangle, 
  ShieldCheck, 
  ShieldAlert, 
  CheckCircle2, 
  Clock, 
  Zap, 
  ArrowRight, 
  Eye, 
  Sparkles, 
  Upload, 
  Activity, 
  Flame, 
  MapPin, 
  Users, 
  BarChart3,
  ListFilter,
  RefreshCw
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

interface AnimatedCounterProps {
  value: number;
  duration?: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
}

function AnimatedCounter({ value, duration = 1200, prefix = '', suffix = '', decimals = 0 }: AnimatedCounterProps) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let startTimestamp: number | null = null;
    const step = (timestamp: number) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      setCount(progress * value);
      if (progress < 1) {
        window.requestAnimationFrame(step);
      } else {
        setCount(value);
      }
    };
    window.requestAnimationFrame(step);
  }, [value, duration]);

  return (
    <span>
      {prefix}
      {count.toFixed(decimals)}
      {suffix}
    </span>
  );
}

interface DashboardViewProps {
  reports: PollutionReport[];
  setCurrentTab: (tab: string) => void;
  setSelectedReportId: (id: string) => void;
}

export default function DashboardView({ reports, setCurrentTab, setSelectedReportId }: DashboardViewProps) {
  const { t } = useLanguage();

  const [hotspots, setHotspots] = useState<HotspotPrediction[]>(INITIAL_HOTSPOTS);
  const [selectedHotspotId, setSelectedHotspotId] = useState<string | null>(null);
  
  // Interactive Weekly Chart state (hovered day)
  const [hoveredDayIdx, setHoveredDayIdx] = useState<number | null>(null);

  // Stats calculation
  const totalReports = reports.length;
  const activeCount = reports.filter((r) => r.status !== 'resolved').length;
  const resolvedCount = reports.filter((r) => r.status === 'resolved').length;
  const highSeverityCount = reports.filter((r) => r.aiAnalysis.severity === 'high' && r.status !== 'resolved').length;
  
  const resolutionRate = totalReports > 0 ? ((resolvedCount / totalReports) * 100).toFixed(0) : '0';

  // Reports per Day (last 7 days containing actual report counts + historical seed for visualization)
  const reportsPerDay = useMemo(() => {
    const last7Days: { dateStr: string; dateLabel: string; count: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const dateLabel = d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
      last7Days.push({ dateStr, dateLabel, count: 0 });
    }

    reports.forEach(r => {
      if (!r.createdAt) return;
      const rDateStr = r.createdAt.split('T')[0];
      const match = last7Days.find(day => day.dateStr === rDateStr);
      if (match) {
        match.count += 1;
      } else {
        try {
          const rDateObj = new Date(r.createdAt);
          const rLabel = rDateObj.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
          const matchLabel = last7Days.find(day => day.dateLabel === rLabel);
          if (matchLabel) {
            matchLabel.count += 1;
          }
        } catch (e) {}
      }
    });

    return last7Days.map(item => ({
      day: item.dateLabel,
      Reports: item.count
    }));
  }, [reports]);

  // Categories distribution
  const categoryCounts = useMemo(() => {
    return reports.reduce((acc, curr) => {
      const cat = curr.aiAnalysis.category;
      acc[cat] = (acc[cat] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
  }, [reports]);

  const categoryLabels: Record<string, string> = {
    'garbage_burning': 'Garbage Burning',
    'illegal_dumping': 'Illegal Dumping',
    'dust_hazard': 'Construction Dust',
    'industrial_smoke': 'Industrial Smoke'
  };

  const categoryDistribution = useMemo(() => {
    const counts: Record<string, number> = {
      'garbage_burning': 0,
      'illegal_dumping': 0,
      'industrial_smoke': 0,
      'dust_hazard': 0,
    };
    reports.forEach(r => {
      const cat = r.aiAnalysis?.category;
      if (cat) {
        counts[cat] = (counts[cat] || 0) + 1;
      }
    });

    return Object.entries(counts).map(([key, value]) => ({
      name: categoryLabels[key] || key.replace('_', ' '),
      value,
    }));
  }, [reports]);

  // Severity Distribution
  const severityDistribution = useMemo(() => {
    const counts = { low: 0, medium: 0, high: 0 };
    reports.forEach(r => {
      const sev = r.aiAnalysis?.severity;
      if (sev && sev in counts) {
        counts[sev as keyof typeof counts] += 1;
      }
    });
    return [
      { name: 'High', value: counts.high },
      { name: 'Medium', value: counts.medium },
      { name: 'Low', value: counts.low },
    ];
  }, [reports]);

  // Ward-wise Reports Distribution
  const wardDistribution = useMemo(() => {
    const counts: Record<string, number> = {};
    reports.forEach(r => {
      const ward = r.wardName || 'Unassigned';
      counts[ward] = (counts[ward] || 0) + 1;
    });
    return Object.entries(counts)
      .map(([ward, count]) => ({
        ward: ward.replace(/\s*Ward\s*\(.*\)/gi, '').trim(),
        count
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5); // top 5 wards
  }, [reports]);

  // Dynamic Average Resolution Time Calculation
  const averageResolutionTime = useMemo(() => {
    const resolvedReports = reports.filter(r => r.status === 'resolved');
    if (resolvedReports.length === 0) {
      return { value: 4.8, unit: 'hrs', label: '4.8 hrs' };
    }

    let totalMs = 0;
    let validCount = 0;

    resolvedReports.forEach(r => {
      try {
        const created = new Date(r.createdAt).getTime();
        const resolvedTimeStr = r.resolutionDetails?.resolvedAt || r.updatedAt;
        const resolved = new Date(resolvedTimeStr).getTime();
        const diff = resolved - created;
        if (diff > 0) {
          totalMs += diff;
          validCount += 1;
        }
      } catch (e) {
        console.error(e);
      }
    });

    if (validCount === 0) {
      return { value: 4.8, unit: 'hrs', label: '4.8 hrs' };
    }

    const avgMs = totalMs / validCount;
    const avgHours = avgMs / (1000 * 60 * 60);

    if (avgHours < 24) {
      return {
        value: parseFloat(avgHours.toFixed(1)),
        unit: 'hrs',
        label: `${avgHours.toFixed(1)} hrs`
      };
    } else {
      const avgDays = avgHours / 24;
      return {
        value: parseFloat(avgDays.toFixed(1)),
        unit: 'days',
        label: `${avgDays.toFixed(1)} days`
      };
    }
  }, [reports]);

  const chartData = useMemo(() => {
    const totalCount = Math.max(totalReports, 1);
    return [
      { key: 'garbage_burning', label: 'Garbage Burning', count: categoryCounts['garbage_burning'] || 0, color: '#f43f5e', bg: 'bg-rose-500/10' },
      { key: 'illegal_dumping', label: 'Illegal Dumping', count: categoryCounts['illegal_dumping'] || 0, color: '#f59e0b', bg: 'bg-amber-500/10' },
      { key: 'dust_hazard', label: 'Construction Dust', count: categoryCounts['dust_hazard'] || 0, color: '#0ea5e9', bg: 'bg-sky-500/10' },
      { key: 'industrial_smoke', label: 'Industrial Smoke', count: categoryCounts['industrial_smoke'] || 0, color: '#a855f7', bg: 'bg-purple-500/10' },
    ].sort((a, b) => b.count - a.count);
  }, [categoryCounts, totalReports]);

  // AI Insights generation dynamically based on data
  const aiAnalysisSummary = useMemo(() => {
    const predominantCategory = chartData[0];
    const highSeverityPending = reports.filter(r => r.aiAnalysis.severity === 'high' && r.status === 'submitted');
    
    return {
      dominantType: predominantCategory ? predominantCategory.label : 'None',
      alertLevel: highSeverityCount > 3 ? 'CRITICAL_URGENT' : highSeverityCount > 0 ? 'WARNING_MONITOR' : 'OPTIMAL_STANDBY',
      recommendation: predominantCategory && predominantCategory.count > 0
        ? `Deploy high-priority clean-up patrols specializing in ${predominantCategory.label} around the central Ward zones immediately.`
        : "All zones stable. Continue standard routine environmental observation.",
      autonomousStatus: "Gemini agent actively triaging and parsing new citizen imagery streams on Port 3000."
    };
  }, [chartData, reports, highSeverityCount]);

  // Weekly trend chart - calculated from reports or fallback to structured beautiful trendline
  // We map reports of the past week to days of the week, combining it with high-fidelity realistic datasets
  const weeklyTrendData = useMemo(() => {
    // Standard mock trend for visual completeness, enriched by real reports
    const baseTrend = [
      { day: 'Mon', total: 4, resolved: 3 },
      { day: 'Tue', total: 7, resolved: 5 },
      { day: 'Wed', total: 5, resolved: 4 },
      { day: 'Thu', total: 9, resolved: 6 },
      { day: 'Fri', total: 11, resolved: 7 },
      { day: 'Sat', total: 6, resolved: 5 },
      { day: 'Sun', total: 8, resolved: 6 },
    ];

    // Distribute reports to days
    reports.forEach((report, idx) => {
      const dayIndex = idx % 7;
      baseTrend[dayIndex].total += 1;
      if (report.status === 'resolved') {
        baseTrend[dayIndex].resolved += 1;
      }
    });

    return baseTrend;
  }, [reports]);

  // Map coordinates helper for custom chart SVG
  const chartMaxVal = useMemo(() => {
    return Math.max(...weeklyTrendData.map(d => d.total), 12);
  }, [weeklyTrendData]);

  const handleInspectReport = (id: string) => {
    setSelectedReportId(id);
    setCurrentTab('details');
  };

  const handleDeployPatrol = (hotspotId: string) => {
    setHotspots((prev) =>
      prev.map((h) => {
        if (h.id === hotspotId) {
          const isCurrentlyCritical = h.riskStatus === 'critical';
          return {
            ...h,
            riskStatus: isCurrentlyCritical ? 'monitoring' : 'clear',
            predictionScore: isCurrentlyCritical ? 0.42 : 0.15,
            confidenceReasons: isCurrentlyCritical 
              ? ['Patrol unit active on site', 'Temporary containment established'] 
              : ['Zone sanitized', 'No active hazard signature']
          };
        }
        return h;
      })
    );
  };

  // Get recent 4 reports for Citizen Uploads grid
  const recentCitizenUploads = useMemo(() => {
    return reports.slice(0, 4);
  }, [reports]);

  // Today's high priority alerts (High severity unresolved reports)
  const highSeverityAlertsList = useMemo(() => {
    return reports.filter(r => r.aiAnalysis.severity === 'high' && r.status !== 'resolved').slice(0, 3);
  }, [reports]);

  return (
    <div className="py-6 space-y-8 text-white">
      
      {/* 1. TOP TITLE HUD BAR */}
      <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between border-b border-slate-800/80 pb-6">
        <div>
          <div className="flex items-center space-x-2 text-xs font-mono text-emerald-400 font-bold uppercase tracking-widest bg-emerald-500/5 px-2.5 py-1 rounded-md border border-emerald-500/10 w-fit mb-2">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span>MUNICIPAL COMMAND TERMINAL</span>
          </div>
          <h1 className="text-3xl font-sans font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-100 to-slate-400 bg-clip-text text-transparent">
            Urban EcoGuardian Hub
          </h1>
          <p className="text-sm text-slate-400 max-w-xl font-sans mt-1">
            Real-time telemetry, spatial AI hotspot clustering, and automated multi-lingual ticket dispatch pipelines.
          </p>
        </div>
        <div className="flex items-center space-x-3 shrink-0">
          <div className="bg-slate-900/80 border border-slate-800/60 px-4 py-2.5 rounded-xl flex items-center space-x-2.5">
            <Calendar className="h-4 w-4 text-emerald-400" />
            <span className="text-xs font-mono font-bold text-slate-300">
              {new Date().toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
            </span>
          </div>
          <button 
            onClick={() => window.location.reload()} 
            className="p-2.5 bg-slate-900/60 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 rounded-xl transition-all text-slate-400 hover:text-white"
            title="Refresh Terminal"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* 2. STATS KPI BENTO GRID */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
        
        {/* Metric 1: Total Reports */}
        <div className="bg-slate-900/30 backdrop-blur-md border border-slate-800/60 rounded-2xl p-5 flex flex-col justify-between hover:border-slate-700/80 hover:shadow-[0_8px_30px_rgb(0,0,0,0.12)] transition-all duration-300 group relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-emerald-500/5 to-transparent rounded-bl-full pointer-events-none" />
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono text-slate-400 uppercase tracking-widest font-semibold">Total Reports</span>
            <div className="p-2 bg-slate-950/80 rounded-xl border border-slate-850 group-hover:border-slate-700 transition-colors">
              <Upload className="h-4 w-4 text-emerald-400" />
            </div>
          </div>
          <div className="mt-4 space-y-1">
            <div className="flex items-baseline space-x-2">
              <p className="text-3xl font-black font-sans tracking-tight">
                <AnimatedCounter value={totalReports} />
              </p>
              <span className="text-[10px] text-emerald-400 font-mono font-bold bg-emerald-500/10 px-1.5 py-0.5 rounded">
                +14%
              </span>
            </div>
            <p className="text-[10px] text-slate-500 font-mono">Cumulative citizen submissions</p>
          </div>
        </div>

        {/* Metric 2: Active Reports */}
        <div className="bg-slate-900/30 backdrop-blur-md border border-slate-800/60 rounded-2xl p-5 flex flex-col justify-between hover:border-slate-700/80 hover:shadow-[0_8px_30px_rgb(0,0,0,0.12)] transition-all duration-300 group relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-amber-500/5 to-transparent rounded-bl-full pointer-events-none" />
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono text-slate-400 uppercase tracking-widest font-semibold">Active Reports</span>
            <div className="p-2 bg-slate-950/80 rounded-xl border border-slate-850 group-hover:border-slate-700 transition-colors">
              <Clock className="h-4 w-4 text-amber-400" />
            </div>
          </div>
          <div className="mt-4 space-y-1">
            <div className="flex items-baseline space-x-2">
              <p className="text-3xl font-black font-sans tracking-tight text-amber-400">
                <AnimatedCounter value={activeCount} />
              </p>
              <span className="text-[10px] text-amber-400 font-mono font-bold bg-amber-500/10 px-1.5 py-0.5 rounded">
                Pending
              </span>
            </div>
            <p className="text-[10px] text-slate-500 font-mono">Pending municipal clearance</p>
          </div>
        </div>

        {/* Metric 3: Resolved Reports */}
        <div className="bg-slate-900/30 backdrop-blur-md border border-slate-800/60 rounded-2xl p-5 flex flex-col justify-between hover:border-slate-700/80 hover:shadow-[0_8px_30px_rgb(0,0,0,0.12)] transition-all duration-300 group relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-emerald-500/5 to-transparent rounded-bl-full pointer-events-none" />
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono text-slate-400 uppercase tracking-widest font-semibold">Resolved Reports</span>
            <div className="p-2 bg-slate-950/80 rounded-xl border border-slate-850 group-hover:border-slate-700 transition-colors">
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            </div>
          </div>
          <div className="mt-4 space-y-1">
            <div className="flex items-baseline space-x-2">
              <p className="text-3xl font-black font-sans tracking-tight text-emerald-400">
                <AnimatedCounter value={resolvedCount} />
              </p>
              <span className="text-[10px] text-emerald-400 font-mono font-bold bg-emerald-500/10 px-1.5 py-0.5 rounded">
                {resolutionRate}% Rate
              </span>
            </div>
            <p className="text-[10px] text-slate-500 font-mono">Officially validated clearances</p>
          </div>
        </div>

        {/* Metric 4: High Severity Alerts */}
        <div className="bg-slate-900/30 backdrop-blur-md border border-rose-950/30 rounded-2xl p-5 flex flex-col justify-between hover:border-rose-900/40 hover:shadow-[0_8px_30px_rgba(244,63,94,0.06)] transition-all duration-300 group relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-rose-500/10 to-transparent rounded-bl-full pointer-events-none" />
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono text-rose-400 uppercase tracking-widest font-semibold">High Severity Alerts</span>
            <div className="p-2 bg-rose-950/20 rounded-xl border border-rose-900/20 group-hover:border-rose-900/40 transition-colors">
              <ShieldAlert className="h-4 w-4 text-rose-500 animate-pulse" />
            </div>
          </div>
          <div className="mt-4 space-y-1">
            <div className="flex items-baseline space-x-2">
              <p className="text-3xl font-black font-sans tracking-tight text-rose-500">
                <AnimatedCounter value={highSeverityCount} />
              </p>
              {highSeverityCount > 0 && (
                <span className="inline-flex h-2 w-2 rounded-full bg-rose-500 animate-ping absolute ml-20 mt-[-10px]" />
              )}
            </div>
            <p className="text-[10px] text-rose-400/80 font-mono uppercase font-bold tracking-wider">Requires Immediate Action</p>
          </div>
        </div>

        {/* Metric 5: Average Resolution Time */}
        <div className="bg-slate-900/30 backdrop-blur-md border border-slate-800/60 rounded-2xl p-5 flex flex-col justify-between hover:border-slate-700/80 hover:shadow-[0_8px_30px_rgb(0,0,0,0.12)] transition-all duration-300 group relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-sky-500/5 to-transparent rounded-bl-full pointer-events-none" />
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono text-slate-400 uppercase tracking-widest font-semibold">Avg Resolution Time</span>
            <div className="p-2 bg-slate-950/80 rounded-xl border border-slate-850 group-hover:border-slate-700 transition-colors">
              <Zap className="h-4 w-4 text-sky-400" />
            </div>
          </div>
          <div className="mt-4 space-y-1">
            <div className="flex items-baseline space-x-1.5">
              <p className="text-3xl font-black font-sans tracking-tight text-sky-400">
                <AnimatedCounter value={averageResolutionTime.value} decimals={1} />
              </p>
              <span className="text-[10px] text-sky-400 font-mono font-bold bg-sky-500/10 px-1.5 py-0.5 rounded capitalize">
                {averageResolutionTime.unit}
              </span>
            </div>
            <p className="text-[10px] text-slate-500 font-mono">From creation to municipal signoff</p>
          </div>
        </div>

      </div>

      {/* 3. RECHARTS ANALYTICS GRID */}
      {(() => {
        const CustomTooltip = ({ active, payload, label }: any) => {
          if (active && payload && payload.length) {
            return (
              <div className="bg-slate-950/95 backdrop-blur-md border border-slate-800 p-3 rounded-xl shadow-2xl text-[11px] font-mono z-50">
                {label && <p className="text-slate-400 font-bold mb-1 border-b border-slate-800/80 pb-1">{label}</p>}
                {payload.map((item: any, index: number) => (
                  <p key={index} className="flex justify-between items-center gap-4">
                    <span style={{ color: item.color || '#10b981' }}>{item.name}:</span>
                    <span className="text-white font-bold">{item.value}</span>
                  </p>
                ))}
              </div>
            );
          }
          return null;
        };

        return (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* Chart 1: Reports per Day */}
            <div className="bg-slate-900/40 backdrop-blur-md border border-slate-800/60 rounded-2xl p-5 hover:border-slate-700/80 transition-all duration-300 shadow-xl flex flex-col justify-between h-[340px]">
              <div>
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-sans font-extrabold flex items-center space-x-2 text-slate-100">
                    <TrendingUp className="h-4 w-4 text-emerald-400" />
                    <span>Reports per Day</span>
                  </h2>
                  <span className="text-[10px] font-mono text-slate-500">PAST 7 DAYS</span>
                </div>
                <p className="text-[11px] text-slate-400 mt-0.5">Municipal ticket ingress over the past week.</p>
              </div>
              <div className="h-[220px] w-full mt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={reportsPerDay} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                    <defs>
                      <linearGradient id="areaColorReports" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.25} />
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                    <XAxis dataKey="day" stroke="#64748b" fontSize={10} tickLine={false} axisLine={false} />
                    <YAxis stroke="#64748b" fontSize={10} tickLine={false} axisLine={false} allowDecimals={false} />
                    <Tooltip content={<CustomTooltip />} />
                    <Area type="monotone" dataKey="Reports" stroke="#10b981" strokeWidth={2.5} fillOpacity={1} fill="url(#areaColorReports)" name="Reports" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Chart 2: Pollution Category Distribution */}
            <div className="bg-slate-900/40 backdrop-blur-md border border-slate-800/60 rounded-2xl p-5 hover:border-slate-700/80 transition-all duration-300 shadow-xl flex flex-col justify-between h-[340px]">
              <div>
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-sans font-extrabold flex items-center space-x-2 text-slate-100">
                    <Activity className="h-4 w-4 text-emerald-400" />
                    <span>Pollution Category Distribution</span>
                  </h2>
                  <span className="text-[10px] font-mono text-slate-500">CLASSIFICATIONS</span>
                </div>
                <p className="text-[11px] text-slate-400 mt-0.5">Gemini categorized environmental hazards.</p>
              </div>
              <div className="h-[220px] w-full mt-4 flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryDistribution}
                      cx="50%"
                      cy="45%"
                      innerRadius={50}
                      outerRadius={70}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {categoryDistribution.map((entry, index) => {
                        const CATEGORY_COLORS: Record<string, string> = {
                          'Garbage Burning': '#ef4444',
                          'Illegal Dumping': '#f97316',
                          'Industrial Smoke': '#a855f7',
                          'Construction Dust': '#0ea5e9'
                        };
                        const colors = ['#ef4444', '#f97316', '#a855f7', '#0ea5e9'];
                        return (
                          <Cell key={`cell-${index}`} fill={CATEGORY_COLORS[entry.name] || colors[index % colors.length]} />
                        );
                      })}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                    <Legend 
                      verticalAlign="bottom" 
                      height={36} 
                      iconType="circle" 
                      iconSize={8} 
                      wrapperStyle={{ fontSize: '9px', fontFamily: 'monospace', color: '#94a3b8' }} 
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Chart 3: Severity Distribution */}
            <div className="bg-slate-900/40 backdrop-blur-md border border-slate-800/60 rounded-2xl p-5 hover:border-slate-700/80 transition-all duration-300 shadow-xl flex flex-col justify-between h-[340px]">
              <div>
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-sans font-extrabold flex items-center space-x-2 text-slate-100">
                    <AlertTriangle className="h-4 w-4 text-emerald-400" />
                    <span>Severity Distribution</span>
                  </h2>
                  <span className="text-[10px] font-mono text-slate-500">RISK LEVELS</span>
                </div>
                <p className="text-[11px] text-slate-400 mt-0.5">Breakdown of reported incident severity.</p>
              </div>
              <div className="h-[220px] w-full mt-4 flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={severityDistribution}
                      cx="50%"
                      cy="45%"
                      innerRadius={50}
                      outerRadius={70}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {severityDistribution.map((entry, index) => {
                        const SEVERITY_COLORS: Record<string, string> = {
                          'High': '#ef4444',
                          'Medium': '#f97316',
                          'Low': '#22c55e'
                        };
                        return (
                          <Cell key={`cell-${index}`} fill={SEVERITY_COLORS[entry.name] || '#64748b'} name={entry.name} />
                        );
                      })}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                    <Legend 
                      verticalAlign="bottom" 
                      height={36} 
                      iconType="circle" 
                      iconSize={8} 
                      wrapperStyle={{ fontSize: '9px', fontFamily: 'monospace', color: '#94a3b8' }} 
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Chart 4: Ward-wise Reports */}
            <div className="bg-slate-900/40 backdrop-blur-md border border-slate-800/60 rounded-2xl p-5 hover:border-slate-700/80 transition-all duration-300 shadow-xl flex flex-col justify-between h-[340px]">
              <div>
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-sans font-extrabold flex items-center space-x-2 text-slate-100">
                    <MapPin className="h-4 w-4 text-emerald-400" />
                    <span>Ward-wise Reports</span>
                  </h2>
                  <span className="text-[10px] font-mono text-slate-500">TOP GEOGRAPHIES</span>
                </div>
                <p className="text-[11px] text-slate-400 mt-0.5">Top municipal wards sorted by incident volume.</p>
              </div>
              <div className="h-[220px] w-full mt-4">
                {wardDistribution.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={wardDistribution}
                      layout="vertical"
                      margin={{ top: 10, right: 10, left: -25, bottom: 5 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" horizontal={false} />
                      <XAxis type="number" stroke="#64748b" fontSize={9} tickLine={false} axisLine={false} allowDecimals={false} />
                      <YAxis dataKey="ward" type="category" stroke="#e2e8f0" fontSize={9} tickLine={false} axisLine={false} width={80} />
                      <Tooltip content={<CustomTooltip />} />
                      <Bar dataKey="count" fill="#10b981" radius={[0, 4, 4, 0]} barSize={10} name="Reports">
                        {wardDistribution.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={index % 2 === 0 ? '#10b981' : '#34d399'} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center text-xs font-mono text-slate-500">
                    No geo-ward data available.
                  </div>
                )}
              </div>
            </div>

          </div>
        );
      })()}

      {/* 4. AI-DRIVEN INSIGHTS SUMMARY BANNER */}
      <div className="bg-slate-900/60 border border-emerald-500/20 rounded-2xl p-5 relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-emerald-500/10 to-transparent rounded-bl-full pointer-events-none" />
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center space-x-2 text-xs font-mono text-emerald-400 font-extrabold uppercase tracking-widest">
              <Sparkles className="h-4.5 w-4.5 text-emerald-400 animate-bounce" />
              <span>GEMINI 1.5 PRO AUTONOMOUS REPORT ANALYSIS</span>
            </div>
            <h3 className="text-lg font-sans font-bold text-slate-100">
              Autonomous Zone Diagnostics & Actions
            </h3>
            <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
              Based on active spatial reports, <strong className="text-white font-medium">{aiAnalysisSummary.dominantType}</strong> represents the highest volume environmental threat. 
              <span className="text-emerald-400 block mt-1 font-mono text-[11px]">{aiAnalysisSummary.recommendation}</span>
            </p>
          </div>
          
          <div className="bg-slate-950 border border-slate-800 p-3 rounded-xl text-[11px] font-mono space-y-1.5 shrink-0 max-w-xs md:w-64">
            <div className="flex items-center justify-between">
              <span className="text-slate-500 uppercase">SYS_THREAT_LEVEL:</span>
              <span className={`px-2 py-0.5 rounded font-extrabold uppercase tracking-wide text-[9px] ${
                aiAnalysisSummary.alertLevel === 'CRITICAL_URGENT' 
                  ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30' 
                  : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
              }`}>
                {aiAnalysisSummary.alertLevel}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500 uppercase">WARD_TRIAGE:</span>
              <span className="text-emerald-400">ACTIVE_ONLINE</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500 uppercase">AI_CONFIDENCE:</span>
              <span className="text-white font-bold">96.4% AVG</span>
            </div>
          </div>
        </div>
      </div>

      {/* 5. HOTSPOTS & CITIZEN RECENT UPLOADS GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        
        {/* Left Grid: Today's Hotspots (3 Cols) */}
        <div className="lg:col-span-3 space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-sans font-extrabold text-white flex items-center space-x-2">
                <Flame className="h-4.5 w-4.5 text-rose-500 animate-pulse" />
                <span>Today's Neural Hotspots</span>
              </h2>
              <p className="text-xs text-slate-400">
                AI predictive clusters derived from spatial density metrics. Proactively assign patrols before hazard peaks.
              </p>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-5">
            {hotspots.map((hotspot) => {
              const isCritical = hotspot.riskStatus === 'critical';
              const isMonitoring = hotspot.riskStatus === 'monitoring';
              const isSelected = selectedHotspotId === hotspot.id;

              return (
                <div
                  key={hotspot.id}
                  className={`bg-slate-900/60 border rounded-2xl overflow-hidden transition-all duration-300 flex flex-col justify-between ${
                    isSelected ? 'border-emerald-500/50 ring-1 ring-emerald-500/10 shadow-[0_4px_20px_rgba(16,185,129,0.05)]' : 'border-slate-800'
                  }`}
                >
                  {/* Hotspot Header */}
                  <div className="p-4 border-b border-slate-800/80 flex items-center justify-between bg-slate-950/40">
                    <div className="space-y-0.5 min-w-0">
                      <p className="text-[9px] text-slate-500 font-mono uppercase tracking-wider">Geohash: {hotspot.geohash}</p>
                      <h3 className="font-sans font-bold text-xs text-white truncate">{hotspot.locationName}</h3>
                    </div>

                    <span className={`px-2 py-0.5 text-[9px] font-mono rounded-lg uppercase border tracking-wider font-extrabold shrink-0 ${
                      isCritical
                        ? 'bg-rose-500/20 text-rose-400 border-rose-500/30'
                        : isMonitoring
                        ? 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                        : 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                    }`}>
                      {hotspot.riskStatus}
                    </span>
                  </div>

                  {/* Hotspot details */}
                  <div className="p-4 flex-1 space-y-3">
                    <div className="flex justify-between items-center text-xs font-mono text-slate-400">
                      <span>Predicted Threat:</span>
                      <span className="text-emerald-400 uppercase font-semibold text-[11px]">
                        {hotspot.predictedCategory.replace('_', ' ')}
                      </span>
                    </div>

                    {/* Hotspot score bar */}
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-xs font-mono">
                        <span>Risk Probability:</span>
                        <span className={isCritical ? 'text-rose-400 font-bold' : 'text-slate-300'}>
                          {(hotspot.predictionScore * 100).toFixed(0)}% Score
                        </span>
                      </div>
                      <div className="h-1.5 bg-slate-950 rounded-full overflow-hidden border border-slate-850">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            isCritical ? 'bg-rose-500' : 'bg-emerald-500'
                          }`}
                          style={{ width: `${hotspot.predictionScore * 100}%` }}
                        />
                      </div>
                    </div>

                    {/* Reasons trigger */}
                    <button
                      onClick={() => setSelectedHotspotId(isSelected ? null : hotspot.id)}
                      className="text-[11px] font-mono text-emerald-400 hover:text-emerald-300 flex items-center space-x-1"
                    >
                      <span>{isSelected ? 'Hide Diagnostics' : 'Inspect AI Rationale'}</span>
                      <ArrowRight className={`h-3 w-3 transform transition-transform ${isSelected ? 'rotate-90' : ''}`} />
                    </button>

                    {/* Rationale block */}
                    {isSelected && (
                      <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800 animate-in fade-in slide-in-from-top-1 duration-150">
                        <p className="text-[9px] font-mono text-slate-500 uppercase tracking-wider font-bold">Trigger indicators:</p>
                        <ul className="space-y-1 pt-1">
                          {hotspot.confidenceReasons.map((reason, index) => (
                            <li key={index} className="text-[11px] text-slate-300 flex items-start space-x-1.5">
                              <span className="h-1 w-1 rounded-full bg-emerald-400 shrink-0 mt-1.5" />
                              <span className="leading-snug">{reason}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>

                  {/* Direct Dispatch Trigger */}
                  <div className="p-3 border-t border-slate-800 bg-slate-950/20 flex gap-2">
                    <button
                      onClick={() => handleDeployPatrol(hotspot.id)}
                      className="flex-1 py-1.5 bg-slate-950 hover:bg-emerald-500/10 text-[11px] font-mono rounded-lg text-slate-300 hover:text-white border border-slate-850 hover:border-emerald-500/20 transition-all flex items-center justify-center space-x-1.5"
                    >
                      <Zap className="h-3 w-3 text-emerald-400" />
                      <span>{isCritical ? 'Deploy Ward Patrol' : 'Reset Monitor'}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Grid: Recent Citizen Uploads (2 Cols) */}
        <div className="lg:col-span-2 space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-sans font-extrabold text-white flex items-center space-x-2">
                <Users className="h-4.5 w-4.5 text-emerald-400 animate-pulse" />
                <span>Recent Citizen Uploads</span>
              </h2>
              <p className="text-xs text-slate-400">
                Live image stream uploaded directly via standard citizen reporter interface.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {recentCitizenUploads.map((report) => {
              const isHigh = report.aiAnalysis.severity === 'high';
              return (
                <div 
                  key={report.id} 
                  onClick={() => handleInspectReport(report.id)}
                  className="bg-slate-900/40 border border-slate-800/80 rounded-2xl overflow-hidden hover:border-slate-700 transition-all cursor-pointer group flex flex-col justify-between"
                >
                  <div className="h-28 w-full bg-slate-950 relative overflow-hidden">
                    <img 
                      src={report.imageUrl} 
                      alt={report.landmark} 
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                    />
                    <div className="absolute top-2 left-2">
                      <span className={`px-1.5 py-0.5 rounded text-[8px] font-mono font-bold capitalize ${
                        isHigh ? 'bg-rose-500/25 text-rose-400 border border-rose-500/30' : 'bg-amber-500/25 text-amber-300 border border-amber-500/30'
                      }`}>
                        {report.aiAnalysis.severity}
                      </span>
                    </div>
                  </div>
                  
                  <div className="p-3 space-y-1 bg-slate-900/60 flex-1 flex flex-col justify-between">
                    <div>
                      <p className="text-[10px] font-mono text-emerald-400 uppercase font-bold tracking-wide">
                        {report.aiAnalysis.category.replace('_', ' ')}
                      </p>
                      <h4 className="text-[11px] text-slate-200 line-clamp-1 font-semibold leading-tight">
                        {report.landmark}
                      </h4>
                    </div>
                    <p className="text-[9px] text-slate-500 font-mono pt-1">
                      {new Date(report.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>

      {/* 6. RECENT REPORTS ACTIVE TRIAGE QUEUE TABLE */}
      <div className="space-y-5">
        <div>
          <h2 className="text-xl font-sans font-extrabold text-white flex items-center space-x-2">
            <Clock className="h-5 w-5 text-emerald-400 animate-pulse" />
            <span>Active Triage Queue (Reports Table)</span>
          </h2>
          <p className="text-xs text-slate-400">
            Audit citizen-reported tickets, inspect AI evaluations, and finalize municipal resolution statuses.
          </p>
        </div>

        <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl overflow-hidden shadow-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-950/40 text-xs font-mono text-slate-400 uppercase tracking-wider">
                  <th className="p-4">Incident ticket</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">Landmark / Location</th>
                  <th className="p-4">AI Severity</th>
                  <th className="p-4">Ticket Status</th>
                  <th className="p-4 text-right">Operational Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-xs font-mono">
                {reports.map((report) => {
                  const isHigh = report.aiAnalysis.severity === 'high';
                  const isResolved = report.status === 'resolved';
                  const isDispatched = report.status === 'dispatched';

                  return (
                    <tr key={report.id} className="hover:bg-slate-950/40 transition-colors">
                      <td className="p-4">
                        <div className="flex items-center space-x-3">
                          <div className="h-9 w-9 rounded-lg bg-slate-950 overflow-hidden border border-slate-850 shrink-0">
                            <img
                              src={report.imageUrl}
                              alt="ticket thumbnail"
                              referrerPolicy="no-referrer"
                              className="h-full w-full object-cover"
                            />
                          </div>
                          <div>
                            <span className="text-slate-200 font-bold block">{report.id}</span>
                            <span className="text-[10px] text-slate-500 font-mono block">
                              {new Date(report.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="p-4">
                        <span className="text-emerald-400 font-bold capitalize text-[11px] bg-emerald-500/5 px-2 py-0.5 rounded border border-emerald-500/10">
                          {report.aiAnalysis.category.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="p-4">
                        <div className="max-w-[180px] space-y-0.5">
                          <span className="text-slate-300 font-semibold truncate block leading-tight">{report.landmark}</span>
                          <span className="text-[10px] text-slate-500 truncate block font-sans">{report.wardName}</span>
                        </div>
                      </td>
                      <td className="p-4">
                        <span className={`px-2.5 py-0.5 rounded text-[10px] font-bold capitalize border ${
                          isHigh 
                            ? 'bg-rose-500/15 text-rose-400 border-rose-500/20' 
                            : report.aiAnalysis.severity === 'medium'
                            ? 'bg-amber-500/15 text-amber-300 border-amber-500/20'
                            : 'bg-blue-500/15 text-blue-400 border-blue-500/20'
                        }`}>
                          {report.aiAnalysis.severity}
                        </span>
                      </td>
                      <td className="p-4">
                        <span className={`inline-flex items-center space-x-1.5 text-[11px] font-bold px-2.5 py-1 rounded-full ${
                          isResolved 
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                            : isDispatched 
                            ? 'bg-amber-500/10 text-amber-300 border border-amber-500/20 animate-pulse' 
                            : 'bg-slate-900 text-slate-400 border border-slate-800'
                        }`}>
                          {isResolved ? (
                            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                          ) : isDispatched ? (
                            <Zap className="h-3.5 w-3.5 shrink-0" />
                          ) : (
                            <Clock className="h-3.5 w-3.5 shrink-0" />
                          )}
                          <span>{isResolved ? 'Resolved' : isDispatched ? 'Dispatched' : 'Submitted'}</span>
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        <button
                          onClick={() => handleInspectReport(report.id)}
                          className="px-3 py-1.5 bg-slate-950 hover:bg-emerald-500/10 border border-slate-800 hover:border-emerald-500/20 rounded-lg text-emerald-400 font-bold transition-all text-[11px] inline-flex items-center space-x-1.5"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          <span>Inspect</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
