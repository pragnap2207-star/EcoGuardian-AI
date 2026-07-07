import React, { useState, useEffect } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { PollutionCategory } from '../types';
import { Sparkles, TrendingUp, RefreshCw, AlertTriangle, ShieldAlert, Zap, Layers, MapPin, Percent, HelpCircle, Activity, ChevronRight, Info, AlertOctagon, CheckCircle2 } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

interface HotspotPredictionData {
  id: string;
  geohash: string;
  latitude: number;
  longitude: number;
  locationName: string;
  incidentCount: number;
  lastReportedAt: string;
  predictionScore: number;
  predictedCategory: PollutionCategory;
  riskStatus: 'low' | 'medium' | 'high' | 'critical';
  confidenceReasons: string[];
}

interface TrendData {
  time: string;
  pm25: number;
  historicalIncidents: number;
  predictedIncidents: number;
}

interface OverallRiskGauge {
  value: number;
  label: string;
  status: 'low' | 'medium' | 'high' | 'critical';
  description: string;
}

interface PredictionsResponse {
  hotspots: HotspotPredictionData[];
  trends: TrendData[];
  overallRiskGauge: OverallRiskGauge;
  summary: {
    hotspotName: string;
    riskLevel: 'low' | 'medium' | 'high' | 'critical';
    expectedCategory: PollutionCategory;
    confidencePercentage: number;
  };
  lastUpdated: string;
}

interface AIPredictionsViewProps {
  reports: any[];
  setCurrentTab: (tab: string) => void;
}

