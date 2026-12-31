import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  deleteUser,
  User as FirebaseUser,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  writeBatch,
  query,
  where,
  limit,
  serverTimestamp,
} from 'firebase/firestore';
import {
  Home,
  CloudSun,
  TrendingUp,
  Stethoscope,
  MessageSquare,
  Sprout,
  Calculator,
  Store,
  BookOpen,
  User,
  ShieldCheck,
  Shield,
  Sun,
  Moon,
  WifiOff,
  Menu,
  X,
} from 'lucide-react';
import {
  auth,
  db,
  googleProvider,
  BOOTSTRAPPED_ADMIN_EMAIL,
  OperationType,
  handleFirestoreError,
} from './services/firebase';
import { AppLanguage, LANGUAGES, TRANSLATIONS } from './data/i18n';
import { PAKISTAN_LOCATIONS } from './data/pakistanLocations';
import { readLocal, writeLocal, removeLocal, STORAGE_KEYS } from './services/storage';
import {
  AppNotificationItem,
  ArticleItem,
  ChatMessage,
  CropRecordItem,
  CropTaskItem,
  DiagnosisReport,
  FarmerProfile,
  ListingReportItem,
  MarketplaceItem,
  NavSection,
  WeatherPayload,
} from './types';
import { MandiPriceEntry } from './utils/mandi';
import { ErrorBoundary } from './components/ErrorBoundary';
import { OnboardingScreen } from './components/OnboardingScreen';
import { DashboardView } from './components/DashboardView';
import { WeatherView } from './components/WeatherView';
import { MandiView } from './components/MandiView';
import { CropDoctorView } from './components/CropDoctorView';
import { AssistantView } from './components/AssistantView';
import { CropsView } from './components/CropsView';
import { CalculatorsView } from './components/CalculatorsView';
import { MarketplaceView, KnowledgeView } from './components/MarketplaceKnowledgeViews';
import { ProfileView } from './components/ProfileView';
import { AdminView } from './components/AdminView';
import { PrivacyView } from './components/PrivacyView';

const DEFAULT_PROFILE: FarmerProfile = {
  fullName: '',
  phone: '',
  province: 'Punjab',
  district: 'Multan',
  tehsil: '',
  village: '',
  farmSize: '',
  mainCrops: '',
  preferredLanguage: 'ur',
  weatherAlertsEnabled: true,
  taskRemindersEnabled: true,
  mandiAlertsEnabled: true,
};

type PendingMutation =
  | { id: string; type: 'create_crop'; crop: CropRecordItem }
  | { id: string; type: 'update_crop'; crop: CropRecordItem }
  | { id: string; type: 'delete_crop'; cropId: string }
  | { id: string; type: 'create_task'; task: CropTaskItem }
  | { id: string; type: 'toggle_task'; taskId: string; completed: boolean }
  | { id: string; type: 'delete_task'; taskId: string };

function isFirestoreId(id: string): boolean {
  return (
    Boolean(id) &&
    !id.startsWith('crop-') &&
    !id.startsWith('task-') &&
    !id.startsWith('diag-') &&
    !id.startsWith('msg-') &&
    /^[a-zA-Z0-9_-]{1,128}$/.test(id)
  );
}

function isNetworkError(err: unknown): boolean {
  const code = (err as { code?: string })?.code ?? '';
  const msg = err instanceof Error ? err.message.toLowerCase() : '';
  return (
    !navigator.onLine ||
    code === 'unavailable' ||
    code === 'failed-precondition' ||
    msg.includes('network') ||
    msg.includes('offline')
  );
}

function formatAuthError(err: unknown, lang: AppLanguage): string {
  const code = (err as { code?: string })?.code ?? '';
  if (code === 'auth/popup-closed-by-user') {
    return lang === 'en' ? 'Sign-in window was closed before completing.' : 'لاگ اِن ونڈو مکمل ہونے سے پہلے بند کر دی گئی۔';
  }
  if (code === 'auth/popup-blocked') {
    return lang === 'en' ? 'Sign-in popup was blocked by the browser. Allow popups and try again.' : 'براؤزر نے لاگ اِن پاپ اپ بلاک کر دیا ہے۔ پاپ اپ کی اجازت دیں اور دوبارہ کوشش کریں۔';
  }
  if (code === 'auth/network-request-failed') {
    return lang === 'en' ? 'Network error during sign-in. Check your connection.' : 'لاگ اِن کے دوران انٹرنیٹ کا مسئلہ آیا۔ اپنا کنکشن چیک کریں۔';
  }
  if (code === 'auth/requires-recent-login') {
    return lang === 'en' ? 'For security, please sign out and sign back in before deleting your account.' : 'حفاظت کے لیے اکاؤنٹ حذف کرنے سے پہلے دوبارہ لاگ اِن کریں۔';
  }
  return lang === 'en' ? 'Sign-in failed. Please try again.' : 'لاگ اِن ناکام رہا۔ برائے مہربانی دوبارہ کوشش کریں۔';
}

