import type { DataSource, LandUnit, RecommendedCropItem } from '../lib/schemas';

export interface FarmerProfile {
  id: string;
  name: string;
  phone: string;
  districtId: string;
  upazila: string;
  totalLandArea: number;
  landUnit: LandUnit;
  soilType: string;
  soilPh: number;
  farmingExperienceYears: number;
  activeCrops: string[];
  updatedAt: string;
}

export interface SavedRecommendation {
  id: string;
  createdAt: string;
  districtId: string;
  season: string;
  source: DataSource;
  crop: RecommendedCropItem;
}

export type AnalysisType = 'crop' | 'disease' | 'weather';

export interface AnalysisRecord {
  id: string;
  type: AnalysisType;
  title: string;
  summary: string;
  district?: string;
  source: DataSource;
  createdAt: string;
  details?: Record<string, unknown>;
}

export interface ChatHistoryItem {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  source?: DataSource;
  createdAt: string;
}

export interface FarmerRepo {
  getProfile(): Promise<FarmerProfile>;
  saveProfile(profile: FarmerProfile): Promise<FarmerProfile>;
  getSavedRecommendations(): Promise<SavedRecommendation[]>;
  saveRecommendation(item: SavedRecommendation): Promise<SavedRecommendation[]>;
  removeRecommendation(id: string): Promise<SavedRecommendation[]>;
  resetDemo(): Promise<void>;
}

export interface AnalysisRepo {
  list(typeFilter?: AnalysisType | 'all'): Promise<AnalysisRecord[]>;
  add(record: AnalysisRecord): Promise<AnalysisRecord[]>;
  clear(): Promise<void>;
}

export interface ChatRepo {
  getMessages(): Promise<ChatHistoryItem[]>;
  saveMessages(messages: ChatHistoryItem[]): Promise<void>;
  clear(): Promise<void>;
}
