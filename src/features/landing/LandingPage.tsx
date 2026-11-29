import {
  ArrowRight,
  Calculator,
  CloudRain,
  Compass,
  Leaf,
  MessageSquare,
  Sprout,
  TrendingUp,
} from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { LanguageSwitcher } from '../../app/LanguageSwitcher';
import { DataSourceBadge } from '../../components/ui/DataSourceBadge';

const HERO_IMG = '/src/assets/images/hero_bangladesh_rice_1795912879190.jpg';
const FIELD_IMG = '/src/assets/images/field_agronomy_inspection_1795912880430.jpg';
const HARVEST_IMG = '/src/assets/images/bangladesh_crop_harvest_1795912879806.jpg';

function ResilientPhoto({
  src,
  alt,
  className = '',
}: {
  src: string;
  alt: string;
  className?: string;
}) {
  const [errored, setErrored] = useState(false);

  if (errored) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#14532D] to-[#22C55E]/70 text-white p-6 ${className}`}
      >
        <Sprout className="h-10 w-10 mb-2 opacity-90" aria-hidden="true" />
        <p className="text-xs font-medium text-center opacity-90 max-w-xs">{alt}</p>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setErrored(true)}
      className={className}
    />
  );
}

export function LandingPage() {
  const { t, i18n } = useTranslation();
  const isBn = i18n.language === 'bn';

  const capabilities = [
    {
      to: '/crop-recommendation',
      icon: Sprout,
      badge: 'ai' as const,
      title: isBn ? 'এআই ফসল পরামর্শ' : 'AI Crop Advisor',
      desc: isBn
        ? '৬৪ জেলার মাটি, pH ও মৌসুম (রবি, খরিফ-১, খরিফ-২) অনুযায়ী ব্রি/বারি-ভিত্তিক ফসল সুপারিশ।'
        : 'District-aware crop selection grounded in BRRI, BARI, and DAE seasonal agronomy across all 64 districts.',
    },
    {
      to: '/disease-detection',
      icon: Leaf,
      badge: 'ai' as const,
      title: isBn ? 'রোগ শনাক্তকরণ (প্রাথমিক)' : 'Preliminary Disease Check',
      desc: isBn
        ? 'ডিভাইসে EXIF তথ্য মুছে পাতার ছবি বিশ্লেষণ এবং উপজেলা কৃষি কর্মকর্তার কাছে যাওয়ার দিকনির্দেশনা।'
        : 'Client-side compressed leaf photo inspection with EXIF stripping, preventive tips, and officer referral.',
    },
    {
      to: '/weather',
      icon: CloudRain,
      badge: 'live' as const,
      title: isBn ? 'লাইভ আবহাওয়া ও ঝুঁকি' : 'Live Weather & Crop Risk',
      desc: isBn
        ? 'ওপেন-মেটিও লাইভ পূর্বাভাসের সাথে বন্যা, তাপদাহ ও ছত্রাক রোগের স্বচ্ছ নিয়মভিত্তিক সতর্কতা।'
        : 'Real-time Open-Meteo 7-day forecasts paired with transparent flood, heat-stress, and fungal risk rules.',
    },
    {
      to: '/market',
      icon: TrendingUp,
      badge: 'sample' as const,
      title: isBn ? 'বাজারদর ও প্রবণতা' : 'Market Price Intelligence',
      desc: isBn
        ? 'কেজি ও মণ (৪০ কেজি) প্রতি আঞ্চলিক পাইকারি দর এবং ৭/৩০/৯০ দিনের নমুনা প্রবণতা।'
        : 'Regional wholesale benchmarks in BDT per kg or 40 kg maund with 7/30/90-day trend charts (sample data).',
    },
    {
      to: '/profitability',
      icon: Calculator,
      badge: 'estimate' as const,
      title: isBn ? 'লাভ-ক্ষতি ক্যালকুলেটর' : 'Profitability Estimator',
      desc: isBn
        ? 'বিঘা, শতক, একর ও হেক্টর অনুযায়ী উৎপাদন ব্যয়, মুনাফা ও সম-আয় (Break-even) মূল্য হিসাব।'
        : 'Deterministic cost, margin, and break-even price math in BDT across decimal, bigha, acre, and hectare.',
    },
    {
      to: '/assistant',
      icon: MessageSquare,
      badge: 'ai' as const,
      title: isBn ? 'দ্বিভাষিক এআই সহায়ক' : 'Bilingual Farming Assistant',
      desc: isBn
        ? 'বাংলা ও ইংরেজিতে সহজ কৃষি পরামর্শ — বালাইনাশকের মাত্রা ছাড়া নিরাপদ ও প্রাসঙ্গিক উত্তর।'
        : 'Plain-language EN/Bangla agronomy Q&A tailored to Bangladesh cropping calendars with strict safety guardrails.',
    },
  ];

  return (
    <div className="min-h-screen bg-[#F8FAF5] text-[#1F2937]">
      {/* Clean 3-Zone Top Bar */}
      <header className="sticky top-0 z-30 bg-[#F8FAF5]/95 backdrop-blur-sm border-b border-[#E2E8DF]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-6">
          <Link
            to="/"
            className="flex items-center gap-2.5 font-display text-lg font-bold tracking-tight text-[#14532D] whitespace-nowrap shrink-0"
          >
            <span className="h-8 w-8 rounded-lg bg-[#14532D] text-white flex items-center justify-center shrink-0">
              <Compass className="h-4 w-4" aria-hidden="true" />
            </span>
            <span>{t('brand')}</span>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#374151]">
            <a
              href="#capabilities"
              className="hover:text-[#14532D] transition-colors whitespace-nowrap shrink-0"
            >
              {t('landing.topCapabilities')}
            </a>
            <a
              href="#how-it-works"
              className="hover:text-[#14532D] transition-colors whitespace-nowrap shrink-0"
            >
              {t('landing.topWorkflow')}
            </a>
            <a
              href="#impact"
              className="hover:text-[#14532D] transition-colors whitespace-nowrap shrink-0"
            >
              {t('landing.topImpact')}
            </a>
            <Link
              to="/about"
              className="hover:text-[#14532D] transition-colors whitespace-nowrap shrink-0"
            >
              {t('landing.topBusiness')}
            </Link>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <LanguageSwitcher />
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#14532D] px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-[#0F4223] transition-colors whitespace-nowrap shrink-0"
            >
              <span>{t('common.openWorkspace')}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-10 pb-14 lg:pt-14 lg:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#14532D]">
              {t('landing.heroKicker')}
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-[#1F2937] leading-[1.12]">
              {t('landing.heroHeadline')}
            </h1>
            <p className="text-base sm:text-lg text-[#4B5563] leading-relaxed max-w-xl">
              {t('landing.heroSubtitle')}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-2 rounded-lg bg-[#14532D] px-6 py-3 text-sm font-semibold text-white hover:bg-[#0F4223] focus:outline-none focus:ring-2 focus:ring-[#22C55E] transition-colors whitespace-nowrap"
              >
                <span>{t('common.getStarted')}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <a
                href="#capabilities"
                className="inline-flex items-center gap-2 rounded-lg border border-[#D1D9CE] bg-white px-5 py-3 text-sm font-semibold text-[#1F2937] hover:bg-[#F1F5EE] transition-colors whitespace-nowrap"
              >
                <span>{t('common.exploreFeatures')}</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative h-full min-h-[280px] sm:min-h-[360px] rounded-2xl overflow-hidden border border-[#E2E8DF] shadow-sm">
              <ResilientPhoto
                src={HERO_IMG}
                alt="Emerald rice paddy fields in rural Bangladesh at golden hour sunrise"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent pointer-events-none" />
              <div className="absolute bottom-4 left-4 right-4 text-white flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs sm:text-sm font-medium">
                  {isBn
                    ? 'ব্রি ও বারি ফসল তথ্য · ওপেন-মেটিও লাইভ আবহাওয়া · ৬৪ জেলা'
                    : 'BRRI & BARI Grounded · Open-Meteo Live Weather · 64 Districts'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Demonstration Figures Strip */}
        <div id="impact" className="mt-12 agri-card p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-5 border-b border-[#F1F5EE]">
            <span className="text-xs font-semibold text-[#4B5563]">
              {t('landing.demoStripLabel')}
            </span>
            <DataSourceBadge source="demo" />
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            <div>
              <p className="font-display text-2xl sm:text-3xl font-bold text-[#14532D] tabular-nums">
                {t('landing.statDistricts')}
              </p>
              <p className="text-xs sm:text-sm text-[#4B5563] mt-1">{t('landing.statDistrictsSub')}</p>
            </div>
            <div>
              <p className="font-display text-2xl sm:text-3xl font-bold text-[#14532D] tabular-nums">
                {t('landing.statCrops')}
              </p>
              <p className="text-xs sm:text-sm text-[#4B5563] mt-1">{t('landing.statCropsSub')}</p>
            </div>
            <div>
              <p className="font-display text-2xl sm:text-3xl font-bold text-[#14532D] tabular-nums">
                {t('landing.statSeasons')}
              </p>
              <p className="text-xs sm:text-sm text-[#4B5563] mt-1">{t('landing.statSeasonsSub')}</p>
            </div>
            <div>
              <p className="font-display text-2xl sm:text-3xl font-bold text-[#14532D] tabular-nums">
                {t('landing.statBilingual')}
              </p>
              <p className="text-xs sm:text-sm text-[#4B5563] mt-1">{t('landing.statBilingualSub')}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Six Capabilities Section */}
      <section id="capabilities" className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="max-w-2xl mb-8">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1F2937]">
            {t('landing.capabilitiesTitle')}
          </h2>
          <p className="text-sm sm:text-base text-[#4B5563] mt-2 leading-relaxed">
            {t('landing.capabilitiesSub')}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {capabilities.map((cap) => {
            const Icon = cap.icon;
            return (
              <Link
                key={cap.to}
                to={cap.to}
                className="agri-card-interactive p-6 flex flex-col justify-between gap-4 group"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="h-10 w-10 rounded-xl bg-[#F1F5EE] text-[#14532D] flex items-center justify-center">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <DataSourceBadge source={cap.badge} />
                  </div>
                  <h3 className="font-display text-lg font-semibold text-[#1F2937] group-hover:text-[#14532D] transition-colors">
                    {cap.title}
                  </h3>
                  <p className="text-sm text-[#4B5563] leading-relaxed">{cap.desc}</p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#14532D]">
                  <span>{isBn ? 'খুলুন' : 'Open tool'}</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* How It Works + Agricultural Photography */}
      <section id="how-it-works" className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-7 agri-card p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1F2937]">
                {t('landing.howTitle')}
              </h2>
            </div>

            <div className="space-y-6 divide-y divide-[#F1F5EE]">
              <div className="pt-2">
                <h3 className="font-display text-base font-semibold text-[#14532D]">
                  {t('landing.howStep1Title')}
                </h3>
                <p className="text-sm text-[#4B5563] mt-1 leading-relaxed">
                  {t('landing.howStep1Desc')}
                </p>
              </div>
              <div className="pt-5">
                <h3 className="font-display text-base font-semibold text-[#14532D]">
                  {t('landing.howStep2Title')}
                </h3>
                <p className="text-sm text-[#4B5563] mt-1 leading-relaxed">
                  {t('landing.howStep2Desc')}
                </p>
              </div>
              <div className="pt-5">
                <h3 className="font-display text-base font-semibold text-[#14532D]">
                  {t('landing.howStep3Title')}
                </h3>
                <p className="text-sm text-[#4B5563] mt-1 leading-relaxed">
                  {t('landing.howStep3Desc')}
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
            <div className="rounded-2xl overflow-hidden border border-[#E2E8DF] aspect-[4/3]">
              <ResilientPhoto
                src={FIELD_IMG}
                alt="Bangladeshi farmer and agronomist inspecting rice stalks in morning field"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="rounded-2xl overflow-hidden border border-[#E2E8DF] aspect-[4/3]">
              <ResilientPhoto
                src={HARVEST_IMG}
                alt="Diverse Bangladesh crop plots with golden mustard, winter vegetables, and rice"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-14">
        <div className="rounded-2xl bg-[#14532D] text-white p-8 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="max-w-xl space-y-2">
            <h2 className="font-display text-2xl font-bold">{t('landing.ctaTitle')}</h2>
            <p className="text-sm sm:text-base text-[#DCFCE7] leading-relaxed">
              {t('landing.ctaSub')}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-2 rounded-lg bg-white px-5 py-2.5 text-sm font-semibold text-[#14532D] hover:bg-[#F8FAF5] transition-colors whitespace-nowrap"
            >
              <span>{t('common.getStarted')}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              to="/about"
              className="inline-flex items-center gap-2 rounded-lg border border-white/30 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/10 transition-colors whitespace-nowrap"
            >
              <span>{t('nav.about')}</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Quiet Footer */}
      <footer className="border-t border-[#E2E8DF] bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-xs text-[#4B5563]">
          <div className="space-y-1">
            <p className="font-display font-semibold text-[#14532D] text-sm">{t('brand')}</p>
            <p>{t('common.noPartnership')}</p>
          </div>
          <div className="flex flex-wrap items-center gap-5 font-medium">
            <Link to="/dashboard" className="hover:text-[#14532D]">
              {t('nav.dashboard')}
            </Link>
            <Link to="/weather" className="hover:text-[#14532D]">
              {t('nav.weather')}
            </Link>
            <Link to="/profitability" className="hover:text-[#14532D]">
              {t('nav.profitability')}
            </Link>
            <Link to="/about" className="hover:text-[#14532D]">
              {t('nav.about')}
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
