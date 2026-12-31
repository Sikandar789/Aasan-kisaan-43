import { AppLanguage } from './data/i18n';

export type NavSection =
  | 'home'
  | 'weather'
  | 'mandi'
  | 'doctor'
  | 'assistant'
  | 'crops'
  | 'calculators'
  | 'marketplace'
  | 'knowledge'
  | 'profile'
  | 'admin'
  | 'privacy';

export interface WeatherPayload {
  location: { lat: number; lon: number; city: string };
  updatedAt: string;
  provider: { name: string; url: string; licenseNote: string };
  current: {
    temp: number;
    feelsLike: number;
    humidity: number;
    precipitation: number;
    windSpeed: number;
    rainProbToday: number;
    sunrise: string;
    sunset: string;
    condition: { en: string; ur: string; icon: string };
  };
  hourly: Array<{
    time: string;
    temp: number;
    humidity: number;
    rainProb: number;
    windSpeed: number;
    condition: { en: string; ur: string; icon: string };
  }>;
  daily: Array<{
    date: string;
    tempMax: number;
    tempMin: number;
    sunrise: string;
    sunset: string;
    rainProbMax: number;
    windMax: number;
    condition: { en: string; ur: string; icon: string };
  }>;
  alerts: Array<{ severity: 'warning' | 'info'; en: string; ur: string }>;
  cached?: boolean;
  stale?: boolean;
  error?: string;
}

export interface FarmerProfile {
  fullName: string;
  phone: string;
  province: string;
  district: string;
  tehsil: string;
  village: string;
  farmSize: string;
  mainCrops: string;
  preferredLanguage: AppLanguage;
  weatherAlertsEnabled: boolean;
  taskRemindersEnabled: boolean;
  mandiAlertsEnabled: boolean;
}

export interface CropRecordItem {
  id: string;
  cropName: string;
  farmName: string;
  landArea: number;
  areaUnit: 'acre' | 'kanal' | 'marla' | 'hectare';
  plantingDate: string;
  expectedHarvestDate: string;
  status: 'growing' | 'harvested' | 'planned';
  notes: string;
}

export interface CropTaskItem {
  id: string;
  cropId: string;
  taskType: 'irrigation' | 'fertilizer' | 'spray' | 'inspection' | 'harvesting';
  title: string;
  dueDate: string;
  notes: string;
  completed: boolean;
}

export interface DiagnosisReport {
  id: string;
  cropName: string;
  possibleDisease: string;
  confidence: 'low' | 'medium' | 'high' | 'uncertain';
  visibleSymptoms: string[];
  possibleCauses: string[];
  preventiveMeasures: string[];
  nextSteps: string[];
  whenToConsultExpert: string;
  uncertaintyNote: string;
  disclaimer: string;
  analyzedAt: string;
  language: AppLanguage;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  guidanceType?: 'verified' | 'general' | 'uncertain';
  caveats?: string[];
  suggestExpert?: boolean;
  createdAt: string;
}

export interface ArticleItem {
  id: string;
  title: string;
  category: string;
  language: AppLanguage;
  source: string;
  summary: string;
  content: string;
  publishedAt: string;
  lastReviewedAt: string;
}

export interface MarketplaceItem {
  id: string;
  title: string;
  category: 'seeds' | 'fertilizers' | 'machinery' | 'tractors' | 'tools' | 'services';
  pricePkr: number;
  unit: string;
  sellerName: string;
  sellerContact: string;
  province: string;
  city: string;
  description: string;
  approved: boolean;
}

export interface AppNotificationItem {
  id: string;
  title: string;
  body: string;
  category: 'weather' | 'mandi' | 'advisory' | 'update';
  language: AppLanguage;
  createdAt: string;
}

export interface ListingReportItem {
  id: string;
  reporterId: string;
  listingId: string;
  reason: string;
  status: 'open' | 'reviewed' | 'resolved';
  createdAt: string;
}
