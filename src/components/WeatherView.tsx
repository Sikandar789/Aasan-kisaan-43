import { CloudSun, Droplets, Wind, Sunrise, Sunset, RefreshCw, AlertTriangle } from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { AppLanguage, TranslationStrings } from '../data/i18n';
import { PakistanLocation } from '../data/pakistanLocations';
import { WeatherPayload } from '../types';

interface WeatherViewProps {
  language: AppLanguage;
  t: TranslationStrings;
  location: PakistanLocation;
  allLocations: PakistanLocation[];
  onChangeLocation: (locationId: string) => void;
  weather: WeatherPayload | null;
  loading: boolean;
  error: string | null;
  onRefresh: () => void;
}

export function WeatherView({
  language,
  t,
  location,
  allLocations,
  onChangeLocation,
  weather,
  loading,
  error,
  onRefresh,
}: WeatherViewProps) {
  const formatTime = (iso: string) => {
    if (!iso) return '--:--';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso.slice(11, 16) || iso;
    return d.toLocaleTimeString(language === 'en' ? 'en-PK' : 'ur-PK', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const chartData = (weather?.hourly ?? []).slice(0, 12).map((h) => ({
    hour: h.time.slice(11, 16),
    temp: Math.round(h.temp),
    rain: h.rainProb,
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{t.weatherTitle}</h1>
          <p className="text-sm text-[#526157] dark:text-[#9CB0A2] mt-1">
            {t.providerAttribution}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <select
            aria-label={t.selectedLocation}
            value={location.id}
            onChange={(e) => onChangeLocation(e.target.value)}
            className="min-h-[42px] px-3 py-2 rounded-xl ak-surface border text-sm"
          >
            {allLocations.map((loc) => (
              <option key={loc.id} value={loc.id}>
                {language === 'en' ? `${loc.district}, ${loc.province}` : `${loc.districtUr}، ${loc.provinceUr}`}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="min-h-[42px] px-4 py-2 rounded-xl bg-[#176B3A] hover:bg-[#0f4c28] text-white text-sm font-medium inline-flex items-center gap-2 disabled:opacity-60"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span>{t.refresh}</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200 text-sm flex items-start gap-2.5">
          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {loading && !weather && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-32 rounded-2xl ak-surface border animate-pulse" />
          ))}
        </div>
      )}

      {weather && (
        <>
          {/* Current Summary */}
          <section className="ak-surface border rounded-2xl p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-5 flex items-center gap-5">
              <div className="w-16 h-16 rounded-2xl bg-[#EFF2E6] dark:bg-[#1E2C23] flex items-center justify-center shrink-0">
                <CloudSun className="w-9 h-9 text-[#176B3A] dark:text-[#F4C95D]" />
              </div>
              <div>
                <div className="text-sm text-[#526157] dark:text-[#9CB0A2]">
                  {language === 'en' ? location.district : location.districtUr}
                  {weather.cached ? ` · ${language === 'en' ? 'Cached' : 'محفوظ شدہ'}` : ''}
                </div>
                <div className="text-4xl font-bold font-mono-nums">
                  {Math.round(weather.current.temp)}°C
                </div>
                <div className="text-sm font-medium mt-0.5">
                  {language === 'en' ? weather.current.condition.en : weather.current.condition.ur}
                </div>
              </div>
            </div>
            <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="p-3 rounded-xl bg-[#EFF2E6]/70 dark:bg-[#1E2C23]">
                <div className="text-xs text-[#526157] dark:text-[#9CB0A2] flex items-center gap-1">
                  <Droplets className="w-3.5 h-3.5" /> {t.humidity}
                </div>
                <div className="text-lg font-semibold font-mono-nums mt-1">{weather.current.humidity}%</div>
              </div>
              <div className="p-3 rounded-xl bg-[#EFF2E6]/70 dark:bg-[#1E2C23]">
                <div className="text-xs text-[#526157] dark:text-[#9CB0A2] flex items-center gap-1">
                  <Wind className="w-3.5 h-3.5" /> {t.wind}
                </div>
                <div className="text-lg font-semibold font-mono-nums mt-1">{Math.round(weather.current.windSpeed)} km/h</div>
              </div>
              <div className="p-3 rounded-xl bg-[#EFF2E6]/70 dark:bg-[#1E2C23]">
                <div className="text-xs text-[#526157] dark:text-[#9CB0A2] flex items-center gap-1">
                  <Sunrise className="w-3.5 h-3.5" /> {t.sunrise}
                </div>
                <div className="text-sm font-semibold font-mono-nums mt-1">{formatTime(weather.current.sunrise)}</div>
              </div>
              <div className="p-3 rounded-xl bg-[#EFF2E6]/70 dark:bg-[#1E2C23]">
                <div className="text-xs text-[#526157] dark:text-[#9CB0A2] flex items-center gap-1">
                  <Sunset className="w-3.5 h-3.5" /> {t.sunset}
                </div>
                <div className="text-sm font-semibold font-mono-nums mt-1">{formatTime(weather.current.sunset)}</div>
              </div>
            </div>
          </section>

          {/* Hourly Temperature Chart */}
          <section className="ak-surface border rounded-2xl p-6">
            <div className="flex items-center justify-between gap-4 mb-4">
              <h2 className="text-lg font-semibold">{t.hourlyForecast}</h2>
              <span className="text-xs text-[#526157] dark:text-[#9CB0A2] font-mono-nums">
                {t.lastUpdated}: {new Date(weather.updatedAt).toLocaleString()}
              </span>
            </div>
            <div className="h-64 w-full" dir="ltr">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(120,140,120,0.2)" />
                  <XAxis dataKey="hour" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} unit="°" />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="temp"
                    stroke="#176B3A"
                    fill="#A5C957"
                    fillOpacity={0.35}
                    name="°C"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </section>

          {/* 7-Day Forecast Table */}
          <section className="ak-surface border rounded-2xl p-6 overflow-x-auto">
            <h2 className="text-lg font-semibold mb-4">{t.sevenDayForecast}</h2>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#DCE2D3] dark:border-[#283A2F] text-[#526157] dark:text-[#9CB0A2]">
                  <th className="py-2.5 text-start font-medium">{language === 'en' ? 'Date' : 'تاریخ'}</th>
                  <th className="py-2.5 text-start font-medium">{language === 'en' ? 'Condition' : 'حالت'}</th>
                  <th className="py-2.5 text-end font-medium">{language === 'en' ? 'Min / Max' : 'کم / زیادہ'}</th>
                  <th className="py-2.5 text-end font-medium">{t.rainChance}</th>
                  <th className="py-2.5 text-end font-medium">{t.wind}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DCE2D3] dark:divide-[#283A2F]">
                {weather.daily.map((d) => (
                  <tr key={d.date}>
                    <td className="py-3 font-mono-nums">{d.date}</td>
                    <td className="py-3">{language === 'en' ? d.condition.en : d.condition.ur}</td>
                    <td className="py-3 text-end font-mono-nums">
                      {Math.round(d.tempMin)}° / {Math.round(d.tempMax)}°C
                    </td>
                    <td className="py-3 text-end font-mono-nums">{d.rainProbMax}%</td>
                    <td className="py-3 text-end font-mono-nums">{Math.round(d.windMax)} km/h</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="text-xs text-[#526157] dark:text-[#9CB0A2] mt-4">
              {weather.provider.name} ({weather.provider.url}) · {weather.provider.licenseNote}
            </p>
          </section>
        </>
      )}
    </div>
  );
}
