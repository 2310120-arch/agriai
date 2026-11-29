import { Activity, AlertTriangle, RefreshCw, Search, ShieldCheck, Sprout } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { DataSourceBadge } from '../../components/ui/DataSourceBadge';
import { DemoBanner } from '../../components/ui/DemoBanner';
import { EmptyState } from '../../components/ui/EmptyState';
import { KpiCard } from '../../components/ui/KpiCard';
import { CardSkeleton } from '../../components/ui/Skeleton';
import { StatusBadge } from '../../components/ui/StatusBadge';
import sampleDashboard from '../../data/sample-dashboard.json';
import { formatShortDate } from '../../lib/format';
import { farmerRepo, type SavedRecommendation } from '../../repositories';
import { useAppStore } from '../../store/useAppStore';

type SeasonFilter = 'All' | 'Rabi' | 'Kharif-1' | 'Kharif-2';

export function DashboardPage() {
  const { t } = useTranslation();
  const language = useAppStore((s) => s.language);

  const [search, setSearch] = useState('');
  const [selectedDistrict, setSelectedDistrict] = useState('All');
  const [selectedSeason, setSelectedSeason] = useState<SeasonFilter>('All');
  const [refreshing, setRefreshing] = useState(false);
  const [jitterOffset, setJitterOffset] = useState(0);
  const [savedRecs, setSavedRecs] = useState<SavedRecommendation[]>([]);

  useEffect(() => {
    farmerRepo.getSavedRecommendations().then(setSavedRecs);
  }, []);

  const districtOptions = useMemo(() => {
    const set = new Set<string>();
    sampleDashboard.cropPerformance.forEach((c) => set.add(c.district));
    sampleDashboard.districtAlerts.forEach((a) => set.add(a.district));
    return ['All', ...Array.from(set).sort()];
  }, []);

  const handleRefresh = () => {
    setRefreshing(true);
    setTimeout(() => {
      setJitterOffset((prev) => (prev + 1) % 4);
      setRefreshing(false);
    }, 450);
  };

  const filteredPerformance = useMemo(() => {
    const q = search.trim().toLowerCase();
    return sampleDashboard.cropPerformance
      .filter((item) => {
        if (selectedDistrict !== 'All' && item.district !== selectedDistrict) return false;
        if (selectedSeason !== 'All' && item.season !== selectedSeason) return false;
        if (
          q &&
          !item.crop.toLowerCase().includes(q) &&
          !item.cropBn.includes(q) &&
          !item.district.toLowerCase().includes(q)
        ) {
          return false;
        }
        return true;
      })
      .map((item, idx) => ({
        ...item,
        displayName: language === 'bn' ? item.cropBn : item.crop,
        actualYieldIdx: Math.min(100, item.actualYieldIdx + ((jitterOffset + idx) % 3) - 1),
      }));
  }, [search, selectedDistrict, selectedSeason, jitterOffset, language]);

  const filteredSeasonal = useMemo(() => {
    return sampleDashboard.seasonalTrends
      .filter((row) => selectedSeason === 'All' || row.season === selectedSeason)
      .map((row, idx) => ({
        ...row,
        yieldForecast: Math.min(99, row.yieldForecast + ((jitterOffset + idx) % 3) - 1),
      }));
  }, [selectedSeason, jitterOffset]);

  const filteredAlerts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return sampleDashboard.districtAlerts.filter((a) => {
      if (selectedDistrict !== 'All' && a.district !== selectedDistrict) return false;
      if (selectedSeason !== 'All' && a.season !== selectedSeason) return false;
      if (
        q &&
        !a.title.toLowerCase().includes(q) &&
        !a.titleBn.includes(q) &&
        !a.district.toLowerCase().includes(q) &&
        !a.crop.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [search, selectedDistrict, selectedSeason]);

  const kpiStats = useMemo(() => {
    const baseFarms = sampleDashboard.kpis.monitoredFarms + jitterOffset * 12;
    const avgHealth =
      filteredPerformance.length > 0
        ? (
            filteredPerformance.reduce((sum, i) => sum + i.healthScore, 0) /
            filteredPerformance.length
          ).toFixed(1)
        : sampleDashboard.kpis.cropHealthPct.toFixed(1);
    const activeAlertCount = filteredAlerts.filter((a) => a.severity !== 'optimal').length;
    const hasCritical = filteredAlerts.some((a) => a.severity === 'critical');

    return {
      farms: baseFarms.toLocaleString(),
      health: `${avgHealth}%`,
      weatherRisk: hasCritical
        ? t('status.high')
        : activeAlertCount > 0
          ? t('status.moderate')
          : t('status.low'),
      alerts: String(activeAlertCount),
    };
  }, [filteredPerformance, filteredAlerts, jitterOffset, t]);

  return (
    <div className="space-y-6">
      {/* Header & Filters */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#1F2937]">
            {t('dashboard.title')}
          </h1>
          <p className="text-sm text-[#4B5563] mt-0.5">{t('dashboard.subtitle')}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative flex-1 sm:w-56">
            <Search
              className="h-4 w-4 text-[#6B7280] absolute left-3 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t('dashboard.searchPlaceholder')}
              aria-label={t('dashboard.searchPlaceholder')}
              className="w-full rounded-lg border border-[#D1D9CE] bg-white pl-9 pr-3 py-2 text-sm text-[#1F2937] focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
            />
          </div>

          <select
            aria-label={t('common.district')}
            value={selectedDistrict}
            onChange={(e) => setSelectedDistrict(e.target.value)}
            className="rounded-lg border border-[#D1D9CE] bg-white px-3 py-2 text-sm text-[#1F2937] focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
          >
            {districtOptions.map((d) => (
              <option key={d} value={d}>
                {d === 'All' ? t('dashboard.allDistricts') : d}
              </option>
            ))}
          </select>

          <select
            aria-label={t('common.season')}
            value={selectedSeason}
            onChange={(e) => setSelectedSeason(e.target.value as SeasonFilter)}
            className="rounded-lg border border-[#D1D9CE] bg-white px-3 py-2 text-sm text-[#1F2937] focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
          >
            <option value="All">{t('dashboard.allSeasons')}</option>
            <option value="Rabi">Rabi</option>
            <option value="Kharif-1">Kharif-1</option>
            <option value="Kharif-2">Kharif-2</option>
          </select>

          <button
            type="button"
            onClick={handleRefresh}
            disabled={refreshing}
            className="inline-flex items-center gap-2 rounded-lg border border-[#D1D9CE] bg-white px-3.5 py-2 text-sm font-medium text-[#14532D] hover:bg-[#F1F5EE] transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap"
          >
            <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} aria-hidden="true" />
            <span>{t('common.refresh')}</span>
          </button>
        </div>
      </div>

      {/* Mandatory Sample Demonstration Banner */}
      <DemoBanner source="sample" message={t('dashboard.demoBanner')} />

      {/* Mobile-first risk alerts & desktop grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Main Column (KPIs + Charts) */}
        <div className="lg:col-span-8 space-y-6 order-2 lg:order-1">
          {refreshing ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              <CardSkeleton />
              <CardSkeleton />
              <CardSkeleton />
              <CardSkeleton />
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              <KpiCard
                label={t('dashboard.kpiFarms')}
                value={kpiStats.farms}
                source="sample"
                icon={<Sprout className="h-5 w-5" aria-hidden="true" />}
              />
              <KpiCard
                label={t('dashboard.kpiHealth')}
                value={kpiStats.health}
                source="sample"
                icon={<ShieldCheck className="h-5 w-5" aria-hidden="true" />}
              />
              <KpiCard
                label={t('dashboard.kpiWeatherRisk')}
                value={kpiStats.weatherRisk}
                source="sample"
                icon={<Activity className="h-5 w-5" aria-hidden="true" />}
              />
              <KpiCard
                label={t('dashboard.kpiAlerts')}
                value={kpiStats.alerts}
                source="sample"
                icon={<AlertTriangle className="h-5 w-5" aria-hidden="true" />}
              />
            </div>
          )}

          {/* Crop Performance Chart */}
          <div className="agri-card p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <h2 className="font-display text-lg font-semibold text-[#1F2937]">
                {t('dashboard.chartPerformance')}
              </h2>
              <DataSourceBadge source="sample" />
            </div>

            {refreshing ? (
              <div className="h-72 animate-pulse rounded-xl bg-[#F1F5EE]" />
            ) : filteredPerformance.length === 0 ? (
              <EmptyState
                title={t('dashboard.noMatches')}
                description="Try clearing the district, season, or search filter."
              />
            ) : (
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={filteredPerformance} margin={{ top: 8, right: 12, left: -12, bottom: 8 }}>
                    <CartesianGrid stroke="#F1F5F9" vertical={false} />
                    <XAxis dataKey="displayName" tick={{ fontSize: 12, fill: '#4B5563' }} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: '#4B5563' }} />
                    <Tooltip
                      contentStyle={{
                        borderRadius: '12px',
                        border: '1px solid #E2E8DF',
                        fontSize: '12px',
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                    <Bar
                      dataKey="actualYieldIdx"
                      name={language === 'bn' ? 'বর্তমান সূচক' : 'Sample Yield Index'}
                      fill="#22C55E"
                      radius={[6, 6, 0, 0]}
                    />
                    <Bar
                      dataKey="targetIdx"
                      name={language === 'bn' ? 'লক্ষ্যমাত্রা' : 'Benchmark Target'}
                      fill="#14532D"
                      radius={[6, 6, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          {/* Seasonal Trend Chart */}
          <div className="agri-card p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <h2 className="font-display text-lg font-semibold text-[#1F2937]">
                {t('dashboard.chartSeasonal')}
              </h2>
              <DataSourceBadge source="sample" />
            </div>

            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={filteredSeasonal} margin={{ top: 8, right: 12, left: -12, bottom: 8 }}>
                  <defs>
                    <linearGradient id="yieldFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#22C55E" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#22C55E" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="#F1F5F9" vertical={false} />
                  <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#4B5563' }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: '#4B5563' }} />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '12px',
                      border: '1px solid #E2E8DF',
                      fontSize: '12px',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Area
                    type="monotone"
                    dataKey="yieldForecast"
                    name={language === 'bn' ? 'মৌসুমি সূচক' : 'Yield Forecast Index'}
                    stroke="#22C55E"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#yieldFill)"
                  />
                  <Area
                    type="monotone"
                    dataKey="soilMoisture"
                    name={language === 'bn' ? 'মাটির আর্দ্রতা (%)' : 'Soil Moisture (%)'}
                    stroke="#14532D"
                    strokeDasharray="4 4"
                    strokeWidth={2}
                    fillOpacity={0}
                  />
                  <Area
                    type="monotone"
                    dataKey="riskIndex"
                    name={language === 'bn' ? 'আবহাওয়া ঝুঁকি' : 'Weather Risk Index'}
                    stroke="#EAB308"
                    strokeWidth={2}
                    fillOpacity={0}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Right Feed: Alerts first on mobile */}
        <div className="lg:col-span-4 space-y-6 order-1 lg:order-2">
          <div className="agri-card p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-base font-semibold text-[#1F2937]">
                {t('dashboard.alertsTitle')}
              </h2>
              <DataSourceBadge source="sample" />
            </div>

            {filteredAlerts.length === 0 ? (
              <p className="text-sm text-[#4B5563] py-4 text-center">{t('dashboard.noMatches')}</p>
            ) : (
              <div className="divide-y divide-[#F1F5EE]">
                {filteredAlerts.map((alert) => (
                  <div key={alert.id} className="py-3.5 first:pt-0 last:pb-0 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#14532D]">
                        {alert.district} · {alert.crop}
                      </span>
                      <StatusBadge status={alert.severity as 'optimal' | 'watch' | 'critical'} />
                    </div>
                    <p className="text-sm text-[#1F2937] leading-snug">
                      {language === 'bn' ? alert.titleBn : alert.title}
                    </p>
                    <p className="text-[11px] text-[#6B7280]">{alert.season}</p>
                  </div>
                ))}
              </div>
            )}

            <Link
              to="/weather"
              className="block text-center rounded-lg border border-[#D1D9CE] px-3 py-2 text-xs font-semibold text-[#14532D] hover:bg-[#F1F5EE] transition-colors"
            >
              {language === 'bn' ? 'লাইভ ওপেন-মেটিও আবহাওয়া দেখুন' : 'Check Live Open-Meteo Weather'}
            </Link>
          </div>

          <div className="agri-card p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-base font-semibold text-[#1F2937]">
                {t('dashboard.recentRecsTitle')}
              </h2>
              <Link
                to="/crop-recommendation"
                className="text-xs font-semibold text-[#14532D] hover:underline"
              >
                {language === 'bn' ? 'নতুন পরামর্শ' : 'New Advisor'}
              </Link>
            </div>

            <div className="divide-y divide-[#F1F5EE]">
              {savedRecs.slice(0, 4).map((rec) => (
                <div key={rec.id} className="py-3 first:pt-0 last:pb-0 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-[#1F2937] truncate">
                      {rec.crop.cropName}
                    </span>
                    <DataSourceBadge source={rec.source} />
                  </div>
                  <p className="text-xs text-[#4B5563]">
                    {rec.season} · {formatShortDate(rec.createdAt, language)}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
