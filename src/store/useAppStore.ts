import { create } from 'zustand';
import type { DataSource, LandUnit, Language } from '../lib/schemas';

const LANG_STORAGE_KEY = 'agripredict_lang_v1';

function getInitialLanguage(): Language {
  try {
    const saved = localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === 'bn' || saved === 'en') return saved;
  } catch {
    // ignore
  }
  return 'en';
}

export interface ProfitabilityPrefill {
  cropId?: string;
  landArea?: number;
  landUnit?: LandUnit;
}

interface AppState {
  language: Language;
  setLanguage: (lang: Language) => void;
  toggleLanguage: () => void;

  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;

  geminiConfigured: boolean | null;
  setGeminiConfigured: (configured: boolean) => void;

  activePageSource: DataSource;
  setActivePageSource: (source: DataSource) => void;

  prefillProfitability: ProfitabilityPrefill | null;
  setPrefillProfitability: (prefill: ProfitabilityPrefill | null) => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  language: getInitialLanguage(),
  setLanguage: (lang) => {
    try {
      localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // ignore
    }
    set({ language: lang });
  },
  toggleLanguage: () => {
    const next: Language = get().language === 'en' ? 'bn' : 'en';
    get().setLanguage(next);
  },

  sidebarOpen: false,
  setSidebarOpen: (open) => set({ sidebarOpen: open }),

  geminiConfigured: null,
  setGeminiConfigured: (configured) => set({ geminiConfigured: configured }),

  activePageSource: 'demo',
  setActivePageSource: (source) => set({ activePageSource: source }),

  prefillProfitability: null,
  setPrefillProfitability: (prefill) => set({ prefillProfitability: prefill }),
}));
