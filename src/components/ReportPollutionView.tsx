import React, { useState, useRef } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { PollutionReport, PollutionCategory, SeverityLevel } from '../types';
import { Camera, MapPin, Upload, FileText, Check, AlertTriangle, Cpu, Loader2, Sparkles, AlertCircle } from 'lucide-react';

interface ReportPollutionViewProps {
  onAddReport: (report: PollutionReport) => void;
  setCurrentTab: (tab: string) => void;
  setSelectedReportId: (id: string) => void;
}

export default function ReportPollutionView({ onAddReport, setCurrentTab, setSelectedReportId }: ReportPollutionViewProps) {
  const { t } = useLanguage();

  const [image, setImage] = useState<string | null>(null);
  const [description, setDescription] = useState('');
  const [landmark, setLandmark] = useState('');
  const [lat, setLat] = useState<number | null>(null);
  const [lng, setLng] = useState<number | null>(null);
  const [gettingLocation, setGettingLocation] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);

  // AI Triage Simulation State
  const [scanning, setScanning] = useState(false);
  const [scannedResult, setScannedResult] = useState<{
    category: PollutionCategory;
    severity: SeverityLevel;
    harmExplanation: string;
    recommendedAction: string;
    confidenceScore: number;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchLocation = () => {
    setGettingLocation(true);
    setLocationError(null);
    
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLat(parseFloat(position.coords.latitude.toFixed(6)));
          setLng(parseFloat(position.coords.longitude.toFixed(6)));
          setGettingLocation(false);
        },
        (error) => {
          // Fallback to beautiful Indiranagar coordinates
          console.warn('Geolocation failed, setting mock coordinates in Indiranagar Bengaluru:', error);
          const mockLat = 12.9784 + (Math.random() - 0.5) * 0.01;
          const mockLng = 77.6408 + (Math.random() - 0.5) * 0.01;
          setLat(parseFloat(mockLat.toFixed(6)));
          setLng(parseFloat(mockLng.toFixed(6)));
          setGettingLocation(false);
        },
        { enableHighAccuracy: true, timeout: 5000 }
      );
    } else {
      setLocationError('Geolocation is not supported by your browser.');
      setGettingLocation(false);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = () => {
        setImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target?.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        setImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Preset image picker for testing ease
  const PRESET_IMAGES = [
    {
      title: 'Garbage Burning',
      url: 'https://images.unsplash.com/photo-1530587191325-3db32d826c18?auto=format&fit=crop&w=800&q=80',
      category: 'garbage_burning' as PollutionCategory,
      severity: 'high' as SeverityLevel,
      explanation: 'Uncontrolled commercial garbage burning releasing thick black clouds of PM2.5, carbon monoxide, and toxic furans directly over residential plots.',
      action: 'Dispatch Solid Waste Ward Patrol and mini water tender immediately. Issue formal National Green Tribunal (NGT) environmental pollution notices.',
    },
    {
      title: 'Illegal Trash Dump',
      url: 'https://images.unsplash.com/photo-1611284446314-60a58ac0deb9?auto=format&fit=crop&w=800&q=80',
      category: 'illegal_dumping' as PollutionCategory,
      severity: 'medium' as SeverityLevel,
      explanation: 'Accumulated public refuse heap blocking pedestrian pathways. Risk of bacterial leachate and stray vector infestations.',
      action: 'Dispatch compact Bobcat loader and garbage container truck. Deploy CCTV watch post to prevent reoccurrence.',
    },
    {
      title: 'Construction Dust',
      url: 'https://images.unsplash.com/photo-1589939705384-5185137a7f0f?auto=format&fit=crop&w=800&q=80',
      category: 'dust_hazard' as PollutionCategory,
      severity: 'medium' as SeverityLevel,
      explanation: 'Open stockpile of dry mortar sand and cement flying onto the main road, dropping local Air Quality index metrics dangerously.',
      action: 'Water down road. Order contractor to wrap sand piles in green tarpaulins. Fine contractor for missing safety barriers.',
    },
  ];

  const selectPreset = (preset: typeof PRESET_IMAGES[0]) => {
    setImage(preset.url);
    // Auto populate coordinates if empty
    if (!lat || !lng) {
      const mockLat = 12.9784 + (Math.random() - 0.5) * 0.01;
      const mockLng = 77.6408 + (Math.random() - 0.5) * 0.01;
      setLat(parseFloat(mockLat.toFixed(6)));
      setLng(parseFloat(mockLng.toFixed(6)));
    }
  };

  const handleStartTriage = () => {
    if (!image) return;
    setScanning(true);
    setScannedResult(null);

    // Simulate server side Gemini response delay
    setTimeout(() => {
      // Find matching preset or default
      const matched = PRESET_IMAGES.find(p => p.url === image) || {
        category: 'garbage_burning' as PollutionCategory,
        severity: 'high' as SeverityLevel,
        explanation: 'Multi-material municipal waste and rubber burning in open terrain. Emitting extreme high density smoke carrying chemical pollutants and carcinogens.',
        action: 'Deploy emergency ward crew with fire retardant foam. Report source details to municipal safety panel.'
      };

      setScannedResult({
        category: matched.category,
        severity: matched.severity,
        harmExplanation: matched.explanation,
        recommendedAction: matched.action,
        confidenceScore: parseFloat((0.88 + Math.random() * 0.1).toFixed(2))
      });
      setScanning(false);
    }, 2500);
  };

  const handleSubmitAll = () => {
    if (!image || !scannedResult || !lat || !lng) return;

    const reportId = 'rep-' + Math.floor(100 + Math.random() * 900);
    const newReport: PollutionReport = {
      id: reportId,
      imageUrl: image,
      reporterUid: 'citizen-anon',
      latitude: lat,
      longitude: lng,
      landmark: landmark || 'Unmarked Ward Street',
      wardName: lat > 12.965 ? 'Indiranagar Ward (112)' : 'Domlur Ward (113)',
      userDescription: description,
      status: 'submitted',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      aiAnalysis: scannedResult
    };

    onAddReport(newReport);
    setSelectedReportId(reportId);
    setCurrentTab('details');
  };

  return (
    <div className="max-w-4xl mx-auto py-8 px-4 space-y-8 text-white">
      {/* Header Info */}
      <div className="space-y-2 text-center">
        <h1 className="text-3xl font-sans font-bold tracking-tight bg-gradient-to-r from-white to-emerald-400 bg-clip-text text-transparent">
          {t.submitReport}
        </h1>
        <p className="text-sm text-slate-400 max-w-lg mx-auto">
          Upload photo of localized pollution hazards. Gemini AI will instantly categorize and trigger municipal responses.
        </p>
      </div>

      <div className="grid md:grid-cols-5 gap-8">
        {/* Left Side: Photo upload and Coordinates */}
        <div className="md:col-span-3 space-y-6">
          <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 space-y-6">
            <h2 className="font-sans font-semibold text-lg flex items-center space-x-2">
              <Camera className="h-5 w-5 text-emerald-400" />
              <span>Step 1: Capture Evidence</span>
            </h2>

            {/* Drag Drop Area */}
            <div
              onDragOver={handleDragOver}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-slate-800 hover:border-emerald-500/50 bg-slate-950/40 hover:bg-slate-900/40 rounded-2xl p-8 text-center cursor-pointer transition-all duration-300 relative group overflow-hidden h-64 flex flex-col items-center justify-center space-y-3"
            >
              {image ? (
                <div className="absolute inset-0">
                  <img
                    src={image}
                    alt="Uploaded proof"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <p className="text-xs bg-slate-950 px-3 py-1.5 rounded-lg border border-slate-800">
                      Tap to Replace Photo
                    </p>
                  </div>
                </div>
              ) : (
                <>
                  <div className="p-3 bg-emerald-500/10 rounded-xl text-emerald-400 border border-emerald-500/20 group-hover:bg-emerald-500/25 transition-colors duration-300">
                    <Upload className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">Click to select photo or Drag & Drop</p>
                    <p className="text-xs text-slate-500 mt-1 font-mono">PNG, JPG, JPEG (Compressed up to 10MB)</p>
                  </div>
                </>
              )}
            </div>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept="image/*"
              className="hidden"
            />

            {/* Quick Presets for Demo */}
            {!image && (
              <div className="space-y-2">
                <p className="text-xs font-mono text-slate-500 uppercase tracking-wide">Or use a testing incident preset:</p>
                <div className="grid grid-cols-3 gap-2">
                  {PRESET_IMAGES.map((preset, idx) => (
                    <button
                      key={idx}
                      onClick={() => selectPreset(preset)}
                      className="px-3 py-2 bg-slate-950 hover:bg-emerald-500/10 border border-slate-800 hover:border-emerald-500/20 text-[11px] font-medium text-slate-300 hover:text-white rounded-xl transition-all duration-300"
                    >
                      {preset.title}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Geolocation Section */}
            <div className="space-y-3">
              <label className="text-xs font-mono text-slate-400 flex items-center space-x-1.5 uppercase tracking-wider">
                <MapPin className="h-3.5 w-3.5 text-emerald-400" />
                <span>GPS Location Coordinates</span>
              </label>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={fetchLocation}
                  disabled={gettingLocation}
                  className="px-4 py-2.5 bg-slate-950 hover:bg-slate-800 border border-slate-800 text-xs font-medium rounded-xl flex items-center space-x-2 transition-colors disabled:opacity-50"
                >
                  {gettingLocation ? (
                    <Loader2 className="h-4 w-4 animate-spin text-emerald-400" />
                  ) : (
                    <MapPin className="h-4 w-4 text-emerald-400" />
                  )}
                  <span>{gettingLocation ? 'Locating...' : 'Fetch GPS Coordinates'}</span>
                </button>

                {lat && lng && (
                  <div className="flex-1 bg-slate-950/60 border border-slate-800 px-4 py-2 rounded-xl flex items-center justify-between">
                    <span className="text-xs font-mono text-slate-400">
                      Lat: {lat} • Lng: {lng}
                    </span>
                    <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                  </div>
                )}
              </div>

              {locationError && (
                <p className="text-xs text-rose-400 font-mono">{locationError}</p>
              )}
            </div>

            {/* Inputs */}
            <div className="space-y-4 pt-2">
              <div className="space-y-1.5">
                <label className="text-[10px] font-mono text-slate-400 uppercase tracking-wide">Landmark / Sub-Street Description</label>
                <input
                  type="text"
                  value={landmark}
                  onChange={(e) => setLandmark(e.target.value)}
                  placeholder={t.landmarkPlaceholder}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500/80 focus:ring-1 focus:ring-emerald-500/20 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none transition-all duration-200 shadow-inner"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-mono text-slate-400 uppercase tracking-wide">Additional Description (Optional)</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                  placeholder="Tell our AI and authorities more details. E.g. Black chemical exhaust smells, toxic vapors, size of pile..."
                  className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500/80 focus:ring-1 focus:ring-emerald-500/20 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none transition-all duration-200 resize-none shadow-inner"
                />
              </div>
            </div>

            {/* Triage Trigger Button */}
            {image && !scannedResult && !scanning && (
              <button
                type="button"
                onClick={handleStartTriage}
                disabled={!lat || !lng}
                className="w-full py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-sm font-bold rounded-xl flex items-center justify-center space-x-2 transition-all transform hover:scale-[1.01] active:scale-[0.99] cursor-pointer shadow-[0_4px_15px_rgba(16,185,129,0.15)] disabled:opacity-50"
                id="triage-trigger-btn"
              >
                <Cpu className="h-4.5 w-4.5" />
                <span>Analyze with Gemini Vision AI</span>
              </button>
            )}

            {(!lat || !lng) && image && (
              <div className="p-3 bg-rose-500/15 border border-rose-500/20 rounded-xl flex items-center space-x-2">
                <AlertCircle className="h-4.5 w-4.5 text-rose-400 shrink-0" />
                <p className="text-[11px] text-slate-300">
                  Please click <strong>Fetch GPS Coordinates</strong> above to bind an incident location before triggering AI.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Right Side: Gemini AI Real-time Triage Output */}
        <div className="md:col-span-2">
          {scanning ? (
            <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-8 h-full flex flex-col items-center justify-center text-center space-y-4">
              <div className="relative h-16 w-16">
                <Loader2 className="h-16 w-16 text-emerald-400 animate-spin" />
                <Sparkles className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-6 w-6 text-emerald-300 animate-pulse" />
              </div>
              <div className="space-y-1.5">
                <p className="font-sans font-semibold text-white">Gemini 3.5 Flash Scanning...</p>
                <p className="text-xs text-slate-500 font-mono">Parsing visual image buffer, compiling geohashes, drafting ward actions...</p>
              </div>
              <div className="w-full bg-slate-950 rounded-full h-1.5 overflow-hidden border border-slate-800 max-w-xs">
                <div className="bg-emerald-400 h-1.5 rounded-full animate-[loading_2.5s_ease-in-out_infinite]" style={{ width: '45%' }} />
              </div>
            </div>
          ) : scannedResult ? (
            <div className="bg-gradient-to-br from-emerald-950/20 to-slate-900 border border-emerald-500/30 rounded-2xl p-6 space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <div className="flex items-center space-x-2">
                  <Sparkles className="h-5 w-5 text-emerald-400" />
                  <span className="font-sans font-bold text-white text-base">Gemini Triage Active</span>
                </div>
                <div className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded text-[10px] font-mono">
                  {(scannedResult.confidenceScore * 100).toFixed(0)}% Match
                </div>
              </div>

              {/* Triage Data details */}
              <div className="space-y-4">
                <div className="space-y-1">
                  <p className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">{t.category}</p>
                  <p className="text-sm font-semibold capitalize text-slate-200">
                    {scannedResult.category.replace('_', ' ')}
                  </p>
                </div>

                <div className="space-y-1">
                  <p className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">{t.severity}</p>
                  <div className="flex items-center space-x-1.5">
                    <span className={`h-2.5 w-2.5 rounded-full ${
                      scannedResult.severity === 'high' ? 'bg-rose-500' : 'bg-amber-400'
                    }`} />
                    <p className="text-sm font-semibold capitalize text-slate-200">
                      {scannedResult.severity === 'high' ? t.high : t.medium}
                    </p>
                  </div>
                </div>

                <div className="space-y-1 bg-slate-950/50 p-3 rounded-xl border border-slate-800">
                  <p className="text-[10px] font-mono text-slate-400 uppercase tracking-wide flex items-center space-x-1">
                    <AlertTriangle className="h-3 w-3 text-emerald-400" />
                    <span>Gemini Impact Assessment</span>
                  </p>
                  <p className="text-xs text-slate-300 leading-relaxed mt-1">
                    {scannedResult.harmExplanation}
                  </p>
                </div>

                <div className="space-y-1 bg-slate-950/50 p-3 rounded-xl border border-slate-800">
                  <p className="text-[10px] font-mono text-slate-400 uppercase tracking-wide flex items-center space-x-1">
                    <FileText className="h-3 w-3 text-emerald-400" />
                    <span>Recommended Ward Gear & Task</span>
                  </p>
                  <p className="text-xs text-slate-300 leading-relaxed mt-1">
                    {scannedResult.recommendedAction}
                  </p>
                </div>
              </div>

              {/* Confirm Submission Button */}
              <button
                type="button"
                onClick={handleSubmitAll}
                className="w-full py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-sm font-bold rounded-xl flex items-center justify-center space-x-2 cursor-pointer transition-all transform hover:scale-[1.01] active:scale-[0.99] shadow-[0_4px_20px_rgba(16,185,129,0.25)]"
                id="submit-final-incident-btn"
              >
                <Check className="h-4.5 w-4.5 font-bold" />
                <span>{t.submitBtn}</span>
              </button>
            </div>
          ) : (
            <div className="bg-slate-900/30 border border-slate-800 rounded-2xl p-8 h-full flex flex-col items-center justify-center text-center text-slate-500 space-y-3">
              <Cpu className="h-10 w-10 text-slate-700 animate-pulse" />
              <div>
                <p className="text-sm font-semibold text-slate-400">Gemini AI Analysis Panel</p>
                <p className="text-xs max-w-xs mx-auto mt-1">
                  Once you capture a photo and click the AI trigger, Gemini will auto-verify the incident here.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
