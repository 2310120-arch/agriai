import { Building2, Clock, ShieldCheck, Sprout, Users } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { DataSourceBadge } from '../../components/ui/DataSourceBadge';
import { DemoBanner } from '../../components/ui/DemoBanner';
import { useAppStore } from '../../store/useAppStore';

const FIELD_IMG = '/src/assets/images/field_agronomy_inspection_1795912880430.jpg';

export function AboutPage() {
  const { t } = useTranslation();
  const language = useAppStore((s) => s.language);
  const isBn = language === 'bn';

  const pricingPlans = [
    {
      name: isBn ? 'কৃষক ফ্রি টিয়ার' : 'Smallholder Free Tier',
      target: isBn ? 'ব্যক্তিগত ক্ষুদ্র ও প্রান্তিক কৃষক' : 'For individual smallholder farmers',
      price: '৳0 / month',
      limits: isBn
        ? ['৬৪ জেলার লাইভ ওপেন-মেটিও আবহাওয়া ঝুঁকি', 'লাভ-ক্ষতি ক্যালকুলেটর (অসীমিত)', 'সাপ্তাহিক এআই ফসল ও রোগ পরীক্ষা (সীমিত)']
        : [
            'Live Open-Meteo weather & rule-based risk alerts',
            'Unlimited deterministic BDT profitability calculator',
            'Up to 10 AI crop/leaf assessments per month',
          ],
    },
    {
      name: isBn ? 'বাণিজ্যিক খামার প্রো' : 'Commercial Farm Pro',
      target: isBn ? 'বড় ও বাণিজ্যিক খামার' : 'For commercial & multi-plot farms',
      price: '৳490 / month (Illustrative)',
      limits: isBn
        ? ['সীমাহীন এআই ফসল পরামর্শ ও পাতার ছবি পরীক্ষা', 'বহু-প্লট সংরক্ষণ ও মৌসুমি ইতিহাস রপ্তানি', 'অগ্রাধিকার দ্বিভাষিক সহায়ক']
        : [
            'Unlimited AI crop recommendations & leaf inspections',
            'Multi-plot history tracking & seasonal planning',
            'Priority bilingual EN/Bangla agronomy Q&A',
          ],
    },
    {
      name: isBn ? 'সমবায় ও এন্টারপ্রাইজ' : 'Cooperative & Agribusiness API',
      target: isBn ? 'কৃষি সমবায়, এনজিও ও ডিলার' : 'For cooperatives, NGOs & agribusinesses',
      price: 'Custom / seat (Illustrative)',
      limits: isBn
        ? ['জেলা ও ইউনিয়ন ভিত্তিক সমষ্টিগত ড্যাশবোর্ড', 'উপজেলা কৃষি কর্মকর্তা যাচাই ওয়ার্কফ্লো', 'সম্ভাব্য সাপ্লাই-চেইন চাহিদা পূর্বাভাস']
        : [
            'Regional cooperative dashboard across field officers',
            'Extension-officer escalation & audit trail',
            'Potential seasonal demand & input forecasting feeds',
          ],
    },
  ];

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#1F2937]">
          {t('about.title')}
        </h1>
        <p className="text-sm text-[#4B5563] mt-1">{t('about.subtitle')}</p>
      </div>

      {/* Non-affiliation Notice */}
      <DemoBanner source="demo" message={t('about.disclaimerBox')} />

      {/* Problem & Solution */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 agri-card p-6 space-y-5">
          <div>
            <h2 className="font-display text-xl font-bold text-[#14532D]">
              {isBn ? 'বাংলাদেশের কৃষি চ্যালেঞ্জ' : 'The Agricultural Problem in Bangladesh'}
            </h2>
            <p className="text-sm text-[#4B5563] mt-2 leading-relaxed">
              {isBn
                ? 'বাংলাদেশের ক্ষুদ্র কৃষকরা মৌসুমি আবহাওয়ার আকস্মিক পরিবর্তন, মাটির ধরন অনুযায়ী সঠিক ফসল নির্বাচনের অভাব, দেরিতে রোগ শনাক্তকরণ এবং মধ্যস্বত্বভোগীদের বাজারদরের তথ্যের অসামঞ্জস্যের কারণে আর্থিকভাবে ক্ষতিগ্রস্ত হন।'
                : 'Smallholder farmers across Bangladesh face sudden weather volatility (haor flash floods, northern fog late blight, coastal salinity), mismatched crop-to-soil selection, delayed disease recognition, and opaque wholesale price visibility.'}
            </p>
          </div>

          <div className="pt-4 border-t border-[#F1F5EE]">
            <h2 className="font-display text-xl font-bold text-[#14532D]">
              {isBn ? 'আমাদের সমাধান ও স্বচ্ছতা নীতি' : 'Proposed AI Solution & Honesty Architecture'}
            </h2>
            <p className="text-sm text-[#4B5563] mt-2 leading-relaxed">
              {isBn
                ? 'অ্যাগ্রিপ্রেডিক্ট এআই ব্রি (BRRI), বারি (BARI) ও এসআরডিআই (SRDI) তথ্যের সাথে লাইভ ওপেন-মেটিও আবহাওয়া এবং জেমিনি এআই-কে যুক্ত করে। প্রতিটি কার্ডে তথ্যের উৎস (LIVE, AI-GENERATED, SAMPLE বা ESTIMATE) স্পষ্টভাবে দেখানো হয় এবং কোনো রাসায়নিক মাত্রা দেওয়া হয় না।'
                : 'AgriPredict AI pairs curated BRRI/BARI/SRDI agronomy data with live Open-Meteo weather rules, deterministic BDT profitability math, and Gemini multimodal guidance. Every output explicitly badges its data source and defers lab diagnoses and pesticide dosing to Upazila Agriculture Officers (DAE).'}
            </p>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl overflow-hidden border border-[#E2E8DF]">
          <img
            src={FIELD_IMG}
            alt="Bangladeshi farmer and agronomist inspecting rice stalks"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover min-h-[260px]"
          />
        </div>
      </div>

      {/* Target Customers & Potential Ecosystem Value */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="agri-card p-6 space-y-3">
          <div className="flex items-center gap-2 text-[#14532D]">
            <Users className="h-5 w-5" aria-hidden="true" />
            <h2 className="font-display text-lg font-bold">
              {isBn ? 'লক্ষ্যভিত্তিক ব্যবহারকারী' : 'Target Customer Segments'}
            </h2>
          </div>
          <ul className="list-disc pl-5 space-y-1.5 text-sm text-[#4B5563]">
            <li>Smallholder farmers (marginal & medium plots across 64 districts)</li>
            <li>Commercial farms & contract growers (potato, maize, mango, rice)</li>
            <li>Farmer cooperatives & field extension NGOs</li>
            <li>Certified seed & agricultural input dealers</li>
            <li>Agribusinesses & institutional agricultural researchers</li>
          </ul>
        </div>

        <div className="agri-card p-6 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-[#14532D]">
              <Building2 className="h-5 w-5" aria-hidden="true" />
              <h2 className="font-display text-lg font-bold">
                {isBn ? 'কৃষি-বাণিজ্যে সম্ভাব্য উপযোগিতা' : 'Potential Value for Agribusinesses'}
              </h2>
            </div>
            <DataSourceBadge source="demo" />
          </div>
          <p className="text-sm text-[#4B5563] leading-relaxed">
            {isBn
              ? 'ভবিষ্যতে এসিআই অ্যাগ্রিবিজনেস-এর মতো বৃহৎ কৃষি প্রতিষ্ঠানের জন্য এটি মৌসুমি বীজ চাহিদা পূর্বাভাস, চুক্তিবদ্ধ কৃষক মনিটরিং এবং প্রদর্শনী খামারের ডিজিটাল সহায়তায় সম্ভাব্য ভূমিকা রাখতে পারে। (উল্লেখ্য: কোনো প্রতিষ্ঠানের সাথে বিদ্যমান অংশীদারিত্ব দাবি করা হয়নি।)'
              : 'As an illustrative ecosystem fit, a large agribusiness such as ACI Agribusiness could hypothetically use aggregated regional crop intent and weather-risk telemetry to align certified seed distribution and contract-grower advisory. No existing partnership, endorsement, or data agreement is claimed.'}
          </p>
        </div>
      </div>

      {/* Pricing Comparison */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-xl font-bold text-[#1F2937]">
            {isBn ? 'সম্ভাব্য আয় মডেল ও মূল্য পরিকল্পনা' : 'Illustrative Revenue Model & Pricing Tiers'}
          </h2>
          <DataSourceBadge source="demo" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {pricingPlans.map((plan) => (
            <div key={plan.name} className="agri-card p-6 flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <p className="text-xs font-semibold text-[#14532D]">{plan.target}</p>
                <h3 className="font-display text-lg font-bold text-[#1F2937]">{plan.name}</h3>
                <p className="font-display text-xl font-bold text-[#14532D] tabular-nums">
                  {plan.price}
                </p>
                <ul className="list-disc pl-4 space-y-1.5 text-sm text-[#4B5563] pt-2">
                  {plan.limits.map((l, idx) => (
                    <li key={idx}>{l}</li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 5-Minute Pitch Demo Script & Known Limitations */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="agri-card p-6 space-y-3">
          <div className="flex items-center gap-2 text-[#14532D]">
            <Clock className="h-5 w-5" aria-hidden="true" />
            <h2 className="font-display text-lg font-bold">5-Minute Pitch Demo Script</h2>
          </div>
          <ol className="list-decimal pl-5 space-y-2 text-sm text-[#4B5563]">
            <li>
              <strong className="text-[#1F2937]">0:00–1:00 Landing & Honesty Rule:</strong> Show EN/বাংলা switch and DataSourceBadge labels (no fake live claims).
            </li>
            <li>
              <strong className="text-[#1F2937]">1:00–2:00 Live Weather Risk (/weather):</strong> Pick Bogura or Sunamganj to show live Open-Meteo telemetry + rule-based Flood/Fungal thresholds.
            </li>
            <li>
              <strong className="text-[#1F2937]">2:00–3:15 Crop Advisor → Profitability:</strong> Run Rabi recommendation, click &ldquo;Calculate profitability&rdquo; to pre-fill BDT break-even calculator.
            </li>
            <li>
              <strong className="text-[#1F2937]">3:15–4:15 Disease Check & Assistant:</strong> Run the Rice Leaf Blast demo sample, highlight EXIF stripping, zero pesticide dosages, and DAE officer referral.
            </li>
            <li>
              <strong className="text-[#1F2937]">4:15–5:00 Profile & Business Model:</strong> Show saved recommendations in Farmer Profile and non-affiliated agribusiness ecosystem fit.
            </li>
          </ol>
        </div>

        <div className="agri-card p-6 space-y-3">
          <div className="flex items-center gap-2 text-[#14532D]">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            <h2 className="font-display text-lg font-bold">Known Limitations & Next Phase</h2>
          </div>
          <ul className="list-disc pl-5 space-y-2 text-sm text-[#4B5563]">
            <li>
              <strong className="text-[#1F2937]">Market Prices:</strong> Sample seed data until verified DAM/TCB feed ingestion is connected.
            </li>
            <li>
              <strong className="text-[#1F2937]">Disease Vision:</strong> Uses general multimodal reasoning (preliminary only), not a specialized BRRI/PlantVillage plant-pathology classifier.
            </li>
            <li>
              <strong className="text-[#1F2937]">Persistence:</strong> Runs on browser localStorage via Repository Pattern; ready to swap to Supabase Postgres + Auth.
            </li>
            <li>
              <strong className="text-[#1F2937]">Offline Rural Access:</strong> Future phase adds PWA service-worker caching and SMS/WhatsApp alert delivery.
            </li>
          </ul>
          <div className="pt-2 flex items-center gap-2 text-xs text-[#14532D] font-semibold">
            <Sprout className="h-4 w-4" aria-hidden="true" />
            <span>AgriPredict AI · Demonstration Prototype</span>
          </div>
        </div>
      </div>
    </div>
  );
}
