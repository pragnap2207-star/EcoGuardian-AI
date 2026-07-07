import React from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { Shield, Sparkles, Map, Database, Award, Cpu, Server, CheckCircle2 } from 'lucide-react';

export default function AboutView() {
  const { t } = useLanguage();

  const advantages = [
    {
      title: 'Multimodal Gemini Visual Triage',
      desc: 'Instead of relying on tedious citizen forms, our system processes raw imagery using Gemini 3.5 Flash in under 3 seconds—auto-detecting the hazard, rating severity, and drafting municipal orders.',
      icon: Cpu,
      color: 'text-emerald-400',
    },
    {
      title: '24-Hour Predictive Analytics',
      desc: 'EcoGuardian AI analyzes spatial geohash acceleration rates over rolling 48-hour periods to identify emerging hotspots, enabling proactively scheduled sanitation patrols.',
      icon: Sparkles,
      color: 'text-blue-400',
    },
    {
      title: 'GIS Command Center Map',
      desc: 'Our administrative interface translates reports onto Google Maps Platform using customized Markers, and provides a Density Heatmap overlay highlighting persistent waste sites.',
      icon: Map,
      color: 'text-amber-400',
    },
    {
      title: 'Enterprise Scalable Schema',
      desc: 'Powered by highly optimized Firestore models and Cloud Run, the system partitionally geohashes locations to prevent O(N) database scans, scaling easily across state-level municipalities.',
      icon: Database,
      color: 'text-purple-400',
    }
  ];

  const architecturalSteps = [
    { stage: '1. Citizen Input', title: 'PWA Mobile Upload', detail: 'Residents capture photos; HTML5 retrieves high-accuracy GPS coordinates.' },
    { stage: '2. Backend API', title: 'Express / Cloud Run', detail: 'Node.js server receives file buffers, securing the API Key safely on Google Cloud.' },
    { stage: '3. AI Engine', title: 'Gemini 3.5 Flash', detail: 'The visual model parses the image, returning strict JSON-structured triage assessments.' },
    { stage: '4. Persistent Store', title: 'Cloud Firestore', detail: 'Saves reports dynamically under secure, granular read-write access rules.' },
    { stage: '5. Officers Portal', title: 'Proactive Response', detail: 'Predictive overlays alert ward crews to resolve events before health is threatened.' },
  ];

  return (
    <div className="max-w-4xl mx-auto py-8 px-4 space-y-12 text-white">
      {/* Intro */}
      <div className="space-y-4 text-center">
        <div className="inline-flex items-center space-x-1.5 px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-full text-xs font-mono text-emerald-400 uppercase">
          <Award className="h-4 w-4" />
          <span>Hackathon Submission Guide</span>
        </div>
        <h1 className="text-4xl font-sans font-bold tracking-tight bg-gradient-to-r from-white to-emerald-400 bg-clip-text text-transparent">
          About EcoGuardian AI
        </h1>
        <p className="text-sm text-slate-400 max-w-2xl mx-auto leading-relaxed">
          Developing next-generation AI infrastructure to bridge the gap between static regional AQI sensors and localized urban environmental violations.
        </p>
      </div>

      {/* The Problem & The Solution Card */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-2xl space-y-3">
          <p className="text-xs font-mono text-rose-400 uppercase tracking-wider font-bold">The Municipal Challenge</p>
          <h2 className="text-lg font-sans font-bold">Static AQI Blindspots</h2>
          <p className="text-xs text-slate-400 leading-relaxed">
            Existing environmental monitors are bulky, static, and spaced kilometers apart. They register general city-wide AQI levels but completely miss acute, localized pollution events like illegal tire burning, wet-waste dump accumulation, and dry-cement dust clouds. Municipalities lack the manpower to monitor every neighborhood corner in real time, causing significant public health risks.
          </p>
        </div>

        <div className="bg-gradient-to-br from-emerald-950/10 to-slate-900/40 border border-emerald-500/20 p-6 rounded-2xl space-y-3">
          <p className="text-xs font-mono text-emerald-400 uppercase tracking-wider font-bold">Our Solution</p>
          <h2 className="text-lg font-sans font-bold text-emerald-300">Decentralized AI Guardians</h2>
          <p className="text-xs text-slate-400 leading-relaxed">
            EcoGuardian AI turns every resident into an environmental sentinel. By snapping a photo of local pollution, our Gemini 3.5 Flash model instantly verifies the violation. It creates an actionable ward ticket complete with suggested protective gears, immediately placing the coordinates onto our GIS command map so dispatch teams can sanitize the area.
          </p>
        </div>
      </div>

      {/* Advantages list */}
      <div className="space-y-6">
        <div className="text-center">
          <h2 className="text-xl font-sans font-bold">Why EcoGuardian AI Can Win This Hackathon</h2>
          <p className="text-xs text-slate-500">Key innovative pillars establishing our solution as a premier, deployable software asset.</p>
        </div>

        <div className="grid sm:grid-cols-2 gap-6">
          {advantages.map((adv, idx) => (
            <div key={idx} className="bg-slate-900/60 border border-slate-800 p-5 rounded-xl flex space-x-4 hover:border-slate-700 transition-colors">
              <div className="p-2 w-fit h-fit bg-slate-950 border border-slate-800 rounded-lg">
                <adv.icon className={`h-5 w-5 ${adv.color}`} />
              </div>
              <div className="space-y-1.5 flex-1">
                <h3 className="font-sans font-semibold text-sm text-white">{adv.title}</h3>
                <p className="text-xs text-slate-400 leading-normal">{adv.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Architecture Flow visualization */}
      <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 space-y-6">
        <div>
          <h2 className="text-lg font-sans font-bold flex items-center space-x-2">
            <Server className="h-5 w-5 text-emerald-400" />
            <span>Platform Data Flow Architecture</span>
          </h2>
          <p className="text-xs text-slate-400">Zero-trust, client-to-backend request lifecycle modeled on our Google Cloud blueprint.</p>
        </div>

        {/* Custom diagram layout */}
        <div className="grid grid-cols-1 sm:grid-cols-5 gap-3 pt-3">
          {architecturalSteps.map((step, idx) => (
            <div key={idx} className="bg-slate-950 p-4 rounded-xl border border-slate-850/80 text-center relative flex flex-col justify-between space-y-2">
              <span className="text-[9px] font-mono text-emerald-400 uppercase font-bold bg-emerald-500/5 px-2 py-0.5 rounded-full w-fit mx-auto border border-emerald-500/10">
                {step.stage}
              </span>
              <div className="space-y-1">
                <h4 className="text-xs font-bold text-white font-sans">{step.title}</h4>
                <p className="text-[10px] text-slate-500 leading-relaxed">{step.detail}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Team Nocturne AI Section */}
      <div className="border-t border-slate-800/60 pt-8 flex flex-col md:flex-row gap-6 items-center justify-between">
        <div className="space-y-1.5 text-center md:text-left">
          <p className="text-xs font-mono text-slate-500 uppercase tracking-wide">Developed by Team</p>
          <h3 className="text-lg font-sans font-bold text-white">Nocturne AI</h3>
          <p className="text-xs text-slate-400 max-w-sm">
            A cohesive engineering group dedicated to deploying high-impact, server-side AI solutions for civic good.
          </p>
        </div>

        <div className="flex gap-4">
          <div className="bg-slate-950 border border-slate-850 px-4 py-2.5 rounded-xl text-center">
            <p className="text-xs font-bold text-emerald-400 font-mono">100%</p>
            <p className="text-[9px] text-slate-500 font-mono uppercase tracking-widest mt-0.5">Google Cloud Run Ready</p>
          </div>
          <div className="bg-slate-950 border border-slate-850 px-4 py-2.5 rounded-xl text-center">
            <p className="text-xs font-bold text-emerald-400 font-mono">TypeScript</p>
            <p className="text-[9px] text-slate-500 font-mono uppercase tracking-widest mt-0.5">Strict Type Safety</p>
          </div>
        </div>
      </div>
    </div>
  );
}
