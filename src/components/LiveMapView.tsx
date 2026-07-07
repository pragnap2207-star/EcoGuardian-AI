import React, { useState, useEffect } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { PollutionReport, PollutionCategory, SeverityLevel } from '../types';
import { Map as MapIcon, Eye, AlertTriangle, Sparkles, MapPin, Search, RotateCcw, Layers } from 'lucide-react';
import { APIProvider, Map, AdvancedMarker, InfoWindow, Pin, useAdvancedMarkerRef, useMap } from '@vis.gl/react-google-maps';

// Read Google Maps API Key from Environment
const API_KEY =
  process.env.GOOGLE_MAPS_PLATFORM_KEY ||
  (import.meta as any).env?.VITE_GOOGLE_MAPS_PLATFORM_KEY ||
  (globalThis as any).GOOGLE_MAPS_PLATFORM_KEY ||
  '';
const hasValidKey = Boolean(API_KEY) && API_KEY !== 'YOUR_API_KEY';

interface LiveMapViewProps {
  reports: PollutionReport[];
  setCurrentTab: (tab: string) => void;
  setSelectedReportId: (id: string) => void;
}

// Sub-component to programmatically pan/center the Google Map
function MapCenterController({ center }: { center: google.maps.LatLngLiteral }) {
  const map = useMap();
  useEffect(() => {
    if (map && center) {
      map.panTo(center);
    }
  }, [map, center]);
  return null;
}

// Interactive Advanced Marker wrapper with detailed popups
interface MarkerWithInfoWindowProps {
  key?: string;
  report: PollutionReport;
  onSelect: (report: PollutionReport | null) => void;
  isSelected: boolean;
}