export default function AIPredictionsView({ reports, setCurrentTab }: AIPredictionsViewProps) {
  const { language } = useLanguage();
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<PredictionsResponse | null>(null);
  const [selectedHotspot, setSelectedHotspot] = useState<HotspotPredictionData | null>(null);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [timePeriod, setTimePeriod] = useState<'24h' | '7d'>('24h');

  const fetchPredictions = async (silent: boolean = false) => {
    if (!silent) setLoading(true);
    else setIsRefreshing(true);
    setError(null);

    try {
      const response = await fetch('/api/predictions');
      if (!response.ok) {
        throw new Error(`API returned ${response.status}: Failed to generate forecast`);
      }
      const json: PredictionsResponse = await response.json();
      setData(json);
      
      // Keep selected hotspot or set to highest risk one
      if (json.hotspots && json.hotspots.length > 0) {
        setSelectedHotspot((prev) => {
          if (prev) {
            const fresh = json.hotspots.find(h => h.id === prev.id);
            if (fresh) return fresh;
          }
          return json.hotspots[0];
        });
      }
    } catch (err: any) {
      console.error('[Predictions] Error loading forecast:', err);
      setError(err.message || 'Connection error to Nocturne AI engine.');
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchPredictions();
  }, [reports]); // Recalculate whenever reports change

  const getRiskColor = (level: 'low' | 'medium' | 'high' | 'critical') => {
    switch (level) {
      case 'critical':
        return {
          bg: 'bg-rose-500/10 border-rose-500/30 text-rose-400',
          badge: 'bg-rose-500/20 text-rose-300 border-rose-500/30',
          text: 'text-rose-400',
          glow: 'shadow-[0_0_15px_rgba(244,63,94,0.15)]',
          dot: 'bg-rose-500',
          gaugeColor: '#f43f5e'
        };
      case 'high':
        return {
          bg: 'bg-amber-500/10 border-amber-500/30 text-amber-400',
          badge: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
          text: 'text-amber-400',
          glow: 'shadow-[0_0_15px_rgba(245,158,11,0.15)]',
          dot: 'bg-amber-500',
          gaugeColor: '#f59e0b'
        };
      case 'medium':
        return {
          bg: 'bg-yellow-500/10 border-yellow-500/30 text-yellow-400',
          badge: 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30',
          text: 'text-yellow-400',
          glow: 'shadow-[0_0_15px_rgba(234,179,8,0.15)]',
          dot: 'bg-yellow-500',
          gaugeColor: '#eab308'
        };
      default:
        return {
          bg: 'bg-cyan-500/10 border-cyan-500/30 text-cyan-400',
          badge: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30',
          text: 'text-cyan-400',
          glow: 'shadow-[0_0_15px_rgba(6,182,212,0.15)]',
          dot: 'bg-cyan-500',
          gaugeColor: '#06b6d4'
        };
    }
  };

  const getCategoryLabel = (cat: PollutionCategory) => {
    return cat.replace('_', ' ').replace(/\b\w/g, c => c.toUpperCase());
  };

  const activeColor = selectedHotspot ? getRiskColor(selectedHotspot.riskStatus) : getRiskColor('low');

  // Render Loading state
  if (loading) {
    return (
      <div className="py-24 flex flex-col items-center justify-center text-center space-y-4">
        <div className="relative h-20 w-20">
          <RefreshCw className="h-20 w-20 text-emerald-500/20 animate-spin" />
          <Sparkles className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-8 w-8 text-emerald-400 animate-pulse" />
        </div>
        <div className="space-y-1">
          <p className="font-sans font-bold text-white text-lg tracking-wide">Syncing Municipal AI Prediction Engine...</p>
          <p className="text-xs text-slate-500 font-mono">Aggregating historical GIS records • Invoking Gemini 3.5 Flash prediction layers...</p>
        </div>
      </div>
    );
  }

  // Render Error state
  if (error || !data) {
    return (
      <div className="py-16 text-center max-w-md mx-auto space-y-6">
        <div className="p-4 bg-rose-500/10 rounded-2xl border border-rose-500/20 text-rose-400 w-fit mx-auto">
          <AlertOctagon className="h-10 w-10" />
        </div>
        <div className="space-y-2">
          <h2 className="text-lg font-bold text-white">Prediction Engine Offline</h2>
          <p className="text-xs text-slate-400 leading-relaxed">
            {error || 'Unable to fetch dynamic prediction insights. Please verify your Express development server connection.'}
          </p>
        </div>
        <button
          onClick={() => fetchPredictions()}
          className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-xl border border-slate-800 transition-all flex items-center space-x-2 mx-auto"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>Retry Server Connect</span>
        </button>
      </div>
    );
  }

  const { hotspots, trends, overallRiskGauge, summary } = data;

  return (
    <div className="space-y-8 py-8 text-white">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-900 pb-6">
        <div className="space-y-1.5">
          <div className="inline-flex items-center space-x-2 px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-full text-xs font-mono text-emerald-400 uppercase tracking-wide">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Gemini Adaptive Forecasting Active</span>
          </div>
          <h1 className="text-3xl font-sans font-bold tracking-tight text-white flex items-center space-x-2.5">
            <span>AI Predictive Analytics</span>
          </h1>
          <p className="text-xs text-slate-400 font-mono">
            Empowered by geohash aggregation and temporal pollution modeling • Last synced: {new Date(data.lastUpdated).toLocaleTimeString()}
          </p>
        </div>

        <div className="flex items-center space-x-3 self-start md:self-center">
          <button
            onClick={() => fetchPredictions(true)}
            disabled={isRefreshing}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-xs font-mono rounded-xl border border-slate-800 hover:border-slate-700 transition-all flex items-center space-x-2 disabled:opacity-50"
            title="Refresh prediction model using latest reports"
          >
            <RefreshCw className={`h-3.5 w-3.5 text-emerald-400 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span>{isRefreshing ? 'Recomputing...' : 'Run Prediction Sync'}</span>
          </button>
        </div>
      </div>

      {/* Futuristic Summary Widgets */}
      <div className="grid md:grid-cols-4 gap-4">
        <div className="bg-slate-900/40 border border-slate-800/80 p-5 rounded-2xl space-y-2">
          <p className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">Expected Next Hotspot</p>
          <div className="flex items-start justify-between">
            <span className="font-sans font-bold text-sm text-slate-200 line-clamp-2 pr-2">{summary.hotspotName}</span>
            <MapPin className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
          </div>
        </div>

        <div className="bg-slate-900/40 border border-slate-800/80 p-5 rounded-2xl space-y-2">
          <p className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">Highest Risk Level</p>
          <div className="flex items-center space-x-2">
            <span className={`h-2.5 w-2.5 rounded-full ${getRiskColor(summary.riskLevel).dot}`} />
            <span className={`font-mono font-bold text-sm uppercase ${getRiskColor(summary.riskLevel).text}`}>
              {summary.riskLevel}
            </span>
          </div>
        </div>

        <div className="bg-slate-900/40 border border-slate-800/80 p-5 rounded-2xl space-y-2">
          <p className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">Expected Category</p>
          <span className="font-sans font-bold text-sm text-slate-200 block truncate">
            {getCategoryLabel(summary.expectedCategory)}
          </span>
        </div>

        <div className="bg-slate-900/40 border border-slate-800/80 p-5 rounded-2xl space-y-2">
          <p className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">Model Confidence</p>
          <div className="flex items-center justify-between">
            <span className="font-sans font-bold text-lg text-emerald-400">{summary.confidencePercentage}%</span>
            <Percent className="h-4 w-4 text-emerald-500/60" />
          </div>
        </div>
      </div>

      {/* Main interactive visual section */}
      <div className="grid lg:grid-cols-3 gap-8">
        
        {/* Left column: Hotspots List & interactive cards */}
        <div className="lg:col-span-1 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-sans font-bold text-base text-slate-300 uppercase tracking-wider flex items-center space-x-2">
              <Layers className="h-4 w-4 text-emerald-400" />
              <span>Forecast Hotspots</span>
            </h2>
            <span className="text-[10px] font-mono text-slate-500 bg-slate-900/80 px-2 py-0.5 rounded border border-slate-800">
              {hotspots.length} Zones
            </span>
          </div>

          <div className="space-y-3 max-h-[580px] overflow-y-auto pr-1">
            {hotspots.map((hotspot) => {
              const isSelected = selectedHotspot?.id === hotspot.id;
              const rColor = getRiskColor(hotspot.riskStatus);
              
              return (
                <div
                  key={hotspot.id}
                  onClick={() => setSelectedHotspot(hotspot)}
                  className={`p-4 rounded-xl border transition-all duration-300 cursor-pointer flex flex-col justify-between h-36 ${
                    isSelected
                      ? `bg-slate-900 border-slate-700 shadow-xl ${rColor.glow}`
                      : 'bg-slate-950/40 border-slate-800/60 hover:bg-slate-900/30 hover:border-slate-800'
                  }`}
                  id={`hotspot-prediction-card-${hotspot.id}`}
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono text-slate-500">GEOHASH: {hotspot.geohash}</span>
                      <span className={`px-2 py-0.5 rounded text-[9px] font-mono tracking-wide capitalize font-bold border ${rColor.badge}`}>
                        {hotspot.riskStatus} Risk
                      </span>
                    </div>

                    <h3 className="font-sans font-bold text-xs text-white line-clamp-1">
                      {hotspot.locationName}
                    </h3>
                    
                    <p className="text-[10px] text-slate-400 font-mono">
                      Category Forecast: <span className="text-slate-300 font-semibold">{getCategoryLabel(hotspot.predictedCategory)}</span>
                    </p>
                  </div>

                  <div className="flex items-center justify-between border-t border-slate-900 pt-2.5 mt-2 text-[10px] font-mono text-slate-500">
                    <span className="flex items-center space-x-1">
                      <Activity className="h-3.5 w-3.5 text-emerald-400" />
                      <span>{hotspot.incidentCount} incidents</span>
                    </span>
                    <span className="text-emerald-400 font-bold">{(hotspot.predictionScore * 100).toFixed(0)}% Conf.</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right 2-columns: Dynamic Risk Gauge and Trend Charts */}
        <div className="lg:col-span-2 space-y-6">
          
          <div className="grid md:grid-cols-5 gap-6 bg-slate-900/30 border border-slate-800/60 rounded-2xl p-6">
            {/* Risk Gauge widget */}
            <div className="md:col-span-2 flex flex-col items-center justify-center border-b md:border-b-0 md:border-r border-slate-800 pb-6 md:pb-0 md:pr-6 text-center space-y-4">
              <h3 className="text-xs font-mono text-slate-400 uppercase tracking-wider">Zone Risk Level</h3>
              
              {/* Circular SVG Gauge */}
              <div className="relative h-36 w-36 flex items-center justify-center">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                  {/* Track ring */}
                  <circle
                    cx="50"
                    cy="50"
                    r="40"
                    fill="transparent"
                    stroke="#1e293b"
                    strokeWidth="8"
                  />
                  {/* Glowing Meter ring */}
                  <circle
                    cx="50"
                    cy="50"
                    r="40"
                    fill="transparent"
                    stroke={activeColor.gaugeColor}
                    strokeWidth="8"
                    strokeDasharray={`${2 * Math.PI * 40}`}
                    strokeDashoffset={`${2 * Math.PI * 40 * (1 - (selectedHotspot ? selectedHotspot.predictionScore : 0.5))}`}
                    strokeLinecap="round"
                    className="transition-all duration-1000 ease-out"
                  />
                </svg>
                
                {/* Inside details */}
                <div className="absolute flex flex-col items-center justify-center">
                  <span className="text-2xl font-bold font-sans tracking-tighter text-white">
                    {selectedHotspot ? (selectedHotspot.predictionScore * 100).toFixed(0) : 0}%
                  </span>
                  <span className={`text-[10px] font-mono font-bold uppercase tracking-wider ${activeColor.text}`}>
                    {selectedHotspot?.riskStatus} Risk
                  </span>
                </div>
              </div>

              <div className="space-y-1">
                <p className="text-xs font-sans font-semibold text-slate-200">
                  {selectedHotspot?.locationName}
                </p>
                <p className="text-[10px] font-mono text-slate-400">
                  Geohash Index: {selectedHotspot?.geohash}
                </p>
              </div>
            </div>

            {/* Selected Hotspot Reasoning & Mitigation Actions */}
            <div className="md:col-span-3 space-y-4">
              <div className="flex items-center space-x-2">
                <ShieldAlert className={`h-5 w-5 ${activeColor.text}`} />
                <span className="font-sans font-bold text-sm text-white">AI Confidence Modeling & Indicators</span>
              </div>

              <div className="space-y-2.5">
                {selectedHotspot?.confidenceReasons.map((reason, idx) => (
                  <div key={idx} className="flex items-start space-x-2 bg-slate-950/40 p-2.5 rounded-xl border border-slate-800">
                    <Info className={`h-4 w-4 shrink-0 mt-0.5 ${activeColor.text}`} />
                    <p className="text-[11px] text-slate-300 leading-relaxed font-sans">{reason}</p>
                  </div>
                ))}
              </div>

              {/* Preventative trigger action checklist */}
              <div className="pt-2">
                <div className="bg-emerald-500/10 border border-emerald-500/20 p-3 rounded-xl flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                    <div>
                      <p className="text-[11px] font-bold text-white uppercase tracking-wider">Active Patrol Scheduled</p>
                      <p className="text-[10px] text-emerald-300 mt-0.5">Municipal dispatch alerted for scheduled preventative sprinkler rounds.</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Recharts Trend Charts widget */}
          <div className="bg-slate-900/30 border border-slate-800/60 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <TrendingUp className="h-5 w-5 text-emerald-400" />
                <h3 className="font-sans font-bold text-sm text-slate-200 uppercase tracking-wider">Pollution & Incident Trend Projections</h3>
              </div>
              <div className="flex items-center bg-slate-950 p-0.5 rounded-lg border border-slate-800">
                <button
                  onClick={() => setTimePeriod('24h')}
                  className={`px-2.5 py-1 text-[10px] font-mono rounded font-bold transition-all ${
                    timePeriod === '24h'
                      ? 'bg-slate-800 text-white'
                      : 'text-slate-500 hover:text-slate-300'
                  }`}
                >
                  24H FORECAST
                </button>
              </div>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={trends}
                  margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="colorPm" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.25}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorPred" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.25}/>
                      <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="#1e293b" strokeDasharray="3 3" vertical={false} />
                  <XAxis 
                    dataKey="time" 
                    stroke="#475569" 
                    fontSize={10}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis 
                    stroke="#475569" 
                    fontSize={10}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      borderColor: '#334155',
                      borderRadius: '12px',
                      fontSize: '11px',
                      fontFamily: 'monospace'
                    }}
                  />
                  <Legend 
                    verticalAlign="top" 
                    height={36} 
                    iconSize={8}
                    wrapperStyle={{ fontSize: '10px', fontFamily: 'monospace' }}
                  />
                  <Area 
                    name="Particulate Level (PM2.5)" 
                    type="monotone" 
                    dataKey="pm25" 
                    stroke="#10b981" 
                    fillOpacity={1} 
                    fill="url(#colorPm)" 
                    strokeWidth={2}
                  />
                  <Area 
                    name="Predicted Incidents (Forecast)" 
                    type="monotone" 
                    dataKey="predictedIncidents" 
                    stroke="#8b5cf6" 
                    fillOpacity={1} 
                    fill="url(#colorPred)" 
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

        </div>
      </div>

      {/* Hotspot Prediction Table */}
      <div className="bg-slate-900/30 border border-slate-800/60 rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Layers className="h-5 w-5 text-emerald-400" />
            <h3 className="font-sans font-bold text-sm text-slate-200 uppercase tracking-wider">Detailed Municipal Risk Ledger</h3>
          </div>
        </div>

        <div className="overflow-x-auto border border-slate-800 rounded-xl bg-slate-950/20">
          <table className="w-full text-left text-xs font-sans text-slate-300 divide-y divide-slate-800">
            <thead className="bg-slate-900/50 font-mono text-[10px] text-slate-400 uppercase tracking-wider">
              <tr>
                <th className="px-5 py-3">Location & Geohash</th>
                <th className="px-5 py-3">Predicted Category</th>
                <th className="px-5 py-3 text-center">Prediction Score</th>
                <th className="px-5 py-3">Risk Severity</th>
                <th className="px-5 py-3 text-right">Municipal Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-medium">
              {hotspots.map((hotspot) => {
                const rColor = getRiskColor(hotspot.riskStatus);
                return (
                  <tr 
                    key={hotspot.id}
                    onClick={() => setSelectedHotspot(hotspot)}
                    className="hover:bg-slate-900/20 transition-all cursor-pointer"
                  >
                    <td className="px-5 py-3.5 space-y-0.5">
                      <p className="text-white text-xs font-bold">{hotspot.locationName}</p>
                      <p className="text-[10px] font-mono text-slate-500 uppercase">Geohash: {hotspot.geohash}</p>
                    </td>
                    <td className="px-5 py-3.5 text-slate-300 font-mono text-xs">
                      {getCategoryLabel(hotspot.predictedCategory)}
                    </td>
                    <td className="px-5 py-3.5 text-center font-mono font-bold text-emerald-400">
                      {(hotspot.predictionScore * 100).toFixed(0)}%
                    </td>
                    <td className="px-5 py-3.5">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-mono uppercase tracking-wide border ${rColor.badge}`}>
                        <span className={`h-1.5 w-1.5 rounded-full mr-1.5 ${rColor.dot}`} />
                        {hotspot.riskStatus}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          setCurrentTab('map');
                        }}
                        className="px-2.5 py-1 bg-slate-900 hover:bg-emerald-500 hover:text-slate-950 border border-slate-800 rounded text-[10px] font-mono transition-colors font-bold"
                      >
                        Inspect Map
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
  );
}
