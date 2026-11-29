import { ArrowDownRight, ArrowRight, ArrowUpRight, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { DataSourceBadge } from '../../components/ui/DataSourceBadge';
import { DemoBanner } from '../../components/ui/DemoBanner';
import { EmptyState } from '../../components/ui/EmptyState';
import sampleMarket from '../../data/sample-market.json';
import { formatBdt } from '../../lib/format';
import { useAppStore } from '../../store/useAppStore';

type RangeDays = 7 | 30 | 90;

export function MarketPage() {
  const { t } = useTranslation();
  const language = useAppStore((s) => s.language);

  const [selectedMarket, setSelectedMarket] = useState('All');
  const [search, setSearch] = useState('');
  const [trendFilter, setTrendFilter] = useState<'all' | 'rising' | 'stable' | 'falling'>('all');
  const [range, setRange] = useState<RangeDays>(30);
  const [selectedItemId, setSelectedItemId] = useState(sampleMarket.items[0].id);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return sampleMarket.items.filter((item) => {
      if (selectedMarket !== 'All' && item.market !== selectedMarket) return false;
      if (trendFilter !== 'all' && item.trend !== trendFilter) return false;
      if (
        q &&
        !item.crop.toLowerCase().includes(q) &&
        !item.cropBn.includes(q) &&
        !item.market.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [selectedMarket, search, trendFilter]);

  const activeItem = useMemo(
    () =>
      sampleMarket.items.find((i) => i.id === selectedItemId) ??
      filteredItems[0] ??
      sampleMarket.items[0],
    [selectedItemId, filteredItems],
  );

  const chartSeries = useMemo(() => {
    const raw = activeItem.history90d;
    const sliceCount = range === 7 ? 3 : range === 30 ? 6 : raw.length;
    const sliced = raw.slice(-sliceCount);
    return sliced.map((price, idx) => ({
      label:
        range === 7
          ? `D-${(sliced.length - 1 - idx) * 3}`
          : range === 30
            ? `W-${sliced.length - 1 - idx}`
            : `P${idx + 1}`,
      priceBdt: price,
    }));
  }, [activeItem, range]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#1F2937]">
            {t('market.title')}
          </h1>
          <p className="text-sm text-[#4B5563] mt-1">{t('market.subtitle')}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative sm:w-52">
            <Search
              className="h-4 w-4 text-[#6B7280] absolute left-3 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t('market.searchCrop')}
              className="w-full rounded-lg border border-[#D1D9CE] bg-white pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
            />
          </div>

          <select
            aria-label={t('market.marketSelect')}
            value={selectedMarket}
            onChange={(e) => setSelectedMarket(e.target.value)}
            className="rounded-lg border border-[#D1D9CE] bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
          >
            <option value="All">{t('market.allMarkets')}</option>
            {sampleMarket.markets.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>

          <select
            aria-label="Trend filter"
            value={trendFilter}
            onChange={(e) => setTrendFilter(e.target.value as typeof trendFilter)}
            className="rounded-lg border border-[#D1D9CE] bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
          >
            <option value="all">{t('common.all')}</option>
            <option value="rising">Rising</option>
            <option value="stable">Stable</option>
            <option value="falling">Falling</option>
          </select>
        </div>
      </div>

      <DemoBanner source="sample" message={t('market.sampleBanner')} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Price Comparison Table */}
        <div className="lg:col-span-7 agri-card overflow-hidden">
          <div className="px-5 py-4 border-b border-[#F1F5EE] flex items-center justify-between gap-2">
            <h2 className="font-display text-base font-semibold text-[#1F2937]">
              {language === 'bn' ? 'জেলাভিত্তিক ফসল বাজারদর' : 'Regional Crop Price Comparison'}
            </h2>
            <DataSourceBadge source="sample" />
          </div>

          {filteredItems.length === 0 ? (
            <div className="p-6">
              <EmptyState title={t('dashboard.noMatches')} description="Adjust market or search filters." />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#F8FAF5] text-[11px] font-semibold uppercase tracking-wider text-[#4B5563]">
                  <tr>
                    <th className="px-4 py-3">{t('common.crop')}</th>
                    <th className="px-4 py-3">{t('market.marketSelect')}</th>
                    <th className="px-4 py-3 text-right">BDT</th>
                    <th className="px-4 py-3 text-right">7d %</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F5EE]">
                  {filteredItems.map((item) => {
                    const isSelected = item.id === activeItem.id;
                    return (
                      <tr
                        key={item.id}
                        onClick={() => setSelectedItemId(item.id)}
                        className={`cursor-pointer transition-colors ${
                          isSelected ? 'bg-[#DCFCE7]/50' : 'hover:bg-[#F8FAF5]'
                        }`}
                      >
                        <td className="px-4 py-3">
                          <div className="font-semibold text-[#1F2937]">
                            {language === 'bn' ? item.cropBn : item.crop}
                          </div>
                          <div className="text-xs text-[#6B7280]">{item.unitLabel}</div>
                        </td>
                        <td className="px-4 py-3 text-xs text-[#4B5563]">{item.market}</td>
                        <td className="px-4 py-3 text-right font-mono font-semibold text-[#1F2937] tabular-nums">
                          {formatBdt(item.currentPriceBdt)}
                        </td>
                        <td className="px-4 py-3 text-right tabular-nums">
                          <span
                            className={`inline-flex items-center gap-0.5 text-xs font-semibold ${
                              item.changePct7d > 0
                                ? 'text-[#14532D]'
                                : item.changePct7d < 0
                                  ? 'text-[#DC2626]'
                                  : 'text-[#4B5563]'
                            }`}
                          >
                            {item.changePct7d > 0 ? (
                              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                            ) : item.changePct7d < 0 ? (
                              <ArrowDownRight className="h-3.5 w-3.5" aria-hidden="true" />
                            ) : (
                              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                            )}
                            {item.changePct7d > 0 ? '+' : ''}
                            {item.changePct7d}%
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Historical Chart & Selling Opportunities */}
        <div className="lg:col-span-5 space-y-6">
          <div className="agri-card p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-base font-semibold text-[#1F2937]">
                  {t('market.priceHistory')}
                </h2>
                <p className="text-xs text-[#4B5563]">
                  {language === 'bn' ? activeItem.cropBn : activeItem.crop} · {activeItem.unitLabel}
                </p>
              </div>
              <DataSourceBadge source="sample" />
            </div>

            <div className="inline-flex items-center rounded-lg bg-[#F1F5EE] p-1 gap-1">
              {([7, 30, 90] as RangeDays[]).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setRange(d)}
                  className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                    range === d ? 'bg-white text-[#14532D] shadow-sm' : 'text-[#4B5563]'
                  }`}
                >
                  {t(`market.range${d}`)}
                </button>
              ))}
            </div>

            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartSeries} margin={{ top: 8, right: 12, left: -12, bottom: 4 }}>
                  <CartesianGrid stroke="#F1F5F9" vertical={false} />
                  <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#4B5563' }} />
                  <YAxis domain={['auto', 'auto']} tick={{ fontSize: 11, fill: '#4B5563' }} />
                  <Tooltip
                    formatter={(value) => [`৳${value}`, activeItem.unitLabel]}
                    contentStyle={{
                      borderRadius: '12px',
                      border: '1px solid #E2E8DF',
                      fontSize: '12px',
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="priceBdt"
                    stroke="#22C55E"
                    strokeWidth={2.5}
                    dot={{ r: 3, fill: '#14532D' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="agri-card p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-base font-semibold text-[#1F2937]">
                {t('market.opportunities')}
              </h2>
              <DataSourceBadge source="sample" />
            </div>
            <div className="rounded-xl bg-[#F8FAF5] border border-[#E2E8DF] p-3.5 space-y-1">
              <p className="text-sm font-semibold text-[#14532D]">
                {language === 'bn' ? activeItem.cropBn : activeItem.crop} ({activeItem.market})
              </p>
              <p className="text-sm text-[#4B5563] leading-relaxed">
                {language === 'bn' ? activeItem.opportunityBn : activeItem.opportunity}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
