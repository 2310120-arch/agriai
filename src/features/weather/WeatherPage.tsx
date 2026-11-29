import { useQuery } from '@tanstack/react-query';
import { CloudRain, Droplets, Sparkles, Thermometer, Wind } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { DataSourceBadge } from '../../components/ui/DataSourceBadge';
import { DemoBanner } from '../../components/ui/DemoBanner';
import { DistrictSelect } from '../../components/ui/DistrictSelect';
import { ErrorState } from '../../components/ui/ErrorState';
import { KpiCard } from '../../components/ui/KpiCard';
import { CardSkeleton } from '../../components/ui/Skeleton';
import { StatusBadge } from '../../components/ui/StatusBadge';
import cropsData from '../../data/crops.bd.json';
import { WeatherRiskAdvisorySchema, type DataSource, type WeatherRiskAdvisory } from '../../lib/schemas';
import { computeAgriculturalRisks } from '../../lib/weatherRisk';
import { analysisRepo } from '../../repositories';
import { useAppStore } from '../../store/useAppStore';

interface WeatherApiResponse {
  source: DataSource;
  provider: string;
  district: { id: string; name: string; nameBn: string };
  current: {
    tempC: number;
    humidityPct: number;
    rainfallMm: number;
    windKmh: number;
  };
  daily: Array<{
    date: string;
    tempMaxC: number;
    tempMinC: number;
    rainfallMm: number;
    humidityPct: number;
  }>;
  fetchedAt: string;
}

type CropStage = 'Seedling' | 'Vegetative' | 'Flowering / Grain Filling' | 'Harvest Ready';

