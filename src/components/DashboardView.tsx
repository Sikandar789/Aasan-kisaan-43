import {
  CloudSun,
  Stethoscope,
  MessageSquare,
  Sprout,
  Calculator,
  TrendingUp,
  BookOpen,
  MapPin,
  Droplets,
  AlertTriangle,
  ArrowRight,
  ArrowLeft,
  Calendar,
} from 'lucide-react';
import { AppLanguage, LANGUAGES, TranslationStrings } from '../data/i18n';
import { PakistanLocation } from '../data/pakistanLocations';
import {
  AppNotificationItem,
  CropRecordItem,
  NavSection,
  WeatherPayload,
} from '../types';
import { MandiPriceEntry } from '../utils/mandi';

const HERO_IMG = '/src/assets/images/hero_pakistan_farmland_1798684175496.jpg';
const DOCTOR_IMG = '/src/assets/images/crop_doctor_leaf_1798684178742.jpg';

interface DashboardViewProps {
  language: AppLanguage;
  t: TranslationStrings;
  farmerName: string;
  location: PakistanLocation;
  weather: WeatherPayload | null;
  weatherLoading: boolean;
  mandiPrices: MandiPriceEntry[];
  crops: CropRecordItem[];
  notifications: AppNotificationItem[];
  isOffline: boolean;
  onNavigate: (section: NavSection) => void;
  onChangeLocation: (locationId: string) => void;
  allLocations: PakistanLocation[];
}