function AasanKisaanApp() {
  const autostart = useMemo(() => {
    try {
      return new URLSearchParams(window.location.search).get('autostart') === '1';
    } catch {
      return false;
    }
  }, []);

  const [language, setLanguage] = useState<AppLanguage>(() =>
    readLocal<AppLanguage>(STORAGE_KEYS.language, 'ur')
  );
  const [isDark, setIsDark] = useState<boolean>(() =>
    readLocal<string>(STORAGE_KEYS.theme, 'light') === 'dark'
  );
  const [onboarded, setOnboarded] = useState<boolean>(
    () => autostart || readLocal<boolean>(STORAGE_KEYS.onboarded, false)
  );
  const [section, setSection] = useState<NavSection>('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isOffline, setIsOffline] = useState<boolean>(() => !navigator.onLine);

  const [locationId, setLocationId] = useState<string>(() =>
    readLocal<string>(STORAGE_KEYS.locationId, 'multan')
  );
  const currentLocation = useMemo(
    () => PAKISTAN_LOCATIONS.find((l) => l.id === locationId) ?? PAKISTAN_LOCATIONS[0],
    [locationId]
  );

  // Auth
  const [authReady, setAuthReady] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  // Data states (hydrate public catalogs from offline cache)
  const [profile, setProfile] = useState<FarmerProfile>(() =>
    readLocal<FarmerProfile>(STORAGE_KEYS.profile, DEFAULT_PROFILE)
  );
  const [weather, setWeather] = useState<WeatherPayload | null>(() =>
    readLocal<WeatherPayload | null>(`${STORAGE_KEYS.weatherPrefix}${locationId}`, null)
  );
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [weatherError, setWeatherError] = useState<string | null>(null);

  const [mandiPrices, setMandiPrices] = useState<MandiPriceEntry[]>(() =>
    readLocal<MandiPriceEntry[]>(STORAGE_KEYS.mandiCache, [])
  );
  const [mandiLoading, setMandiLoading] = useState(false);
  const [articles, setArticles] = useState<ArticleItem[]>(() =>
    readLocal<ArticleItem[]>(STORAGE_KEYS.articlesCache, [])
  );
  const [marketplace, setMarketplace] = useState<MarketplaceItem[]>(() =>
    readLocal<MarketplaceItem[]>(STORAGE_KEYS.marketplaceCache, [])
  );
  const [notifications, setNotifications] = useState<AppNotificationItem[]>(() =>
    readLocal<AppNotificationItem[]>(STORAGE_KEYS.notificationsCache, [])
  );
  const [reports, setReports] = useState<ListingReportItem[]>([]);

  const [crops, setCrops] = useState<CropRecordItem[]>(() =>
    readLocal<CropRecordItem[]>(STORAGE_KEYS.crops, [])
  );
  const [tasks, setTasks] = useState<CropTaskItem[]>(() =>
    readLocal<CropTaskItem[]>(STORAGE_KEYS.tasks, [])
  );
  const [diagnoses, setDiagnoses] = useState<DiagnosisReport[]>(() =>
    readLocal<DiagnosisReport[]>(STORAGE_KEYS.diagnoses, [])
  );
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(() =>
    readLocal<ChatMessage[]>(STORAGE_KEYS.chatHistory, [])
  );
  const [pendingSync, setPendingSync] = useState<PendingMutation[]>(() =>
    readLocal<PendingMutation[]>(STORAGE_KEYS.pendingSync, [])
  );
  const [syncNotice, setSyncNotice] = useState<string | null>(null);

  const t = TRANSLATIONS[language];
  const dir = LANGUAGES.find((l) => l.code === language)?.dir ?? 'rtl';

  // Sync language dir & dark mode class on <html>
  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = dir;
    writeLocal(STORAGE_KEYS.language, language);
  }, [language, dir]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    writeLocal(STORAGE_KEYS.theme, isDark ? 'dark' : 'light');
  }, [isDark]);

  // Network offline listener
  useEffect(() => {
    const onOnline = () => setIsOffline(false);
    const onOffline = () => setIsOffline(true);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  // Auth listener + admin check
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (nextUser) {
        let admin =
          nextUser.emailVerified && nextUser.email === BOOTSTRAPPED_ADMIN_EMAIL;
        if (!admin) {
          try {
            const adminSnap = await getDoc(doc(db, 'admin_users', nextUser.uid));
            admin = adminSnap.exists();
          } catch {
            admin = false;
          }
        }
        setIsAdmin(admin);
      } else {
        setIsAdmin(false);
      }
      setAuthReady(true);
    });
    return unsub;
  }, []);

  // Weather fetcher with offline cache
  const fetchWeather = useCallback(async (locId: string) => {
    const loc = PAKISTAN_LOCATIONS.find((l) => l.id === locId) ?? PAKISTAN_LOCATIONS[0];
    setWeatherLoading(true);
    setWeatherError(null);
    const cacheKey = `${STORAGE_KEYS.weatherPrefix}${loc.id}`;
    try {
      const resp = await fetch(
        `/api/weather?lat=${loc.lat}&lon=${loc.lon}&city=${encodeURIComponent(loc.district)}`
      );
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || 'Weather service unavailable.');
      }
      setWeather(data as WeatherPayload);
      writeLocal(cacheKey, data);
    } catch (err) {
      const cached = readLocal<WeatherPayload | null>(cacheKey, null);
      if (cached) {
        setWeather({ ...cached, cached: true, stale: true });
        setWeatherError(
          language === 'en'
            ? 'Live weather unavailable — showing last cached reading.'
            : 'تازہ موسم دستیاب نہیں — آخری محفوظ شدہ ڈیٹا دکھایا جا رہا ہے۔'
        );
      } else {
        setWeatherError(err instanceof Error ? err.message : 'Unable to fetch weather.');
      }
    } finally {
      setWeatherLoading(false);
    }
  }, [language]);

  useEffect(() => {
    void fetchWeather(locationId);
  }, [locationId, fetchWeather]);

  // Public catalogs load (bounded limit for quota efficiency)
  const loadPublicData = useCallback(async () => {
    setMandiLoading(true);
    try {
      const [mandiSnap, artSnap, mktSnap, notifSnap] = await Promise.all([
        getDocs(query(collection(db, 'mandi_prices'), where('verified', '==', true), limit(50))),
        getDocs(query(collection(db, 'articles'), limit(30))),
        getDocs(query(collection(db, 'marketplace_products'), where('approved', '==', true), limit(40))),
        getDocs(query(collection(db, 'notifications'), limit(20))),
      ]);

      const nextMandi = mandiSnap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          commodity: String(data.commodity ?? ''),
          province: String(data.province ?? ''),
          district: String(data.district ?? ''),
          city: String(data.city ?? ''),
          market: String(data.market ?? ''),
          unit: String(data.unit ?? '40 kg'),
          minPrice: Number(data.minPrice ?? 0),
          maxPrice: Number(data.maxPrice ?? 0),
          avgPrice: Number(data.avgPrice ?? 0),
          priceDate: String(data.priceDate ?? ''),
          source: String(data.source ?? ''),
          verified: Boolean(data.verified),
        };
      });
      setMandiPrices(nextMandi);
      writeLocal(STORAGE_KEYS.mandiCache, nextMandi);

      const nextArticles = artSnap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          title: String(data.title ?? ''),
          category: String(data.category ?? ''),
          language: (data.language as AppLanguage) || 'ur',
          source: String(data.source ?? ''),
          summary: String(data.summary ?? ''),
          content: String(data.content ?? ''),
          publishedAt: String(data.publishedAt ?? ''),
          lastReviewedAt: String(data.lastReviewedAt ?? ''),
        };
      });
      setArticles(nextArticles);
      writeLocal(STORAGE_KEYS.articlesCache, nextArticles);

      const nextMarketplace = mktSnap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          title: String(data.title ?? ''),
          category: (data.category as MarketplaceItem['category']) || 'seeds',
          pricePkr: Number(data.pricePkr ?? 0),
          unit: String(data.unit ?? ''),
          sellerName: String(data.sellerName ?? ''),
          sellerContact: String(data.sellerContact ?? ''),
          province: String(data.province ?? ''),
          city: String(data.city ?? ''),
          description: String(data.description ?? ''),
          approved: Boolean(data.approved),
        };
      });
      setMarketplace(nextMarketplace);
      writeLocal(STORAGE_KEYS.marketplaceCache, nextMarketplace);

      const nextNotifs = notifSnap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          title: String(data.title ?? ''),
          body: String(data.body ?? ''),
          category: (data.category as AppNotificationItem['category']) || 'advisory',
          language: (data.language as AppLanguage) || 'ur',
          createdAt: String(data.createdAt?.toDate?.()?.toISOString?.() ?? ''),
        };
      });
      setNotifications(nextNotifs);
      writeLocal(STORAGE_KEYS.notificationsCache, nextNotifs);
    } catch {
      // Offline or rules restriction cleanly preserves cached public catalogs
    } finally {
      setMandiLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadPublicData();
  }, [loadPublicData]);

  // Load admin-only listing reports
  const loadReports = useCallback(async () => {
    if (!authReady || !user || !isAdmin) {
      setReports([]);
      return;
    }
    try {
      const snap = await getDocs(query(collection(db, 'listing_reports'), limit(50)));
      setReports(
        snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            reporterId: String(data.reporterId ?? ''),
            listingId: String(data.listingId ?? ''),
            reason: String(data.reason ?? ''),
            status: (data.status as ListingReportItem['status']) || 'open',
            createdAt: String(data.createdAt?.toDate?.()?.toISOString?.() ?? ''),
          };
        })
      );
    } catch {
      // Keep existing list on temporary read error
    }
  }, [authReady, user, isAdmin]);

  useEffect(() => {
    void loadReports();
  }, [loadReports]);

  const enqueueMutation = useCallback((mutation: PendingMutation) => {
    setPendingSync((prev) => {
      const next = [...prev, mutation];
      writeLocal(STORAGE_KEYS.pendingSync, next);
      return next;
    });
  }, []);

  // Load owner-scoped Firestore data when signed in (excluding language from deps to prevent wasted reads)
  const loadUserRecords = useCallback(async (uid: string, displayName: string | null) => {
    try {
      const profSnap = await getDoc(doc(db, 'users', uid));
      if (profSnap.exists()) {
        const data = profSnap.data();
        const fallbackLang = readLocal<AppLanguage>(STORAGE_KEYS.language, 'ur');
        const loaded: FarmerProfile = {
          fullName: String(data.fullName ?? displayName ?? ''),
          phone: String(data.phone ?? ''),
          province: String(data.province ?? 'Punjab'),
          district: String(data.district ?? 'Multan'),
          tehsil: String(data.tehsil ?? ''),
          village: String(data.village ?? ''),
          farmSize: String(data.farmSize ?? ''),
          mainCrops: String(data.mainCrops ?? ''),
          preferredLanguage: (data.preferredLanguage as AppLanguage) || fallbackLang,
          weatherAlertsEnabled: Boolean(data.weatherAlertsEnabled ?? true),
          taskRemindersEnabled: Boolean(data.taskRemindersEnabled ?? true),
          mandiAlertsEnabled: Boolean(data.mandiAlertsEnabled ?? true),
        };
        setProfile(loaded);
        writeLocal(STORAGE_KEYS.profile, loaded);
      }

      const [cropsSnap, tasksSnap, diagSnap, convSnap] = await Promise.all([
        getDocs(query(collection(db, 'crops'), where('ownerId', '==', uid), limit(50))),
        getDocs(query(collection(db, 'crop_tasks'), where('ownerId', '==', uid), limit(100))),
        getDocs(query(collection(db, 'crop_diagnoses'), where('ownerId', '==', uid), limit(30))),
        getDocs(query(collection(db, 'conversations'), where('ownerId', '==', uid), limit(25))),
      ]);

      const loadedCrops: CropRecordItem[] = cropsSnap.docs.map((d) => {
        const x = d.data();
        return {
          id: d.id,
          cropName: String(x.cropName ?? ''),
          farmName: String(x.farmName ?? ''),
          landArea: Number(x.landArea ?? 1),
          areaUnit: (x.areaUnit as CropRecordItem['areaUnit']) || 'acre',
          plantingDate: String(x.plantingDate ?? ''),
          expectedHarvestDate: String(x.expectedHarvestDate ?? ''),
          status: (x.status as CropRecordItem['status']) || 'growing',
          notes: String(x.notes ?? ''),
        };
      });
      setCrops(loadedCrops);
      writeLocal(STORAGE_KEYS.crops, loadedCrops);

      const loadedTasks: CropTaskItem[] = tasksSnap.docs.map((d) => {
        const x = d.data();
        return {
          id: d.id,
          cropId: String(x.cropId ?? ''),
          taskType: (x.taskType as CropTaskItem['taskType']) || 'irrigation',
          title: String(x.title ?? ''),
          dueDate: String(x.dueDate ?? ''),
          notes: String(x.notes ?? ''),
          completed: Boolean(x.completed),
        };
      });
      setTasks(loadedTasks);
      writeLocal(STORAGE_KEYS.tasks, loadedTasks);

      const loadedDiagnoses: DiagnosisReport[] = diagSnap.docs
        .map((d) => {
          const x = d.data();
          const analyzedAt = String(x.createdAt?.toDate?.()?.toISOString?.() ?? new Date().toISOString());
          const summary = String(x.summary ?? '');
          return {
            id: d.id,
            cropName: String(x.cropName ?? ''),
            possibleDisease: String(x.possibleDisease ?? ''),
            confidence: (x.confidence as DiagnosisReport['confidence']) || 'uncertain',
            visibleSymptoms: summary ? summary.split('; ').filter(Boolean) : [],
            possibleCauses: [],
            preventiveMeasures: [],
            nextSteps: [],
            whenToConsultExpert: '',
            uncertaintyNote: '',
            disclaimer: '',
            analyzedAt,
            language: (x.language as AppLanguage) || 'ur',
          };
        })
        .sort((a, b) => b.analyzedAt.localeCompare(a.analyzedAt));
      setDiagnoses(loadedDiagnoses);
      writeLocal(STORAGE_KEYS.diagnoses, loadedDiagnoses);

      const loadedChat: ChatMessage[] = [];
      const sortedConvs = convSnap.docs
        .map((d) => {
          const x = d.data();
          return {
            id: d.id,
            prompt: String(x.prompt ?? ''),
            response: String(x.response ?? ''),
            guidanceType: (x.guidanceType as ChatMessage['guidanceType']) || 'general',
            createdAt: String(x.createdAt?.toDate?.()?.toISOString?.() ?? ''),
          };
        })
        .sort((a, b) => a.createdAt.localeCompare(b.createdAt));

      for (const c of sortedConvs) {
        if (c.prompt) {
          loadedChat.push({
            id: `${c.id}-u`,
            role: 'user',
            text: c.prompt,
            createdAt: c.createdAt,
          });
        }
        if (c.response) {
          loadedChat.push({
            id: `${c.id}-a`,
            role: 'assistant',
            text: c.response,
            guidanceType: c.guidanceType,
            createdAt: c.createdAt,
          });
        }
      }
      if (loadedChat.length > 0) {
        const trimmed = loadedChat.slice(-40);
        setChatMessages(trimmed);
        writeLocal(STORAGE_KEYS.chatHistory, trimmed);
      }
    } catch {
      // Keep locally cached records if offline or temporarily unavailable
    }
  }, []);

  // Replay pending offline mutations when online
  const flushPendingSync = useCallback(async () => {
    if (!authReady || !user || isOffline) return;
    const queue = readLocal<PendingMutation[]>(STORAGE_KEYS.pendingSync, []);
    if (queue.length === 0) return;

    const cropIdMap = new Map<string, string>();
    const taskIdMap = new Map<string, string>();
    const remaining: PendingMutation[] = [];

    for (const item of queue) {
      try {
        if (item.type === 'create_crop') {
          const ref = await addDoc(collection(db, 'crops'), {
            ownerId: user.uid,
            cropName: item.crop.cropName,
            farmName: item.crop.farmName,
            landArea: item.crop.landArea,
            areaUnit: item.crop.areaUnit,
            plantingDate: item.crop.plantingDate,
            expectedHarvestDate: item.crop.expectedHarvestDate,
            status: item.crop.status,
            notes: item.crop.notes,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          cropIdMap.set(item.crop.id, ref.id);
        } else if (item.type === 'update_crop') {
          const targetId = cropIdMap.get(item.crop.id) ?? item.crop.id;
          if (isFirestoreId(targetId)) {
            await updateDoc(doc(db, 'crops', targetId), {
              cropName: item.crop.cropName,
              farmName: item.crop.farmName,
              landArea: item.crop.landArea,
              areaUnit: item.crop.areaUnit,
              plantingDate: item.crop.plantingDate,
              expectedHarvestDate: item.crop.expectedHarvestDate,
              status: item.crop.status,
              notes: item.crop.notes,
              updatedAt: serverTimestamp(),
            });
          }
        } else if (item.type === 'delete_crop') {
          const targetId = cropIdMap.get(item.cropId) ?? item.cropId;
          if (isFirestoreId(targetId)) {
            const taskSnap = await getDocs(
              query(collection(db, 'crop_tasks'), where('ownerId', '==', user.uid), where('cropId', '==', targetId))
            );
            const batch = writeBatch(db);
            taskSnap.docs.forEach((d) => batch.delete(d.ref));
            batch.delete(doc(db, 'crops', targetId));
            await batch.commit();
          }
        } else if (item.type === 'create_task') {
          const resolvedCropId = cropIdMap.get(item.task.cropId) ?? item.task.cropId;
          if (isFirestoreId(resolvedCropId)) {
            const ref = await addDoc(collection(db, 'crop_tasks'), {
              ownerId: user.uid,
              cropId: resolvedCropId,
              taskType: item.task.taskType,
              title: item.task.title,
              dueDate: item.task.dueDate,
              notes: item.task.notes,
              completed: item.task.completed,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
            taskIdMap.set(item.task.id, ref.id);
          }
        } else if (item.type === 'toggle_task') {
          const targetTaskId = taskIdMap.get(item.taskId) ?? item.taskId;
          if (isFirestoreId(targetTaskId)) {
            await updateDoc(doc(db, 'crop_tasks', targetTaskId), {
              completed: item.completed,
              updatedAt: serverTimestamp(),
            });
          }
        } else if (item.type === 'delete_task') {
          const targetTaskId = taskIdMap.get(item.taskId) ?? item.taskId;
          if (isFirestoreId(targetTaskId)) {
            await deleteDoc(doc(db, 'crop_tasks', targetTaskId));
          }
        }
      } catch (err) {
        if (isNetworkError(err)) {
          remaining.push(item);
        }
      }
    }

    setPendingSync(remaining);
    writeLocal(STORAGE_KEYS.pendingSync, remaining);
    if (remaining.length === 0) {
      setSyncNotice(
        language === 'en' ? 'Offline changes synced to cloud.' : 'آف لائن تبدیلیاں کلاؤڈ پر محفوظ کر دی گئیں۔'
      );
      setTimeout(() => setSyncNotice(null), 4000);
      await loadUserRecords(user.uid, user.displayName);
    }
  }, [authReady, user, isOffline, language, loadUserRecords]);

  useEffect(() => {
    if (!authReady || !user) return;
    if (readLocal<PendingMutation[]>(STORAGE_KEYS.pendingSync, []).length > 0 && !isOffline) {
      void flushPendingSync();
    } else {
      void loadUserRecords(user.uid, user.displayName);
    }
  }, [authReady, user, isOffline, flushPendingSync, loadUserRecords]);

  // Handlers
  const handleSignIn = async () => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
      setOnboarded(true);
      writeLocal(STORAGE_KEYS.onboarded, true);
    } catch (err) {
      setAuthError(formatAuthError(err, language));
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    setAuthError(null);
    await signOut(auth);
  };

  const handleContinueGuest = () => {
    setOnboarded(true);
    writeLocal(STORAGE_KEYS.onboarded, true);
  };

  const handleChangeLocation = (nextId: string) => {
    setLocationId(nextId);
    writeLocal(STORAGE_KEYS.locationId, nextId);
  };

  const handleSaveProfile = async (next: FarmerProfile) => {
    setProfile(next);
    writeLocal(STORAGE_KEYS.profile, next);
    if (user) {
      const ref = doc(db, 'users', user.uid);
      try {
        const snap = await getDoc(ref);
        if (snap.exists()) {
          await updateDoc(ref, { ...next, updatedAt: serverTimestamp() });
        } else {
          await setDoc(ref, {
            uid: user.uid,
            ...next,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `users/${user.uid}`);
      }
    }
  };

  const handleSaveCrop = async (crop: CropRecordItem, isEdit: boolean) => {
    if (user) {
      if (isOffline) {
        setCrops((prev) => {
          const next = isEdit ? prev.map((c) => (c.id === crop.id ? crop : c)) : [crop, ...prev];
          writeLocal(STORAGE_KEYS.crops, next);
          return next;
        });
        enqueueMutation({ id: `m-${Date.now()}`, type: isEdit ? 'update_crop' : 'create_crop', crop });
        return;
      }
      try {
        if (isEdit && isFirestoreId(crop.id)) {
          await updateDoc(doc(db, 'crops', crop.id), {
            cropName: crop.cropName,
            farmName: crop.farmName,
            landArea: crop.landArea,
            areaUnit: crop.areaUnit,
            plantingDate: crop.plantingDate,
            expectedHarvestDate: crop.expectedHarvestDate,
            status: crop.status,
            notes: crop.notes,
            updatedAt: serverTimestamp(),
          });
          setCrops((prev) => {
            const next = prev.map((c) => (c.id === crop.id ? crop : c));
            writeLocal(STORAGE_KEYS.crops, next);
            return next;
          });
        } else {
          const ref = await addDoc(collection(db, 'crops'), {
            ownerId: user.uid,
            cropName: crop.cropName,
            farmName: crop.farmName,
            landArea: crop.landArea,
            areaUnit: crop.areaUnit,
            plantingDate: crop.plantingDate,
            expectedHarvestDate: crop.expectedHarvestDate,
            status: crop.status,
            notes: crop.notes,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          setCrops((prev) => {
            const next = [{ ...crop, id: ref.id }, ...prev];
            writeLocal(STORAGE_KEYS.crops, next);
            return next;
          });
        }
      } catch (err) {
        if (isNetworkError(err)) {
          setCrops((prev) => {
            const next = isEdit ? prev.map((c) => (c.id === crop.id ? crop : c)) : [crop, ...prev];
            writeLocal(STORAGE_KEYS.crops, next);
            return next;
          });
          enqueueMutation({ id: `m-${Date.now()}`, type: isEdit ? 'update_crop' : 'create_crop', crop });
          return;
        }
        handleFirestoreError(err, isEdit ? OperationType.UPDATE : OperationType.CREATE, 'crops');
      }
    } else {
      setCrops((prev) => {
        const next = isEdit ? prev.map((c) => (c.id === crop.id ? crop : c)) : [crop, ...prev];
        writeLocal(STORAGE_KEYS.crops, next);
        return next;
      });
    }
  };

  const handleDeleteCrop = async (id: string) => {
    if (user && isFirestoreId(id)) {
      if (isOffline) {
        enqueueMutation({ id: `m-${Date.now()}`, type: 'delete_crop', cropId: id });
      } else {
        try {
          const taskSnap = await getDocs(
            query(collection(db, 'crop_tasks'), where('ownerId', '==', user.uid), where('cropId', '==', id))
          );
          const batch = writeBatch(db);
          taskSnap.docs.forEach((d) => batch.delete(d.ref));
          batch.delete(doc(db, 'crops', id));
          await batch.commit();
        } catch (err) {
          if (isNetworkError(err)) {
            enqueueMutation({ id: `m-${Date.now()}`, type: 'delete_crop', cropId: id });
          } else {
            handleFirestoreError(err, OperationType.DELETE, `crops/${id}`);
          }
        }
      }
    }
    setCrops((prev) => {
      const next = prev.filter((c) => c.id !== id);
      writeLocal(STORAGE_KEYS.crops, next);
      return next;
    });
    setTasks((prev) => {
      const next = prev.filter((task) => task.cropId !== id);
      writeLocal(STORAGE_KEYS.tasks, next);
      return next;
    });
  };

  const handleSaveTask = async (task: CropTaskItem) => {
    if (user) {
      if (isOffline || !isFirestoreId(task.cropId)) {
        setTasks((prev) => {
          const next = [task, ...prev];
          writeLocal(STORAGE_KEYS.tasks, next);
          return next;
        });
        enqueueMutation({ id: `m-${Date.now()}`, type: 'create_task', task });
        return;
      }
      try {
        const ref = await addDoc(collection(db, 'crop_tasks'), {
          ownerId: user.uid,
          cropId: task.cropId,
          taskType: task.taskType,
          title: task.title,
          dueDate: task.dueDate,
          notes: task.notes,
          completed: false,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        setTasks((prev) => {
          const next = [{ ...task, id: ref.id }, ...prev];
          writeLocal(STORAGE_KEYS.tasks, next);
          return next;
        });
      } catch (err) {
        if (isNetworkError(err)) {
          setTasks((prev) => {
            const next = [task, ...prev];
            writeLocal(STORAGE_KEYS.tasks, next);
            return next;
          });
          enqueueMutation({ id: `m-${Date.now()}`, type: 'create_task', task });
          return;
        }
        handleFirestoreError(err, OperationType.CREATE, 'crop_tasks');
      }
    } else {
      setTasks((prev) => {
        const next = [task, ...prev];
        writeLocal(STORAGE_KEYS.tasks, next);
        return next;
      });
    }
  };

  const handleToggleTask = async (task: CropTaskItem) => {
    const toggled = { ...task, completed: !task.completed };
    if (user && isFirestoreId(task.id)) {
      if (isOffline) {
        enqueueMutation({ id: `m-${Date.now()}`, type: 'toggle_task', taskId: task.id, completed: toggled.completed });
      } else {
        try {
          await updateDoc(doc(db, 'crop_tasks', task.id), {
            completed: toggled.completed,
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          if (isNetworkError(err)) {
            enqueueMutation({ id: `m-${Date.now()}`, type: 'toggle_task', taskId: task.id, completed: toggled.completed });
          } else {
            handleFirestoreError(err, OperationType.UPDATE, `crop_tasks/${task.id}`);
          }
        }
      }
    }
    setTasks((prev) => {
      const next = prev.map((x) => (x.id === task.id ? toggled : x));
      writeLocal(STORAGE_KEYS.tasks, next);
      return next;
    });
  };

  const handleDeleteTask = async (id: string) => {
    if (user && isFirestoreId(id)) {
      if (isOffline) {
        enqueueMutation({ id: `m-${Date.now()}`, type: 'delete_task', taskId: id });
      } else {
        try {
          await deleteDoc(doc(db, 'crop_tasks', id));
        } catch (err) {
          if (isNetworkError(err)) {
            enqueueMutation({ id: `m-${Date.now()}`, type: 'delete_task', taskId: id });
          } else {
            handleFirestoreError(err, OperationType.DELETE, `crop_tasks/${id}`);
          }
        }
      }
    }
    setTasks((prev) => {
      const next = prev.filter((x) => x.id !== id);
      writeLocal(STORAGE_KEYS.tasks, next);
      return next;
    });
  };

  const handleSaveDiagnosis = async (report: DiagnosisReport) => {
    let savedReport = report;
    if (user && !isOffline) {
      try {
        const ref = await addDoc(collection(db, 'crop_diagnoses'), {
          ownerId: user.uid,
          cropName: (report.cropName || 'Unknown').slice(0, 100),
          possibleDisease: (report.possibleDisease || 'Uncertain').slice(0, 160),
          confidence: report.confidence,
          summary: (report.visibleSymptoms.join('; ') || report.possibleDisease || 'Symptom analysis').slice(0, 1900),
          language: report.language,
          createdAt: serverTimestamp(),
        });
        savedReport = { ...report, id: ref.id };
      } catch {
        // Keep local history intact
      }
    }
    setDiagnoses((prev) => {
      const next = [savedReport, ...prev];
      writeLocal(STORAGE_KEYS.diagnoses, next);
      return next;
    });
  };

  const handleDeleteDiagnosis = async (id: string) => {
    if (user && isFirestoreId(id) && !isOffline) {
      try {
        await deleteDoc(doc(db, 'crop_diagnoses', id));
      } catch {
        // Still remove locally
      }
    }
    setDiagnoses((prev) => {
      const next = prev.filter((d) => d.id !== id);
      writeLocal(STORAGE_KEYS.diagnoses, next);
      return next;
    });
  };

  const handleAppendChat = async (msgs: ChatMessage[]) => {
    setChatMessages((prev) => {
      const next = [...prev, ...msgs].slice(-40);
      writeLocal(STORAGE_KEYS.chatHistory, next);
      return next;
    });
    const uMsg = msgs.find((m) => m.role === 'user');
    const aMsg = msgs.find((m) => m.role === 'assistant');
    if (user && uMsg && aMsg && !isOffline && uMsg.text.trim() && aMsg.text.trim()) {
      try {
        await addDoc(collection(db, 'conversations'), {
          ownerId: user.uid,
          language,
          prompt: uMsg.text.slice(0, 1500),
          response: aMsg.text.slice(0, 4000),
          guidanceType: aMsg.guidanceType || 'general',
          createdAt: serverTimestamp(),
        });
      } catch {
        // Keep local transcript
      }
    }
  };

  const handleReportListing = async (listingId: string, reason: string) => {
    if (!user) throw new Error('Please sign in to report a listing.');
    try {
      await addDoc(collection(db, 'listing_reports'), {
        reporterId: user.uid,
        listingId,
        reason: reason.slice(0, 500),
        status: 'open',
        createdAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'listing_reports');
    }
  };

  const handleImportMandiRows = async (rows: Array<Omit<MandiPriceEntry, 'id'>>) => {
    if (!user || !isAdmin) throw new Error('Admin authorization required.');
    const CHUNK = 100;
    for (let i = 0; i < rows.length; i += CHUNK) {
      const slice = rows.slice(i, i + CHUNK);
      const batch = writeBatch(db);
      for (const row of slice) {
        const minPrice = Math.max(0, Number(row.minPrice));
        const maxPrice = Math.max(minPrice, Number(row.maxPrice));
        const avgRaw = Number(row.avgPrice);
        const avgPrice = Math.min(maxPrice, Math.max(minPrice, Number.isFinite(avgRaw) ? avgRaw : Math.round((minPrice + maxPrice) / 2)));
        const docRef = doc(collection(db, 'mandi_prices'));
        batch.set(docRef, {
          ...row,
          minPrice,
          maxPrice,
          avgPrice,
          updatedBy: user.uid,
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
    }
    await loadPublicData();
  };

  const handleDeleteMandiPrice = async (id: string) => {
    if (!user || !isAdmin) throw new Error('Admin authorization required.');
    await deleteDoc(doc(db, 'mandi_prices', id));
    await loadPublicData();
  };

  const handleAddArticle = async (article: Omit<ArticleItem, 'id'>) => {
    if (!user || !isAdmin) throw new Error('Admin authorization required.');
    await addDoc(collection(db, 'articles'), {
      ...article,
      updatedBy: user.uid,
      updatedAt: serverTimestamp(),
    });
    await loadPublicData();
  };

  const handleDeleteArticle = async (id: string) => {
    if (!user || !isAdmin) throw new Error('Admin authorization required.');
    await deleteDoc(doc(db, 'articles', id));
    await loadPublicData();
  };

  const handleAddListing = async (listing: Omit<MarketplaceItem, 'id'>) => {
    if (!user || !isAdmin) throw new Error('Admin authorization required.');
    await addDoc(collection(db, 'marketplace_products'), {
      ...listing,
      updatedBy: user.uid,
      updatedAt: serverTimestamp(),
    });
    await loadPublicData();
  };

  const handleDeleteListing = async (id: string) => {
    if (!user || !isAdmin) throw new Error('Admin authorization required.');
    await deleteDoc(doc(db, 'marketplace_products', id));
    await loadPublicData();
  };

  const handleAddNotification = async (notif: Omit<AppNotificationItem, 'id' | 'createdAt'>) => {
    if (!user || !isAdmin) throw new Error('Admin authorization required.');
    await addDoc(collection(db, 'notifications'), {
      ...notif,
      createdBy: user.uid,
      createdAt: serverTimestamp(),
    });
    await loadPublicData();
  };

  const handleDeleteNotification = async (id: string) => {
    if (!user || !isAdmin) throw new Error('Admin authorization required.');
    await deleteDoc(doc(db, 'notifications', id));
    await loadPublicData();
  };

  const handleUpdateReportStatus = async (id: string, status: ListingReportItem['status']) => {
    if (!user || !isAdmin) throw new Error('Admin authorization required.');
    await updateDoc(doc(db, 'listing_reports', id), { status });
    await loadReports();
  };

  const handleDeleteAccount = async () => {
    setAuthError(null);
    if (user) {
      const uid = user.uid;
      try {
        const collections = ['crops', 'crop_tasks', 'crop_diagnoses', 'conversations'];
        for (const colName of collections) {
          const snap = await getDocs(query(collection(db, colName), where('ownerId', '==', uid)));
          const docs = snap.docs;
          for (let i = 0; i < docs.length; i += 400) {
            const batch = writeBatch(db);
            docs.slice(i, i + 400).forEach((d) => batch.delete(d.ref));
            await batch.commit();
          }
        }
        await deleteDoc(doc(db, 'users', uid));
        await deleteUser(user);
      } catch (err) {
        setAuthError(formatAuthError(err, language));
      }
    }
    Object.values(STORAGE_KEYS).forEach((k) => removeLocal(k));
    setProfile(DEFAULT_PROFILE);
    setCrops([]);
    setTasks([]);
    setDiagnoses([]);
    setChatMessages([]);
    setPendingSync([]);
    setOnboarded(false);
  };

  if (!onboarded) {
    return (
      <OnboardingScreen
        language={language}
        t={t}
        onSelectLanguage={setLanguage}
        onContinueGuest={handleContinueGuest}
        onSignInGoogle={handleSignIn}
        authLoading={authLoading}
        authError={authError}
      />
    );
  }

  const navItems: Array<{ id: NavSection; label: string; icon: typeof Home }> = [
    { id: 'home', label: t.navHome, icon: Home },
    { id: 'weather', label: t.navWeather, icon: CloudSun },
    { id: 'mandi', label: t.navMandi, icon: TrendingUp },
    { id: 'doctor', label: t.navDoctor, icon: Stethoscope },
    { id: 'assistant', label: t.navAssistant, icon: MessageSquare },
    { id: 'crops', label: t.navCrops, icon: Sprout },
    { id: 'calculators', label: t.navCalc, icon: Calculator },
    { id: 'marketplace', label: t.navMarket, icon: Store },
    { id: 'knowledge', label: t.navKnowledge, icon: BookOpen },
    { id: 'profile', label: t.navProfile, icon: User },
    ...(isAdmin ? [{ id: 'admin' as NavSection, label: t.navAdmin, icon: ShieldCheck }] : []),
    { id: 'privacy', label: t.navPrivacy, icon: Shield },
  ];

  const bottomTabs: Array<{ id: NavSection; label: string; icon: typeof Home }> = [
    { id: 'home', label: t.navHome, icon: Home },
    { id: 'doctor', label: t.navDoctor, icon: Stethoscope },
    { id: 'crops', label: t.navCrops, icon: Sprout },
    { id: 'calculators', label: t.navCalc, icon: Calculator },
    { id: 'assistant', label: t.navAssistant, icon: MessageSquare },
  ];

  const navigate = (next: NavSection) => {
    setSection(next);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex bg-[#F7F8F2] dark:bg-[#0F1712] text-[#202B23] dark:text-[#ECF2ED]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 ak-surface border-e sticky top-0 h-screen p-5 justify-between">
        <div className="space-y-6 overflow-y-auto">
          <div className="flex items-center gap-3 px-1">
            <div className="w-10 h-10 rounded-xl bg-[#176B3A] text-[#F4C95D] flex items-center justify-center shrink-0">
              <Sprout className="w-6 h-6" />
            </div>
            <div className="min-w-0 space-y-0.5">
              <div className={`text-lg font-bold text-[#176B3A] dark:text-[#A5C957] truncate ${dir === 'rtl' ? 'font-urdu-display leading-loose' : 'leading-snug'}`}>
                {t.appName}
              </div>
              <div className="text-xs text-[#526157] dark:text-[#9CB0A2] truncate">{t.developer}</div>
            </div>
          </div>

          <nav className="space-y-1" aria-label="Main navigation">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = section === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.id)}
                  className={`w-full min-h-[42px] px-3.5 py-2 rounded-xl text-sm font-medium flex items-center gap-3 transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[#176B3A] text-white shadow-sm'
                      : 'text-[#202B23] dark:text-[#ECF2ED] hover:bg-[#EFF2E6] dark:hover:bg-[#1E2C23]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Controls */}
        <div className="pt-4 border-t border-[#DCE2D3] dark:border-[#283A2F] space-y-2">
          <div className="flex items-center gap-2">
            <select
              aria-label={t.chooseLanguage}
              value={language}
              onChange={(e) => setLanguage(e.target.value as AppLanguage)}
              className="flex-1 min-h-[38px] px-2.5 rounded-lg ak-surface border text-xs"
            >
              {LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>{l.nativeName}</option>
              ))}
            </select>
            <button
              type="button"
              aria-label={isDark ? t.lightMode : t.darkMode}
              onClick={() => setIsDark((d) => !d)}
              className="min-h-[38px] min-w-[38px] rounded-lg ak-surface border flex items-center justify-center"
            >
              {isDark ? <Sun className="w-4 h-4 text-[#F4C95D]" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </aside>

      {/* Main Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Compact Mobile Top Header (≤56px) */}
        <header className="lg:hidden sticky top-0 z-30 h-14 px-4 ak-surface border-b flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => navigate('home')}
            className={`text-base font-bold text-[#176B3A] dark:text-[#A5C957] whitespace-nowrap shrink-0 flex items-center gap-2 ${dir === 'rtl' ? 'font-urdu-display' : ''}`}
          >
            <Sprout className="w-5 h-5" />
            <span>{t.appName}</span>
          </button>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              aria-label={isDark ? t.lightMode : t.darkMode}
              onClick={() => setIsDark((d) => !d)}
              className="min-h-[40px] min-w-[40px] rounded-lg flex items-center justify-center hover:bg-[#EFF2E6] dark:hover:bg-[#1E2C23]"
            >
              {isDark ? <Sun className="w-4 h-4 text-[#F4C95D]" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              type="button"
              aria-label="Open menu"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="min-h-[40px] min-w-[40px] rounded-lg flex items-center justify-center hover:bg-[#EFF2E6] dark:hover:bg-[#1E2C23]"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </header>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden fixed inset-0 top-14 z-40 bg-[#F7F8F2] dark:bg-[#0F1712] overflow-y-auto p-4 space-y-4">
            <div className="grid grid-cols-2 gap-2">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigate(item.id)}
                    className={`min-h-[46px] px-3 py-2 rounded-xl border text-sm font-medium flex items-center gap-2 ${
                      section === item.id ? 'bg-[#176B3A] text-white border-[#176B3A]' : 'ak-surface'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>
            <div className="pt-2 border-t border-[#DCE2D3] dark:border-[#283A2F]">
              <label className="block text-xs font-medium mb-1.5">{t.chooseLanguage}</label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as AppLanguage)}
                className="w-full min-h-[44px] px-3 rounded-xl ak-surface border text-sm"
              >
                {LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>{l.nativeName} ({l.englishName})</option>
                ))}
              </select>
            </div>
          </div>
        )}

        {/* Offline / Pending Sync Banner */}
        {(isOffline || pendingSync.length > 0 || syncNotice) && (
          <div
            className={`px-4 py-2 text-xs flex items-center justify-center gap-2 ${
              isOffline || pendingSync.length > 0
                ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-200'
                : 'bg-[#EFF2E6] dark:bg-[#1E2C23] text-[#176B3A] dark:text-[#A5C957]'
            }`}
          >
            {(isOffline || pendingSync.length > 0) && <WifiOff className="w-3.5 h-3.5" />}
            <span>
              {isOffline
                ? language === 'en'
                  ? `You are offline — showing saved crops, calculators, and cached data${pendingSync.length ? ` (${pendingSync.length} pending sync)` : ''}.`
                  : `آپ آف لائن ہیں — محفوظ فصلیں، کیلکولیٹر اور محفوظ شدہ ڈیٹا دکھایا جا رہا ہے${pendingSync.length ? ` (${pendingSync.length} تبدیلیاں سنک ہونا باقی ہیں)` : ''}۔`
                : pendingSync.length > 0
                ? language === 'en'
                  ? `${pendingSync.length} offline change(s) waiting to sync.`
                  : `${pendingSync.length} آف لائن تبدیلیاں سنک ہونے کی منتظر ہیں۔`
                : syncNotice}
            </span>
          </div>
        )}

        {/* Main Viewport */}
        <main className="flex-1 w-full max-w-6xl mx-auto p-4 sm:p-6 lg:p-8 pb-24 lg:pb-10">
          {section === 'home' && (
            <DashboardView
              language={language}
              t={t}
              farmerName={profile.fullName || user?.displayName || ''}
              location={currentLocation}
              weather={weather}
              weatherLoading={weatherLoading}
              mandiPrices={mandiPrices}
              crops={crops}
              notifications={notifications}
              isOffline={isOffline}
              onNavigate={navigate}
              onChangeLocation={handleChangeLocation}
              allLocations={PAKISTAN_LOCATIONS}
            />
          )}
          {section === 'weather' && (
            <WeatherView
              language={language}
              t={t}
              location={currentLocation}
              allLocations={PAKISTAN_LOCATIONS}
              onChangeLocation={handleChangeLocation}
              weather={weather}
              loading={weatherLoading}
              error={weatherError}
              onRefresh={() => void fetchWeather(locationId)}
            />
          )}
          {section === 'mandi' && (
            <MandiView language={language} t={t} prices={mandiPrices} loading={mandiLoading} />
          )}
          {section === 'doctor' && (
            <CropDoctorView
              language={language}
              t={t}
              history={diagnoses}
              onSaveReport={handleSaveDiagnosis}
              onDeleteReport={handleDeleteDiagnosis}
            />
          )}
          {section === 'assistant' && (
            <AssistantView
              language={language}
              t={t}
              locationLabel={`${currentLocation.district}, ${currentLocation.province}`}
              messages={chatMessages}
              onAppendMessages={handleAppendChat}
            />
          )}
          {section === 'crops' && (
            <CropsView
              language={language}
              t={t}
              crops={crops}
              tasks={tasks}
              onSaveCrop={handleSaveCrop}
              onDeleteCrop={handleDeleteCrop}
              onSaveTask={handleSaveTask}
              onToggleTask={handleToggleTask}
              onDeleteTask={handleDeleteTask}
            />
          )}
          {section === 'calculators' && <CalculatorsView language={language} t={t} />}
          {section === 'marketplace' && (
            <MarketplaceView
              language={language}
              t={t}
              items={marketplace}
              loading={mandiLoading}
              onReportListing={handleReportListing}
              isSignedIn={Boolean(user)}
            />
          )}
          {section === 'knowledge' && (
            <KnowledgeView language={language} t={t} articles={articles} loading={mandiLoading} />
          )}
          {section === 'profile' && (
            <ProfileView
              language={language}
              t={t}
              profile={profile}
              onSaveProfile={handleSaveProfile}
              onSelectLanguage={setLanguage}
              isDark={isDark}
              onToggleTheme={() => setIsDark((d) => !d)}
              userEmail={user?.email ?? null}
              authError={authError}
              onSignInGoogle={handleSignIn}
              onSignOut={handleSignOut}
              onDeleteAccount={handleDeleteAccount}
            />
          )}
          {section === 'admin' && (
            <AdminView
              language={language}
              t={t}
              isAdmin={isAdmin}
              mandiPrices={mandiPrices}
              articles={articles}
              marketplace={marketplace}
              notifications={notifications}
              reports={reports}
              onImportMandiRows={handleImportMandiRows}
              onDeleteMandiPrice={handleDeleteMandiPrice}
              onAddArticle={handleAddArticle}
              onDeleteArticle={handleDeleteArticle}
              onAddListing={handleAddListing}
              onDeleteListing={handleDeleteListing}
              onAddNotification={handleAddNotification}
              onDeleteNotification={handleDeleteNotification}
              onUpdateReportStatus={handleUpdateReportStatus}
            />
          )}
          {section === 'privacy' && <PrivacyView language={language} t={t} />}
        </main>

        {/* Quiet Footer */}
        <footer className="hidden lg:block px-8 py-5 border-t border-[#DCE2D3] dark:border-[#283A2F] text-xs text-[#526157] dark:text-[#9CB0A2]">
          <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
            <span>{t.appName} — {t.tagline} · {t.developer}</span>
            <button type="button" onClick={() => navigate('privacy')} className="hover:underline">
              {t.navPrivacy}
            </button>
          </div>
        </footer>

        {/* Mobile Bottom Tab Bar (Compact 56px, thumb-friendly) */}
        <nav
          aria-label="Mobile navigation"
          className="lg:hidden fixed bottom-0 left-0 right-0 z-30 ak-surface border-t grid grid-cols-5 h-16 pb-safe"
        >
          {bottomTabs.map((tab) => {
            const Icon = tab.icon;
            const active = section === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => navigate(tab.id)}
                className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium ${
                  active ? 'text-[#176B3A] dark:text-[#A5C957]' : 'text-[#526157] dark:text-[#9CB0A2]'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="truncate max-w-full px-1">{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AasanKisaanApp />
    </ErrorBoundary>
  );
}
