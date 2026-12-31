import { useState, ChangeEvent, FormEvent } from 'react';
import Papa from 'papaparse';
import { ShieldCheck, Upload, Plus, Trash2, CheckCircle2 } from 'lucide-react';
import { AppLanguage, TranslationStrings } from '../data/i18n';
import { PAKISTAN_PROVINCES } from '../data/pakistanLocations';
import { MandiPriceEntry, validateMandiCsvRows } from '../utils/mandi';
import { AppNotificationItem, ArticleItem, ListingReportItem, MarketplaceItem } from '../types';

interface AdminViewProps {
  language: AppLanguage;
  t: TranslationStrings;
  isAdmin: boolean;
  mandiPrices: MandiPriceEntry[];
  articles: ArticleItem[];
  marketplace: MarketplaceItem[];
  notifications: AppNotificationItem[];
  reports: ListingReportItem[];
  onImportMandiRows: (
    rows: Array<{
      commodity: string;
      province: string;
      district: string;
      city: string;
      market: string;
      unit: string;
      minPrice: number;
      maxPrice: number;
      avgPrice: number;
      priceDate: string;
      source: string;
      verified: boolean;
    }>
  ) => Promise<void>;
  onDeleteMandiPrice: (id: string) => Promise<void>;
  onAddArticle: (article: Omit<ArticleItem, 'id'>) => Promise<void>;
  onDeleteArticle: (id: string) => Promise<void>;
  onAddListing: (listing: Omit<MarketplaceItem, 'id'>) => Promise<void>;
  onDeleteListing: (id: string) => Promise<void>;
  onAddNotification: (notif: Omit<AppNotificationItem, 'id' | 'createdAt'>) => Promise<void>;
  onDeleteNotification: (id: string) => Promise<void>;
  onUpdateReportStatus: (id: string, status: ListingReportItem['status']) => Promise<void>;
}

const MAX_CSV_ROWS_PER_IMPORT = 100;

