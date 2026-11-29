import { zodResolver } from '@hookform/resolvers/zod';
import { Calculator, Sparkles } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { z } from 'zod';
import { DataSourceBadge } from '../../components/ui/DataSourceBadge';
import { DemoBanner } from '../../components/ui/DemoBanner';
import { ErrorState } from '../../components/ui/ErrorState';
import { KpiCard } from '../../components/ui/KpiCard';
import cropsData from '../../data/crops.bd.json';
import { formatBdt } from '../../lib/format';
import { calculateProfitability, toDecimals } from '../../lib/profitability';
import type { DataSource, LandUnit } from '../../lib/schemas';
import { useAppStore } from '../../store/useAppStore';

const formSchema = z.object({
  cropId: z.string().min(1),
  landArea: z.number().positive(),
  landUnit: z.enum(['decimal', 'bigha', 'acre', 'hectare']),
  seedCostBdt: z.number().min(0),
  fertilizerCostBdt: z.number().min(0),
  labourCostBdt: z.number().min(0),
  irrigationCostBdt: z.number().min(0),
  transportCostBdt: z.number().min(0),
  expectedYieldUnits: z.number().min(0),
  sellingPricePerUnitBdt: z.number().min(0),
});

type FormValues = z.infer<typeof formSchema>;

const BREAKDOWN_COLORS = ['#14532D', '#22C55E', '#4ADE80', '#EAB308', '#6B7280'];

