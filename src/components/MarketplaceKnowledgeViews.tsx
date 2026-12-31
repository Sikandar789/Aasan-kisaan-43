import { useState, useMemo } from 'react';
import { Store, BookOpen, Search, Flag, Phone } from 'lucide-react';
import { AppLanguage, TranslationStrings } from '../data/i18n';
import { ArticleItem, MarketplaceItem } from '../types';

const RICE_IMG = '/src/assets/images/rice_paddy_irrigation_1798684177673.jpg';

function sanitizePhoneHref(raw: string): string | null {
  const cleaned = raw.replace(/[^\d+]/g, '');
  return cleaned.length >= 7 ? `tel:${cleaned}` : null;
}

interface MarketplaceViewProps {
  language: AppLanguage;
  t: TranslationStrings;
  items: MarketplaceItem[];
  loading?: boolean;
  onReportListing: (listingId: string, reason: string) => Promise<void> | void;
  isSignedIn: boolean;
}

export function MarketplaceView({
  language,
  t,
  items,
  loading = false,
  onReportListing,
  isSignedIn,
}: MarketplaceViewProps) {
  const [category, setCategory] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [reportingId, setReportingId] = useState<string | null>(null);
  const [reason, setReason] = useState('');
  const [reportBusy, setReportBusy] = useState(false);
  const [reportError, setReportError] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const categories = [
    { id: 'all', label: language === 'en' ? 'All' : 'سب' },
    { id: 'seeds', label: language === 'en' ? 'Seeds' : 'بیج' },
    { id: 'fertilizers', label: language === 'en' ? 'Fertilizers' : 'کھاد' },
    { id: 'machinery', label: language === 'en' ? 'Machinery' : 'مشینری' },
    { id: 'tractors', label: language === 'en' ? 'Tractors' : 'ٹریکٹر' },
    { id: 'tools', label: language === 'en' ? 'Tools' : 'اوزار' },
    { id: 'services', label: language === 'en' ? 'Services' : 'خدمات' },
  ];

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (category !== 'all' && item.category !== category) return false;
      if (q && !`${item.title} ${item.description} ${item.city} ${item.sellerName}`.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [items, category, search]);

  const submitReport = async () => {
    if (!reportingId) return;
    if (!reason.trim()) {
      setReportError(language === 'en' ? 'Please describe the issue before submitting.' : 'برائے مہربانی شکایت کی وجہ لکھیں۔');
      return;
    }
    setReportBusy(true);
    setReportError(null);
    try {
      await onReportListing(reportingId, reason.trim());
      setReportingId(null);
      setReason('');
      setStatusMsg(language === 'en' ? 'Report submitted for admin review.' : 'شکایت ایڈمن جائزے کے لیے جمع کر دی گئی ہے۔');
    } catch (err) {
      setReportError(err instanceof Error ? err.message : 'Unable to submit report.');
    } finally {
      setReportBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2.5">
          <Store className="w-6 h-6 text-[#176B3A] dark:text-[#A5C957]" />
          <span>{t.marketTitle}</span>
        </h1>
        <p className="text-sm text-[#526157] dark:text-[#9CB0A2] mt-1">
          {language === 'en'
            ? 'Direct seller contact for admin-approved products. Online payments are disabled until a verified payment provider is configured.'
            : 'ایڈمن کی منظور شدہ زرعی اشیاء۔ آن لائن ادائیگی فی الحال فعال نہیں ہے — براہِ راست فروخت کنندہ سے رابطہ کریں۔'}
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute top-3.5 start-3.5 text-[#526157] dark:text-[#9CB0A2]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t.search}
            className="w-full min-h-[44px] ps-10 pe-4 py-2 rounded-xl ak-surface border text-sm"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {categories.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setCategory(c.id)}
              className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                category === c.id
                  ? 'bg-[#176B3A] text-white'
                  : 'ak-surface border hover:bg-[#EFF2E6] dark:hover:bg-[#1E2C23]'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>

      {statusMsg && (
        <div className="p-3 rounded-xl bg-[#EFF2E6] dark:bg-[#1E2C23] text-sm">{statusMsg}</div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-44 rounded-2xl ak-surface border animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <section className="ak-surface border rounded-2xl p-10 text-center space-y-2">
          <Store className="w-10 h-10 text-[#176B3A] dark:text-[#A5C957] mx-auto opacity-75" />
          <h2 className="text-lg font-semibold">{t.marketEmpty}</h2>
          <p className="text-sm text-[#526157] dark:text-[#9CB0A2] max-w-md mx-auto">
            {t.marketEmptyHint}
          </p>
        </section>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((item) => {
            const telHref = sanitizePhoneHref(item.sellerContact);
            return (
              <article key={item.id} className="ak-surface border rounded-2xl p-5 flex flex-col justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="text-xs text-[#526157] dark:text-[#9CB0A2]">
                    {item.category} · {item.city}, {item.province}
                  </div>
                  <h2 className="text-base font-semibold">{item.title}</h2>
                  <p className="text-sm text-[#526157] dark:text-[#9CB0A2]">{item.description}</p>
                </div>
                <div className="pt-3 border-t border-[#DCE2D3] dark:border-[#283A2F] space-y-2">
                  <div className="flex items-baseline justify-between">
                    <span className="text-lg font-bold font-mono-nums text-[#176B3A] dark:text-[#A5C957]">
                      Rs {item.pricePkr.toLocaleString()}
                    </span>
                    <span className="text-xs text-[#526157] dark:text-[#9CB0A2]">/ {item.unit}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2 text-xs text-[#526157] dark:text-[#9CB0A2]">
                    <span className="truncate">{item.sellerName}</span>
                    {telHref ? (
                      <a href={telHref} className="inline-flex items-center gap-1 text-[#176B3A] dark:text-[#A5C957] font-medium hover:underline shrink-0">
                        <Phone className="w-3.5 h-3.5" />
                        <span dir="ltr">{item.sellerContact}</span>
                      </a>
                    ) : (
                      <span dir="ltr">{item.sellerContact}</span>
                    )}
                  </div>
                  {isSignedIn && (
                    <button
                      type="button"
                      onClick={() => {
                        setReportingId(item.id);
                        setReportError(null);
                        setReason('');
                      }}
                      className="text-xs text-red-600 hover:underline inline-flex items-center gap-1"
                    >
                      <Flag className="w-3.5 h-3.5" />
                      <span>{language === 'en' ? 'Report listing' : 'شکایت درج کریں'}</span>
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {reportingId && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onKeyDown={(e) => {
            if (e.key === 'Escape') setReportingId(null);
          }}
        >
          <div className="w-full max-w-md ak-surface border rounded-2xl p-6 space-y-4">
            <h3 className="text-lg font-semibold">{language === 'en' ? 'Report Listing' : 'اشتہار کی شکایت'}</h3>
            <textarea
              rows={3}
              maxLength={500}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder={language === 'en' ? 'Describe the issue...' : 'مسئلے کی تفصیل لکھیں...'}
              className="w-full px-3 py-2 rounded-xl ak-surface border text-sm"
            />
            {reportError && <p className="text-xs text-red-600">{reportError}</p>}
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setReportingId(null)} className="min-h-[40px] px-4 rounded-xl ak-surface border text-sm">
                {t.cancel}
              </button>
              <button type="button" disabled={reportBusy} onClick={() => void submitReport()} className="min-h-[40px] px-4 rounded-xl bg-red-600 text-white text-sm font-medium disabled:opacity-60">
                {reportBusy ? t.loading : t.send}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

interface KnowledgeViewProps {
  language: AppLanguage;
  t: TranslationStrings;
  articles: ArticleItem[];
  loading?: boolean;
}

export function KnowledgeView({ language, t, articles, loading = false }: KnowledgeViewProps) {
  const [selected, setSelected] = useState<ArticleItem | null>(null);
  const [category, setCategory] = useState('all');

  const categories = useMemo(() => {
    const set = new Set<string>(articles.map((a) => a.category));
    return ['all', ...Array.from(set)];
  }, [articles]);

  const filtered = useMemo(
    () => articles.filter((a) => category === 'all' || a.category === category),
    [articles, category]
  );

  return (
    <div className="space-y-6">
      <div className="relative rounded-2xl overflow-hidden bg-[#176B3A] text-white">
        <img
          src={RICE_IMG}
          alt="Irrigated emerald rice paddies"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-30"
        />
        <div className="relative z-10 p-6">
          <h1 className="text-2xl font-bold flex items-center gap-2.5">
            <BookOpen className="w-6 h-6 text-[#F4C95D]" />
            <span>{t.knowledgeTitle}</span>
          </h1>
          <p className="text-sm text-white/90 mt-1 max-w-2xl">
            {language === 'en'
              ? 'Crop guides, soil preparation, irrigation methods, fertilizer education, and seasonal advice with verified sources and review dates.'
              : 'مستند ذرائع اور نظر ثانی کی تاریخ کے ساتھ فصل گائیڈز، زمین کی تیاری، آبپاشی اور موسمی رہنمائی۔'}
          </p>
        </div>
      </div>

      {categories.length > 1 && (
        <div className="flex flex-wrap gap-1.5">
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCategory(c)}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-sm font-medium ${
                category === c ? 'bg-[#176B3A] text-white' : 'ak-surface border'
              }`}
            >
              {c === 'all' ? (language === 'en' ? 'All Categories' : 'تمام اقسام') : c}
            </button>
          ))}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2].map((i) => (
            <div key={i} className="h-36 rounded-2xl ak-surface border animate-pulse" />
          ))}
        </div>
      ) : selected ? (
        <article className="ak-surface border rounded-2xl p-6 space-y-4">
          <button
            type="button"
            onClick={() => setSelected(null)}
            className="text-sm font-medium text-[#176B3A] dark:text-[#A5C957] hover:underline"
          >
            {language === 'en' ? '← Back to Articles' : '← مضامین کی فہرست پر واپس جائیں'}
          </button>
          <div className="text-xs text-[#526157] dark:text-[#9CB0A2]">
            {selected.category} · {selected.source} · {language === 'en' ? 'Reviewed' : 'نظر ثانی'}: {selected.lastReviewedAt}
          </div>
          <h2 className="text-2xl font-bold">{selected.title}</h2>
          <p className="text-sm leading-relaxed whitespace-pre-wrap">{selected.content}</p>
        </article>
      ) : filtered.length === 0 ? (
        <section className="ak-surface border rounded-2xl p-10 text-center space-y-2">
          <BookOpen className="w-10 h-10 text-[#176B3A] dark:text-[#A5C957] mx-auto opacity-75" />
          <h2 className="text-lg font-semibold">{t.knowledgeEmpty}</h2>
          <p className="text-sm text-[#526157] dark:text-[#9CB0A2] max-w-md mx-auto">
            {t.knowledgeEmptyHint}
          </p>
        </section>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((a) => (
            <button
              key={a.id}
              type="button"
              onClick={() => setSelected(a)}
              className="ak-surface border rounded-2xl p-5 text-start hover:border-[#176B3A] dark:hover:border-[#A5C957] transition-colors space-y-2"
            >
              <div className="text-xs text-[#526157] dark:text-[#9CB0A2]">
                {a.category} · {a.publishedAt} · {a.source}
              </div>
              <h2 className="text-base font-semibold">{a.title}</h2>
              <p className="text-sm text-[#526157] dark:text-[#9CB0A2]">{a.summary}</p>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