export function AdminView({
  language,
  t,
  isAdmin,
  mandiPrices,
  articles,
  marketplace,
  notifications,
  reports,
  onImportMandiRows,
  onDeleteMandiPrice,
  onAddArticle,
  onDeleteArticle,
  onAddListing,
  onDeleteListing,
  onAddNotification,
  onDeleteNotification,
  onUpdateReportStatus,
}: AdminViewProps) {
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Manual mandi entry form
  const [mCommodity, setMCommodity] = useState('');
  const [mProvince, setMProvince] = useState('Punjab');
  const [mDistrict, setMDistrict] = useState('');
  const [mCity, setMCity] = useState('');
  const [mMarket, setMMarket] = useState('');
  const [mUnit, setMUnit] = useState('40 kg');
  const [mMin, setMMin] = useState('');
  const [mMax, setMMax] = useState('');
  const [mSource, setMSource] = useState('Verified Market Committee');
  const [mDate, setMDate] = useState(new Date().toISOString().slice(0, 10));

  // Article form
  const [artTitle, setArtTitle] = useState('');
  const [artCategory, setArtCategory] = useState('Crop Guide');
  const [artSource, setArtSource] = useState('Agriculture Extension Department');
  const [artSummary, setArtSummary] = useState('');
  const [artContent, setArtContent] = useState('');

  // Marketplace form
  const [prodTitle, setProdTitle] = useState('');
  const [prodCat, setProdCat] = useState<MarketplaceItem['category']>('seeds');
  const [prodPrice, setProdPrice] = useState('');
  const [prodUnit, setProdUnit] = useState('50 kg bag');
  const [prodSeller, setProdSeller] = useState('');
  const [prodContact, setProdContact] = useState('');
  const [prodProvince, setProdProvince] = useState('Punjab');
  const [prodCity, setProdCity] = useState('');
  const [prodDesc, setProdDesc] = useState('');

  // Notification form
  const [notifTitle, setNotifTitle] = useState('');
  const [notifBody, setNotifBody] = useState('');
  const [notifCat, setNotifCat] = useState<AppNotificationItem['category']>('advisory');

  if (!isAdmin) {
    return (
      <section className="ak-surface border rounded-2xl p-10 text-center space-y-3">
        <ShieldCheck className="w-10 h-10 text-[#176B3A] dark:text-[#A5C957] mx-auto opacity-80" />
        <h1 className="text-xl font-bold">{t.adminTitle}</h1>
        <p className="text-sm text-[#526157] dark:text-[#9CB0A2] max-w-md mx-auto">
          {t.adminDenied}
        </p>
      </section>
    );
  }

  const runAction = async (label: string, fn: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    setStatus(null);
    try {
      await fn();
      setStatus(label);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Operation failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleCsv = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setStatus(null);
    Papa.parse<Record<string, string>>(file, {
      header: true,
      skipEmptyLines: true,
      complete: async (results) => {
        if (results.data.length > MAX_CSV_ROWS_PER_IMPORT) {
          setError(`CSV exceeds max batch size of ${MAX_CSV_ROWS_PER_IMPORT} rows.`);
          return;
        }
        const { validRows, errors } = validateMandiCsvRows(results.data);
        if (validRows.length === 0) {
          setError(errors[0] || 'No valid CSV rows found.');
          return;
        }
        await runAction(
          `Imported ${validRows.length} verified mandi rows${errors.length ? ` (${errors.length} skipped)` : ''}.`,
          () => onImportMandiRows(validRows)
        );
      },
      error: (err) => setError(err.message),
    });
    e.target.value = '';
  };

  const handleManualMandi = async (e: FormEvent) => {
    e.preventDefault();
    const minPrice = Number(mMin);
    const maxPrice = Number(mMax);
    if (!mCommodity.trim() || !mDistrict.trim() || !mCity.trim() || !mMarket.trim() || !mSource.trim()) {
      setError('Complete commodity, district, city, market, and source fields.');
      return;
    }
    if (!Number.isFinite(minPrice) || minPrice < 0 || !Number.isFinite(maxPrice) || maxPrice < minPrice) {
      setError('Enter valid min and max prices (max must be >= min).');
      return;
    }
    const avgPrice = Math.round((minPrice + maxPrice) / 2);
    await runAction('Verified mandi price added.', async () => {
      await onImportMandiRows([
        {
          commodity: mCommodity.trim(),
          province: mProvince,
          district: mDistrict.trim(),
          city: mCity.trim(),
          market: mMarket.trim(),
          unit: mUnit.trim() || '40 kg',
          minPrice,
          maxPrice,
          avgPrice,
          priceDate: mDate,
          source: mSource.trim(),
          verified: true,
        },
      ]);
      setMCommodity('');
      setMMin('');
      setMMax('');
    });
  };

  const handleArticle = async (e: FormEvent) => {
    e.preventDefault();
    if (!artTitle.trim() || !artSummary.trim() || !artContent.trim() || !artSource.trim()) {
      setError('Complete title, source, summary, and content for the article.');
      return;
    }
    const today = new Date().toISOString().slice(0, 10);
    await runAction('Article published.', async () => {
      await onAddArticle({
        title: artTitle.trim(),
        category: artCategory.trim() || 'General',
        language,
        source: artSource.trim(),
        summary: artSummary.trim(),
        content: artContent.trim(),
        publishedAt: today,
        lastReviewedAt: today,
      });
      setArtTitle('');
      setArtSummary('');
      setArtContent('');
    });
  };

  const handleListing = async (e: FormEvent) => {
    e.preventDefault();
    const price = Number(prodPrice);
    if (!prodTitle.trim() || !Number.isFinite(price) || price < 0 || !prodSeller.trim() || !prodContact.trim() || !prodCity.trim()) {
      setError('Complete title, valid price, seller name, contact, and city.');
      return;
    }
    await runAction('Approved listing added.', async () => {
      await onAddListing({
        title: prodTitle.trim(),
        category: prodCat,
        pricePkr: price,
        unit: prodUnit.trim() || 'unit',
        sellerName: prodSeller.trim(),
        sellerContact: prodContact.trim(),
        province: prodProvince,
        city: prodCity.trim(),
        description: prodDesc.trim() || prodTitle.trim(),
        approved: true,
      });
      setProdTitle('');
      setProdPrice('');
      setProdSeller('');
      setProdContact('');
      setProdCity('');
      setProdDesc('');
    });
  };

  const handleNotif = async (e: FormEvent) => {
    e.preventDefault();
    if (!notifTitle.trim() || !notifBody.trim()) {
      setError('Enter both alert title and details.');
      return;
    }
    await runAction('Alert notification published.', async () => {
      await onAddNotification({
        title: notifTitle.trim(),
        body: notifBody.trim(),
        category: notifCat,
        language,
      });
      setNotifTitle('');
      setNotifBody('');
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2.5">
          <ShieldCheck className="w-6 h-6 text-[#176B3A] dark:text-[#A5C957]" />
          <span>{t.adminTitle}</span>
        </h1>
        <p className="text-sm text-[#526157] dark:text-[#9CB0A2] mt-1">
          Role-verified Firebase administrator controls.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {[
          { label: 'Mandi Records', value: mandiPrices.length },
          { label: 'Articles', value: articles.length },
          { label: 'Approved Listings', value: marketplace.length },
          { label: 'Alerts', value: notifications.length },
          { label: 'Open Reports', value: reports.filter((r) => r.status === 'open').length },
        ].map((s) => (
          <div key={s.label} className="ak-surface border rounded-2xl p-4">
            <div className="text-xs text-[#526157] dark:text-[#9CB0A2]">{s.label}</div>
            <div className="text-2xl font-bold font-mono-nums mt-1">{s.value}</div>
          </div>
        ))}
      </div>

      {status && <div className="p-3 rounded-xl bg-[#EFF2E6] dark:bg-[#1E2C23] text-sm">{status}</div>}
      {error && <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-sm">{error}</div>}

      {/* Mandi CSV Import + Manual Entry */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-4 ak-surface border rounded-2xl p-6 space-y-3">
          <h2 className="text-lg font-semibold">{t.importCsv} — Mandi</h2>
          <p className="text-xs text-[#526157] dark:text-[#9CB0A2]">
            Columns (max {MAX_CSV_ROWS_PER_IMPORT} rows): commodity, province, district, city, market, unit, minPrice, maxPrice, avgPrice, priceDate, source, verified
          </p>
          <label className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#176B3A] hover:bg-[#0f4c28] text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer">
            <Upload className="w-4 h-4" />
            <span>{t.importCsv}</span>
            <input type="file" accept=".csv,text/csv" disabled={busy} onChange={handleCsv} className="hidden" />
          </label>
        </section>

        <form onSubmit={handleManualMandi} className="lg:col-span-8 ak-surface border rounded-2xl p-6 space-y-3">
          <h2 className="text-lg font-semibold">Add Single Verified Mandi Price</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <input type="text" value={mCommodity} onChange={(e) => setMCommodity(e.target.value)} placeholder="Commodity" className="min-h-[40px] px-3 rounded-xl ak-surface border text-sm" />
            <select value={mProvince} onChange={(e) => setMProvince(e.target.value)} className="min-h-[40px] px-2 rounded-xl ak-surface border text-sm">
              {PAKISTAN_PROVINCES.map((p) => <option key={p} value={p}>{p}</option>)}
            </select>
            <input type="text" value={mDistrict} onChange={(e) => setMDistrict(e.target.value)} placeholder="District" className="min-h-[40px] px-3 rounded-xl ak-surface border text-sm" />
            <input type="text" value={mCity} onChange={(e) => setMCity(e.target.value)} placeholder="City" className="min-h-[40px] px-3 rounded-xl ak-surface border text-sm" />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            <input type="text" value={mMarket} onChange={(e) => setMMarket(e.target.value)} placeholder="Market name" className="sm:col-span-2 min-h-[40px] px-3 rounded-xl ak-surface border text-sm" />
            <input type="number" min="0" value={mMin} onChange={(e) => setMMin(e.target.value)} placeholder="Min PKR" className="min-h-[40px] px-3 rounded-xl ak-surface border text-sm font-mono-nums" />
            <input type="number" min="0" value={mMax} onChange={(e) => setMMax(e.target.value)} placeholder="Max PKR" className="min-h-[40px] px-3 rounded-xl ak-surface border text-sm font-mono-nums" />
            <input type="text" value={mUnit} onChange={(e) => setMUnit(e.target.value)} placeholder="Unit" className="min-h-[40px] px-3 rounded-xl ak-surface border text-sm" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <input type="text" value={mSource} onChange={(e) => setMSource(e.target.value)} placeholder="Source" className="min-h-[40px] px-3 rounded-xl ak-surface border text-sm" />
            <input type="date" value={mDate} onChange={(e) => setMDate(e.target.value)} className="min-h-[40px] px-3 rounded-xl ak-surface border text-sm font-mono-nums" />
            <button type="submit" disabled={busy} className="min-h-[40px] px-4 rounded-xl bg-[#176B3A] text-white text-sm font-semibold disabled:opacity-60">
              Add Price
            </button>
          </div>
        </form>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Publish Article */}
        <form onSubmit={handleArticle} className="ak-surface border rounded-2xl p-6 space-y-3">
          <h2 className="text-lg font-semibold">Publish Knowledge Article</h2>
          <input type="text" maxLength={200} value={artTitle} onChange={(e) => setArtTitle(e.target.value)} placeholder="Title" className="w-full min-h-[42px] px-3 py-2 rounded-xl ak-surface border text-sm" />
          <div className="grid grid-cols-2 gap-2">
            <input type="text" maxLength={80} value={artCategory} onChange={(e) => setArtCategory(e.target.value)} placeholder="Category" className="w-full min-h-[42px] px-3 py-2 rounded-xl ak-surface border text-sm" />
            <input type="text" maxLength={160} value={artSource} onChange={(e) => setArtSource(e.target.value)} placeholder="Source" className="w-full min-h-[42px] px-3 py-2 rounded-xl ak-surface border text-sm" />
          </div>
          <input type="text" maxLength={500} value={artSummary} onChange={(e) => setArtSummary(e.target.value)} placeholder="Short summary" className="w-full min-h-[42px] px-3 py-2 rounded-xl ak-surface border text-sm" />
          <textarea rows={3} maxLength={8000} value={artContent} onChange={(e) => setArtContent(e.target.value)} placeholder="Full article content" className="w-full px-3 py-2 rounded-xl ak-surface border text-sm" />
          <button type="submit" disabled={busy} className="min-h-[42px] px-4 rounded-xl bg-[#176B3A] text-white text-sm font-semibold inline-flex items-center gap-2 disabled:opacity-60">
            <Plus className="w-4 h-4" />
            <span>Publish Article</span>
          </button>
        </form>

        {/* Add Approved Marketplace Listing */}
        <form onSubmit={handleListing} className="ak-surface border rounded-2xl p-6 space-y-3">
          <h2 className="text-lg font-semibold">Add Approved Listing</h2>
          <input type="text" maxLength={160} value={prodTitle} onChange={(e) => setProdTitle(e.target.value)} placeholder="Product title" className="w-full min-h-[42px] px-3 py-2 rounded-xl ak-surface border text-sm" />
          <div className="grid grid-cols-3 gap-2">
            <select value={prodCat} onChange={(e) => setProdCat(e.target.value as MarketplaceItem['category'])} className="min-h-[42px] px-2 rounded-xl ak-surface border text-sm">
              <option value="seeds">Seeds</option>
              <option value="fertilizers">Fertilizers</option>
              <option value="machinery">Machinery</option>
              <option value="tractors">Tractors</option>
              <option value="tools">Tools</option>
              <option value="services">Services</option>
            </select>
            <input type="number" min="0" value={prodPrice} onChange={(e) => setProdPrice(e.target.value)} placeholder="Price PKR" className="min-h-[42px] px-3 rounded-xl ak-surface border text-sm font-mono-nums" />
            <input type="text" maxLength={40} value={prodUnit} onChange={(e) => setProdUnit(e.target.value)} placeholder="Unit" className="min-h-[42px] px-3 rounded-xl ak-surface border text-sm" />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <input type="text" maxLength={120} value={prodSeller} onChange={(e) => setProdSeller(e.target.value)} placeholder="Seller name" className="min-h-[42px] px-3 rounded-xl ak-surface border text-sm" />
            <input type="text" maxLength={80} value={prodContact} onChange={(e) => setProdContact(e.target.value)} placeholder="Contact phone" className="min-h-[42px] px-3 rounded-xl ak-surface border text-sm" />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <select value={prodProvince} onChange={(e) => setProdProvince(e.target.value)} className="min-h-[42px] px-2 rounded-xl ak-surface border text-sm">
              {PAKISTAN_PROVINCES.map((p) => <option key={p} value={p}>{p}</option>)}
            </select>
            <input type="text" maxLength={80} value={prodCity} onChange={(e) => setProdCity(e.target.value)} placeholder="City" className="min-h-[42px] px-3 rounded-xl ak-surface border text-sm" />
          </div>
          <textarea rows={2} maxLength={1500} value={prodDesc} onChange={(e) => setProdDesc(e.target.value)} placeholder="Description" className="w-full px-3 py-2 rounded-xl ak-surface border text-sm" />
          <button type="submit" disabled={busy} className="min-h-[42px] px-4 rounded-xl bg-[#176B3A] text-white text-sm font-semibold inline-flex items-center gap-2 disabled:opacity-60">
            <Plus className="w-4 h-4" />
            <span>Add Listing</span>
          </button>
        </form>
      </div>

      {/* Broadcast Alert */}
      <form onSubmit={handleNotif} className="ak-surface border rounded-2xl p-6 space-y-3">
        <h2 className="text-lg font-semibold">Publish Farmer Alert</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <input type="text" maxLength={160} value={notifTitle} onChange={(e) => setNotifTitle(e.target.value)} placeholder="Alert title" className="sm:col-span-2 min-h-[42px] px-3 py-2 rounded-xl ak-surface border text-sm" />
          <select value={notifCat} onChange={(e) => setNotifCat(e.target.value as AppNotificationItem['category'])} className="min-h-[42px] px-2 rounded-xl ak-surface border text-sm">
            <option value="advisory">Advisory</option>
            <option value="weather">Weather</option>
            <option value="mandi">Mandi</option>
            <option value="update">Update</option>
          </select>
        </div>
        <textarea rows={2} maxLength={800} value={notifBody} onChange={(e) => setNotifBody(e.target.value)} placeholder="Alert details" className="w-full px-3 py-2 rounded-xl ak-surface border text-sm" />
        <button type="submit" disabled={busy} className="min-h-[42px] px-4 rounded-xl bg-[#176B3A] text-white text-sm font-semibold disabled:opacity-60">
          Publish Alert
        </button>
      </form>

      {/* Manage Existing Records & Reports */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="ak-surface border rounded-2xl p-6 space-y-3">
          <h2 className="text-lg font-semibold">Manage Mandi Prices ({mandiPrices.length})</h2>
          {mandiPrices.length === 0 ? (
            <p className="text-sm text-[#526157] dark:text-[#9CB0A2]">No mandi records yet.</p>
          ) : (
            <div className="divide-y divide-[#DCE2D3] dark:divide-[#283A2F] max-h-64 overflow-y-auto">
              {mandiPrices.map((m) => (
                <div key={m.id} className="py-2.5 flex items-center justify-between gap-2 text-sm">
                  <div className="min-w-0">
                    <div className="font-medium truncate">{m.commodity} — Rs {m.avgPrice.toLocaleString()}</div>
                    <div className="text-xs text-[#526157] dark:text-[#9CB0A2] truncate">{m.market} · {m.priceDate}</div>
                  </div>
                  <button type="button" disabled={busy} aria-label={`Delete ${m.commodity}`} onClick={() => void runAction('Mandi record deleted.', () => onDeleteMandiPrice(m.id))} className="min-h-[34px] min-w-[34px] rounded-lg text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 flex items-center justify-center">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="ak-surface border rounded-2xl p-6 space-y-3">
          <h2 className="text-lg font-semibold">Review Listing Reports ({reports.length})</h2>
          {reports.length === 0 ? (
            <p className="text-sm text-[#526157] dark:text-[#9CB0A2]">No marketplace reports submitted.</p>
          ) : (
            <div className="divide-y divide-[#DCE2D3] dark:divide-[#283A2F] max-h-64 overflow-y-auto">
              {reports.map((r) => (
                <div key={r.id} className="py-2.5 flex items-start justify-between gap-3 text-sm">
                  <div className="min-w-0">
                    <div className="font-medium">{r.reason}</div>
                    <div className="text-xs text-[#526157] dark:text-[#9CB0A2]">
                      Listing: {r.listingId} · Status: {r.status}
                    </div>
                  </div>
                  {r.status !== 'resolved' && (
                    <button type="button" disabled={busy} onClick={() => void runAction('Report marked resolved.', () => onUpdateReportStatus(r.id, 'resolved'))} className="min-h-[34px] px-2.5 rounded-lg bg-[#176B3A] text-white text-xs inline-flex items-center gap-1 shrink-0">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Resolve</span>
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="ak-surface border rounded-2xl p-6 space-y-3">
          <h2 className="text-lg font-semibold">Manage Articles ({articles.length})</h2>
          {articles.length === 0 ? (
            <p className="text-sm text-[#526157] dark:text-[#9CB0A2]">No published articles.</p>
          ) : (
            <div className="divide-y divide-[#DCE2D3] dark:divide-[#283A2F] max-h-56 overflow-y-auto">
              {articles.map((a) => (
                <div key={a.id} className="py-2 flex items-center justify-between gap-2 text-sm">
                  <span className="truncate">{a.title}</span>
                  <button type="button" disabled={busy} aria-label={`Delete ${a.title}`} onClick={() => void runAction('Article deleted.', () => onDeleteArticle(a.id))} className="min-h-[34px] min-w-[34px] rounded-lg text-red-600 flex items-center justify-center">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="ak-surface border rounded-2xl p-6 space-y-3">
          <h2 className="text-lg font-semibold">Manage Listings & Alerts ({marketplace.length} / {notifications.length})</h2>
          <div className="divide-y divide-[#DCE2D3] dark:divide-[#283A2F] max-h-56 overflow-y-auto">
            {marketplace.map((p) => (
              <div key={p.id} className="py-2 flex items-center justify-between gap-2 text-sm">
                <span className="truncate">Listing: {p.title}</span>
                <button type="button" disabled={busy} aria-label={`Delete ${p.title}`} onClick={() => void runAction('Listing deleted.', () => onDeleteListing(p.id))} className="min-h-[34px] min-w-[34px] rounded-lg text-red-600 flex items-center justify-center">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
            {notifications.map((n) => (
              <div key={n.id} className="py-2 flex items-center justify-between gap-2 text-sm">
                <span className="truncate">Alert: {n.title}</span>
                <button type="button" disabled={busy} aria-label={`Delete ${n.title}`} onClick={() => void runAction('Alert deleted.', () => onDeleteNotification(n.id))} className="min-h-[34px] min-w-[34px] rounded-lg text-red-600 flex items-center justify-center">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
            {marketplace.length === 0 && notifications.length === 0 && (
              <p className="text-sm text-[#526157] dark:text-[#9CB0A2]">No listings or alerts yet.</p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
