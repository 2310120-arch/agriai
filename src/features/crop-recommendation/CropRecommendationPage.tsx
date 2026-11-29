import { zodResolver } from '@hookform/resolvers/zod';
import { Bookmark, BookmarkCheck, Calculator, Sprout } from 'lucide-react';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { DataSourceBadge } from '../../components/ui/DataSourceBadge';
import { DemoBanner } from '../../components/ui/DemoBanner';
import { DistrictSelect } from '../../components/ui/DistrictSelect';
import { ErrorState } from '../../components/ui/ErrorState';
import { CardSkeleton } from '../../components/ui/Skeleton';
import districtsData from '../../data/districts.bd.json';
import {
  CropRecommendResponseSchema,
  type CropRecommendResponse,
  type LandUnit,
  type RecommendedCropItem,
} from '../../lib/schemas';
import { analysisRepo, farmerRepo } from '../../repositories';
import { useAppStore } from '../../store/useAppStore';

const SOIL_TYPES = [
  'Floodplain Loam',
  'Clay Loam',
  'Sandy Loam',
  'Calcareous Floodplain Loam',
  'Piedmont Alluvial',
  'Red Terrace Clay',
  'Haor Clay Loam',
  'Peat & Basin Clay',
  'Saline Clay',
];

const formSchema = z.object({
  districtId: z.string().min(1),
  soilType: z.string().min(1),
  soilPh: z.number().min(0).max(14),
  landArea: z.number().positive(),
  landUnit: z.enum(['decimal', 'bigha', 'acre', 'hectare']),
  season: z.enum(['Rabi', 'Kharif-1', 'Kharif-2']),
  waterAvailability: z.enum(['Rainfed', 'Canal / River', 'Tubewell / Controlled']),
  preferredCategory: z.string().min(1),
});

type FormValues = z.infer<typeof formSchema>;

