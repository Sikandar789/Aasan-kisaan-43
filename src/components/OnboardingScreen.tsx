import { Sprout, ArrowRight, ArrowLeft } from 'lucide-react';
import { AppLanguage, LANGUAGES, TranslationStrings } from '../data/i18n';

interface OnboardingScreenProps {
  language: AppLanguage;
  t: TranslationStrings;
  onSelectLanguage: (lang: AppLanguage) => void;
  onContinueGuest: () => void;
  onSignInGoogle: () => void;
  authLoading: boolean;
  authError?: string | null;
}

const HERO_IMG = '/src/assets/images/hero_pakistan_farmland_1798684175496.jpg';

export function OnboardingScreen({
  language,
  t,
  onSelectLanguage,
  onContinueGuest,
  onSignInGoogle,
  authLoading,
  authError,
}: OnboardingScreenProps) {
  const isRtl = LANGUAGES.find((l) => l.code === language)?.dir === 'rtl';
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;

  return (
    <div className="min-h-screen bg-[#F7F8F2] dark:bg-[#0F1712] text-[#202B23] dark:text-[#ECF2ED] flex items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-5xl ak-surface border rounded-3xl overflow-hidden shadow-lg grid grid-cols-1 lg:grid-cols-12 items-stretch">
        {/* Visual Hero Side */}
        <div className="relative lg:col-span-6 min-h-[240px] lg:min-h-[540px] bg-[#176B3A]">
          <img
            src={HERO_IMG}
            alt="Punjab wheat fields in golden morning light"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent flex flex-col justify-end p-6 sm:p-8 text-white">
            <div className="flex items-center gap-2.5 mb-3">
              <div className="w-10 h-10 rounded-xl bg-[#A5C957] text-[#176B3A] flex items-center justify-center">
                <Sprout className="w-6 h-6" />
              </div>
              <span className={`text-2xl font-bold tracking-tight ${isRtl ? 'font-urdu-display' : ''}`}>
                {t.appName}
              </span>
            </div>
            <p className={`text-lg font-medium text-[#F4C95D] mb-2 ${isRtl ? 'font-urdu-display' : ''}`}>
              {t.tagline}
            </p>
            <p className="text-sm text-white/85 max-w-md leading-relaxed">
              {t.welcomeSubtitle}
            </p>
            <p className="mt-4 text-xs text-white/70">
              {language === 'en' ? 'Developed by' : 'تیار کردہ'}: {t.developer}
            </p>
          </div>
        </div>

        {/* Language & Access Side */}
        <div className="lg:col-span-6 p-6 sm:p-10 flex flex-col justify-center gap-6">
          <div>
            <h1 className={`text-2xl sm:text-3xl font-bold tracking-tight text-[#176B3A] dark:text-[#A5C957] mb-2 ${isRtl ? 'font-urdu-display' : ''}`}>
              {t.welcomeTitle}
            </h1>
            <p className="text-sm text-[#526157] dark:text-[#9CB0A2]">
              {t.chooseLanguage}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3" role="group" aria-label={t.chooseLanguage}>
            {LANGUAGES.map((lang) => {
              const active = lang.code === language;
              return (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => onSelectLanguage(lang.code)}
                  className={`min-h-[56px] px-4 py-3 rounded-2xl border text-start transition-colors flex flex-col justify-center ${
                    active
                      ? 'bg-[#176B3A] text-white border-[#176B3A] shadow-sm'
                      : 'ak-surface hover:bg-[#EFF2E6] dark:hover:bg-[#1E2C23]'
                  }`}
                >
                  <span className="text-base font-semibold leading-snug">{lang.nativeName}</span>
                  <span className={`text-xs ${active ? 'text-white/80' : 'text-[#526157] dark:text-[#9CB0A2]'}`}>
                    {lang.englishName}
                  </span>
                </button>
              );
            })}
          </div>

          {authError && (
            <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-sm">
              {authError}
            </div>
          )}

          <div className="flex flex-col gap-3 pt-2">
            <button
              type="button"
              onClick={onContinueGuest}
              className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-[#176B3A] hover:bg-[#0f4c28] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors shadow-sm"
            >
              <span>{t.continueGuest}</span>
              <ArrowIcon className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onSignInGoogle}
              disabled={authLoading}
              className="w-full min-h-[48px] px-5 py-3 rounded-xl ak-surface border hover:bg-[#EFF2E6] dark:hover:bg-[#1E2C23] font-medium text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
            >
              <span>{authLoading ? t.loading : t.signInGoogle}</span>
            </button>
          </div>

          <p className="text-xs text-[#526157] dark:text-[#9CB0A2] leading-relaxed">
            {language === 'en'
              ? 'Guest mode saves your preferences and farm records locally on this device. Sign in with Google to sync safely across devices.'
              : 'مہمان موڈ میں آپ کا ڈیٹا اس ڈیوائس پر محفوظ رہتا ہے۔ تمام آلات پر ڈیٹا ہم آہنگ کرنے کے لیے گوگل سے لاگ اِن کریں۔'}
          </p>
        </div>
      </div>
    </div>
  );
}