export function ProfitabilityPage() {
  const { t } = useTranslation();
  const language = useAppStore((s) => s.language);
  const prefill = useAppStore((s) => s.prefillProfitability);
  const setPrefill = useAppStore((s) => s.setPrefillProfitability);

  const [insightLoading, setInsightLoading] = useState(false);
  const [insightError, setInsightError] = useState<string | null>(null);
  const [insight, setInsight] = useState<{ source: DataSource; text: string; demoReason?: string } | null>(null);

  const defaultCrop = cropsData.find((c) => c.id === (prefill?.cropId ?? 'boro-rice')) ?? cropsData[0];
  const initialArea = prefill?.landArea ?? 1;
  const initialUnit: LandUnit = prefill?.landUnit ?? 'bigha';
  const initialDecimals = toDecimals(initialArea, initialUnit);

  const {
    register,
    watch,
    setValue,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    mode: 'onChange',
    defaultValues: {
      cropId: defaultCrop.id,
      landArea: initialArea,
      landUnit: initialUnit,
      seedCostBdt: Math.round(initialDecimals * 75),
      fertilizerCostBdt: Math.round(initialDecimals * 140),
      labourCostBdt: Math.round(initialDecimals * 240),
      irrigationCostBdt: Math.round(initialDecimals * 105),
      transportCostBdt: Math.round(initialDecimals * 45),
      expectedYieldUnits: Number((initialDecimals * defaultCrop.refYieldPerDecimal).toFixed(1)),
      sellingPricePerUnitBdt: defaultCrop.refPriceBdtPerUnit,
    },
  });

  useEffect(() => {
    if (prefill) {
      const targetCrop = cropsData.find((c) => c.id === prefill.cropId) ?? cropsData[0];
      const area = prefill.landArea ?? 1;
      const unit = prefill.landUnit ?? 'bigha';
      const decimals = toDecimals(area, unit);
      setValue('cropId', targetCrop.id);
      setValue('landArea', area);
      setValue('landUnit', unit);
      setValue('expectedYieldUnits', Number((decimals * targetCrop.refYieldPerDecimal).toFixed(1)));
      setValue('sellingPricePerUnitBdt', targetCrop.refPriceBdtPerUnit);
      setPrefill(null);
    }
  }, [prefill, setPrefill, setValue]);

  const values = watch();
  const selectedCrop = useMemo(
    () => cropsData.find((c) => c.id === values.cropId) ?? cropsData[0],
    [values.cropId],
  );

  const handleCropChange = (newCropId: string) => {
    const nextCrop = cropsData.find((c) => c.id === newCropId);
    if (!nextCrop) return;
    setValue('cropId', nextCrop.id);
    const area = Number(values.landArea) > 0 ? Number(values.landArea) : 1;
    const decimals = toDecimals(area, values.landUnit);
    setValue('expectedYieldUnits', Number((decimals * nextCrop.refYieldPerDecimal).toFixed(1)));
    setValue('sellingPricePerUnitBdt', nextCrop.refPriceBdtPerUnit);
    setInsight(null);
  };

  const calculation = useMemo(() => {
    try {
      return calculateProfitability({
        landArea: Number(values.landArea) || 0.01,
        landUnit: values.landUnit,
        seedCostBdt: Math.max(0, Number(values.seedCostBdt) || 0),
        fertilizerCostBdt: Math.max(0, Number(values.fertilizerCostBdt) || 0),
        labourCostBdt: Math.max(0, Number(values.labourCostBdt) || 0),
        irrigationCostBdt: Math.max(0, Number(values.irrigationCostBdt) || 0),
        transportCostBdt: Math.max(0, Number(values.transportCostBdt) || 0),
        expectedYieldUnits: Math.max(0, Number(values.expectedYieldUnits) || 0),
        sellingPricePerUnitBdt: Math.max(0, Number(values.sellingPricePerUnitBdt) || 0),
      });
    } catch {
      return null;
    }
  }, [values]);

  const chartData = useMemo(() => {
    if (!calculation) return [];
    const labels: Record<string, string> = {
      seed: language === 'bn' ? 'বীজ' : 'Seed',
      fertilizer: language === 'bn' ? 'সার' : 'Fertilizer',
      labour: language === 'bn' ? 'মজুরি' : 'Labour',
      irrigation: language === 'bn' ? 'সেচ' : 'Irrigation',
      transport: language === 'bn' ? 'পরিবহন' : 'Transport',
    };
    return calculation.costBreakdown.map((c) => ({
      name: labels[c.key],
      amountBdt: c.amountBdt,
      sharePct: c.sharePct,
    }));
  }, [calculation, language]);

  const handleGetInsight = async () => {
    if (!calculation) return;
    setInsightLoading(true);
    setInsightError(null);
    try {
      const res = await fetch('/api/insight', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cropName: language === 'bn' ? selectedCrop.nameBn : selectedCrop.name,
          areaDecimals: calculation.areaDecimals,
          totalCostBdt: calculation.totalCostBdt,
          estimatedRevenueBdt: calculation.estimatedRevenueBdt,
          netProfitBdt: calculation.netProfitBdt,
          marginPct: calculation.profitMarginPct,
          breakEvenPriceBdt: calculation.breakEvenSellingPriceBdt,
          unit: selectedCrop.unit,
          language,
        }),
      });
      if (!res.ok) throw new Error('Unable to generate interpretation.');
      const json = await res.json();
      setInsight({
        source: json.source ?? 'demo',
        text: json.insight,
        demoReason: json.demoReason,
      });
    } catch (err) {
      setInsightError(err instanceof Error ? err.message : 'Network error.');
    } finally {
      setInsightLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#1F2937]">
          {t('profitability.title')}
        </h1>
        <p className="text-sm text-[#4B5563] mt-1">{t('profitability.subtitle')}</p>
      </div>

      <DemoBanner source="estimate" message={t('profitability.estimateNotice')} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Inputs Form */}
        <div className="lg:col-span-5 agri-card p-6 space-y-4">
          <div>
            <label htmlFor="profCrop" className="block text-sm font-medium text-[#1F2937] mb-1.5">
              {t('profitability.cropLabel')}
            </label>
            <select
              id="profCrop"
              value={values.cropId}
              onChange={(e) => handleCropChange(e.target.value)}
              className="w-full rounded-lg border border-[#D1D9CE] bg-white px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
            >
              {cropsData.map((c) => (
                <option key={c.id} value={c.id}>
                  {language === 'bn' ? c.nameBn : c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="profArea" className="block text-sm font-medium text-[#1F2937] mb-1.5">
                {t('profitability.areaLabel')}
              </label>
              <input
                id="profArea"
                type="number"
                step="0.1"
                min={0.1}
                {...register('landArea', { valueAsNumber: true })}
                className="w-full rounded-lg border border-[#D1D9CE] bg-white px-3 py-2 text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
              />
              {errors.landArea && (
                <p className="text-xs text-[#DC2626] mt-1">{t('cropRec.errArea')}</p>
              )}
            </div>

            <div>
              <label htmlFor="profUnit" className="block text-sm font-medium text-[#1F2937] mb-1.5">
                {t('profitability.unitLabel')}
              </label>
              <select
                id="profUnit"
                {...register('landUnit')}
                className="w-full rounded-lg border border-[#D1D9CE] bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
              >
                <option value="decimal">Decimal</option>
                <option value="bigha">Bigha (33 dec)</option>
                <option value="acre">Acre (100 dec)</option>
                <option value="hectare">Hectare</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#F1F5EE]">
            {(
              [
                ['seedCostBdt', 'profitability.seedCost'],
                ['fertilizerCostBdt', 'profitability.fertilizerCost'],
                ['labourCostBdt', 'profitability.labourCost'],
                ['irrigationCostBdt', 'profitability.irrigationCost'],
                ['transportCostBdt', 'profitability.transportCost'],
              ] as const
            ).map(([field, labelKey]) => (
              <div key={field}>
                <label htmlFor={field} className="block text-xs font-medium text-[#4B5563] mb-1">
                  {t(labelKey)}
                </label>
                <input
                  id={field}
                  type="number"
                  min={0}
                  {...register(field, { valueAsNumber: true })}
                  className="w-full rounded-lg border border-[#D1D9CE] bg-white px-3 py-2 text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
                />
                {errors[field] && (
                  <p className="text-xs text-[#DC2626] mt-1">{t('profitability.errNonNegative')}</p>
                )}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#F1F5EE]">
            <div>
              <label htmlFor="expectedYield" className="block text-xs font-medium text-[#4B5563] mb-1">
                {t('profitability.expectedYield')} ({selectedCrop.unit})
              </label>
              <input
                id="expectedYield"
                type="number"
                step="0.5"
                min={0}
                {...register('expectedYieldUnits', { valueAsNumber: true })}
                className="w-full rounded-lg border border-[#D1D9CE] bg-white px-3 py-2 text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
              />
            </div>

            <div>
              <label htmlFor="sellingPrice" className="block text-xs font-medium text-[#4B5563] mb-1">
                {t('profitability.sellingPrice')} ({selectedCrop.unit})
              </label>
              <input
                id="sellingPrice"
                type="number"
                min={0}
                {...register('sellingPricePerUnitBdt', { valueAsNumber: true })}
                className="w-full rounded-lg border border-[#D1D9CE] bg-white px-3 py-2 text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
              />
            </div>
          </div>
        </div>

        {/* Results & Breakdown */}
        <div className="lg:col-span-7 space-y-6">
          {calculation && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                <KpiCard
                  label={t('profitability.totalCost')}
                  value={formatBdt(calculation.totalCostBdt)}
                  subtext={`${calculation.areaDecimals} decimals · ${formatBdt(calculation.costPerDecimalBdt)} / dec`}
                  source="estimate"
                />
                <KpiCard
                  label={t('profitability.estRevenue')}
                  value={formatBdt(calculation.estimatedRevenueBdt)}
                  subtext={`${values.expectedYieldUnits} ${selectedCrop.unit} × ৳${values.sellingPricePerUnitBdt}`}
                  source="estimate"
                />
                <KpiCard
                  label={t('profitability.netProfit')}
                  value={formatBdt(calculation.netProfitBdt)}
                  subtext={`${t('profitability.profitMargin')}: ${calculation.profitMarginPct}%`}
                  source="estimate"
                />
              </div>

              <div className="agri-card p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="font-display text-lg font-semibold text-[#1F2937]">
                      {t('profitability.costBreakdown')}
                    </h2>
                    <p className="text-xs text-[#4B5563] tabular-nums mt-0.5">
                      {t('profitability.breakEven')}:{' '}
                      <strong className="text-[#14532D]">
                        {formatBdt(calculation.breakEvenSellingPriceBdt, true)} / {selectedCrop.unit}
                      </strong>
                    </p>
                  </div>
                  <DataSourceBadge source="estimate" />
                </div>

                <div className="h-60 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} margin={{ top: 8, right: 12, left: 0, bottom: 4 }}>
                      <CartesianGrid stroke="#F1F5F9" vertical={false} />
                      <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#4B5563' }} />
                      <YAxis tick={{ fontSize: 12, fill: '#4B5563' }} />
                      <Tooltip
                        formatter={(val) => [`৳${Number(val).toLocaleString()}`, 'Estimate']}
                        contentStyle={{
                          borderRadius: '12px',
                          border: '1px solid #E2E8DF',
                          fontSize: '12px',
                        }}
                      />
                      <Bar dataKey="amountBdt" radius={[6, 6, 0, 0]}>
                        {chartData.map((_, index) => (
                          <Cell key={index} fill={BREAKDOWN_COLORS[index % BREAKDOWN_COLORS.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div className="pt-2 border-t border-[#F1F5EE] flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs text-[#4B5563]">
                    <Calculator className="inline h-3.5 w-3.5 mr-1 text-[#14532D]" aria-hidden="true" />
                    {language === 'bn'
                      ? 'সমস্ত হিসাব কোডের মাধ্যমে গণনা করা হয়েছে'
                      : 'All arithmetic computed deterministically in code'}
                  </span>

                  <button
                    type="button"
                    onClick={handleGetInsight}
                    disabled={insightLoading}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#14532D] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0F4223] disabled:opacity-60 transition-colors cursor-pointer"
                  >
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{insightLoading ? t('common.loading') : t('profitability.aiInsightBtn')}</span>
                  </button>
                </div>
              </div>

              {insightError && <ErrorState message={insightError} onRetry={handleGetInsight} />}

              {insight && (
                <div className="agri-card p-5 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-base font-semibold text-[#14532D]">
                      {t('profitability.aiInsightTitle')}
                    </h3>
                    <DataSourceBadge source={insight.source} />
                  </div>
                  <p className="text-sm text-[#1F2937] leading-relaxed">{insight.text}</p>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
