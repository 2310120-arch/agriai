import { Camera, CheckCircle2, Leaf, ShieldAlert, Upload } from 'lucide-react';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { DataSourceBadge } from '../../components/ui/DataSourceBadge';
import { DemoBanner } from '../../components/ui/DemoBanner';
import { ErrorState } from '../../components/ui/ErrorState';
import { CardSkeleton } from '../../components/ui/Skeleton';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { formatBytes } from '../../lib/format';
import {
  compressAndStripExif,
  validateImageFile,
  type CompressedImageResult,
} from '../../lib/imageCompression';
import {
  DiseaseAnalysisResponseSchema,
  type DiseaseAnalysisResponse,
} from '../../lib/schemas';
import { analysisRepo } from '../../repositories';
import { useAppStore } from '../../store/useAppStore';

const DEMO_LEAF_IMAGE = '/src/assets/images/rice_leaf_blast_sample_1795912880029.jpg';

export function DiseaseDetectionPage() {
  const { t } = useTranslation();
  const language = useAppStore((s) => s.language);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const [dragOver, setDragOver] = useState(false);
  const [imageState, setImageState] = useState<CompressedImageResult | null>(null);
  const [isDemoSample, setIsDemoSample] = useState(false);
  const [cropHint, setCropHint] = useState('');
  const [notes, setNotes] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<DiseaseAnalysisResponse | null>(null);

  const processFile = async (file: File) => {
    setValidationError(null);
    setErrorMsg(null);
    setResult(null);

    const check = validateImageFile(file);
    if (!check.valid) {
      setValidationError(
        check.reason === 'type' ? t('disease.errInvalidType') : t('disease.errTooLarge'),
      );
      return;
    }

    try {
      const compressed = await compressAndStripExif(file);
      setImageState(compressed);
      setIsDemoSample(false);
    } catch {
      setValidationError(t('disease.errInvalidType'));
    }
  };

  const runAnalysis = async (img: CompressedImageResult, demoFlag: boolean) => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/analyze-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: img.base64Data,
          mimeType: img.mimeType,
          cropHint: cropHint.trim() || undefined,
          notes: notes.trim() || undefined,
          language,
          isDemoSample: demoFlag,
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || 'Analysis failed.');
      }
      const json = await res.json();
      const validated = DiseaseAnalysisResponseSchema.parse(json);
      setResult(validated);

      const topDisease = validated.possibleDiseases[0];
      await analysisRepo.add({
        id: `dis-${Date.now()}`,
        type: 'disease',
        title: topDisease?.name ?? 'Preliminary Leaf Assessment',
        summary: `${validated.preliminaryNotice} (${topDisease?.modelEstimatedConfidencePct ?? 0}% model-estimated)`,
        source: validated.source,
        createdAt: new Date().toISOString(),
      });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Network error.');
    } finally {
      setLoading(false);
    }
  };

  const handleRunDemoExample = async () => {
    setValidationError(null);
    setErrorMsg(null);
    setResult(null);
    try {
      const resp = await fetch(DEMO_LEAF_IMAGE);
      const blob = await resp.blob();
      const compressed = await compressAndStripExif(blob);
      setImageState(compressed);
      setIsDemoSample(true);
      setCropHint('Boro Rice');
      await runAnalysis(compressed, true);
    } catch {
      setErrorMsg('Failed to load local demo leaf sample.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#1F2937]">
          {t('disease.title')}
        </h1>
        <p className="text-sm text-[#4B5563] mt-1">{t('disease.subtitle')}</p>
      </div>

      <DemoBanner
        source={isDemoSample ? 'demo' : 'ai'}
        message={t('disease.realVsDemoBanner')}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Upload & Input Card */}
        <div className="lg:col-span-5 agri-card p-6 space-y-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-lg font-semibold text-[#1F2937]">
              {t('disease.uploadTitle')}
            </h2>
            <button
              type="button"
              onClick={handleRunDemoExample}
              disabled={loading}
              className="rounded-lg border border-[#FDE047] bg-[#FEF9C3] px-3 py-1.5 text-xs font-semibold text-[#713F12] hover:bg-[#FEF08A] transition-colors cursor-pointer whitespace-nowrap"
            >
              {t('disease.runDemoBtn')}
            </button>
          </div>

          {/* Drag-and-drop Zone */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragOver(false);
              const file = e.dataTransfer.files?.[0];
              if (file) processFile(file);
            }}
            className={`rounded-xl border-2 border-dashed p-5 text-center transition-colors ${
              dragOver
                ? 'border-[#22C55E] bg-[#DCFCE7]/40'
                : 'border-[#CBD5C5] bg-[#F8FAF5]'
            }`}
          >
            {imageState ? (
              <div className="space-y-3">
                <img
                  src={imageState.dataUrl}
                  alt="Uploaded leaf preview for preliminary inspection"
                  referrerPolicy="no-referrer"
                  className="mx-auto max-h-56 rounded-lg object-contain border border-[#E2E8DF]"
                />
                <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-[#14532D]">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#22C55E]" aria-hidden="true" />
                  <span>{t('disease.exifCleared')}</span>
                  <span className="text-[#6B7280] tabular-nums">
                    ({formatBytes(imageState.originalBytes)} → {formatBytes(imageState.compressedBytes)})
                  </span>
                </div>
              </div>
            ) : (
              <div className="py-4 space-y-2">
                <Upload className="h-8 w-8 text-[#14532D] mx-auto" aria-hidden="true" />
                <p className="text-xs text-[#4B5563] max-w-xs mx-auto leading-relaxed">
                  {t('disease.uploadHint')}
                </p>
              </div>
            )}

            <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) processFile(f);
                }}
              />
              <input
                ref={cameraInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                capture="environment"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) processFile(f);
                }}
              />

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#D1D9CE] bg-white px-3.5 py-2 text-xs font-semibold text-[#1F2937] hover:bg-[#F1F5EE] cursor-pointer"
              >
                <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t('disease.chooseFile')}</span>
              </button>

              <button
                type="button"
                onClick={() => cameraInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#D1D9CE] bg-white px-3.5 py-2 text-xs font-semibold text-[#1F2937] hover:bg-[#F1F5EE] cursor-pointer"
              >
                <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t('disease.takePhoto')}</span>
              </button>
            </div>
          </div>

          {validationError && (
            <p role="alert" className="text-xs font-medium text-[#DC2626]">
              {validationError}
            </p>
          )}

          <div className="space-y-3">
            <div>
              <label htmlFor="cropHint" className="block text-sm font-medium text-[#1F2937] mb-1">
                {t('disease.cropHintLabel')}
              </label>
              <input
                id="cropHint"
                type="text"
                value={cropHint}
                onChange={(e) => setCropHint(e.target.value)}
                placeholder={t('disease.cropHintPlaceholder')}
                className="w-full rounded-lg border border-[#D1D9CE] bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
              />
            </div>

            <div>
              <label htmlFor="notes" className="block text-sm font-medium text-[#1F2937] mb-1">
                {t('disease.notesLabel')}
              </label>
              <textarea
                id="notes"
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={t('disease.notesPlaceholder')}
                className="w-full rounded-lg border border-[#D1D9CE] bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
              />
            </div>
          </div>

          <button
            type="button"
            disabled={!imageState || loading}
            onClick={() => imageState && runAnalysis(imageState, isDemoSample)}
            className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#14532D] px-5 py-3 text-sm font-semibold text-white hover:bg-[#0F4223] disabled:opacity-50 transition-colors cursor-pointer"
          >
            <Leaf className="h-4 w-4" aria-hidden="true" />
            <span>{loading ? t('disease.analyzing') : t('disease.analyzeBtn')}</span>
          </button>
        </div>

        {/* Result Panel */}
        <div className="lg:col-span-7 space-y-4">
          {loading && <CardSkeleton />}

          {!loading && errorMsg && (
            <ErrorState
              message={errorMsg}
              onRetry={() => imageState && runAnalysis(imageState, isDemoSample)}
            />
          )}

          {!loading && !errorMsg && !result && (
            <div className="agri-card p-8 text-center space-y-2">
              <div className="mx-auto h-11 w-11 rounded-full bg-[#F1F5EE] text-[#14532D] flex items-center justify-center">
                <Leaf className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="font-display text-lg font-semibold text-[#1F2937]">
                {t('disease.preliminaryHeader')}
              </h2>
              <p className="text-sm text-[#4B5563] max-w-md mx-auto">
                {language === 'bn'
                  ? 'আপনার ফসলের পাতার ছবি আপলোড করুন অথবা নমুনা ধানের পাতা দিয়ে ডেমো উদাহরণ পরীক্ষা করুন।'
                  : 'Upload a clear close-up leaf photograph or run the Rice Leaf Blast demo example to inspect visible symptoms and preventive measures.'}
              </p>
            </div>
          )}

          {!loading && result && (
            <div className="agri-card p-6 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-display text-xl font-bold text-[#1F2937]">
                    {t('disease.preliminaryHeader')}
                  </h2>
                  <p className="text-xs text-[#4B5563] mt-1">{result.preliminaryNotice}</p>
                </div>
                <DataSourceBadge source={result.source} />
              </div>

              {result.demoReason && (
                <DemoBanner source="demo" message={result.demoReason} />
              )}

              {/* Possible Conditions */}
              <div className="space-y-3">
                <p className="text-xs font-semibold text-[#4B5563]">
                  {t('disease.confidenceNote')}
                </p>
                <div className="space-y-2.5">
                  {result.possibleDiseases.map((d, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-[#E2E8DF] bg-[#F8FAF5] p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                    >
                      <div className="space-y-0.5">
                        <p className="text-sm font-semibold text-[#1F2937]">{d.name}</p>
                        <p className="text-xs text-[#4B5563] tabular-nums">
                          {language === 'bn'
                            ? `মডেল-অনুমানিত সম্ভাবনা: ${d.modelEstimatedConfidencePct}%`
                            : `Model-estimated confidence: ${d.modelEstimatedConfidencePct}%`}
                        </p>
                      </div>
                      <StatusBadge
                        status={
                          d.severity === 'high'
                            ? 'critical'
                            : d.severity === 'moderate'
                              ? 'watch'
                              : 'optimal'
                        }
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2 border-t border-[#F1F5EE]">
                <div>
                  <h3 className="text-sm font-semibold text-[#1F2937] mb-2">
                    {t('disease.symptomsTitle')}
                  </h3>
                  <ul className="list-disc pl-4 space-y-1.5 text-sm text-[#4B5563]">
                    {result.visibleSymptoms.map((s, i) => (
                      <li key={i}>{s}</li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-[#1F2937] mb-2">
                    {t('disease.preventionTitle')}
                  </h3>
                  <ul className="list-disc pl-4 space-y-1.5 text-sm text-[#4B5563]">
                    {result.preventiveMeasures.map((p, i) => (
                      <li key={i}>{p}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Mandatory Extension Officer Callout */}
              <div className="rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] p-4 flex items-start gap-3 text-[#991B1B]">
                <ShieldAlert className="h-5 w-5 shrink-0 mt-0.5" aria-hidden="true" />
                <div className="space-y-1">
                  <h3 className="text-sm font-bold">{t('disease.officerCalloutTitle')}</h3>
                  <p className="text-xs sm:text-sm leading-relaxed">
                    {result.expertRecommendation}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