function MarkerWithInfoWindow({ report, onSelect, isSelected }: MarkerWithInfoWindowProps) {
  const [markerRef, marker] = useAdvancedMarkerRef();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(isSelected);
  }, [isSelected]);

  const isResolved = report.status === 'resolved';

  // Determine marker pin color themes based on severity requirement:
  // Red = High, Orange = Medium, Green = Low
  let pinBgColor = '#22c55e'; // Green for Low
  let pinBorderColor = '#15803d';
  let pinGlyphColor = '#ffffff';

  if (report.aiAnalysis.severity === 'high') {
    pinBgColor = '#ef4444'; // Red for High
    pinBorderColor = '#b91c1c';
  } else if (report.aiAnalysis.severity === 'medium') {
    pinBgColor = '#f97316'; // Orange for Medium
    pinBorderColor = '#c2410c';
  }

  const handleMarkerClick = () => {
    onSelect(isSelected ? null : report);
    setOpen(!open);
  };

  const tooltipTitle = `Category: ${report.aiAnalysis.category.replace('_', ' ')}
Severity: ${report.aiAnalysis.severity.toUpperCase()}
Reported: ${new Date(report.createdAt).toLocaleString()}
Location: ${report.landmark}
AI Confidence: ${(report.aiAnalysis.confidenceScore * 100).toFixed(0)}%
Status: ${report.status.toUpperCase()}`;

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={{ lat: report.latitude, lng: report.longitude }}
        onClick={handleMarkerClick}
        title={tooltipTitle}
      >
        <Pin background={pinBgColor} borderColor={pinBorderColor} glyphColor={pinGlyphColor} scale={1.15} />
      </AdvancedMarker>

      {open && (
        <InfoWindow
          anchor={marker}
          onCloseClick={() => {
            setOpen(false);
            onSelect(null);
          }}
        >
          <div className="p-1 max-w-[280px] text-slate-900 font-sans space-y-3 text-left">
            {/* Uploaded Image */}
            <div className="h-28 w-full rounded-lg overflow-hidden bg-slate-100 relative shadow-sm border border-slate-100">
              <img
                src={report.imageUrl}
                alt={report.aiAnalysis.category}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <span className={`absolute top-2 right-2 px-2 py-0.5 rounded text-[9px] font-bold font-mono capitalize shadow-sm ${
                isResolved
                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                  : report.aiAnalysis.severity === 'high'
                  ? 'bg-rose-100 text-rose-700 border border-rose-200'
                  : report.aiAnalysis.severity === 'medium'
                  ? 'bg-amber-100 text-amber-700 border border-amber-200'
                  : 'bg-blue-100 text-blue-700 border border-blue-200'
              }`}>
                {isResolved ? 'Resolved' : `${report.aiAnalysis.severity} Severity`}
              </span>
            </div>

            {/* Title / Category */}
            <div className="space-y-0.5">
              <span className="text-[10px] font-mono text-emerald-600 font-bold uppercase tracking-wider block">
                {report.aiAnalysis.category.replace('_', ' ')}
              </span>
              <h4 className="font-bold text-sm text-slate-800 line-clamp-1">{report.landmark}</h4>
            </div>

            {/* Professional Grid: Status and Coordinates */}
            <div className="grid grid-cols-2 gap-2 bg-slate-50 p-2 rounded-lg border border-slate-100 text-[11px]">
              <div>
                <span className="text-slate-400 block font-mono text-[9px] uppercase">Status</span>
                <span className="font-semibold text-slate-700 capitalize">{report.status}</span>
              </div>
              <div>
                <span className="text-slate-400 block font-mono text-[9px] uppercase">Coordinates</span>
                <span className="font-mono text-[10px] text-slate-700 font-bold">{report.latitude.toFixed(6)}, {report.longitude.toFixed(6)}</span>
              </div>
            </div>

            {/* Description */}
            <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
              {report.userDescription || 'No description provided.'}
            </p>

            {/* Timestamp */}
            <p className="text-[9px] text-slate-400 font-mono">
              Reported: {new Date(report.createdAt).toLocaleString()}
            </p>

            {/* AI Analysis Box */}
            <div className="bg-emerald-50/75 border border-emerald-100 p-2.5 rounded-lg space-y-1">
              <div className="flex items-center justify-between text-[10px] text-emerald-800 font-mono font-bold">
                <span className="flex items-center space-x-1">
                  <Sparkles className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                  <span>Gemini AI Safety Advice</span>
                </span>
                <span>{(report.aiAnalysis.confidenceScore * 100).toFixed(0)}% Conf.</span>
              </div>
              <p className="text-[11px] text-emerald-950 leading-snug line-clamp-3 font-sans">
                {report.aiAnalysis.harmExplanation}
              </p>
              <div className="pt-1 border-t border-emerald-100/50 text-[10px] text-emerald-900 leading-normal">
                <strong className="block text-[9px] text-emerald-700 uppercase font-bold">Recommended Action:</strong>
                <span className="line-clamp-2 font-sans text-[11px]">{report.aiAnalysis.recommendedAction}</span>
              </div>
            </div>
          </div>
        </InfoWindow>
      )}
    </>
  );
}

// Custom Heatmap Layer using the Google Maps Visualization library
interface HeatmapLayerProps {
  reports: PollutionReport[];
}

function HeatmapLayer({ reports }: HeatmapLayerProps) {
  const map = useMap();

  useEffect(() => {
    if (!map) return;

    const g = (window as any).google;
    if (!g || !g.maps || !g.maps.visualization) {
      console.warn("Google Maps Visualization library is not loaded. Make sure 'libraries={[\"visualization\"]}' is on APIProvider.");
      return;
    }

    // Map reports into weighted locations for high-density rendering
    const heatmapPoints = reports.map((report) => {
      let weight = 1;
      if (report.aiAnalysis.severity === 'high') {
        weight = 3;
      } else if (report.aiAnalysis.severity === 'medium') {
        weight = 2;
      }
      return {
        location: new g.maps.LatLng(report.latitude, report.longitude),
        weight: weight,
      };
    });

    const heatmap = new g.maps.visualization.HeatmapLayer({
      data: heatmapPoints,
      map: map,
      radius: 35,
      gradient: [
        'rgba(59, 130, 246, 0)',       // Transparent base
        'rgba(59, 130, 246, 0.8)',     // Blue = Low density
        'rgba(234, 179, 8, 0.9)',      // Yellow = Medium density
        'rgba(239, 68, 68, 1.0)',      // Red = High density
      ],
    });

    return () => {
      heatmap.setMap(null);
    };
  }, [map, reports]);

  return null;
}

