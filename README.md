# AgriPredict AI

Bilingual (English / বাংলা) agricultural decision-intelligence platform designed for Bangladesh's cropping seasons (`Rabi`, `Kharif-1`, `Kharif-2`), 64 districts, and BRRI/BARI/DAE crop guidance.

> **Disclaimer:** AgriPredict AI is a demonstration and business-innovation project. No partnership, endorsement, or data agreement with any agribusiness or government agency is claimed.

## Features & Data Transparency

Every output explicitly displays a source badge (`LIVE`, `AI-GENERATED`, `DEMO`, `SAMPLE`, or `ESTIMATE`):

1. **Landing (`/`)**: Value proposition, demonstration figures, 6 tool previews, and workflow overview.
2. **Dashboard (`/dashboard`)**: Sample farm KPIs, Recharts yield/moisture trends, district alerts, and working district/season/search filters.
3. **AI Crop Recommendation (`/crop-recommendation`)**: 64-district searchable selector, SRDI soil & pH validation, grounded Gemini suggestions, Save to Profile, and direct pre-fill to the Profitability Calculator.
4. **AI Disease Detection (`/disease-detection`)**: Client-side image compression + EXIF GPS stripping, Gemini multimodal preliminary inspection, no pesticide dosages, Upazila Agriculture Officer (DAE) referral, and a clearly badged Rice Leaf Blast demo example.
5. **Weather Intelligence (`/weather`)**: Live Open-Meteo 7-day forecasts (with automatic labelled sample fallback), transparent rule-based Flood/Heat/Fungal risk panel, and AI weather advisory.
6. **Market Price Intelligence (`/market`)**: Sample regional BDT prices per kg / 40 kg maund with 7/30/90-day trend charts.
7. **Profitability Calculator (`/profitability`)**: Deterministic BDT cost, margin, and break-even price math (unit-tested) with optional AI interpretation.
8. **AI Farming Assistant (`/assistant`)**: Streaming EN/বাংলা agronomy Q&A with strict safety rules.
9. **Farmer Profile (`/profile`)**: Repository-backed profile, saved recommendations, and filterable analysis history.
10. **About & Business Model (`/about`)**: Problem statement, revenue tiers, non-affiliated agribusiness ecosystem fit, 5-minute demo script, and known limitations.

## Setup & Commands

```bash
# Install dependencies
npm install

# Configure environment variables (copy .env.example to .env)
# GEMINI_API_KEY, GEMINI_MODEL="gemini-4-hydrogen", optional VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY

# Run full-stack dev server on port 3000
npm run dev

# Run deterministic unit tests (profitability & weather risk)
npm test

# Type-check & production build
npm run lint
npm run build
npm start
```