export function DashboardView({
  language,
  t,
  farmerName,
  location,
  weather,
  weatherLoading,
  mandiPrices,
  crops,
  notifications,
  isOffline,
  onNavigate,
  onChangeLocation,
  allLocations,
}: DashboardViewProps) {
  const isRtl = LANGUAGES.find((l) => l.code === language)?.dir === 'rtl';
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;
  const locName = language === 'en' ? `${location.district}, ${location.province}` : `${location.districtUr}، ${location.provinceUr}`;

  const quickTools: Array<{
    id: NavSection;
    title: string;
    desc: string;
    icon: typeof Sprout;
  }> = [
    {
      id: 'doctor',
      title: t.navDoctor,
      desc: language === 'en' ? 'Inspect leaf photo with Gemini' : 'پتے کی تصویر سے فصل کا معائنہ',
      icon: Stethoscope,
    },
    {
      id: 'assistant',
      title: t.navAssistant,
      desc: language === 'en' ? 'Ask in Urdu, Punjabi, Saraiki or English' : 'اردو، پنجابی، سرائیکی میں مشورہ',
      icon: MessageSquare,
    },
    {
      id: 'crops',
      title: t.navCrops,
      desc: language === 'en' ? 'Track fields, irrigation & harvest' : 'فصل ریکارڈ اور کام کا کیلنڈر',
      icon: Calendar,
    },
    {
      id: 'calculators',
      title: t.navCalc,
      desc: language === 'en' ? 'Land units, seed, fertilizer & profit' : 'رقبہ، بیج، کھاد اور منافع کا حساب',
      icon: Calculator,
    },
    {
      id: 'mandi',
      title: t.navMandi,
      desc: language === 'en' ? 'Verified Pakistan market prices' : 'تصدیق شدہ مارکیٹ قیمتیں',
      icon: TrendingUp,
    },
    {
      id: 'knowledge',
      title: t.navKnowledge,
      desc: language === 'en' ? 'Crop guides & seasonal advice' : 'زرعی گائیڈز اور موسمی معلومات',
      icon: BookOpen,
    },
  ];

  const allAlerts = [
    ...(weather?.alerts ?? []).map((a, idx) => ({
      id: `w-${idx}`,
      title: language === 'en' ? a.en : a.ur,
      source: 'Open-Meteo',
      severity: a.severity,
    })),
    ...notifications.slice(0, 3).map((n) => ({
      id: n.id,
      title: `${n.title}: ${n.body}`,
      source: n.category,
      severity: 'info' as const,
    })),
  ];

  return (
    <div className="space-y-6">
      {/* Hero Banner with Farmer Greeting & Live Weather */}
      <section className="relative rounded-3xl overflow-hidden bg-[#176B3A] text-white shadow-sm">
        <img
          src={HERO_IMG}
          alt="Farmland fields in Pakistan"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-35"
        />
        <div className="relative z-10 p-5 sm:p-8 flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div className="space-y-3 max-w-2xl">
            <p className="text-sm text-[#F4C95D] font-medium">
              {t.greetingMorning}
            </p>
            <h1 className={`text-2xl sm:text-4xl font-bold tracking-tight text-balance ${isRtl ? 'font-urdu-display' : 'leading-tight'}`}>
              {farmerName || t.farmerDefault}
            </h1>
            <div className="flex flex-wrap items-center gap-2 text-sm text-white/90 pt-1">
              <MapPin className="w-4 h-4 shrink-0 text-[#A5C957]" />
              <label htmlFor="dash-location" className="sr-only">{t.selectedLocation}</label>
              <select
                id="dash-location"
                value={location.id}
                onChange={(e) => onChangeLocation(e.target.value)}
                className="min-h-[40px] bg-black/35 hover:bg-black/50 border border-white/25 rounded-xl px-3 py-2 leading-normal text-sm text-white focus:outline-none focus:ring-2 focus:ring-[#F4C95D]"
              >
                {allLocations.map((loc) => (
                  <option key={loc.id} value={loc.id} className="text-[#202B23] bg-white">
                    {language === 'en' ? `${loc.district} (${loc.province})` : `${loc.districtUr} (${loc.provinceUr})`}
                  </option>
                ))}
              </select>
              {isOffline && (
                <span className="text-xs text-[#F4C95D] font-medium">
                  · {t.offline}
                </span>
              )}
            </div>
          </div>

          {/* Live Weather Summary Strip */}
          <button
            type="button"
            onClick={() => onNavigate('weather')}
            className="w-full lg:w-auto bg-white/15 backdrop-blur-md hover:bg-white/25 border border-white/20 rounded-2xl p-4 sm:px-6 text-start transition-colors flex items-center gap-4 shrink-0"
          >
            <CloudSun className="w-10 h-10 text-[#F4C95D] shrink-0" />
            <div className="min-w-0 flex-1">
              <div className="text-xs text-white/80 truncate">{t.todaysWeather} · {locName}</div>
              {weatherLoading && !weather ? (
                <div className="text-lg font-semibold">{t.loading}</div>
              ) : weather ? (
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
                  <span className="text-3xl font-bold font-mono-nums">
                    {Math.round(weather.current.temp)}°C
                  </span>
                  <span className="text-sm text-white/90">
                    {language === 'en' ? weather.current.condition.en : weather.current.condition.ur}
                  </span>
                </div>
              ) : (
                <div className="text-sm text-[#F4C95D]">
                  {language === 'en' ? 'Weather unavailable' : 'موسم دستیاب نہیں'}
                </div>
              )}
              {weather && (
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-white/85 mt-1.5 font-mono-nums">
                  <span className="inline-flex items-center gap-1 whitespace-nowrap">
                    <Droplets className="w-3.5 h-3.5 shrink-0" />
                    <span>{language === 'en' ? 'Rain' : 'بارش'}: {weather.current.rainProbToday}%</span>
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="whitespace-nowrap">{t.humidity}: {weather.current.humidity}%</span>
                </div>
              )}
            </div>
          </button>
        </div>
      </section>

      {/* Primary KPI / Quick Access Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {quickTools.map((tool) => {
          const Icon = tool.icon;
          return (
            <button
              key={tool.id}
              type="button"
              onClick={() => onNavigate(tool.id)}
              className="ak-surface border rounded-2xl p-5 text-start hover:border-[#176B3A] dark:hover:border-[#A5C957] transition-colors flex items-start gap-4 group"
            >
              <div className="w-11 h-11 rounded-xl bg-[#EFF2E6] dark:bg-[#1E2C23] text-[#176B3A] dark:text-[#A5C957] flex items-center justify-center shrink-0 group-hover:bg-[#176B3A] group-hover:text-white transition-colors">
                <Icon className="w-5 h-5" />
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="text-base font-semibold leading-snug">{tool.title}</h2>
                <p className="text-sm text-[#526157] dark:text-[#9CB0A2] mt-1">{tool.desc}</p>
              </div>
              <ArrowIcon className="w-4 h-4 text-[#526157] dark:text-[#9CB0A2] shrink-0 mt-1 group-hover:text-[#176B3A] dark:group-hover:text-[#A5C957]" />
            </button>
          );
        })}
      </section>

      {/* Two-Column Split: Mandi Prices + My Crops */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        {/* Today's Mandi Prices */}
        <section className="ak-surface border rounded-2xl p-6 flex flex-col">
          <div className="flex items-center justify-between gap-4 mb-4">
            <h2 className="text-lg font-semibold">{t.todaysMandi}</h2>
            <button
              type="button"
              onClick={() => onNavigate('mandi')}
              className="text-sm font-medium text-[#176B3A] dark:text-[#A5C957] hover:underline whitespace-nowrap shrink-0"
            >
              {t.viewAll}
            </button>
          </div>
          {mandiPrices.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-8 px-4 rounded-xl bg-[#EFF2E6]/60 dark:bg-[#1E2C23]/60">
              <TrendingUp className="w-8 h-8 text-[#176B3A] dark:text-[#A5C957] mb-3 opacity-80" />
              <p className="text-sm font-semibold">{t.mandiUnavailable}</p>
              <p className="text-xs text-[#526157] dark:text-[#9CB0A2] mt-1 max-w-sm">
                {t.mandiUnavailableHint}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#DCE2D3] dark:divide-[#283A2F]">
              {mandiPrices.slice(0, 5).map((item) => (
                <div key={item.id} className="py-3 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <div className="font-medium text-sm truncate">{item.commodity}</div>
                    <div className="text-xs text-[#526157] dark:text-[#9CB0A2] truncate">
                      {item.market} · {item.city} · {item.priceDate}
                    </div>
                  </div>
                  <div className="text-end shrink-0">
                    <div className="font-mono-nums font-semibold text-sm text-[#176B3A] dark:text-[#A5C957]">
                      Rs {item.avgPrice.toLocaleString()}
                    </div>
                    <div className="text-xs text-[#526157] dark:text-[#9CB0A2] font-mono-nums">
                      {item.minPrice.toLocaleString()}–{item.maxPrice.toLocaleString()} / {item.unit}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* My Crops Summary */}
        <section className="ak-surface border rounded-2xl p-6 flex flex-col">
          <div className="flex items-center justify-between gap-4 mb-4">
            <h2 className="text-lg font-semibold">{t.myCrops}</h2>
            <button
              type="button"
              onClick={() => onNavigate('crops')}
              className="text-sm font-medium text-[#176B3A] dark:text-[#A5C957] hover:underline whitespace-nowrap shrink-0"
            >
              {t.viewAll}
            </button>
          </div>
          {crops.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-8 px-4 rounded-xl bg-[#EFF2E6]/60 dark:bg-[#1E2C23]/60">
              <Sprout className="w-8 h-8 text-[#176B3A] dark:text-[#A5C957] mb-3 opacity-80" />
              <p className="text-sm font-semibold">{t.noCropsYet}</p>
              <button
                type="button"
                onClick={() => onNavigate('crops')}
                className="mt-4 min-h-[40px] px-4 py-2 rounded-xl bg-[#176B3A] hover:bg-[#0f4c28] text-white text-sm font-medium transition-colors"
              >
                {t.addFirstCrop}
              </button>
            </div>
          ) : (
            <div className="divide-y divide-[#DCE2D3] dark:divide-[#283A2F]">
              {crops.slice(0, 4).map((c) => (
                <div key={c.id} className="py-3 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <div className="font-medium text-sm truncate">{c.cropName}</div>
                    <div className="text-xs text-[#526157] dark:text-[#9CB0A2]">
                      {c.farmName} · {c.landArea} {c.areaUnit} · {c.plantingDate}
                    </div>
                  </div>
                  <span className="text-xs font-medium text-[#176B3A] dark:text-[#A5C957] shrink-0">
                    {c.status === 'growing'
                      ? (language === 'en' ? 'Growing' : 'جاری')
                      : c.status === 'harvested'
                        ? (language === 'en' ? 'Harvested' : 'کٹائی مکمل')
                        : (language === 'en' ? 'Planned' : 'منصوبہ')}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* AI Crop Doctor Spotlight + Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <section className="lg:col-span-7 ak-surface border rounded-2xl overflow-hidden grid grid-cols-1 sm:grid-cols-12 items-stretch">
          <div className="sm:col-span-5 min-h-[180px] bg-[#176B3A]">
            <img
              src={DOCTOR_IMG}
              alt="Pakistani farmer examining a wheat leaf"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="sm:col-span-7 p-6 flex flex-col justify-center gap-3">
            <h2 className="text-lg font-semibold">{t.doctorTitle}</h2>
            <p className="text-sm text-[#526157] dark:text-[#9CB0A2] leading-relaxed">
              {t.doctorSubtitle}
            </p>
            <div className="pt-1">
              <button
                type="button"
                onClick={() => onNavigate('doctor')}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#176B3A] hover:bg-[#0f4c28] text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors"
              >
                <Stethoscope className="w-4 h-4" />
                <span>{t.uploadPhoto}</span>
              </button>
            </div>
          </div>
        </section>

        <section className="lg:col-span-5 ak-surface border rounded-2xl p-6 flex flex-col">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-[#d99b1e]" />
            <span>{t.importantAlerts}</span>
          </h2>
          {allAlerts.length === 0 ? (
            <p className="text-sm text-[#526157] dark:text-[#9CB0A2] py-6">
              {t.noAlerts}
            </p>
          ) : (
            <div className="space-y-3">
              {allAlerts.map((alert) => (
                <div
                  key={alert.id}
                  className="p-3.5 rounded-xl bg-[#EFF2E6]/70 dark:bg-[#1E2C23] text-sm leading-relaxed"
                >
                  <p>{alert.title}</p>
                  <p className="text-xs text-[#526157] dark:text-[#9CB0A2] mt-1">{alert.source}</p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
