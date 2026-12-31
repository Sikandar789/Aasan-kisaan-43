// Safe localStorage helpers for offline caching and guest records.

export function readLocal<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeLocal<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors on low-storage devices
  }
}

export function removeLocal(key: string): void {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Ignore
  }
}

export const STORAGE_KEYS = {
  language: 'ak_lang',
  theme: 'ak_theme',
  onboarded: 'ak_onboarded',
  locationId: 'ak_location_id',
  profile: 'ak_profile_local',
  crops: 'ak_crops_local',
  tasks: 'ak_tasks_local',
  diagnoses: 'ak_diagnoses_local',
  weatherPrefix: 'ak_weather_',
  chatHistory: 'ak_chat_local',
  mandiCache: 'ak_mandi_cache',
  articlesCache: 'ak_articles_cache',
  marketplaceCache: 'ak_marketplace_cache',
  notificationsCache: 'ak_notifications_cache',
  pendingSync: 'ak_pending_sync',
};