export function WeatherPage() {
  const { t } = useTranslation();
  const language = useAppStore((s) => s.language);

  const [districtId, setDistrictId] = useState('bogura');
  const [selectedCrop, setSelectedCrop] = useState(cropsData[0].name);
  const [stage, setStage] = useState<CropStage>('Vegetative');

  const [advisoryLoading, setAdvisoryLoading] = useState(false);
  const [advisoryError, setAdvisoryError] = useState<string | null>(null);
  const [advisory, setAdvisory] = useState<WeatherRiskAdvisory | null>(null);

  const { data, isLoading, isError, refetch } = useQuery<WeatherApiResponse>({
    queryKey: ['weather', districtId],
    queryFn: async () => {
      const res = await fetch(`/api/weather?district=${encodeURIComponent(districtId)}`);
      if (!res.ok) throw new Error('Unable to load weather forecast.');
      return res.json();
    },
  });

  const risks = useMemo(() => {
    if (!data) return [];
    const forecast3DayRainMm = data.daily
      .slice(0, 3)
      .reduce((sum, d) => sum + (d.rainfallMm ?? 0), 0);

    return computeAgriculturalRisks({
      tempC: data.current.tempC,
      humidityPct: data.current.humidityPct,
      rainfallMm: data.current.rainfallMm,
      forecast3DayRainMm,
      cropStage: stage,
    });
  }, [data, stage]);

  const handleGenerateAdvisory = async () => {
    if (!data) return;
    setAdvisoryLoading(true);
    setAdvisoryError(null);
    try {
      const res = await fetch('/api/risk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          district: data.district.name,
          crop: selectedCrop,
          stage,
          weather: data.current,
          weatherSource: data.source,
          language,
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || 'Failed to generate weather advisory.');
      }
      const json = await res.json();
      const validated = WeatherRiskAdvisorySchema.parse(json);
      setAdvisory(validated);

      await analysisRepo.add({
        id: `wx-${Date.now()}`,
        type: 'weather',
        title: `${data.district.name} — ${selectedCrop} (${stage})`,
        summary: validated.summary,
        district: data.district.name,
        source: validated.source,
        createdAt: new Date().toISOString(),
      });
    } catch (err) {
      setAdvisoryError(err instanceof Error ? err.message : 'Network error.');
    } finally {
      setAdvisoryLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#1F2937]">
            {t('weather.title')}
          </h1>
          <p className="text-sm text-[#4B5563] mt-1">{t('weather.subtitle')}</p>
        </div>

        <div className="w-full sm:w-80">
          <DistrictSelect
            label={t('weather.selectDistrict')}
            value={districtId}
            onChange={(d) => {
              setDistrictId(d.id);
              setAdvisory(null);
            }}
          />
        </div>
      </div>

      {isLoading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
      )}

      {isError && (
        <ErrorState message="Could not load weather telemetry." onRetry={() => refetch()} />
      )}

      {!isLoading && data && (
        <>
          {data.source === 'sample' && (
            <DemoBanner
              source="sample"
              message={`${data.provider} — Open-Meteo API could not be reached.`}
            />
          )}

          {/* Weather KPIs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <KpiCard
              label={t('weather.temp')}
              value={`${data.current.tempC.toFixed(1)}°C`}
              subtext={data.provider}
              source={data.source}
              icon={<Thermometer className="h-5 w-5" aria-hidden="true" />}
            />
            <KpiCard
              label={t('weather.humidity')}
              value={`${Math.round(data.current.humidityPct)}%`}
              subtext={data.district.name}
              source={data.source}
              icon={<Droplets className="h-5 w-5" aria-hidden="true" />}
            />
            <KpiCard
              label={t('weather.rainfall')}
              value={`${data.current.rainfallMm.toFixed(1)} mm`}
              subtext="Asia/Dhaka"
              source={data.source}
              icon={<CloudRain className="h-5 w-5" aria-hidden="true" />}
            />
            <KpiCard
              label={t('weather.wind')}
              value={`${data.current.windKmh.toFixed(1)} km/h`}
              subtext="10m Surface"
              source={data.source}
              icon={<Wind className="h-5 w-5" aria-hidden="true" />}
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* 7-Day Forecast Chart */}
            <div className="lg:col-span-7 agri-card p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-lg font-semibold text-[#1F2937]">
                  {t('weather.forecastChartTitle')}
                </h2>
                <DataSourceBadge source={data.source} />
              </div>

              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={data.daily} margin={{ top: 8, right: 12, left: -12, bottom: 8 }}>
                    <CartesianGrid stroke="#F1F5F9" vertical={false} />
                    <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#4B5563' }} />
                    <YAxis yAxisId="temp" tick={{ fontSize: 12, fill: '#4B5563' }} />
                    <YAxis yAxisId="rain" orientation="right" tick={{ fontSize: 12, fill: '#4B5563' }} />
                    <Tooltip
                      contentStyle={{
                        borderRadius: '12px',
                        border: '1px solid #E2E8DF',
                        fontSize: '12px',
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                    <Bar
                      yAxisId="rain"
                      dataKey="rainfallMm"
                      name={language === 'bn' ? 'বৃষ্টিপাত (মিমি)' : 'Rainfall (mm)'}
                      fill="#22C55E"
                      radius={[4, 4, 0, 0]}
                    />
                    <Line
                      yAxisId="temp"
                      type="monotone"
                      dataKey="tempMaxC"
                      name={language === 'bn' ? 'সর্বোচ্চ °C' : 'Max Temp (°C)'}
                      stroke="#14532D"
                      strokeWidth={2.5}
                    />
                    <Line
                      yAxisId="temp"
                      type="monotone"
                      dataKey="tempMinC"
                      name={language === 'bn' ? 'সর্বনিম্ন °C' : 'Min Temp (°C)'}
                      stroke="#EAB308"
                      strokeDasharray="4 4"
                      strokeWidth={2}
                    />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Transparent Rule-Based Agricultural Risk Panel */}
            <div className="lg:col-span-5 agri-card p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-lg font-semibold text-[#1F2937]">
                  {t('weather.riskPanelTitle')}
                </h2>
                <DataSourceBadge source={data.source} />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="wxCrop" className="block text-xs font-medium text-[#4B5563] mb-1">
                    {t('weather.cropLabel')}
                  </label>
                  <select
                    id="wxCrop"
                    value={selectedCrop}
                    onChange={(e) => setSelectedCrop(e.target.value)}
                    className="w-full rounded-lg border border-[#D1D9CE] bg-white px-2.5 py-2 text-xs font-medium text-[#1F2937]"
                  >
                    {cropsData.map((c) => (
                      <option key={c.id} value={c.name}>
                        {language === 'bn' ? c.nameBn : c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="wxStage" className="block text-xs font-medium text-[#4B5563] mb-1">
                    {t('weather.stageLabel')}
                  </label>
                  <select
                    id="wxStage"
                    value={stage}
                    onChange={(e) => setStage(e.target.value as CropStage)}
                    className="w-full rounded-lg border border-[#D1D9CE] bg-white px-2.5 py-2 text-xs font-medium text-[#1F2937]"
                  >
                    <option value="Seedling">Seedling</option>
                    <option value="Vegetative">Vegetative</option>
                    <option value="Flowering / Grain Filling">Flowering / Grain Filling</option>
                    <option value="Harvest Ready">Harvest Ready</option>
                  </select>
                </div>
              </div>

              <div className="space-y-3 pt-1">
                {risks.map((risk) => {
                  const titleKey =
                    risk.id === 'flood'
                      ? 'weather.floodRisk'
                      : risk.id === 'heat'
                        ? 'weather.heatRisk'
                        : 'weather.fungalRisk';
                  return (
                    <div
                      key={risk.id}
                      className="rounded-xl border border-[#E2E8DF] bg-[#F8FAF5] p-3.5 space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-[#1F2937]">{t(titleKey)}</span>
                        <StatusBadge status={risk.level} />
                      </div>
                      <p className="text-xs text-[#4B5563] leading-relaxed tabular-nums">
                        {language === 'bn' ? risk.ruleBasisBn : risk.ruleBasis}
                      </p>
                    </div>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={handleGenerateAdvisory}
                disabled={advisoryLoading}
                className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#14532D] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#0F4223] disabled:opacity-60 transition-colors cursor-pointer"
              >
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                <span>{advisoryLoading ? t('common.loading') : t('weather.generateAdvisory')}</span>
              </button>
            </div>
          </div>

          {advisoryError && (
            <ErrorState message={advisoryError} onRetry={handleGenerateAdvisory} />
          )}

          {advisory && (
            <div className="agri-card p-6 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-lg font-semibold text-[#14532D]">
                  {t('weather.advisoryTitle')}
                </h2>
                <DataSourceBadge source={advisory.source} />
              </div>
              {advisory.demoReason && (
                <DemoBanner source="demo" message={advisory.demoReason} />
              )}
              <p className="text-sm text-[#1F2937] leading-relaxed">{advisory.summary}</p>
              <ul className="list-disc pl-5 space-y-1 text-sm text-[#4B5563]">
                {advisory.actionableSteps.map((step, idx) => (
                  <li key={idx}>{step}</li>
                ))}
              </ul>
            </div>
          )}
        </>
      )}
    </div>
  );
}