export default function LiveMapView({ reports, setCurrentTab, setSelectedReportId }: LiveMapViewProps) {
  const { t } = useLanguage();

  // Active filters states
  const [severityFilter, setSeverityFilter] = useState<SeverityLevel | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<PollutionCategory | null>(null);
  
  // Center map on Bengaluru, Karnataka, India
  const BENGALURU_CENTER = { lat: 12.9716, lng: 77.5946 };
  const [mapCenter, setMapCenter] = useState<google.maps.LatLngLiteral>(BENGALURU_CENTER);
  const [zoom, setZoom] = useState<number>(12);
  const [mapType, setMapType] = useState<'roadmap' | 'satellite'>('roadmap');
  const [userLocation, setUserLocation] = useState<google.maps.LatLngLiteral | null>(null);
  const [selectedPin, setSelectedPin] = useState<PollutionReport | null>(null);
  const [showMarkers, setShowMarkers] = useState<boolean>(true);
  const [showHeatmap, setShowHeatmap] = useState<boolean>(true);

  // Auto-center on user's current GPS location on mount
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const loc = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          };
          setUserLocation(loc);
          setMapCenter(loc);
          setZoom(14);
        },
        (error) => {
          console.warn('Geolocation denied or failed. Fallback to Bengaluru city center.', error);
        },
        { enableHighAccuracy: true, timeout: 6000 }
      );
    }
  }, []);

  // Filter logic for reports
  const filteredReports = reports.filter((report) => {
    const matchesSeverity = !severityFilter || report.aiAnalysis.severity === severityFilter;
    const matchesCategory = !categoryFilter || report.aiAnalysis.category === categoryFilter;
    return matchesSeverity && matchesCategory;
  });

  const handleInspectReport = (id: string) => {
    setSelectedReportId(id);
    setCurrentTab('details');
  };

  const handleRecenter = () => {
    if (userLocation) {
      setMapCenter(userLocation);
      setZoom(14);
    } else {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const loc = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          };
          setUserLocation(loc);
          setMapCenter(loc);
          setZoom(14);
        },
        (error) => {
          // Fallback to Bengaluru
          setMapCenter(BENGALURU_CENTER);
          setZoom(12);
        }
      );
    }
  };

  const handleZoomIn = () => setZoom((prev) => Math.min(prev + 1, 21));
  const handleZoomOut = () => setZoom((prev) => Math.max(prev - 1, 1));

  // Safe fallback splash screen for key configuration
  if (!hasValidKey) {
    return (
      <div className="flex items-center justify-center min-h-[500px] text-white p-6 bg-slate-950 border border-slate-800 rounded-2xl my-6">
        <div className="text-center max-w-lg space-y-4">
          <div className="mx-auto w-12 h-12 bg-rose-500/15 border border-rose-500/20 text-rose-400 rounded-xl flex items-center justify-center">
            <AlertTriangle className="h-6 w-6" />
          </div>
          <h2 className="text-2xl font-bold font-sans text-slate-100">Google Maps Platform API Key Required</h2>
          <p className="text-slate-400 text-sm">
            Please register your Google Maps Javascript credentials to unlock the real-time GIS layers and interactive community hazard pins.
          </p>
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 text-left space-y-2">
            <p className="text-xs font-semibold text-emerald-400 font-mono">To setup your credentials:</p>
            <ol className="text-xs text-slate-300 space-y-2 list-decimal list-inside font-mono">
              <li>Open <strong>Settings</strong> (⚙️ gear icon, top-right corner)</li>
              <li>Select <strong>Secrets</strong></li>
              <li>Add secret with name <code>GOOGLE_MAPS_PLATFORM_KEY</code></li>
              <li>Paste your Google Maps Platform API key and press <strong>Add Secret</strong></li>
            </ol>
          </div>
          <p className="text-xs text-slate-500 font-mono">The application will automatically rebuild and stream GIS vectors as soon as the key is detected.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="py-6 space-y-6 text-white min-h-screen lg:h-[calc(100vh-140px)] flex flex-col">
      {/* Dynamic Filters Header Area */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4 flex flex-col xl:flex-row gap-4 items-center justify-between shrink-0">
        <div className="flex items-center space-x-3 w-full xl:w-auto">
          <div className="p-2 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-400">
            <MapIcon className="h-5 w-5 animate-pulse" />
          </div>
          <div>
            <h1 className="text-xl font-sans font-bold tracking-tight">EcoGuardian AI GIS Terminal</h1>
            <p className="text-[10px] text-slate-400 font-mono">Interactive Google Maps telemetry streaming from local municipal sensors</p>
          </div>
        </div>

        {/* Filter Buttons Row */}
        <div className="flex flex-wrap items-center gap-2 w-full xl:w-auto xl:justify-end">
          <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider mr-1 hidden sm:inline">Severity:</span>
          
          <button
            onClick={() => setSeverityFilter(severityFilter === 'high' ? null : 'high')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all duration-300 ${
              severityFilter === 'high'
                ? 'bg-rose-500/20 border-rose-500 text-rose-400 shadow-[0_0_10px_rgba(244,63,94,0.15)]'
                : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
            }`}
          >
            High
          </button>
          
          <button
            onClick={() => setSeverityFilter(severityFilter === 'medium' ? null : 'medium')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all duration-300 ${
              severityFilter === 'medium'
                ? 'bg-amber-500/20 border-amber-500 text-amber-400 shadow-[0_0_10px_rgba(245,158,11,0.15)]'
                : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
            }`}
          >
            Medium
          </button>
          
          <button
            onClick={() => setSeverityFilter(severityFilter === 'low' ? null : 'low')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all duration-300 ${
              severityFilter === 'low'
                ? 'bg-blue-500/20 border-blue-500 text-blue-400 shadow-[0_0_10px_rgba(59,130,246,0.15)]'
                : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
            }`}
          >
            Low
          </button>

          <div className="h-5 w-[1px] bg-slate-800 mx-1 hidden sm:block" />

          <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider mr-1 hidden sm:inline">Category:</span>
          
          <button
            onClick={() => setCategoryFilter(categoryFilter === 'illegal_dumping' ? null : 'illegal_dumping')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all duration-300 ${
              categoryFilter === 'illegal_dumping'
                ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400 shadow-[0_0_10px_rgba(16,185,129,0.15)]'
                : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
            }`}
          >
            Garbage
          </button>
          
          <button
            onClick={() => setCategoryFilter(categoryFilter === 'garbage_burning' ? null : 'garbage_burning')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all duration-300 ${
              categoryFilter === 'garbage_burning'
                ? 'bg-teal-500/20 border-teal-500 text-teal-400 shadow-[0_0_10px_rgba(20,184,166,0.15)]'
                : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
            }`}
          >
            Smoke
          </button>
          
          <button
            onClick={() => setCategoryFilter(categoryFilter === 'dust_hazard' ? null : 'dust_hazard')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all duration-300 ${
              categoryFilter === 'dust_hazard'
                ? 'bg-orange-500/20 border-orange-500 text-orange-400 shadow-[0_0_10px_rgba(249,115,22,0.15)]'
                : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
            }`}
          >
            Dust
          </button>
          
          <button
            onClick={() => setCategoryFilter(categoryFilter === 'industrial_smoke' ? null : 'industrial_smoke')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all duration-300 ${
              categoryFilter === 'industrial_smoke'
                ? 'bg-purple-500/20 border-purple-500 text-purple-400 shadow-[0_0_10px_rgba(168,85,247,0.15)]'
                : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
            }`}
          >
            Industrial Pollution
          </button>

          {(severityFilter || categoryFilter) && (
            <button
              onClick={() => {
                setSeverityFilter(null);
                setCategoryFilter(null);
              }}
              className="p-1.5 bg-slate-950 hover:bg-slate-850 border border-slate-800 hover:border-slate-700 rounded-xl text-slate-400 hover:text-white transition-colors flex items-center justify-center"
              title="Reset Filters"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Main Map + Sidebar Area */}
      <div className="flex-1 flex flex-col lg:flex-row gap-6 min-h-0 overflow-hidden">
        
        {/* Left Side: Dynamic Google Map container */}
        <div className="flex-grow bg-slate-950 border border-slate-800/80 rounded-2xl relative min-h-[400px] lg:min-h-0 overflow-hidden flex items-center justify-center">
          
          <APIProvider apiKey={API_KEY} version="weekly" libraries={['visualization']}>
            <Map
              center={mapCenter}
              zoom={zoom}
              mapId="DEMO_MAP_ID"
              colorScheme="DARK"
              gestureHandling="cooperative"
              disableDefaultUI={true}
              mapTypeId={mapType}
              onZoomChanged={(ev) => setZoom(ev.detail.zoom)}
              internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
              style={{ width: '100%', height: '100%', minHeight: '400px' }}
            >
              <MapCenterController center={mapCenter} />

              {/* User Current Location Marker */}
              {userLocation && (
                <AdvancedMarker position={userLocation} title="Your Current Location">
                  <div className="relative flex items-center justify-center w-8 h-8">
                    <div className="absolute w-7 h-7 bg-blue-500 rounded-full opacity-35 animate-ping" />
                    <div className="absolute w-4 h-4 bg-blue-600 rounded-full border-2 border-white shadow-[0_0_8px_rgba(37,99,235,0.6)]" />
                  </div>
                </AdvancedMarker>
              )}

              {/* Google Maps Heatmap Layer */}
              {showHeatmap && (
                <HeatmapLayer reports={filteredReports} />
              )}

              {/* Dynamically Plotted Hazardous Reports */}
              {showMarkers &&
                filteredReports.map((report) => (
                  <MarkerWithInfoWindow
                    key={report.id}
                    report={report}
                    onSelect={setSelectedPin}
                    isSelected={selectedPin?.id === report.id}
                  />
                ))
              }
            </Map>
          </APIProvider>

          {/* GIS Layer Control HUD overlay */}
          <div className="absolute bottom-4 left-4 bg-slate-950/90 backdrop-blur-sm border border-slate-800 p-2.5 rounded-xl z-10 flex flex-col gap-1.5 shadow-2xl w-52">
            <p className="text-[9px] font-mono text-slate-400 uppercase tracking-wider font-extrabold flex items-center space-x-1.5">
              <Layers className="h-3 w-3 text-emerald-400" />
              <span>GIS Layer Controls</span>
            </p>
            <div className="flex flex-col gap-1.5">
              <button
                onClick={() => setShowMarkers(!showMarkers)}
                className={`w-full py-1.5 px-3 text-[10px] font-mono rounded-lg font-bold border transition-all flex items-center justify-between ${
                  showMarkers
                    ? 'bg-emerald-500/25 border-emerald-500 text-emerald-400'
                    : 'bg-slate-900 border-slate-800 text-slate-500 hover:text-slate-300'
                }`}
                title="Toggle report marker pins"
              >
                <span>Show Markers</span>
                <span className={`h-1.5 w-1.5 rounded-full ${showMarkers ? 'bg-emerald-400 shadow-[0_0_8px_#10b981]' : 'bg-slate-700'}`} />
              </button>
              <button
                onClick={() => setShowHeatmap(!showHeatmap)}
                className={`w-full py-1.5 px-3 text-[10px] font-mono rounded-lg font-bold border transition-all flex items-center justify-between ${
                  showHeatmap
                    ? 'bg-emerald-500/25 border-emerald-500 text-emerald-400'
                    : 'bg-slate-900 border-slate-800 text-slate-500 hover:text-slate-300'
                }`}
                title="Toggle density heatmap gradient"
              >
                <span>Show Heatmap</span>
                <span className={`h-1.5 w-1.5 rounded-full ${showHeatmap ? 'bg-emerald-400 shadow-[0_0_8px_#10b981]' : 'bg-slate-700'}`} />
              </button>
            </div>
          </div>

          {/* Streaming HUD Overlay */}
          <div className="absolute top-4 left-4 bg-slate-950/90 backdrop-blur-sm border border-slate-800 px-3 py-1.5 rounded-lg text-xs flex items-center space-x-2 z-10">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            <p className="text-[11px] text-slate-300 font-mono">GPS Vectors: Streaming ({filteredReports.length} Nodes)</p>
          </div>

          {/* Professional Custom Controls Panel (Top Right) */}
          <div className="absolute top-4 right-4 flex flex-col gap-2 z-10">
            {/* Current Location Button */}
            <button
              onClick={handleRecenter}
              className="bg-slate-950/90 hover:bg-slate-900 border border-slate-800 hover:border-slate-700 px-3 py-2 rounded-xl text-xs text-slate-300 hover:text-white transition-all flex items-center space-x-1.5 font-mono shadow-lg"
              title="Center on Current Location"
            >
              <MapPin className="h-4 w-4 text-emerald-400 animate-pulse" />
              <span>Current Location</span>
            </button>

            {/* Satellite View Toggle */}
            <button
              onClick={() => setMapType(prev => prev === 'roadmap' ? 'satellite' : 'roadmap')}
              className="bg-slate-950/90 hover:bg-slate-900 border border-slate-800 hover:border-slate-700 px-3 py-2 rounded-xl text-xs text-slate-300 hover:text-white transition-all flex items-center space-x-1.5 font-mono shadow-lg"
              title="Toggle Satellite View"
            >
              <Layers className="h-4 w-4 text-emerald-400" />
              <span>{mapType === 'roadmap' ? 'Satellite View' : 'Standard View'}</span>
            </button>
          </div>

          {/* Custom Zoom Controls (Bottom Right) */}
          <div className="absolute bottom-20 right-4 flex flex-col gap-2 z-10">
            <button
              onClick={handleZoomIn}
              className="w-10 h-10 bg-slate-950/95 hover:bg-slate-900 border border-slate-800 text-slate-300 hover:text-white rounded-xl shadow-lg flex items-center justify-center font-bold text-xl transition-all"
              title="Zoom In"
            >
              +
            </button>
            <button
              onClick={handleZoomOut}
              className="w-10 h-10 bg-slate-950/95 hover:bg-slate-900 border border-slate-800 text-slate-300 hover:text-white rounded-xl shadow-lg flex items-center justify-center font-bold text-xl transition-all"
              title="Zoom Out"
            >
              −
            </button>
          </div>
        </div>

        {/* Right Side Sidebar: Selected Incident Details or Queue Feed */}
        <div className="w-full lg:w-80 flex flex-col shrink-0 min-h-0">
          {selectedPin ? (
            <div className="bg-slate-900 border border-emerald-500/20 rounded-2xl p-5 space-y-5 animate-in fade-in slide-in-from-bottom-4 duration-300 flex flex-col justify-between h-full overflow-y-auto">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-0.5 bg-slate-950 text-slate-300 border border-slate-800 text-[10px] font-mono rounded">
                    Ticket ID: {selectedPin.id}
                  </span>
                  <button
                    onClick={() => setSelectedPin(null)}
                    className="text-[10px] font-mono text-slate-500 hover:text-white transition-colors"
                  >
                    Clear Focus
                  </button>
                </div>

                {/* Thumbnail Preview */}
                <div className="h-36 rounded-xl overflow-hidden bg-slate-950 relative border border-slate-800">
                  <img
                    src={selectedPin.imageUrl}
                    alt={selectedPin.aiAnalysis.category}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-2 right-2">
                    <span className={`px-2 py-0.5 rounded text-[9px] font-mono capitalize ${
                      selectedPin.aiAnalysis.severity === 'high' ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30' : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                    }`}>
                      {selectedPin.aiAnalysis.severity} severity
                    </span>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <span className="text-[10px] font-mono text-emerald-400 uppercase tracking-wider">
                    {selectedPin.aiAnalysis.category.replace('_', ' ')}
                  </span>
                  <h3 className="font-sans font-bold text-sm text-white">{selectedPin.landmark}</h3>
                  <p className="text-xs text-slate-400 leading-relaxed line-clamp-3">
                    {selectedPin.userDescription || 'No description provided.'}
                  </p>
                </div>

                {/* Gemini Safety Advice Hud */}
                <div className="bg-slate-950 p-3 rounded-xl border border-slate-850 space-y-1">
                  <p className="text-[9px] font-mono text-slate-500 uppercase tracking-wider flex items-center space-x-1">
                    <Sparkles className="h-3 w-3 text-emerald-400" />
                    <span>Gemini AI Safety Advice</span>
                  </p>
                  <p className="text-[11px] text-slate-300 leading-normal line-clamp-3">
                    {selectedPin.aiAnalysis.harmExplanation}
                  </p>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-800">
                <button
                  onClick={() => handleInspectReport(selectedPin.id)}
                  className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold rounded-xl transition-all flex items-center justify-center space-x-1.5 shadow-[0_4px_12px_rgba(16,185,129,0.15)]"
                >
                  <Eye className="h-3.5 w-3.5" />
                  <span>Inspect Ward Ticket</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-4 flex flex-col h-full min-h-[300px] lg:min-h-0 overflow-hidden">
              <div className="pb-3 border-b border-slate-800 shrink-0">
                <p className="text-xs font-mono text-slate-400 uppercase tracking-wider flex items-center space-x-1.5 font-bold">
                  <Search className="h-3.5 w-3.5 text-emerald-400 animate-pulse" />
                  <span>Active GIS Nodes ({filteredReports.length})</span>
                </p>
              </div>

              {/* Interactive incidents list */}
              <div className="flex-1 overflow-y-auto pt-3 space-y-2.5 pr-1">
                {filteredReports.map((item) => {
                  const isHigh = item.aiAnalysis.severity === 'high';
                  const isResolved = item.status === 'resolved';

                  return (
                    <div
                      key={item.id}
                      onClick={() => {
                        setSelectedPin(item);
                        setMapCenter({ lat: item.latitude, lng: item.longitude });
                        setZoom(15);
                      }}
                      className="bg-slate-950/40 hover:bg-slate-950/90 border border-slate-850 hover:border-emerald-500/25 p-3 rounded-xl cursor-pointer hover:translate-y-[-1px] transition-all duration-200 flex items-center space-x-3"
                    >
                      <div className="h-11 w-11 rounded-lg bg-slate-900 shrink-0 overflow-hidden border border-slate-800">
                        <img
                          src={item.imageUrl}
                          alt="thumbnail"
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <div className="flex items-center justify-between">
                          <span className="text-[9px] font-mono text-emerald-400 uppercase truncate max-w-[120px]">
                            {item.aiAnalysis.category.replace('_', ' ')}
                          </span>
                          <span className={`h-1.5 w-1.5 rounded-full ${
                            isResolved ? 'bg-emerald-500' : isHigh ? 'bg-rose-500 animate-pulse' : 'bg-amber-500'
                          }`} />
                        </div>
                        <p className="text-xs font-sans text-white truncate font-medium">{item.landmark}</p>
                        <p className="text-[10px] text-slate-500 font-mono">ID: {item.id}</p>
                      </div>
                    </div>
                  );
                })}

                {filteredReports.length === 0 && (
                  <div className="text-center py-12 text-slate-600 font-mono text-xs">
                    No active reports match selected filters.
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
