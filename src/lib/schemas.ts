import { z } from 'zod';

export const DataSourceSchema = z.enum(['live', 'ai', 'demo', 'sample', 'estimate']);
export type DataSource = z.infer<typeof DataSourceSchema>;

export const LanguageSchema = z.enum(['en', 'bn']);
export type Language = z.infer<typeof LanguageSchema>;

export const LandUnitSchema = z.enum(['decimal', 'bigha', 'acre', 'hectare']);
export type LandUnit = z.infer<typeof LandUnitSchema>;

export const SeasonSchema = z.enum(['Rabi', 'Kharif-1', 'Kharif-2']);
export type Season = z.infer<typeof SeasonSchema>;

export const WaterAvailabilitySchema = z.enum(['Rainfed', 'Canal / River', 'Tubewell / Controlled']);
export type WaterAvailability = z.infer<typeof WaterAvailabilitySchema>;

export const CropRecommendInputSchema = z.object({
  districtId: z.string().min(1),
  soilType: z.string().min(1),
  soilPh: z.number().min(0).max(14),
  landArea: z.number().positive(),
  landUnit: LandUnitSchema,
  season: SeasonSchema,
  waterAvailability: WaterAvailabilitySchema,
  preferredCategory: z.string().min(1),
  language: LanguageSchema.default('en'),
});
export type CropRecommendInput = z.infer<typeof CropRecommendInputSchema>;

export const RecommendedCropItemSchema = z.object({
  cropId: z.string(),
  cropName: z.string(),
  suitabilityLevel: z.enum(['High', 'Moderate']),
  reasons: z.array(z.string()).min(1),
  estimatedGrowingDays: z.string(),
  waterRequirement: z.string(),
  potentialRisks: z.array(z.string()).min(1),
  nextSteps: z.array(z.string()).min(1),
  uncertaintyNote: z.string().optional(),
});
export type RecommendedCropItem = z.infer<typeof RecommendedCropItemSchema>;

export const CropRecommendResponseSchema = z.object({
  source: DataSourceSchema,
  demoReason: z.string().optional(),
  recommendations: z.array(RecommendedCropItemSchema).min(1),
  officerNote: z.string(),
  generatedAt: z.string(),
});
export type CropRecommendResponse = z.infer<typeof CropRecommendResponseSchema>;

export const DiseaseAnalysisInputSchema = z.object({
  imageBase64: z.string().min(20),
  mimeType: z.enum(['image/jpeg', 'image/png', 'image/webp']),
  cropHint: z.string().max(80).optional(),
  notes: z.string().max(400).optional(),
  language: LanguageSchema.default('en'),
  isDemoSample: z.boolean().optional(),
});
export type DiseaseAnalysisInput = z.infer<typeof DiseaseAnalysisInputSchema>;

export const PossibleDiseaseSchema = z.object({
  name: z.string(),
  modelEstimatedConfidencePct: z.number().min(0).max(100),
  severity: z.enum(['low', 'moderate', 'high']),
});

export const DiseaseAnalysisResponseSchema = z.object({
  source: DataSourceSchema,
  demoReason: z.string().optional(),
  preliminaryNotice: z.string(),
  possibleDiseases: z.array(PossibleDiseaseSchema).min(1),
  visibleSymptoms: z.array(z.string()).min(1),
  preventiveMeasures: z.array(z.string()).min(1),
  expertRecommendation: z.string(),
  generatedAt: z.string(),
});
export type DiseaseAnalysisResponse = z.infer<typeof DiseaseAnalysisResponseSchema>;

export const WeatherRiskInputSchema = z.object({
  district: z.string().min(1),
  crop: z.string().min(1),
  stage: z.enum(['Seedling', 'Vegetative', 'Flowering / Grain Filling', 'Harvest Ready']),
  weather: z.object({
    tempC: z.number(),
    humidityPct: z.number(),
    rainfallMm: z.number(),
    windKmh: z.number(),
  }),
  weatherSource: DataSourceSchema,
  language: LanguageSchema.default('en'),
});
export type WeatherRiskInput = z.infer<typeof WeatherRiskInputSchema>;

export const WeatherRiskAdvisorySchema = z.object({
  source: DataSourceSchema,
  demoReason: z.string().optional(),
  summary: z.string(),
  actionableSteps: z.array(z.string()).min(1),
  generatedAt: z.string(),
});
export type WeatherRiskAdvisory = z.infer<typeof WeatherRiskAdvisorySchema>;

export const ProfitabilityInsightInputSchema = z.object({
  cropName: z.string().min(1),
  areaDecimals: z.number().positive(),
  totalCostBdt: z.number().nonnegative(),
  estimatedRevenueBdt: z.number().nonnegative(),
  netProfitBdt: z.number(),
  marginPct: z.number(),
  breakEvenPriceBdt: z.number().nonnegative(),
  unit: z.string().min(1),
  language: LanguageSchema.default('en'),
});
export type ProfitabilityInsightInput = z.infer<typeof ProfitabilityInsightInputSchema>;

export const ChatMessageSchema = z.object({
  role: z.enum(['user', 'assistant']),
  content: z.string().min(1).max(4000),
});

export const ChatRequestSchema = z.object({
  messages: z.array(ChatMessageSchema).min(1).max(30),
  language: LanguageSchema.default('en'),
});
export type ChatRequest = z.infer<typeof ChatRequestSchema>;
