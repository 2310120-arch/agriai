import express from 'express';
import fs from 'fs';
import path from 'path';
import { z } from 'zod';
import { getGeminiClient, isGeminiConfigured, PINNED_GEMINI_MODEL, Type } from './gemini.ts';
import {
  ChatRequestSchema,
  CropRecommendInputSchema,
  CropRecommendResponseSchema,
  DiseaseAnalysisInputSchema,
  DiseaseAnalysisResponseSchema,
  ProfitabilityInsightInputSchema,
  WeatherRiskAdvisorySchema,
  WeatherRiskInputSchema,
} from '../src/lib/schemas.ts';

interface CropRecord {
  id: string;
  name: string;
  nameBn: string;
  category: string;
  seasons: string[];
  growingDaysMin: number;
  growingDaysMax: number;
  waterNeed: string;
  phMin: number;
  phMax: number;
  suitableSoils: string[];
  commonRisks: string[];
  referenceSource: string;
}

interface DistrictRecord {
  id: string;
  name: string;
  nameBn: string;
  division: string;
  lat: number;
  lon: number;
  primarySoil: string;
  soilPh: number;
}

const cropsPath = path.resolve(process.cwd(), 'src/data/crops.bd.json');
const districtsPath = path.resolve(process.cwd(), 'src/data/districts.bd.json');
const sampleWeatherPath = path.resolve(process.cwd(), 'src/data/sample-weather.json');

const CROPS: CropRecord[] = JSON.parse(fs.readFileSync(cropsPath, 'utf-8'));
const DISTRICTS: DistrictRecord[] = JSON.parse(fs.readFileSync(districtsPath, 'utf-8'));
const SAMPLE_WEATHER = JSON.parse(fs.readFileSync(sampleWeatherPath, 'utf-8'));

// Simple in-memory sliding-window rate limiter for AI endpoints
const rateBuckets = new Map<string, number[]>();
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 30;

function aiRateLimiter(
  req: express.Request,
  res: express.Response,
  next: express.NextFunction,
): void {
  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  const now = Date.now();
  const recent = (rateBuckets.get(ip) ?? []).filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS);
  if (recent.length >= RATE_LIMIT_MAX_REQUESTS) {
    res.status(429).json({
      error: 'Too many requests. Please wait a minute before trying again.',
    });
    return;
  }
  recent.push(now);
  rateBuckets.set(ip, recent);
  next();
}

// 10-minute Open-Meteo weather cache keyed by districtId
const weatherCache = new Map<
  string,
  {
    fetchedAt: number;
    payload: unknown;
  }
>();
const WEATHER_CACHE_TTL_MS = 10 * 60 * 1000;

