import { localAnalysisRepo, localChatRepo, localFarmerRepo } from './localStorageRepo';

// Repository facade: defaults to localStorage and can be swapped for a Supabase
// implementation without touching UI components.
export const farmerRepo = localFarmerRepo;
export const analysisRepo = localAnalysisRepo;
export const chatRepo = localChatRepo;

export * from './types';
