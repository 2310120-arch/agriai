import type {
  AnalysisRecord,
  AnalysisRepo,
  AnalysisType,
  ChatHistoryItem,
  ChatRepo,
  FarmerProfile,
  FarmerRepo,
  SavedRecommendation,
} from './types';

const KEYS = {
  profile: 'agripredict_farmer_profile_v1',
  savedRecs: 'agripredict_saved_recs_v1',
  analyses: 'agripredict_analyses_v1',
  chat: 'agripredict_chat_v1',
};

export const DEMO_FARMER_PROFILE: FarmerProfile = {
  id: 'demo-farmer-01',
  name: 'Md. Rafiqul Islam',
  phone: '+880 1712-458901',
  districtId: 'bogura',
  upazila: 'Shibganj, Bogura',
  totalLandArea: 4,
  landUnit: 'bigha',
  soilType: 'Clay Loam',
  soilPh: 6.1,
  farmingExperienceYears: 14,
  activeCrops: ['boro-rice', 'potato', 'mustard'],
  updatedAt: new Date('2026-11-25T08:30:00Z').toISOString(),
};

const DEMO_SAVED_RECS: SavedRecommendation[] = [
  {
    id: 'rec-demo-1',
    createdAt: new Date('2026-11-22T10:15:00Z').toISOString(),
    districtId: 'bogura',
    season: 'Rabi',
    source: 'demo',
    crop: {
      cropId: 'potato',
      cropName: 'Potato (BARI Alu-25 Asterix)',
      suitabilityLevel: 'High',
      reasons: [
        'Bogura sandy/clay loam with pH 6.1 fits tuber formation cleanly',
        'Rabi cool daytime temperatures support 85–95 day maturity',
      ],
      estimatedGrowingDays: '85–100 days',
      waterRequirement: 'Moderate (3–4 light irrigations)',
      potentialRisks: ['Late blight during dense January fog', 'Cold storage price dip at peak harvest'],
      nextSteps: ['Use certified BADC/BARI seed tubers', 'Ensure raised ridge drainage'],
      uncertaintyNote: 'Sample demonstration record. Verify soil moisture locally before planting.',
    },
  },
  {
    id: 'rec-demo-2',
    createdAt: new Date('2026-11-20T09:00:00Z').toISOString(),
    districtId: 'bogura',
    season: 'Rabi',
    source: 'demo',
    crop: {
      cropId: 'mustard',
      cropName: 'Mustard (BARI Sarisha-14)',
      suitabilityLevel: 'High',
      reasons: [
        'Short 75–85 day Rabi window fits smoothly before Boro rice transplanting',
        'Low water need reduces dry-season diesel/irrigation expenditure',
      ],
      estimatedGrowingDays: '75–85 days',
      waterRequirement: 'Low (1–2 supplemental irrigations)',
      potentialRisks: ['Aphid build-up at pod stage', 'Alternaria leaf blight in humid spells'],
      nextSteps: ['Sow early November after Aman harvest', 'Consult Upazila Agriculture Office for boron/sulphur dose'],
    },
  },
];

const DEMO_ANALYSES: AnalysisRecord[] = [
  {
    id: 'ana-demo-1',
    type: 'disease',
    title: 'Rice Leaf Blast (Preliminary Sample Assessment)',
    summary: 'Diamond-shaped grey-brown lesions detected on leaf blade sample. Model-estimated confidence 84% (DEMO). Recommend Upazila Agriculture Extension confirmation.',
    district: 'Bogura',
    source: 'demo',
    createdAt: new Date('2026-11-24T14:20:00Z').toISOString(),
  },
  {
    id: 'ana-demo-2',
    type: 'weather',
    title: 'Bogura Rabi Moisture & Fungal Watch',
    summary: '76% morning humidity places Potato plots on Moderate fungal watch. Inspect lower leaves at sunrise.',
    district: 'Bogura',
    source: 'sample',
    createdAt: new Date('2026-11-23T07:45:00Z').toISOString(),
  },
  {
    id: 'ana-demo-3',
    type: 'crop',
    title: 'Rabi Crop Plan — Shibganj, Bogura',
    summary: 'Recommended Potato (BARI Alu-25) and Mustard (BARI Sarisha-14) for 4 bigha Clay Loam (pH 6.1).',
    district: 'Bogura',
    source: 'demo',
    createdAt: new Date('2026-11-22T10:15:00Z').toISOString(),
  },
];

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export const localFarmerRepo: FarmerRepo = {
  async getProfile() {
    const existing = safeRead<FarmerProfile | null>(KEYS.profile, null);
    if (!existing) {
      safeWrite(KEYS.profile, DEMO_FARMER_PROFILE);
      return DEMO_FARMER_PROFILE;
    }
    return existing;
  },
  async saveProfile(profile) {
    const updated = { ...profile, updatedAt: new Date().toISOString() };
    safeWrite(KEYS.profile, updated);
    return updated;
  },
  async getSavedRecommendations() {
    const existing = safeRead<SavedRecommendation[] | null>(KEYS.savedRecs, null);
    if (!existing) {
      safeWrite(KEYS.savedRecs, DEMO_SAVED_RECS);
      return DEMO_SAVED_RECS;
    }
    return existing;
  },
  async saveRecommendation(item) {
    const list = await this.getSavedRecommendations();
    const next = [item, ...list.filter((r) => r.id !== item.id)].slice(0, 30);
    safeWrite(KEYS.savedRecs, next);
    return next;
  },
  async removeRecommendation(id) {
    const list = await this.getSavedRecommendations();
    const next = list.filter((r) => r.id !== id);
    safeWrite(KEYS.savedRecs, next);
    return next;
  },
  async resetDemo() {
    safeWrite(KEYS.profile, DEMO_FARMER_PROFILE);
    safeWrite(KEYS.savedRecs, DEMO_SAVED_RECS);
    safeWrite(KEYS.analyses, DEMO_ANALYSES);
  },
};

export const localAnalysisRepo: AnalysisRepo = {
  async list(typeFilter: AnalysisType | 'all' = 'all') {
    const existing = safeRead<AnalysisRecord[] | null>(KEYS.analyses, null);
    const all = existing ?? DEMO_ANALYSES;
    if (!existing) {
      safeWrite(KEYS.analyses, DEMO_ANALYSES);
    }
    if (typeFilter === 'all') return all;
    return all.filter((item) => item.type === typeFilter);
  },
  async add(record) {
    const all = await this.list('all');
    const next = [record, ...all].slice(0, 50);
    safeWrite(KEYS.analyses, next);
    return next;
  },
  async clear() {
    safeWrite(KEYS.analyses, []);
  },
};

export const localChatRepo: ChatRepo = {
  async getMessages() {
    return safeRead<ChatHistoryItem[]>(KEYS.chat, []);
  },
  async saveMessages(messages) {
    safeWrite(KEYS.chat, messages.slice(-40));
  },
  async clear() {
    safeWrite(KEYS.chat, []);
  },
};
