import { Calculator, CheckCircle2, RotateCcw, Save, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { DataSourceBadge } from '../../components/ui/DataSourceBadge';
import { DistrictSelect } from '../../components/ui/DistrictSelect';
import { EmptyState } from '../../components/ui/EmptyState';
import cropsData from '../../data/crops.bd.json';
import { formatShortDate } from '../../lib/format';
import type { LandUnit } from '../../lib/schemas';
import {
  analysisRepo,
  farmerRepo,
  type AnalysisRecord,
  type AnalysisType,
  type FarmerProfile,
  type SavedRecommendation,
} from '../../repositories';
import { useAppStore } from '../../store/useAppStore';

export function ProfilePage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const language = useAppStore((s) => s.language);
  const setPrefillProfitability = useAppStore((s) => s.setPrefillProfitability);

  const [profile, setProfile] = useState<FarmerProfile | null>(null);
  const [savedRecs, setSavedRecs] = useState<SavedRecommendation[]>([]);
  const [history, setHistory] = useState<AnalysisRecord[]>([]);
  const [historyFilter, setHistoryFilter] = useState<AnalysisType | 'all'>('all');
  const [savedToast, setSavedToast] = useState(false);

  const loadAll = async (filter: AnalysisType | 'all' = historyFilter) => {
    const [p, recs, hist] = await Promise.all([
      farmerRepo.getProfile(),
      farmerRepo.getSavedRecommendations(),
      analysisRepo.list(filter),
    ]);
    setProfile(p);
    setSavedRecs(recs);
    setHistory(hist);
  };

  useEffect(() => {
    loadAll(historyFilter);
  }, [historyFilter]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    const updated = await farmerRepo.saveProfile(profile);
    setProfile(updated);
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2500);
  };

  const toggleCrop = (cropId: string) => {
    if (!profile) return;
    const exists = profile.activeCrops.includes(cropId);
    const nextCrops = exists
      ? profile.activeCrops.filter((id) => id !== cropId)
      : [...profile.activeCrops, cropId];
    setProfile({ ...profile, activeCrops: nextCrops });
  };

  const handleRemoveRec = async (id: string) => {
    const next = await farmerRepo.removeRecommendation(id);
    setSavedRecs(next);
  };

  const handleResetDemo = async () => {
    await farmerRepo.resetDemo();
    await loadAll('all');
    setHistoryFilter('all');
  };

  if (!profile) return null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#1F2937]">
            {t('profile.title')}
          </h1>
          <p className="text-sm text-[#4B5563] mt-1">{t('profile.subtitle')}</p>
        </div>

        <button
          type="button"
          onClick={handleResetDemo}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#D1D9CE] bg-white px-3.5 py-2 text-xs font-semibold text-[#1F2937] hover:bg-[#F1F5EE] cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t('profile.resetDemo')}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Editable Farmer Profile Form */}
        <form onSubmit={handleSaveProfile} className="lg:col-span-5 agri-card p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-lg font-semibold text-[#1F2937]">
              {t('profile.detailsTitle')}
            </h2>
            <DataSourceBadge source="demo" />
          </div>

          <div>
            <label htmlFor="farmerName" className="block text-sm font-medium text-[#1F2937] mb-1">
              {t('profile.name')}
            </label>
            <input
              id="farmerName"
              type="text"
              required
              value={profile.name}
              onChange={(e) => setProfile({ ...profile, name: e.target.value })}
              className="w-full rounded-lg border border-[#D1D9CE] bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="farmerPhone" className="block text-sm font-medium text-[#1F2937] mb-1">
                {t('profile.phone')}
              </label>
              <input
                id="farmerPhone"
                type="text"
                value={profile.phone}
                onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                className="w-full rounded-lg border border-[#D1D9CE] bg-white px-3 py-2 text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
              />
            </div>

            <div>
              <label htmlFor="farmerExp" className="block text-sm font-medium text-[#1F2937] mb-1">
                {t('profile.experience')}
              </label>
              <input
                id="farmerExp"
                type="number"
                min={0}
                value={profile.farmingExperienceYears}
                onChange={(e) =>
                  setProfile({ ...profile, farmingExperienceYears: Math.max(0, Number(e.target.value)) })
                }
                className="w-full rounded-lg border border-[#D1D9CE] bg-white px-3 py-2 text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
              />
            </div>
          </div>

          <DistrictSelect
            label={t('common.district')}
            value={profile.districtId}
            onChange={(d) =>
              setProfile({
                ...profile,
                districtId: d.id,
                soilType: d.primarySoil,
                soilPh: d.soilPh,
              })
            }
          />

          <div>
            <label htmlFor="farmerUpazila" className="block text-sm font-medium text-[#1F2937] mb-1">
              {t('profile.upazila')}
            </label>
            <input
              id="farmerUpazila"
              type="text"
              value={profile.upazila}
              onChange={(e) => setProfile({ ...profile, upazila: e.target.value })}
              className="w-full rounded-lg border border-[#D1D9CE] bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="farmerLand" className="block text-sm font-medium text-[#1F2937] mb-1">
                {t('cropRec.landAreaLabel')}
              </label>
              <input
                id="farmerLand"
                type="number"
                step="0.1"
                min={0.1}
                value={profile.totalLandArea}
                onChange={(e) =>
                  setProfile({ ...profile, totalLandArea: Math.max(0.1, Number(e.target.value)) })
                }
                className="w-full rounded-lg border border-[#D1D9CE] bg-white px-3 py-2 text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
              />
            </div>

            <div>
              <label htmlFor="farmerUnit" className="block text-sm font-medium text-[#1F2937] mb-1">
                {t('cropRec.landUnitLabel')}
              </label>
              <select
                id="farmerUnit"
                value={profile.landUnit}
                onChange={(e) => setProfile({ ...profile, landUnit: e.target.value as LandUnit })}
                className="w-full rounded-lg border border-[#D1D9CE] bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
              >
                <option value="decimal">Decimal</option>
                <option value="bigha">Bigha</option>
                <option value="acre">Acre</option>
                <option value="hectare">Hectare</option>
              </select>
            </div>
          </div>

          <div className="pt-2 border-t border-[#F1F5EE]">
            <p className="text-sm font-medium text-[#1F2937] mb-2">{t('profile.activeCrops')}</p>
            <div className="flex flex-wrap gap-2">
              {cropsData.slice(0, 10).map((c) => {
                const active = profile.activeCrops.includes(c.id);
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => toggleCrop(c.id)}
                    className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#14532D] border-[#14532D] text-white'
                        : 'bg-white border-[#D1D9CE] text-[#374151] hover:bg-[#F1F5EE]'
                    }`}
                  >
                    {language === 'bn' ? c.nameBn.split('(')[0] : c.name.split('(')[0]}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#14532D] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#0F4223] transition-colors cursor-pointer"
          >
            {savedToast ? (
              <CheckCircle2 className="h-4 w-4 text-[#22C55E]" aria-hidden="true" />
            ) : (
              <Save className="h-4 w-4" aria-hidden="true" />
            )}
            <span>{savedToast ? t('common.saved') : t('profile.saveProfile')}</span>
          </button>
        </form>

        {/* Saved Recommendations & Analysis History */}
        <div className="lg:col-span-7 space-y-6">
          <div className="agri-card p-6 space-y-4">
            <h2 className="font-display text-lg font-semibold text-[#1F2937]">
              {t('profile.savedRecsTitle')}
            </h2>

            {savedRecs.length === 0 ? (
              <EmptyState
                title={language === 'bn' ? 'কোনো সংরক্ষিত পরামর্শ নেই' : 'No saved recommendations yet'}
                description={
                  language === 'bn'
                    ? 'এআই ফসল পরামর্শ থেকে পছন্দের ফসল সংরক্ষণ করুন।'
                    : 'Save crops from the AI Crop Advisor to track them here.'
                }
              />
            ) : (
              <div className="space-y-3">
                {savedRecs.map((rec) => (
                  <div
                    key={rec.id}
                    className="rounded-xl border border-[#E2E8DF] bg-[#F8FAF5] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-[#14532D] text-sm">
                          {rec.crop.cropName}
                        </span>
                        <DataSourceBadge source={rec.source} />
                      </div>
                      <p className="text-xs text-[#4B5563]">
                        {rec.season} · {rec.crop.estimatedGrowingDays} ·{' '}
                        {formatShortDate(rec.createdAt, language)}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setPrefillProfitability({
                            cropId: rec.crop.cropId,
                            landArea: profile.totalLandArea,
                            landUnit: profile.landUnit,
                          });
                          navigate('/profitability');
                        }}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#14532D] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#0F4223] cursor-pointer"
                      >
                        <Calculator className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{t('nav.profitability')}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleRemoveRec(rec.id)}
                        aria-label="Remove saved recommendation"
                        className="p-1.5 rounded-lg border border-[#D1D9CE] bg-white text-[#4B5563] hover:text-[#DC2626] cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="agri-card p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-lg font-semibold text-[#1F2937]">
                {t('profile.historyTitle')}
              </h2>

              <div className="inline-flex rounded-lg bg-[#F1F5EE] p-1 gap-1">
                {(['all', 'crop', 'disease', 'weather'] as const).map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setHistoryFilter(type)}
                    className={`px-2.5 py-1 rounded-md text-xs font-semibold capitalize cursor-pointer ${
                      historyFilter === type
                        ? 'bg-white text-[#14532D] shadow-sm'
                        : 'text-[#4B5563]'
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>

            {history.length === 0 ? (
              <EmptyState
                title="No analysis history"
                description="Run crop, disease, or weather analyses to view your history."
              />
            ) : (
              <div className="divide-y divide-[#F1F5EE]">
                {history.map((item) => (
                  <div key={item.id} className="py-3.5 first:pt-0 last:pb-0 space-y-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-[#1F2937]">{item.title}</span>
                      <DataSourceBadge source={item.source} />
                    </div>
                    <p className="text-xs text-[#4B5563] leading-relaxed">{item.summary}</p>
                    <p className="text-[11px] text-[#6B7280]">
                      {item.type.toUpperCase()} · {formatShortDate(item.createdAt, language)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