function extractJsonText(raw: string | undefined): string {
  if (!raw) return '{}';
  return raw
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```$/i, '')
    .trim();
}

function buildDemoCropRecommendations(input: z.infer<typeof CropRecommendInputSchema>, reason: string) {
  const isBn = input.language === 'bn';
  const matches = CROPS.filter((c) => {
    const seasonMatch = c.seasons.includes(input.season);
    const catMatch = input.preferredCategory === 'Any' || c.category === input.preferredCategory;
    return seasonMatch && catMatch;
  });
  const pool = (matches.length >= 2 ? matches : CROPS.filter((c) => c.seasons.includes(input.season))).slice(0, 3);
  const district = DISTRICTS.find((d) => d.id === input.districtId);
  const districtLabel = district ? (isBn ? district.nameBn : district.name) : input.districtId;

  return {
    source: 'demo' as const,
    demoReason: reason,
    recommendations: pool.map((crop, idx) => {
      const phInRange = input.soilPh >= crop.phMin && input.soilPh <= crop.phMax;
      const soilMatch = crop.suitableSoils.some((s) =>
        s.toLowerCase().includes(input.soilType.toLowerCase().split(' ')[0]),
      );
      return {
        cropId: crop.id,
        cropName: isBn ? crop.nameBn : crop.name,
        suitabilityLevel: (idx === 0 || (phInRange && soilMatch) ? 'High' : 'Moderate') as 'High' | 'Moderate',
        reasons: isBn
          ? [
              `${districtLabel} জেলার ${input.season} মৌসুমের সাথে সামঞ্জস্যপূর্ণ`,
              phInRange
                ? `মাটির pH (${input.soilPh}) এই ফসলের আদর্শ সীমার (${crop.phMin}–${crop.phMax}) মধ্যে রয়েছে`
                : `মাটির pH (${input.soilPh}) সামান্য সামঞ্জস্য প্রয়োজন হতে পারে (আদর্শ ${crop.phMin}–${crop.phMax})`,
              `তথ্যসূত্র: ${crop.referenceSource}`,
            ]
          : [
              `Aligned with ${input.season} cropping window in ${districtLabel}`,
              phInRange
                ? `Input soil pH (${input.soilPh}) falls within optimal ${crop.phMin}–${crop.phMax} range`
                : `Input soil pH (${input.soilPh}) is near optimal ${crop.phMin}–${crop.phMax}; monitor nutrient uptake`,
              `Grounded in ${crop.referenceSource}`,
            ],
        estimatedGrowingDays: isBn
          ? `${crop.growingDaysMin}–${crop.growingDaysMax} দিন`
          : `${crop.growingDaysMin}–${crop.growingDaysMax} days`,
        waterRequirement: crop.waterNeed,
        potentialRisks: crop.commonRisks,
        nextSteps: isBn
          ? [
              'বিএডিসি বা অনুমোদিত ডিলার থেকে প্রত্যয়িত বীজ সংগ্রহ করুন',
              'বপনের আগে স্থানীয় উপজেলা কৃষি অফিসের সাথে মাটির সার মাত্রা যাচাই করুন',
            ]
          : [
              'Source certified BADC/BARI seed varieties for your upazila',
              'Confirm site-specific fertilizer and sowing dates with your local DAE Agriculture Officer',
            ],
        uncertaintyNote: isBn
          ? 'এটি ডেমো মোডের নমুনা পরামর্শ। মাঠ পর্যায়ের সিদ্ধান্তের আগে কৃষি কর্মকর্তার পরামর্শ নিন।'
          : 'Shown in Demo Mode from local Bangladesh crop reference data. Confirm locally before planting.',
      };
    }),
    officerNote: isBn
      ? 'চূড়ান্ত ফসল ও সার সিদ্ধান্তের জন্য আপনার নিকটস্থ উপজেলা কৃষি সম্প্রসারণ কর্মকর্তা (DAE)-এর সাথে পরামর্শ করুন।'
      : 'Always confirm crop selection, variety suitability, and input schedules with your local Upazila Agriculture Extension Officer (DAE).',
    generatedAt: new Date().toISOString(),
  };
}

function buildDemoDiseaseAssessment(input: z.infer<typeof DiseaseAnalysisInputSchema>, reason: string) {
  const isBn = input.language === 'bn';
  return {
    source: 'demo' as const,
    demoReason: reason,
    preliminaryNotice: isBn
      ? 'এটি একটি প্রাথমিক ডেমো মূল্যায়ন (সাধারণ মডেল ভিত্তিক, কোনো ল্যাবরেটরি রোগ নির্ণয় নয়)।'
      : 'Preliminary demo assessment only — not a laboratory plant-pathology diagnosis.',
    possibleDiseases: [
      {
        name: isBn ? 'ধানের ব্লাস্ট রোগ (Leaf Blast - নমুনা)' : 'Rice Leaf Blast (Magnaporthe oryzae — Demo Sample)',
        modelEstimatedConfidencePct: 84,
        severity: 'moderate' as const,
      },
      {
        name: isBn ? 'বাদামী দাগ রোগ (Brown Spot - সম্ভাব্য বিকল্প)' : 'Brown Spot (Bipolaris oryzae — Differential)',
        modelEstimatedConfidencePct: 28,
        severity: 'low' as const,
      },
    ],
    visibleSymptoms: isBn
      ? [
          'পাতায় মাকু আকৃতির বা হীরক-সদৃশ দাগ, যার কেন্দ্র ধূসর-সাদা এবং কিনারা বাদামী',
          'আর্দ্রতা বেশি থাকলে দাগগুলো দ্রুত বড় হয়ে পাতার সবুজ অংশ কমিয়ে দেয়',
        ]
      : [
          'Diamond- or spindle-shaped lesions with greyish-white centers and dark brown borders along the leaf blade',
          'Yellowish halo visible around expanding necrotic spots',
        ],
    preventiveMeasures: isBn
      ? [
          'জমিতে অতিরিক্ত ইউরিয়া (নাইট্রোজেন) সার ব্যবহার এড়িয়ে সুষম সার প্রয়োগ করুন',
          'জমির পানি নিয়মিত পর্যবেক্ষণ করুন এবং আগাছা পরিষ্কার রাখুন',
          'আক্রান্ত পাতা আলাদা করে পর্যবেক্ষণ করুন এবং পরবর্তী মৌসুমে ব্লাস্ট-সহনশীল জাত নির্বাচন করুন',
        ]
      : [
          'Avoid excessive nitrogen (urea) top-dressing, which increases leaf susceptibility',
          'Maintain balanced field water and clear bund weeds that harbor fungal spores',
          'Consider blast-tolerant BRRI varieties in subsequent seasons',
        ],
    expertRecommendation: isBn
      ? 'সঠিক রোগ নির্ণয় এবং অনুমোদিত বালাইনাশক ব্যবস্থাপনার জন্য অনুগ্রহ করে নিকটস্থ উপসহকারী কৃষি কর্মকর্তা বা উপজেলা কৃষি অফিসে পাতার নমুনা দেখান। এখানে কোনো রাসায়নিক মাত্রা দেওয়া হয়নি।'
      : 'Consult your local Upazila Agriculture Extension Officer (DAE) with a fresh leaf sample before applying any chemical treatment. No pesticide dosages are provided.',
    generatedAt: new Date().toISOString(),
  };
}

export function createApiRouter(): express.Router {
  const router = express.Router();

  router.get('/health', (_req, res) => {
    res.json({
      ok: true,
      geminiConfigured: isGeminiConfigured(),
      model: PINNED_GEMINI_MODEL,
      timestamp: new Date().toISOString(),
    });
  });

  // Live Open-Meteo Weather Proxy with Sample Fallback
  router.get('/weather', async (req, res) => {
    const districtId = String(req.query.district || 'bogura').toLowerCase();
    const district = DISTRICTS.find((d) => d.id === districtId) ?? DISTRICTS[0];

    const cached = weatherCache.get(district.id);
    if (cached && Date.now() - cached.fetchedAt < WEATHER_CACHE_TTL_MS) {
      res.json(cached.payload);
      return;
    }

    try {
      const url = new URL('https://api.open-meteo.com/v1/forecast');
      url.searchParams.set('latitude', String(district.lat));
      url.searchParams.set('longitude', String(district.lon));
      url.searchParams.set('current', 'temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m');
      url.searchParams.set('daily', 'temperature_2m_max,temperature_2m_min,precipitation_sum,relative_humidity_2m_mean');
      url.searchParams.set('timezone', 'Asia/Dhaka');
      url.searchParams.set('forecast_days', '7');

      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 7000);
      const response = await fetch(url.toString(), { signal: controller.signal });
      clearTimeout(timeout);

      if (!response.ok) {
        throw new Error(`Open-Meteo HTTP ${response.status}`);
      }

      const raw = (await response.json()) as {
        current?: {
          temperature_2m?: number;
          relative_humidity_2m?: number;
          precipitation?: number;
          wind_speed_10m?: number;
        };
        daily?: {
          time?: string[];
          temperature_2m_max?: number[];
          temperature_2m_min?: number[];
          precipitation_sum?: number[];
          relative_humidity_2m_mean?: number[];
        };
      };

      const dailyTimes = raw.daily?.time ?? [];
      const daily = dailyTimes.map((dateStr, idx) => ({
        date: dateStr,
        tempMaxC: raw.daily?.temperature_2m_max?.[idx] ?? 30,
        tempMinC: raw.daily?.temperature_2m_min?.[idx] ?? 20,
        rainfallMm: raw.daily?.precipitation_sum?.[idx] ?? 0,
        humidityPct: raw.daily?.relative_humidity_2m_mean?.[idx] ?? 75,
      }));

      const payload = {
        source: 'live' as const,
        provider: 'Open-Meteo (api.open-meteo.com)',
        district,
        current: {
          tempC: raw.current?.temperature_2m ?? 28,
          humidityPct: raw.current?.relative_humidity_2m ?? 75,
          rainfallMm: raw.current?.precipitation ?? 0,
          windKmh: raw.current?.wind_speed_10m ?? 10,
        },
        daily,
        fetchedAt: new Date().toISOString(),
      };

      weatherCache.set(district.id, { fetchedAt: Date.now(), payload });
      res.json(payload);
    } catch {
      res.json({
        source: 'sample' as const,
        provider: 'Sample Fallback Dataset (Open-Meteo unavailable)',
        district,
        current: SAMPLE_WEATHER.current,
        daily: SAMPLE_WEATHER.daily,
        fetchedAt: new Date().toISOString(),
      });
    }
  });

  // POST /api/recommend
  router.post('/recommend', aiRateLimiter, async (req, res) => {
    const parsed = CropRecommendInputSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid input parameters', details: parsed.error.flatten() });
      return;
    }
    const input = parsed.data;
    const district = DISTRICTS.find((d) => d.id === input.districtId);
    const ai = getGeminiClient();

    if (!ai) {
      res.json(buildDemoCropRecommendations(input, 'GEMINI_API_KEY not configured on server'));
      return;
    }

    try {
      const relevantCrops = CROPS.filter(
        (c) => c.seasons.includes(input.season) || input.preferredCategory === c.category,
      );
      const groundingSubset = (relevantCrops.length > 0 ? relevantCrops : CROPS).map((c) => ({
        id: c.id,
        name: c.name,
        nameBn: c.nameBn,
        category: c.category,
        seasons: c.seasons,
        growingDays: `${c.growingDaysMin}-${c.growingDaysMax}`,
        waterNeed: c.waterNeed,
        phRange: `${c.phMin}-${c.phMax}`,
        suitableSoils: c.suitableSoils,
        commonRisks: c.commonRisks,
        referenceSource: c.referenceSource,
      }));

      const langInstruction =
        input.language === 'bn'
          ? 'Respond with all text values in natural, clear Bengali (বাংলা).'
          : 'Respond with all text values in clear, plain English.';

      const prompt = [
        `You are a Bangladesh agronomy decision-support system grounded strictly in BRRI/BARI/DAE crop data.`,
        langInstruction,
        `Farmer inputs:`,
        `- District: ${district?.name ?? input.districtId} (Division: ${district?.division ?? 'Bangladesh'})`,
        `- Soil type: ${input.soilType}`,
        `- Soil pH: ${input.soilPh}`,
        `- Land area: ${input.landArea} ${input.landUnit}`,
        `- Season: ${input.season}`,
        `- Water availability: ${input.waterAvailability}`,
        `- Preferred category: ${input.preferredCategory}`,
        `Grounding Bangladesh crop catalog JSON:`,
        JSON.stringify(groundingSubset),
        `Instructions:`,
        `- Select 2 or 3 suitable crops ONLY from the provided catalog (keep exact cropId).`,
        `- Base growingDays, waterNeed, and risks on the supplied crop catalog plus general Bangladesh agronomy.`,
        `- Do NOT invent exact yield guarantees or pesticide dosages. State uncertainty where soil testing or local microclimate matters.`,
      ].join('\n');

      const response = await ai.models.generateContent({
        model: PINNED_GEMINI_MODEL,
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              recommendations: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    cropId: { type: Type.STRING },
                    cropName: { type: Type.STRING },
                    suitabilityLevel: { type: Type.STRING, enum: ['High', 'Moderate'] },
                    reasons: { type: Type.ARRAY, items: { type: Type.STRING } },
                    estimatedGrowingDays: { type: Type.STRING },
                    waterRequirement: { type: Type.STRING },
                    potentialRisks: { type: Type.ARRAY, items: { type: Type.STRING } },
                    nextSteps: { type: Type.ARRAY, items: { type: Type.STRING } },
                    uncertaintyNote: { type: Type.STRING },
                  },
                  required: [
                    'cropId',
                    'cropName',
                    'suitabilityLevel',
                    'reasons',
                    'estimatedGrowingDays',
                    'waterRequirement',
                    'potentialRisks',
                    'nextSteps',
                  ],
                },
              },
              officerNote: { type: Type.STRING },
            },
            required: ['recommendations', 'officerNote'],
          },
        },
      });

      const rawObj = JSON.parse(extractJsonText(response.text));
      const validated = CropRecommendResponseSchema.parse({
        source: 'ai',
        recommendations: rawObj.recommendations,
        officerNote: rawObj.officerNote,
        generatedAt: new Date().toISOString(),
      });
      res.json(validated);
    } catch (err) {
      console.error('Gemini /api/recommend fallback:', err instanceof Error ? err.message : err);
      res.json(buildDemoCropRecommendations(input, 'AI service unavailable — showing grounded demo guidance'));
    }
  });

  // POST /api/analyze-image
  router.post('/analyze-image', aiRateLimiter, async (req, res) => {
    const parsed = DiseaseAnalysisInputSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid image payload or unsupported MIME type (JPEG/PNG/WebP only).' });
      return;
    }

    const input = parsed.data;
    const approxBytes = Math.round((input.imageBase64.length * 3) / 4);
    if (approxBytes > 5 * 1024 * 1024) {
      res.status(413).json({ error: 'Image exceeds 5 MB limit after compression.' });
      return;
    }

    if (input.isDemoSample) {
      res.json(buildDemoDiseaseAssessment(input, 'User ran the clearly marked Demo Example sample'));
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.json(buildDemoDiseaseAssessment(input, 'GEMINI_API_KEY not configured on server'));
      return;
    }

    try {
      const langInstruction =
        input.language === 'bn'
          ? 'Write all explanations and names in clear, farmer-friendly Bengali (বাংলা).'
          : 'Write all explanations in clear, plain English.';

      const prompt = [
        `You are a general multimodal vision assistant providing a PRELIMINARY plant leaf inspection for a Bangladeshi farmer.`,
        langInstruction,
        input.cropHint ? `Farmer states crop may be: ${input.cropHint}.` : '',
        input.notes ? `Farmer notes: ${input.notes}.` : '',
        `Strict safety & honesty rules:`,
        `- Clearly frame this as a preliminary AI-assisted assessment, NOT a lab diagnosis.`,
        `- Return 1-3 possible conditions with model-estimated confidence percentages (never claim certainty).`,
        `- Describe visible symptoms only from what is seen in the image.`,
        `- Provide safe preventive/cultural practices ONLY (spacing, sanitation, drainage, resistant seeds). NEVER prescribe chemical pesticide names or dosages.`,
        `- Strongly recommend consulting a local Upazila Agriculture Extension Officer (DAE).`,
      ]
        .filter(Boolean)
        .join('\n');

      const response = await ai.models.generateContent({
        model: PINNED_GEMINI_MODEL,
        contents: {
          parts: [
            {
              inlineData: {
                mimeType: input.mimeType,
                data: input.imageBase64,
              },
            },
            { text: prompt },
          ],
        },
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              preliminaryNotice: { type: Type.STRING },
              possibleDiseases: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    modelEstimatedConfidencePct: { type: Type.NUMBER },
                    severity: { type: Type.STRING, enum: ['low', 'moderate', 'high'] },
                  },
                  required: ['name', 'modelEstimatedConfidencePct', 'severity'],
                },
              },
              visibleSymptoms: { type: Type.ARRAY, items: { type: Type.STRING } },
              preventiveMeasures: { type: Type.ARRAY, items: { type: Type.STRING } },
              expertRecommendation: { type: Type.STRING },
            },
            required: [
              'preliminaryNotice',
              'possibleDiseases',
              'visibleSymptoms',
              'preventiveMeasures',
              'expertRecommendation',
            ],
          },
        },
      });

      const rawObj = JSON.parse(extractJsonText(response.text));
      const validated = DiseaseAnalysisResponseSchema.parse({
        source: 'ai',
        ...rawObj,
        generatedAt: new Date().toISOString(),
      });
      res.json(validated);
    } catch (err) {
      console.error('Gemini /api/analyze-image fallback:', err instanceof Error ? err.message : err);
      res.json(buildDemoDiseaseAssessment(input, 'Vision API unavailable — showing clearly marked demo sample'));
    }
  });

  // POST /api/risk
  router.post('/risk', aiRateLimiter, async (req, res) => {
    const parsed = WeatherRiskInputSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid weather risk payload' });
      return;
    }

    const input = parsed.data;
    const isBn = input.language === 'bn';
    const ai = getGeminiClient();

    if (!ai) {
      res.json({
        source: 'demo',
        demoReason: 'GEMINI_API_KEY not configured on server',
        summary: isBn
          ? `${input.district} জেলায় ${input.crop} (${input.stage} পর্যায়)-এর জন্য বর্তমান তাপমাত্রা ${input.weather.tempC}°C ও আর্দ্রতা ${input.weather.humidityPct}% অনুযায়ী নিয়মিত ক্ষেত পর্যবেক্ষণ বজায় রাখুন।`
          : `For ${input.crop} (${input.stage}) in ${input.district} at ${input.weather.tempC}°C and ${input.weather.humidityPct}% humidity, maintain drainage checks and morning canopy scouting.`,
        actionableSteps: isBn
          ? [
              'সকাল ও বিকেলে পাতার নিচের অংশে ছত্রাক বা পোকার উপস্থিতি পরীক্ষা করুন',
              'বৃষ্টির পূর্বাভাস থাকলে জমির আইল ও পানি নিষ্কাশন নালা পরিষ্কার রাখুন',
              'উচ্চ তাপমাত্রায় ফুল অবস্থায় হালকা সেচ ব্যবস্থাপনা নিশ্চিত করুন',
            ]
          : [
              'Scout lower leaves early morning when humidity exceeds 75%',
              'Keep field drainage channels clear ahead of rain events',
              'Avoid midday irrigation stress during flowering/grain filling',
            ],
        generatedAt: new Date().toISOString(),
      });
      return;
    }

    try {
      const prompt = [
        `You are a Bangladesh agricultural weather-risk advisor.`,
        isBn ? 'Respond in clear, plain Bengali (বাংলা).' : 'Respond in clear, plain English.',
        `Context: District=${input.district}, Crop=${input.crop}, Stage=${input.stage}.`,
        `Weather inputs (${input.weatherSource}): Temp=${input.weather.tempC}°C, Humidity=${input.weather.humidityPct}%, Rain=${input.weather.rainfallMm}mm, Wind=${input.weather.windKmh}km/h.`,
        `Provide a short summary and 3 practical field-management steps. Do NOT give pesticide dosages.`,
      ].join('\n');

      const response = await ai.models.generateContent({
        model: PINNED_GEMINI_MODEL,
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              summary: { type: Type.STRING },
              actionableSteps: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
            required: ['summary', 'actionableSteps'],
          },
        },
      });

      const rawObj = JSON.parse(extractJsonText(response.text));
      const validated = WeatherRiskAdvisorySchema.parse({
        source: 'ai',
        summary: rawObj.summary,
        actionableSteps: rawObj.actionableSteps,
        generatedAt: new Date().toISOString(),
      });
      res.json(validated);
    } catch (err) {
      console.error('Gemini /api/risk fallback:', err instanceof Error ? err.message : err);
      res.json({
        source: 'demo',
        demoReason: 'AI risk advisory unavailable — showing demo guidance',
        summary: isBn
          ? `${input.district}-এ ${input.crop}-এর জন্য আবহাওয়া ভিত্তিক সতর্কতা: আর্দ্রতা ${input.weather.humidityPct}% হওয়ায় ক্ষেত নিয়মিত পরিদর্শন করুন।`
          : `Weather watch for ${input.crop} in ${input.district}: monitor drainage and leaf health given ${input.weather.humidityPct}% humidity.`,
        actionableSteps: isBn
          ? ['জমির পানি নিষ্কাশন ব্যবস্থা সচল রাখুন', 'স্থানীয় কৃষি কর্মকর্তার পরামর্শ অনুযায়ী পরিচর্যা করুন']
          : ['Ensure clear field drainage channels', 'Consult local DAE office if unusual leaf spots appear'],
        generatedAt: new Date().toISOString(),
      });
    }
  });

  // POST /api/insight (Profitability interpretation only — never calculates numbers)
  router.post('/insight', aiRateLimiter, async (req, res) => {
    const parsed = ProfitabilityInsightInputSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid profitability payload' });
      return;
    }

    const d = parsed.data;
    const isBn = d.language === 'bn';
    const ai = getGeminiClient();

    if (!ai) {
      res.json({
        source: 'demo',
        demoReason: 'GEMINI_API_KEY not configured on server',
        insight: isBn
          ? `হিসাবকৃত অনুমান অনুযায়ী ${d.cropName} চাষে মোট ব্যয় ৳${d.totalCostBdt.toLocaleString()} এবং সম-আয় (Break-even) মূল্য প্রতি ${d.unit} ৳${d.breakEvenPriceBdt.toLocaleString()}। বাজারদর এই মূল্যের উপরে থাকলে লাভের সুযোগ রয়েছে; ফসল তোলার আগে সংরক্ষণ ও পরিবহন খরচ বিবেচনায় রাখুন।`
          : `Based on your computed estimates for ${d.cropName}, break-even selling price is ৳${d.breakEvenPriceBdt.toLocaleString()} per ${d.unit} with a ${d.marginPct}% estimated margin. Watch post-harvest transport and local market timing closely before selling.`,
      });
      return;
    }

    try {
      const prompt = [
        `Interpret these ALREADY COMPUTED farm profitability estimates for a Bangladeshi farmer in 2-3 plain sentences.`,
        `Do NOT recalculate or alter any numbers. Always refer to figures as estimates.`,
        isBn ? 'Respond in clear Bengali (বাংলা).' : 'Respond in clear English.',
        JSON.stringify(d),
      ].join('\n');

      const response = await ai.models.generateContent({
        model: PINNED_GEMINI_MODEL,
        contents: prompt,
      });

      res.json({
        source: 'ai',
        insight: (response.text ?? '').trim() || 'Estimate interpretation unavailable.',
      });
    } catch {
      res.json({
        source: 'demo',
        demoReason: 'AI insight unavailable — showing demo interpretation',
        insight: isBn
          ? `হিসাবকৃত অনুমান অনুযায়ী ${d.cropName}-এর সম-আয় মূল্য প্রতি ${d.unit} ৳${d.breakEvenPriceBdt.toLocaleString()}। বাজারদর যাচাই করে বিক্রির সময় নির্ধারণ করুন।`
          : `Estimated break-even price for ${d.cropName} is ৳${d.breakEvenPriceBdt.toLocaleString()} per ${d.unit}. Compare this against nearby wholesale rates before selling.`,
      });
    }
  });

  // POST /api/chat (supports SSE streaming and JSON fallback)
  router.post('/chat', aiRateLimiter, async (req, res) => {
    const parsed = ChatRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid chat message payload' });
      return;
    }

    const { messages, language } = parsed.data;
    const isBn = language === 'bn';
    const lastUserMessage = messages[messages.length - 1]?.content ?? '';
    const wantsStream = req.headers.accept?.includes('text/event-stream') || req.query.stream === '1';

    const systemInstruction = [
      'You are AgriPredict Assistant, a helpful agricultural guidance assistant tailored for Bangladeshi farmers.',
      isBn
        ? 'Always reply in simple, warm, natural Bengali (বাংলা) using short paragraphs or bullet points.'
        : 'Always reply in plain, concise English using short paragraphs or bullet points.',
      'Ground advice in Bangladesh seasons (Rabi, Kharif-1, Kharif-2) and BARI/BRRI/DAE best practices.',
      'STRICT SAFETY RULES:',
      '1. NEVER give chemical pesticide names with exact dosages or mixing ratios. Tell the farmer to consult their Upazila Agriculture Office (DAE) or Sub-Assistant Agriculture Officer (SAAO) for chemical prescriptions.',
      '2. NEVER make medical or human-health claims.',
      '3. For severe pest outbreaks, livestock issues, or crop loss, advise contacting the local DAE extension officer immediately.',
    ].join('\n');

    const ai = getGeminiClient();

    if (!ai) {
      const demoReply = isBn
        ? `আপনার প্রশ্ন ("${lastUserMessage.slice(0, 60)}")-এর জন্য এটি ডেমো মোডের সাধারণ উত্তর:\n\n• বাংলাদেশের রবি (নভেম্বর–মার্চ), খরিফ-১ (মার্চ–জুন) ও খরিফ-২ (জুলাই–অক্টোবর) মৌসুম অনুযায়ী জমির পানি নিষ্কাশন ও সুষম জৈব-রাসায়নিক সার নিশ্চিত করুন।\n• রোগ বা পোকার আক্রমণ গুরুতর হলে কোনো বালাইনাশকের মাত্রা নিজে নির্ধারণ না করে অনুগ্রহ করে স্থানীয় উপসহকারী কৃষি কর্মকর্তা (DAE)-এর পরামর্শ নিন।`
        : `Demo Mode response for "${lastUserMessage.slice(0, 60)}":\n\n• Match crop varieties to Bangladesh's Rabi, Kharif-1, or Kharif-2 window and maintain balanced soil moisture and drainage.\n• For severe pest or disease symptoms, avoid guessing pesticide dosages and consult your local Upazila Agriculture Extension Officer (DAE) for verified guidance.`;

      if (wantsStream) {
        res.setHeader('Content-Type', 'text/event-stream');
        res.setHeader('Cache-Control', 'no-cache');
        res.setHeader('Connection', 'keep-alive');
        res.write(`data: ${JSON.stringify({ type: 'meta', source: 'demo' })}\n\n`);
        res.write(`data: ${JSON.stringify({ type: 'chunk', text: demoReply })}\n\n`);
        res.write(`data: ${JSON.stringify({ type: 'done', source: 'demo' })}\n\n`);
        res.end();
      } else {
        res.json({ source: 'demo', reply: demoReply });
      }
      return;
    }

    try {
      const historyContents = messages.slice(0, -1).map((m) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }],
      }));

      const chat = ai.chats.create({
        model: PINNED_GEMINI_MODEL,
        config: { systemInstruction },
        history: historyContents,
      });

      if (wantsStream) {
        res.setHeader('Content-Type', 'text/event-stream');
        res.setHeader('Cache-Control', 'no-cache');
        res.setHeader('Connection', 'keep-alive');
        res.write(`data: ${JSON.stringify({ type: 'meta', source: 'ai' })}\n\n`);

        const stream = await chat.sendMessageStream({ message: lastUserMessage });
        for await (const chunk of stream) {
          if (chunk.text) {
            res.write(`data: ${JSON.stringify({ type: 'chunk', text: chunk.text })}\n\n`);
          }
        }
        res.write(`data: ${JSON.stringify({ type: 'done', source: 'ai' })}\n\n`);
        res.end();
      } else {
        const result = await chat.sendMessage({ message: lastUserMessage });
        res.json({ source: 'ai', reply: (result.text ?? '').trim() });
      }
    } catch (err) {
      console.error('Gemini /api/chat error:', err instanceof Error ? err.message : err);
      const fallback = isBn
        ? 'দুঃখিত, এই মুহূর্তে এআই সার্ভার থেকে উত্তর পাওয়া যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন অথবা জরুরি পরামর্শের জন্য স্থানীয় কৃষি অফিসে যোগাযোগ করুন।'
        : 'Unable to reach the AI assistant right now. Please retry in a moment or consult your local DAE agriculture office.';
      if (wantsStream) {
        if (!res.headersSent) {
          res.setHeader('Content-Type', 'text/event-stream');
        }
        res.write(`data: ${JSON.stringify({ type: 'chunk', text: fallback })}\n\n`);
        res.write(`data: ${JSON.stringify({ type: 'done', source: 'demo' })}\n\n`);
        res.end();
      } else {
        res.status(502).json({ error: fallback });
      }
    }
  });

  return router;
}
