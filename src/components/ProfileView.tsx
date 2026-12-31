import { useState, useEffect, FormEvent } from 'react';
import { User, Moon, Sun, Trash2, LogIn, LogOut } from 'lucide-react';
import { AppLanguage, LANGUAGES, TranslationStrings } from '../data/i18n';
import { PAKISTAN_PROVINCES } from '../data/pakistanLocations';
import { FarmerProfile } from '../types';

interface ProfileViewProps {
  language: AppLanguage;
  t: TranslationStrings;
  profile: FarmerProfile;
  onSaveProfile: (next: FarmerProfile) => Promise<void> | void;
  onSelectLanguage: (lang: AppLanguage) => void;
  isDark: boolean;
  onToggleTheme: () => void;
  userEmail: string | null;
  authError?: string | null;
  onSignInGoogle: () => void;
  onSignOut: () => void;
  onDeleteAccount: () => Promise<void> | void;
}

export function ProfileView({
  language,
  t,
  profile,
  onSaveProfile,
  onSelectLanguage,
  isDark,
  onToggleTheme,
  userEmail,
  authError,
  onSignInGoogle,
  onSignOut,
  onDeleteAccount,
}: ProfileViewProps) {
  const [draft, setDraft] = useState<FarmerProfile>(profile);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    setDraft(profile);
  }, [profile]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaveError(null);
    setSavedNotice(false);
    try {
      await onSaveProfile(draft);
      onSelectLanguage(draft.preferredLanguage);
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 2500);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Could not save profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2.5">
          <User className="w-6 h-6 text-[#176B3A] dark:text-[#A5C957]" />
          <span>{t.profileTitle}</span>
        </h1>
        <button
          type="button"
          onClick={onToggleTheme}
          className="min-h-[42px] px-4 py-2 rounded-xl ak-surface border text-sm font-medium inline-flex items-center gap-2"
        >
          {isDark ? <Sun className="w-4 h-4 text-[#F4C95D]" /> : <Moon className="w-4 h-4" />}
          <span>{isDark ? t.lightMode : t.darkMode}</span>
        </button>
      </div>

      {authError && (
        <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-sm">
          {authError}
        </div>
      )}

      {/* Authentication Status */}
      <section className="ak-surface border rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold">
            {userEmail ? userEmail : (language === 'en' ? 'Guest Mode (Local Storage)' : 'مہمان موڈ (مقامی ڈیوائس)')}
          </h2>
          <p className="text-xs text-[#526157] dark:text-[#9CB0A2] mt-1">
            {userEmail
              ? (language === 'en' ? 'Your crops and settings sync securely to Cloud Firestore.' : 'آپ کی فصلیں اور ترتیبات کلاؤڈ پر محفوظ ہیں۔')
              : (language === 'en' ? 'Sign in with Google to back up your farm records.' : 'اپنا فارم ڈیٹا محفوظ کرنے کے لیے گوگل سے لاگ اِن کریں۔')}
          </p>
        </div>
        {userEmail ? (
          <button
            type="button"
            onClick={onSignOut}
            className="min-h-[42px] px-4 py-2 rounded-xl ak-surface border text-sm font-medium inline-flex items-center gap-2 shrink-0"
          >
            <LogOut className="w-4 h-4" />
            <span>{t.signOut}</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={onSignInGoogle}
            className="min-h-[42px] px-4 py-2 rounded-xl bg-[#176B3A] hover:bg-[#0f4c28] text-white text-sm font-semibold inline-flex items-center gap-2 shrink-0"
          >
            <LogIn className="w-4 h-4" />
            <span>{t.signInGoogle}</span>
          </button>
        )}
      </section>

      {/* Profile Form */}
      <form onSubmit={handleSubmit} className="ak-surface border rounded-2xl p-6 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block space-y-1">
            <span className="text-sm font-medium">{language === 'en' ? 'Full Name' : 'مکمل نام'}</span>
            <input type="text" value={draft.fullName} onChange={(e) => setDraft({ ...draft, fullName: e.target.value })} className="w-full min-h-[42px] px-3 py-2 rounded-xl ak-surface border text-sm" />
          </label>
          <label className="block space-y-1">
            <span className="text-sm font-medium">{language === 'en' ? 'Phone (Optional)' : 'فون نمبر (اختیاری)'}</span>
            <input type="tel" value={draft.phone} onChange={(e) => setDraft({ ...draft, phone: e.target.value })} className="w-full min-h-[42px] px-3 py-2 rounded-xl ak-surface border text-sm font-mono-nums" />
          </label>
          <label className="block space-y-1">
            <span className="text-sm font-medium">{language === 'en' ? 'Province' : 'صوبہ'}</span>
            <select value={draft.province} onChange={(e) => setDraft({ ...draft, province: e.target.value })} className="w-full min-h-[42px] px-3 py-2 rounded-xl ak-surface border text-sm">
              {PAKISTAN_PROVINCES.map((p) => <option key={p} value={p}>{p}</option>)}
            </select>
          </label>
          <label className="block space-y-1">
            <span className="text-sm font-medium">{language === 'en' ? 'District' : 'ضلع'}</span>
            <input type="text" value={draft.district} onChange={(e) => setDraft({ ...draft, district: e.target.value })} className="w-full min-h-[42px] px-3 py-2 rounded-xl ak-surface border text-sm" />
          </label>
          <label className="block space-y-1">
            <span className="text-sm font-medium">{language === 'en' ? 'Tehsil' : 'تحصیل'}</span>
            <input type="text" value={draft.tehsil} onChange={(e) => setDraft({ ...draft, tehsil: e.target.value })} className="w-full min-h-[42px] px-3 py-2 rounded-xl ak-surface border text-sm" />
          </label>
          <label className="block space-y-1">
            <span className="text-sm font-medium">{language === 'en' ? 'Village / Chak' : 'گاؤں / چک'}</span>
            <input type="text" value={draft.village} onChange={(e) => setDraft({ ...draft, village: e.target.value })} className="w-full min-h-[42px] px-3 py-2 rounded-xl ak-surface border text-sm" />
          </label>
          <label className="block space-y-1">
            <span className="text-sm font-medium">{language === 'en' ? 'Farm Size' : 'رقبہ / فارم سائز'}</span>
            <input type="text" value={draft.farmSize} onChange={(e) => setDraft({ ...draft, farmSize: e.target.value })} placeholder={language === 'en' ? 'e.g., 12 acres' : 'مثلاً 12 ایکڑ'} className="w-full min-h-[42px] px-3 py-2 rounded-xl ak-surface border text-sm" />
          </label>
          <label className="block space-y-1">
            <span className="text-sm font-medium">{language === 'en' ? 'Main Crops' : 'اہم فصلیں'}</span>
            <input type="text" value={draft.mainCrops} onChange={(e) => setDraft({ ...draft, mainCrops: e.target.value })} placeholder={language === 'en' ? 'Wheat, Cotton, Rice' : 'گندم، کپاس، چاول'} className="w-full min-h-[42px] px-3 py-2 rounded-xl ak-surface border text-sm" />
          </label>
        </div>

        <label className="block space-y-1">
          <span className="text-sm font-medium">{t.chooseLanguage}</span>
          <select
            value={draft.preferredLanguage}
            onChange={(e) => setDraft({ ...draft, preferredLanguage: e.target.value as AppLanguage })}
            className="w-full min-h-[42px] px-3 py-2 rounded-xl ak-surface border text-sm"
          >
            {LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>{l.nativeName} ({l.englishName})</option>
            ))}
          </select>
        </label>

        {/* Notification Preferences */}
        <div className="pt-3 border-t border-[#DCE2D3] dark:border-[#283A2F] space-y-2.5 text-sm">
          <h3 className="font-semibold">{language === 'en' ? 'Notification Preferences' : 'اطلاعات کی ترتیبات'}</h3>
          <label className="flex items-center gap-2.5">
            <input type="checkbox" checked={draft.weatherAlertsEnabled} onChange={(e) => setDraft({ ...draft, weatherAlertsEnabled: e.target.checked })} />
            <span>{language === 'en' ? 'Weather alerts' : 'موسمی الرٹس'}</span>
          </label>
          <label className="flex items-center gap-2.5">
            <input type="checkbox" checked={draft.taskRemindersEnabled} onChange={(e) => setDraft({ ...draft, taskRemindersEnabled: e.target.checked })} />
            <span>{language === 'en' ? 'Crop task & irrigation reminders' : 'فصل اور آبپاشی کی یاددہانیاں'}</span>
          </label>
          <label className="flex items-center gap-2.5">
            <input type="checkbox" checked={draft.mandiAlertsEnabled} onChange={(e) => setDraft({ ...draft, mandiAlertsEnabled: e.target.checked })} />
            <span>{language === 'en' ? 'Verified mandi price updates' : 'تصدیق شدہ منڈی ریٹ اپ ڈیٹس'}</span>
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            type="submit"
            disabled={saving}
            className="min-h-[44px] px-6 py-2.5 rounded-xl bg-[#176B3A] hover:bg-[#0f4c28] text-white text-sm font-semibold disabled:opacity-60"
          >
            {saving ? t.loading : t.save}
          </button>
          {savedNotice && (
            <span className="text-sm text-[#176B3A] dark:text-[#A5C957]">
              {language === 'en' ? 'Profile saved.' : 'پروفائل محفوظ ہو گیا۔'}
            </span>
          )}
          {saveError && (
            <span className="text-sm text-red-600">{saveError}</span>
          )}
        </div>
      </form>

      {/* Account & Data Deletion */}
      <section className="ak-surface border border-red-200 dark:border-red-900 rounded-2xl p-6 space-y-3">
        <h2 className="text-base font-semibold text-red-700 dark:text-red-400">{t.deleteAccount}</h2>
        <p className="text-sm text-[#526157] dark:text-[#9CB0A2]">
          {language === 'en'
            ? 'Permanently delete your saved profile, crops, tasks, and local cache.'
            : 'اپنا محفوظ پروفائل، فصلیں، ٹاسک اور مقامی ڈیٹا مکمل طور پر حذف کریں۔'}
        </p>
        {!confirmDelete ? (
          <button
            type="button"
            onClick={() => setConfirmDelete(true)}
            className="min-h-[42px] px-4 py-2 rounded-xl border border-red-300 dark:border-red-800 text-red-700 dark:text-red-400 text-sm font-medium inline-flex items-center gap-2"
          >
            <Trash2 className="w-4 h-4" />
            <span>{t.deleteAccount}</span>
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={async () => {
                await onDeleteAccount();
                setConfirmDelete(false);
              }}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-red-600 text-white text-sm font-semibold"
            >
              {language === 'en' ? 'Confirm Permanent Delete' : 'مستقل حذف کرنے کی تصدیق'}
            </button>
            <button
              type="button"
              onClick={() => setConfirmDelete(false)}
              className="min-h-[42px] px-4 py-2 rounded-xl ak-surface border text-sm"
            >
              {t.cancel}
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
