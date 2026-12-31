import { useState, useRef, ChangeEvent } from 'react';
import { Stethoscope, Camera, AlertTriangle, Trash2 } from 'lucide-react';
import { AppLanguage, TranslationStrings } from '../data/i18n';
import { COMMON_CROPS } from '../data/pakistanLocations';
import { DiagnosisReport } from '../types';

const DOCTOR_HERO = '/src/assets/images/crop_doctor_leaf_1798684178742.jpg';

interface CropDoctorViewProps {
  language: AppLanguage;
  t: TranslationStrings;
  history: DiagnosisReport[];
  onSaveReport: (report: DiagnosisReport) => Promise<void> | void;
  onDeleteReport: (id: string) => Promise<void> | void;
}

export function CropDoctorView({
  language,
  t,
  history,
  onSaveReport,
  onDeleteReport,
}: CropDoctorViewProps) {
  const [cropType, setCropType] = useState(COMMON_CROPS[0].en);
  const [notes, setNotes] = useState('');
  const [imageData, setImageData] = useState<{ base64: string; mimeType: string; preview: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [latestResult, setLatestResult] = useState<DiagnosisReport | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setError(language === 'en' ? 'Please select a JPEG, PNG, or WebP image.' : 'صرف JPEG، PNG یا WebP تصویر منتخب کریں۔');
      return;
    }
    if (file.size > 6 * 1024 * 1024) {
      setError(language === 'en' ? 'Image size must be under 6 MB.' : 'تصویر کا سائز 6 ایم بی سے کم ہونا چاہیے۔');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      setImageData({
        base64: result,
        mimeType: file.type,
        preview: result,
      });
      setError(null);
      setLatestResult(null);
    };
    reader.readAsDataURL(file);
  };

  const handleAnalyze = async () => {
    if (!imageData) return;
    setLoading(true);
    setError(null);
    try {
      const resp = await fetch('/api/ai/crop-doctor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: imageData.base64,
          mimeType: imageData.mimeType,
          cropType,
          language,
          notes: notes.trim() || undefined,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || 'Analysis failed.');
      }
      const report: DiagnosisReport = {
        id: `diag-${Date.now()}`,
        cropName: data.cropName || cropType,
        possibleDisease: data.possibleDisease || 'Unknown',
        confidence: data.confidence || 'uncertain',
        visibleSymptoms: Array.isArray(data.visibleSymptoms) ? data.visibleSymptoms : [],
        possibleCauses: Array.isArray(data.possibleCauses) ? data.possibleCauses : [],
        preventiveMeasures: Array.isArray(data.preventiveMeasures) ? data.preventiveMeasures : [],
        nextSteps: Array.isArray(data.nextSteps) ? data.nextSteps : [],
        whenToConsultExpert: data.whenToConsultExpert || '',
        uncertaintyNote: data.uncertaintyNote || '',
        disclaimer: data.disclaimer || '',
        analyzedAt: data.analyzedAt || new Date().toISOString(),
        language,
      };
      setLatestResult(report);
      await onSaveReport(report);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to analyze image right now.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2.5">
            <Stethoscope className="w-6 h-6 text-[#176B3A] dark:text-[#A5C957]" />
            <span>{t.doctorTitle}</span>
          </h1>
          <p className="text-sm text-[#526157] dark:text-[#9CB0A2] mt-1">{t.doctorSubtitle}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Upload & Controls */}
        <section className="lg:col-span-5 ak-surface border rounded-2xl p-6 space-y-5">
          <div className="aspect-[4/3] rounded-xl overflow-hidden bg-[#EFF2E6] dark:bg-[#1E2C23] border border-[#DCE2D3] dark:border-[#283A2F] relative">
            <img
              src={imageData?.preview || DOCTOR_HERO}
              alt={imageData ? 'Selected crop leaf photograph' : 'Example farmer examining a crop leaf'}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>

          <input
            ref={fileRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            capture="environment"
            onChange={handleFile}
            className="hidden"
          />

          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="w-full min-h-[46px] px-4 py-2.5 rounded-xl ak-surface border border-dashed border-[#176B3A] dark:border-[#A5C957] text-[#176B3A] dark:text-[#A5C957] font-medium text-sm flex items-center justify-center gap-2 hover:bg-[#EFF2E6] dark:hover:bg-[#1E2C23] transition-colors"
          >
            <Camera className="w-4 h-4" />
            <span>{t.uploadPhoto}</span>
          </button>

          <label className="block space-y-1.5">
            <span className="text-sm font-medium">{t.selectCrop}</span>
            <select
              value={cropType}
              onChange={(e) => setCropType(e.target.value)}
              className="w-full min-h-[44px] px-3 py-2 rounded-xl ak-surface border text-sm"
            >
              {COMMON_CROPS.map((c) => (
                <option key={c.id} value={c.en}>
                  {language === 'en' ? c.en : c[language]} ({c.en})
                </option>
              ))}
            </select>
          </label>

          <label className="block space-y-1.5">
            <span className="text-sm font-medium">
              {language === 'en' ? 'Observed Notes (Optional)' : 'اضافی نوٹس (اختیاری)'}
            </span>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={2}
              maxLength={400}
              placeholder={language === 'en' ? 'e.g., yellow spots started 3 days ago' : 'مثلاً 3 دن پہلے پتوں پر پیلے دھبے نظر آئے'}
              className="w-full px-3 py-2 rounded-xl ak-surface border text-sm resize-none"
            />
          </label>

          {error && (
            <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-sm flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="button"
            disabled={!imageData || loading}
            onClick={handleAnalyze}
            className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-[#176B3A] hover:bg-[#0f4c28] text-white font-semibold text-sm transition-colors disabled:opacity-50"
          >
            {loading ? t.analyzing : t.analyzePhoto}
          </button>

          <p className="text-xs text-[#526157] dark:text-[#9CB0A2] leading-relaxed">
            {language === 'en'
              ? 'Preliminary observation only. Never use unverified chemical dosages — consult your local Agriculture Extension Officer.'
              : 'یہ صرف ابتدائی مشاہدہ ہے۔ کسی بھی زرعی دوا یا کھاد کی مقدار سے پہلے مقامی زرعی افسر سے مشورہ کریں۔'}
          </p>
        </section>

        {/* Analysis Result & History */}
        <div className="lg:col-span-7 space-y-6">
          {latestResult && (
            <section className="ak-surface border rounded-2xl p-6 space-y-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#DCE2D3] dark:border-[#283A2F] pb-3">
                <div>
                  <div className="text-xs text-[#526157] dark:text-[#9CB0A2]">
                    {latestResult.cropName} · {t.confidence}: {latestResult.confidence}
                  </div>
                  <h2 className="text-xl font-bold text-[#176B3A] dark:text-[#A5C957] mt-0.5">
                    {latestResult.possibleDisease}
                  </h2>
                </div>
                <span className="text-xs font-mono-nums text-[#526157] dark:text-[#9CB0A2]">
                  {new Date(latestResult.analyzedAt).toLocaleString()}
                </span>
              </div>

              {latestResult.uncertaintyNote && (
                <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-sm text-amber-900 dark:text-amber-200">
                  {latestResult.uncertaintyNote}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div>
                  <h3 className="font-semibold mb-1.5">{t.visibleSymptoms}</h3>
                  <ul className="list-disc list-inside space-y-1 text-[#526157] dark:text-[#9CB0A2]">
                    {latestResult.visibleSymptoms.map((s, i) => <li key={i}>{s}</li>)}
                  </ul>
                </div>
                <div>
                  <h3 className="font-semibold mb-1.5">{t.possibleCauses}</h3>
                  <ul className="list-disc list-inside space-y-1 text-[#526157] dark:text-[#9CB0A2]">
                    {latestResult.possibleCauses.map((s, i) => <li key={i}>{s}</li>)}
                  </ul>
                </div>
                <div>
                  <h3 className="font-semibold mb-1.5">{t.preventiveMeasures}</h3>
                  <ul className="list-disc list-inside space-y-1 text-[#526157] dark:text-[#9CB0A2]">
                    {latestResult.preventiveMeasures.map((s, i) => <li key={i}>{s}</li>)}
                  </ul>
                </div>
                <div>
                  <h3 className="font-semibold mb-1.5">{t.nextSteps}</h3>
                  <ul className="list-disc list-inside space-y-1 text-[#526157] dark:text-[#9CB0A2]">
                    {latestResult.nextSteps.map((s, i) => <li key={i}>{s}</li>)}
                  </ul>
                </div>
              </div>

              <div className="pt-3 border-t border-[#DCE2D3] dark:border-[#283A2F] space-y-1 text-sm">
                <p><strong>{t.consultExpert}:</strong> {latestResult.whenToConsultExpert}</p>
                <p className="text-xs text-[#526157] dark:text-[#9CB0A2]">{latestResult.disclaimer}</p>
              </div>
            </section>
          )}

          {/* Previous Reports */}
          <section className="ak-surface border rounded-2xl p-6 space-y-4">
            <h2 className="text-lg font-semibold">{t.doctorHistory}</h2>
            {history.length === 0 ? (
              <p className="text-sm text-[#526157] dark:text-[#9CB0A2] py-4">
                {language === 'en' ? 'Your previous crop inspection reports will appear here.' : 'آپ کی پچھلی فصل رپورٹس یہاں محفوظ ہوں گی۔'}
              </p>
            ) : (
              <div className="divide-y divide-[#DCE2D3] dark:divide-[#283A2F]">
                {history.map((item) => (
                  <div key={item.id} className="py-3 flex items-start justify-between gap-4">
                    <button
                      type="button"
                      onClick={() => setLatestResult(item)}
                      className="text-start min-w-0 flex-1 hover:underline"
                    >
                      <div className="text-sm font-semibold">{item.possibleDisease}</div>
                      <div className="text-xs text-[#526157] dark:text-[#9CB0A2]">
                        {item.cropName} · {t.confidence}: {item.confidence} · {new Date(item.analyzedAt).toLocaleDateString()}
                      </div>
                    </button>
                    <button
                      type="button"
                      aria-label={`${t.delete} ${item.possibleDisease}`}
                      onClick={() => onDeleteReport(item.id)}
                      className="min-h-[38px] min-w-[38px] rounded-lg hover:bg-red-50 dark:hover:bg-red-950/30 text-red-600 flex items-center justify-center shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
