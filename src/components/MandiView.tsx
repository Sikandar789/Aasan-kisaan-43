import { useState, useMemo } from 'react';
import { TrendingUp } from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { AppLanguage, TranslationStrings } from '../data/i18n';
import { PAKISTAN_PROVINCES } from '../data/pakistanLocations';
import {
  MandiPriceEntry,
  filterMandiPrices,
  buildMandiTrendSeries,
} from '../utils/mandi';

const WHEAT_IMG = '/src/assets/images/wheat_harvest_grain_1798684178361.jpg';

interface MandiViewProps {
  language: AppLanguage;
  t: TranslationStrings;
  prices: MandiPriceEntry[];
  loading: boolean;
}

export function MandiView({ language, t, prices, loading }: MandiViewProps) {
  const [province, setProvince] = useState('');
  const [commodity, setCommodity] = useState('');
  const [city, setCity] = useState('');
  const [date, setDate] = useState('');

  const filtered = useMemo(
    () => filterMandiPrices(prices, { province, commodity, city, date }),
    [prices, province, commodity, city, date]
  );

  const trendSeries = useMemo(() => buildMandiTrendSeries(filtered), [filtered]);

  return (
    <div className="space-y-6">
      <div className="relative rounded-2xl overflow-hidden bg-[#176B3A] text-white">
        <img
          src={WHEAT_IMG}
          alt="Golden wheat grain harvest"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-30"
        />
        <div className="relative z-10 p-6">
          <h1 className="text-2xl font-bold flex items-center gap-2.5">
            <TrendingUp className="w-6 h-6 text-[#F4C95D]" />
            <span>{t.navMandi}</span>
          </h1>
          <p className="text-sm text-white/90 mt-1 max-w-2xl">
            {language === 'en'
              ? 'Only verified official or admin-imported market prices are displayed. We never invent live commodity rates.'
              : 'یہاں صرف تصدیق شدہ سرکاری یا ایڈمن کی جانب سے درآمد کردہ قیمتیں دکھائی جاتی ہیں۔ فرضی قیمتیں ہرگز شامل نہیں کی جاتیں۔'}
          </p>
        </div>
      </div>

      {/* Filters */}
      <section className="ak-surface border rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <label className="block space-y-1">
          <span className="text-xs font-medium text-[#526157] dark:text-[#9CB0A2]">{language === 'en' ? 'Province' : 'صوبہ'}</span>
          <select value={province} onChange={(e) => setProvince(e.target.value)} className="w-full min-h-[42px] px-3 py-2 rounded-xl ak-surface border text-sm">
            <option value="">{language === 'en' ? 'All Provinces' : 'تمام صوبے'}</option>
            {PAKISTAN_PROVINCES.map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
        </label>
        <label className="block space-y-1">
          <span className="text-xs font-medium text-[#526157] dark:text-[#9CB0A2]">{language === 'en' ? 'Commodity' : 'جنس / فصل'}</span>
          <input
            type="text"
            value={commodity}
            onChange={(e) => setCommodity(e.target.value)}
            placeholder={language === 'en' ? 'Wheat, Rice, Cotton...' : 'گندم، چاول، کپاس...'}
            className="w-full min-h-[42px] px-3 py-2 rounded-xl ak-surface border text-sm"
          />
        </label>
        <label className="block space-y-1">
          <span className="text-xs font-medium text-[#526157] dark:text-[#9CB0A2]">{language === 'en' ? 'City / Market' : 'شہر / منڈی'}</span>
          <input
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder={language === 'en' ? 'Multan, Lahore...' : 'ملتان، لاہور...'}
            className="w-full min-h-[42px] px-3 py-2 rounded-xl ak-surface border text-sm"
          />
        </label>
        <label className="block space-y-1">
          <span className="text-xs font-medium text-[#526157] dark:text-[#9CB0A2]">{language === 'en' ? 'Date' : 'تاریخ'}</span>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full min-h-[42px] px-3 py-2 rounded-xl ak-surface border text-sm font-mono-nums"
          />
        </label>
      </section>

      {loading ? (
        <div className="h-48 ak-surface border rounded-2xl animate-pulse" />
      ) : filtered.length === 0 ? (
        <section className="ak-surface border rounded-2xl p-10 text-center space-y-2">
          <TrendingUp className="w-10 h-10 text-[#176B3A] dark:text-[#A5C957] mx-auto opacity-75" />
          <h2 className="text-lg font-semibold">{t.mandiUnavailable}</h2>
          <p className="text-sm text-[#526157] dark:text-[#9CB0A2] max-w-md mx-auto">
            {t.mandiUnavailableHint}
          </p>
        </section>
      ) : (
        <>
          {trendSeries.length >= 2 && (
            <section className="ak-surface border rounded-2xl p-6">
              <h2 className="text-lg font-semibold mb-4">
                {language === 'en' ? 'Price History Trend (PKR)' : 'قیمتوں کا رجحان (روپے)'}
              </h2>
              <div className="h-60 w-full" dir="ltr">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={trendSeries} margin={{ top: 10, right: 16, left: -10, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(120,140,120,0.2)" />
                    <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Line type="monotone" dataKey="avg" stroke="#176B3A" strokeWidth={2.5} name="Avg" />
                    <Line type="monotone" dataKey="max" stroke="#A5C957" strokeWidth={1.5} name="Max" />
                    <Line type="monotone" dataKey="min" stroke="#F4C95D" strokeWidth={1.5} name="Min" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </section>
          )}

          <section className="ak-surface border rounded-2xl p-6 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#DCE2D3] dark:border-[#283A2F] text-[#526157] dark:text-[#9CB0A2]">
                  <th className="py-2.5 text-start font-medium">{language === 'en' ? 'Commodity' : 'فصل'}</th>
                  <th className="py-2.5 text-start font-medium">{language === 'en' ? 'Market' : 'منڈی'}</th>
                  <th className="py-2.5 text-end font-medium">{language === 'en' ? 'Min' : 'کم از کم'}</th>
                  <th className="py-2.5 text-end font-medium">{language === 'en' ? 'Max' : 'زیادہ سے زیادہ'}</th>
                  <th className="py-2.5 text-end font-medium">{language === 'en' ? 'Avg' : 'اوسط'}</th>
                  <th className="py-2.5 text-end font-medium">{language === 'en' ? 'Unit / Date' : 'یونٹ / تاریخ'}</th>
                  <th className="py-2.5 text-start font-medium px-2">{language === 'en' ? 'Source' : 'ذریعہ'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DCE2D3] dark:divide-[#283A2F]">
                {filtered.map((item) => (
                  <tr key={item.id}>
                    <td className="py-3 font-medium">{item.commodity}</td>
                    <td className="py-3">{item.market} · {item.city}</td>
                    <td className="py-3 text-end font-mono-nums">{item.minPrice.toLocaleString()}</td>
                    <td className="py-3 text-end font-mono-nums">{item.maxPrice.toLocaleString()}</td>
                    <td className="py-3 text-end font-mono-nums font-semibold text-[#176B3A] dark:text-[#A5C957]">{item.avgPrice.toLocaleString()}</td>
                    <td className="py-3 text-end font-mono-nums text-xs">{item.unit} · {item.priceDate}</td>
                    <td className="py-3 px-2 text-xs text-[#526157] dark:text-[#9CB0A2]">{item.source}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        </>
      )}
    </div>
  );
}
