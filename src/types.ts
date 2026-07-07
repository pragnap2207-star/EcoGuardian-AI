export type SeverityLevel = 'low' | 'medium' | 'high';
export type ReportStatus = 'submitted' | 'dispatched' | 'resolved';
export type PollutionCategory = 'garbage_burning' | 'illegal_dumping' | 'industrial_smoke' | 'dust_hazard';

export interface AIAnalysis {
  category: PollutionCategory;
  severity: SeverityLevel;
  harmExplanation: string;
  recommendedAction: string;
  confidenceScore: number;
}

export interface ResolutionDetails {
  resolvedAt?: string;
  resolvedBy?: string;
  resolutionImageUrl?: string;
  comments?: string;
}

export interface PollutionReport {
  id: string;
  imageUrl: string;
  reporterUid: string;
  latitude: number;
  longitude: number;
  landmark: string;
  wardName: string;
  userDescription?: string;
  status: ReportStatus;
  createdAt: string;
  updatedAt: string;
  aiAnalysis: AIAnalysis;
  resolutionDetails?: ResolutionDetails;
}

export interface HotspotPrediction {
  id: string;
  geohash: string;
  latitude: number;
  longitude: number;
  locationName: string;
  incidentCount: number;
  lastReportedAt: string;
  predictionScore: number; // 0.0 to 1.0
  predictedCategory: PollutionCategory;
  riskStatus: 'clear' | 'monitoring' | 'critical';
  confidenceReasons: string[];
}

export type SupportedLanguage = 'en' | 'hi' | 'ta' | 'te' | 'mr' | 'bn';

export interface LanguageTranslations {
  brandName: string;
  tagline: string;
  reportPollution: string;
  liveMap: string;
  dashboard: string;
  about: string;
  contact: string;
  heroTitle: string;
  heroSub: string;
  snapPhoto: string;
  aiTriage: string;
  predictiveHotspots: string;
  actionableInsights: string;
  submitReport: string;
  trackReport: string;
  category: string;
  severity: string;
  status: string;
  resolved: string;
  dispatched: string;
  submitted: string;
  description: string;
  location: string;
  landmarkPlaceholder: string;
  submitBtn: string;
  recentIncidents: string;
  low: string;
  medium: string;
  high: string;
}