export function CropRecommendationPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const language = useAppStore((s) => s.language);
  const setPrefillProfitability = useAppStore((s) => s.setPrefillProfitability);

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<CropRecommendResponse | null>(null);
  const [lastSubmitted, setLastSubmitted] = useState<FormValues | null>(null);
  const [savedIds, setSavedIds] = useState<Record<string, boolean>>({});

  const {
    control,
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      districtId: 'bogura',
      soilType: 'Clay Loam',
      soilPh: 6.1,
      landArea: 2,
      landUnit: 'bigha',
      season: 'Rabi',
      waterAvailability: 'Tubewell / Controlled',
      preferredCategory: 'Any',
    },
  });

  const currentDistrict = districtsData.find((d) => d.id === watch('districtId')) ?? districtsData[0];

  const onSubmit = async (values: FormValues) => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/recommend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...values, language }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || 'Failed to generate crop recommendations.');
      }
      const json = await res.json();
      const validated = CropRecommendResponseSchema.parse(json);
      setResult(validated);
      setLastSubmitted(values);
      setSavedIds({});

      await analysisRepo.add({
        id: `crop-${Date.now()}`,
        type: 'crop',
        title: `${values.season} Crop Plan — ${currentDistrict.name}`,
        summary: validated.recommendations.map((r) => r.cropName).join(', '),
        district: currentDistrict.name,
        source: validated.source,
        createdAt: new Date().toISOString(),
      });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Network error.');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (crop: RecommendedCropItem) => {
    if (!result || !lastSubmitted) return;
    await farmerRepo.saveRecommendation({
      id: `rec-${crop.cropId}-${Date.now()}`,
      createdAt: new Date().toISOString(),
      districtId: lastSubmitted.districtId,
      season: lastSubmitted.season,
      source: result.source,
      crop,
    });
    setSavedIds((prev) => ({ ...prev, [crop.cropId]: true }));
  };

  const handleCalculateProfit = (crop: RecommendedCropItem) => {
    const area = lastSubmitted?.landArea ?? watch('landArea');
    const unit = (lastSubmitted?.landUnit ?? watch('landUnit')) as LandUnit;
    setPrefillProfitability({
      cropId: crop.cropId,
      landArea: area,
      landUnit: unit,
    });
    navigate('/profitability');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#1F2937]">
          {t('cropRec.title')}
        </h1>
        <p className="text-sm text-[#4B5563] mt-1">{t('cropRec.subtitle')}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Form Panel */}
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="lg:col-span-5 agri-card p-6 space-y-4"
          noValidate
        >
          <Controller
            name="districtId"
            control={control}
            render={({ field }) => (
              <DistrictSelect
                label={t('cropRec.districtLabel')}
                value={field.value}
                onChange={(d) => {
                  field.onChange(d.id);
                  setValue('soilType', d.primarySoil);
                  setValue('soilPh', d.soilPh);
                }}
              />
            )}
          />
          {errors.districtId && (
            <p className="text-xs text-[#DC2626]">{t('cropRec.errDistrict')}</p>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="soilType" className="block text-sm font-medium text-[#1F2937] mb-1.5">
                {t('cropRec.soilTypeLabel')}
              </label>
              <select
                id="soilType"
                {...register('soilType')}
                className="w-full rounded-lg border border-[#D1D9CE] bg-white px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
              >
                {SOIL_TYPES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="soilPh" className="block text-sm font-medium text-[#1F2937] mb-1.5">
                {t('cropRec.soilPhLabel')}
              </label>
              <input
                id="soilPh"
                type="number"
                step="0.1"
                min={0}
                max={14}
                {...register('soilPh', { valueAsNumber: true })}
                className="w-full rounded-lg border border-[#D1D9CE] bg-white px-3 py-2.5 text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
              />
              {errors.soilPh && <p className="text-xs text-[#DC2626] mt-1">{t('cropRec.errPh')}</p>}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="landArea" className="block text-sm font-medium text-[#1F2937] mb-1.5">
                {t('cropRec.landAreaLabel')}
              </label>
              <input
                id="landArea"
                type="number"
                step="0.1"
                min={0.1}
                {...register('landArea', { valueAsNumber: true })}
                className="w-full rounded-lg border border-[#D1D9CE] bg-white px-3 py-2.5 text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
              />
              {errors.landArea && (
                <p className="text-xs text-[#DC2626] mt-1">{t('cropRec.errArea')}</p>
              )}
            </div>

            <div>
              <label htmlFor="landUnit" className="block text-sm font-medium text-[#1F2937] mb-1.5">
                {t('cropRec.landUnitLabel')}
              </label>
              <select
                id="landUnit"
                {...register('landUnit')}
                className="w-full rounded-lg border border-[#D1D9CE] bg-white px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
              >
                <option value="decimal">Decimal (শতক)</option>
                <option value="bigha">Bigha (বিঘা · 33 dec)</option>
                <option value="acre">Acre (একর · 100 dec)</option>
                <option value="hectare">Hectare (হেক্টর)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="season" className="block text-sm font-medium text-[#1F2937] mb-1.5">
                {t('cropRec.seasonLabel')}
              </label>
              <select
                id="season"
                {...register('season')}
                className="w-full rounded-lg border border-[#D1D9CE] bg-white px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
              >
                <option value="Rabi">Rabi (Nov–Mar)</option>
                <option value="Kharif-1">Kharif-1 (Mar–Jun)</option>
                <option value="Kharif-2">Kharif-2 (Jul–Oct)</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="waterAvailability"
                className="block text-sm font-medium text-[#1F2937] mb-1.5"
              >
                {t('cropRec.waterLabel')}
              </label>
              <select
                id="waterAvailability"
                {...register('waterAvailability')}
                className="w-full rounded-lg border border-[#D1D9CE] bg-white px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
              >
                <option value="Tubewell / Controlled">Tubewell / Controlled</option>
                <option value="Canal / River">Canal / River Irrigation</option>
                <option value="Rainfed">Rainfed Only</option>
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="preferredCategory"
              className="block text-sm font-medium text-[#1F2937] mb-1.5"
            >
              {t('cropRec.categoryLabel')}
            </label>
            <select
              id="preferredCategory"
              {...register('preferredCategory')}
              className="w-full rounded-lg border border-[#D1D9CE] bg-white px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
            >
              <option value="Any">{language === 'bn' ? 'যেকোনো উপযুক্ত ফসল' : 'Any Suitable Crop'}</option>
              <option value="Rice">Rice / Cereals</option>
              <option value="Vegetables">Vegetables</option>
              <option value="Oilseeds & Pulses">Oilseeds & Pulses</option>
              <option value="Cash Crops / Spices">Cash Crops / Spices</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#14532D] px-5 py-3 text-sm font-semibold text-white hover:bg-[#0F4223] focus:outline-none focus:ring-2 focus:ring-[#22C55E] transition-colors cursor-pointer disabled:opacity-60"
          >
            <Sprout className="h-4 w-4" aria-hidden="true" />
            <span>{loading ? t('cropRec.generating') : t('cropRec.submitBtn')}</span>
          </button>
        </form>

        {/* Results Panel */}
        <div className="lg:col-span-7 space-y-4">
          {loading && (
            <>
              <CardSkeleton />
              <CardSkeleton />
            </>
          )}

          {!loading && errorMsg && (
            <ErrorState message={errorMsg} onRetry={handleSubmit(onSubmit)} />
          )}

          {!loading && !errorMsg && !result && (
            <div className="agri-card p-8 text-center space-y-2">
              <div className="mx-auto h-11 w-11 rounded-full bg-[#F1F5EE] text-[#14532D] flex items-center justify-center">
                <Sprout className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="font-display text-lg font-semibold text-[#1F2937]">
                {language === 'bn'
                  ? 'আপনার জমির তথ্য দিয়ে পরামর্শ পান'
                  : 'Enter your plot details to generate recommendations'}
              </h2>
              <p className="text-sm text-[#4B5563] max-w-md mx-auto">
                {language === 'bn'
                  ? 'ব্রি ও বারি ফসল তথ্যভাণ্ডার ব্যবহার করে আপনার জেলার উপযোগী ফসল নির্বাচন করা হবে।'
                  : 'Results are grounded in our Bangladesh BRRI/BARI crop catalog and clearly badged AI-GENERATED or DEMO.'}
              </p>
            </div>
          )}

          {!loading && result && (
            <div className="space-y-4">
              {result.source === 'demo' && result.demoReason && (
                <DemoBanner source="demo" message={result.demoReason} />
              )}

              {lastSubmitted && (
                <div className="agri-card px-4 py-3 text-xs text-[#4B5563] flex flex-wrap items-center justify-between gap-2">
                  <span>
                    <strong className="text-[#1F2937]">{t('cropRec.inputsUsed')}:</strong>{' '}
                    {currentDistrict.name} · {lastSubmitted.soilType} (pH {lastSubmitted.soilPh}) ·{' '}
                    {lastSubmitted.landArea} {lastSubmitted.landUnit} · {lastSubmitted.season}
                  </span>
                  <DataSourceBadge source={result.source} />
                </div>
              )}

              {result.recommendations.map((crop) => {
                const isSaved = Boolean(savedIds[crop.cropId]);
                return (
                  <div key={crop.cropId} className="agri-card p-6 space-y-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h3 className="font-display text-xl font-bold text-[#14532D]">
                          {crop.cropName}
                        </h3>
                        <p className="text-xs text-[#4B5563] mt-0.5">
                          {t('cropRec.growingPeriod')}: {crop.estimatedGrowingDays} ·{' '}
                          {t('cropRec.waterNeed')}: {crop.waterRequirement}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="rounded-full bg-[#DCFCE7] text-[#14532D] px-2.5 py-0.5 text-xs font-semibold">
                          {crop.suitabilityLevel}
                        </span>
                        <DataSourceBadge source={result.source} />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                      <div>
                        <h4 className="font-semibold text-[#1F2937] mb-1.5">
                          {language === 'bn' ? 'কেন উপযুক্ত' : 'Agronomic Reasons'}
                        </h4>
                        <ul className="list-disc pl-4 space-y-1 text-[#4B5563]">
                          {crop.reasons.map((r, i) => (
                            <li key={i}>{r}</li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <h4 className="font-semibold text-[#1F2937] mb-1.5">
                          {t('cropRec.risks')}
                        </h4>
                        <ul className="list-disc pl-4 space-y-1 text-[#4B5563]">
                          {crop.potentialRisks.map((r, i) => (
                            <li key={i}>{r}</li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-[#F1F5EE]">
                      <h4 className="text-sm font-semibold text-[#1F2937] mb-1">
                        {t('cropRec.nextSteps')}
                      </h4>
                      <ul className="list-disc pl-4 space-y-1 text-sm text-[#4B5563]">
                        {crop.nextSteps.map((s, i) => (
                          <li key={i}>{s}</li>
                        ))}
                      </ul>
                    </div>

                    {crop.uncertaintyNote && (
                      <p className="text-xs text-[#6B7280] italic">{crop.uncertaintyNote}</p>
                    )}

                    <div className="flex flex-wrap items-center gap-3 pt-2">
                      <button
                        type="button"
                        onClick={() => handleSave(crop)}
                        disabled={isSaved}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#D1D9CE] bg-white px-3.5 py-2 text-xs font-semibold text-[#14532D] hover:bg-[#F1F5EE] transition-colors cursor-pointer disabled:opacity-70"
                      >
                        {isSaved ? (
                          <BookmarkCheck className="h-4 w-4 text-[#22C55E]" aria-hidden="true" />
                        ) : (
                          <Bookmark className="h-4 w-4" aria-hidden="true" />
                        )}
                        <span>{isSaved ? t('cropRec.savedToProfile') : t('cropRec.saveToProfile')}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleCalculateProfit(crop)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#14532D] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#0F4223] transition-colors cursor-pointer"
                      >
                        <Calculator className="h-4 w-4" aria-hidden="true" />
                        <span>{t('cropRec.calcProfit')}</span>
                      </button>
                    </div>
                  </div>
                );
              })}

              <div className="rounded-xl border border-[#D1D9CE] bg-[#F1F5EE] p-4 text-xs text-[#1F2937]">
                {result.officerNote}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
