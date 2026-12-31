export type AppLanguage = 'ur' | 'en' | 'pa' | 'skr';

export interface LanguageMeta {
  code: AppLanguage;
  nativeName: string;
  englishName: string;
  dir: 'rtl' | 'ltr';
}

export const LANGUAGES: LanguageMeta[] = [
  { code: 'ur', nativeName: 'اردو', englishName: 'Urdu', dir: 'rtl' },
  { code: 'en', nativeName: 'English', englishName: 'English', dir: 'ltr' },
  { code: 'pa', nativeName: 'پنجابی', englishName: 'Punjabi (Shahmukhi)', dir: 'rtl' },
  { code: 'skr', nativeName: 'سرائیکی', englishName: 'Saraiki', dir: 'rtl' },
];

export interface TranslationStrings {
  appName: string;
  tagline: string;
  developer: string;
  // Navigation
  navHome: string;
  navWeather: string;
  navMandi: string;
  navDoctor: string;
  navAssistant: string;
  navCrops: string;
  navCalc: string;
  navMarket: string;
  navKnowledge: string;
  navProfile: string;
  navAdmin: string;
  navPrivacy: string;
  // Onboarding
  welcomeTitle: string;
  welcomeSubtitle: string;
  chooseLanguage: string;
  continueGuest: string;
  signInGoogle: string;
  signOut: string;
  // Common actions
  save: string;
  cancel: string;
  delete: string;
  edit: string;
  add: string;
  refresh: string;
  search: string;
  offline: string;
  loading: string;
  viewAll: string;
  // Dashboard
  greetingMorning: string;
  farmerDefault: string;
  selectedLocation: string;
  todaysWeather: string;
  rainChance: string;
  todaysMandi: string;
  mandiUnavailable: string;
  mandiUnavailableHint: string;
  myCrops: string;
  noCropsYet: string;
  addFirstCrop: string;
  quickTools: string;
  importantAlerts: string;
  noAlerts: string;
  // Crop doctor
  doctorTitle: string;
  doctorSubtitle: string;
  selectCrop: string;
  uploadPhoto: string;
  analyzePhoto: string;
  analyzing: string;
  confidence: string;
  visibleSymptoms: string;
  possibleCauses: string;
  preventiveMeasures: string;
  nextSteps: string;
  consultExpert: string;
  doctorHistory: string;
  // Assistant
  assistantTitle: string;
  assistantSubtitle: string;
  askPlaceholder: string;
  send: string;
  voiceInput: string;
  guidanceVerified: string;
  guidanceGeneral: string;
  guidanceUncertain: string;
  // Calculators
  calcTitle: string;
  calcSubtitle: string;
  calcCaveat: string;
  // Weather
  weatherTitle: string;
  hourlyForecast: string;
  sevenDayForecast: string;
  humidity: string;
  wind: string;
  sunrise: string;
  sunset: string;
  lastUpdated: string;
  providerAttribution: string;
  // Marketplace & Knowledge
  marketTitle: string;
  marketEmpty: string;
  marketEmptyHint: string;
  knowledgeTitle: string;
  knowledgeEmpty: string;
  knowledgeEmptyHint: string;
  // Admin
  adminTitle: string;
  adminDenied: string;
  importCsv: string;
  // Profile
  profileTitle: string;
  darkMode: string;
  lightMode: string;
  deleteAccount: string;
}

const ur: TranslationStrings = {
  appName: 'آسان کسان',
  tagline: 'کسان کی زندگی، اب پہلے سے آسان۔',
  developer: 'ہارون سکندر',
  navHome: 'ہوم',
  navWeather: 'موسم',
  navMandi: 'منڈی ریٹ',
  navDoctor: 'فصل ڈاکٹر',
  navAssistant: 'کسان مشیر',
  navCrops: 'میری فصلیں',
  navCalc: 'کیلکولیٹر',
  navMarket: 'مارکیٹ',
  navKnowledge: 'معلومات',
  navProfile: 'پروفائل',
  navAdmin: 'ایڈمن',
  navPrivacy: 'پرائیویسی',
  welcomeTitle: 'آسان کسان میں خوش آمدید',
  welcomeSubtitle: 'پاکستان کے کسانوں کے لیے موسم، فصل کا معائنہ، حساب کتاب، منڈی ریٹ اور زرعی رہنمائی۔',
  chooseLanguage: 'اپنی زبان منتخب کریں',
  continueGuest: 'بطور مہمان جاری رکھیں',
  signInGoogle: 'گوگل سے لاگ اِن کریں',
  signOut: 'لاگ آؤٹ',
  save: 'محفوظ کریں',
  cancel: 'منسوخ',
  delete: 'حذف کریں',
  edit: 'تبدیل کریں',
  add: 'شامل کریں',
  refresh: 'تازہ کریں',
  search: 'تلاش کریں',
  offline: 'آف لائن',
  loading: 'لوڈ ہو رہا ہے...',
  viewAll: 'سب دیکھیں',
  greetingMorning: 'السلام علیکم',
  farmerDefault: 'کسان بھائی',
  selectedLocation: 'منتخب علاقہ',
  todaysWeather: 'آج کا موسم',
  rainChance: 'بارش کا امکان',
  todaysMandi: 'آج کے منڈی ریٹ',
  mandiUnavailable: 'قیمت کا ڈیٹا فی الحال دستیاب نہیں ہے۔',
  mandiUnavailableHint: 'تصدیق شدہ مارکیٹ ذرائع یا ایڈمن کی جانب سے ڈیٹا شامل ہونے پر یہاں دکھایا جائے گا۔',
  myCrops: 'میری فصلیں',
  noCropsYet: 'ابھی کوئی فصل درج نہیں کی گئی۔',
  addFirstCrop: 'پہلی فصل شامل کریں',
  quickTools: 'اہم سہولیات',
  importantAlerts: 'اہم اطلاعات',
  noAlerts: 'فی الحال کوئی نیا الرٹ نہیں ہے۔',
  doctorTitle: 'اے آئی فصل ڈاکٹر',
  doctorSubtitle: 'پتے یا فصل کی تصویر اپ لوڈ کریں اور ابتدائی علامات کا جائزہ لیں۔',
  selectCrop: 'فصل منتخب کریں',
  uploadPhoto: 'تصویر منتخب کریں یا کیمرہ کھولیں',
  analyzePhoto: 'تجزیہ شروع کریں',
  analyzing: 'تصویر کا جائزہ لیا جا رہا ہے...',
  confidence: 'یقین کی سطح',
  visibleSymptoms: 'نمایاں علامات',
  possibleCauses: 'ممکنہ وجوہات',
  preventiveMeasures: 'حفاظتی تدابیر',
  nextSteps: 'اگلے اقدامات',
  consultExpert: 'زرعی ماہر سے کب رجوع کریں',
  doctorHistory: 'پچھلی رپورٹس',
  assistantTitle: 'اے آئی کسان مشیر',
  assistantSubtitle: 'پاکستانی زراعت کے متعلق اپنا سوال لکھیں یا بول کر پوچھیں۔',
  askPlaceholder: 'یہاں اپنا سوال لکھیں...',
  send: 'بھیجیں',
  voiceInput: 'بول کر لکھیں',
  guidanceVerified: 'مستند زرعی اصول',
  guidanceGeneral: 'عمومی رہنمائی',
  guidanceUncertain: 'تصدیق ضروری ہے',
  calcTitle: 'زرعی کیلکولیٹر',
  calcSubtitle: 'رقبہ تبدیلی، بیج، کھاد، آبپاشی، اخراجات اور منافع کا درست حساب۔',
  calcCaveat: 'نوٹ: بیج اور کھاد کی اصل مقدار فصل کی قسم، زمین کی حالت اور مقامی زرعی ماہر کے مشورے کے مطابق بدل سکتی ہے۔',
  weatherTitle: 'تفصیلی موسمی حالات',
  hourlyForecast: 'آئندہ 24 گھنٹے',
  sevenDayForecast: '7 دن کی پیش گوئی',
  humidity: 'نمی',
  wind: 'ہوا کی رفتار',
  sunrise: 'طلوع آفتاب',
  sunset: 'غروب آفتاب',
  lastUpdated: 'آخری اپ ڈیٹ',
  providerAttribution: 'موسم کا ڈیٹا فراہم کنندہ: Open-Meteo',
  marketTitle: 'زرعی مارکیٹ پلیس',
  marketEmpty: 'فی الحال کوئی منظور شدہ پروڈکٹ موجود نہیں ہے۔',
  marketEmptyHint: 'جھوٹے یا غیر مصدقہ اشتہارات شامل نہیں کیے جاتے۔ ایڈمن کی منظوری کے بعد لسٹنگ یہاں دکھائی جائیں گی۔',
  knowledgeTitle: 'زرعی معلوماتی مرکز',
  knowledgeEmpty: 'فی الحال کوئی تصدیق شدہ مضمون شائع نہیں ہوا۔',
  knowledgeEmptyHint: 'ایڈمن پینل سے مستند فصل گائیڈز اور موسمی مشورے شامل کیے جا سکتے ہیں۔',
  adminTitle: 'ایڈمن ڈیش بورڈ',
  adminDenied: 'اس حصے تک رسائی صرف مجاز ایڈمن کے لیے مخصوص ہے۔',
  importCsv: 'CSV فائل اپ لوڈ کریں',
  profileTitle: 'کسان پروفائل اور ترتیبات',
  darkMode: 'ڈارک موڈ',
  lightMode: 'لائٹ موڈ',
  deleteAccount: 'اکاؤنٹ اور ڈیٹا حذف کریں',
};

const en: TranslationStrings = {
  appName: 'Aasan Kisaan',
  tagline: 'Farming Made Easier.',
  developer: 'Haroon Sikander',
  navHome: 'Home',
  navWeather: 'Weather',
  navMandi: 'Mandi Prices',
  navDoctor: 'Crop Doctor',
  navAssistant: 'Assistant',
  navCrops: 'My Crops',
  navCalc: 'Calculators',
  navMarket: 'Marketplace',
  navKnowledge: 'Knowledge',
  navProfile: 'Profile',
  navAdmin: 'Admin',
  navPrivacy: 'Privacy',
  welcomeTitle: 'Welcome to Aasan Kisaan',
  welcomeSubtitle: 'Weather, AI crop inspection, farm records, calculators, and verified agricultural guidance built for Pakistan.',
  chooseLanguage: 'Choose your language',
  continueGuest: 'Continue as Guest',
  signInGoogle: 'Sign in with Google',
  signOut: 'Sign Out',
  save: 'Save',
  cancel: 'Cancel',
  delete: 'Delete',
  edit: 'Edit',
  add: 'Add',
  refresh: 'Refresh',
  search: 'Search',
  offline: 'Offline',
  loading: 'Loading...',
  viewAll: 'View All',
  greetingMorning: 'Assalam-o-Alaikum',
  farmerDefault: 'Farmer',
  selectedLocation: 'Selected Location',
  todaysWeather: "Today's Weather",
  rainChance: 'Rain Probability',
  todaysMandi: "Today's Mandi Prices",
  mandiUnavailable: 'Price data currently unavailable.',
  mandiUnavailableHint: 'Verified market rates will appear here once added by authorized sources or administrators.',
  myCrops: 'My Crops',
  noCropsYet: 'No crop records added yet.',
  addFirstCrop: 'Add First Crop',
  quickTools: 'Quick Tools',
  importantAlerts: 'Important Alerts',
  noAlerts: 'No active weather or advisory alerts.',
  doctorTitle: 'AI Crop Doctor',
  doctorSubtitle: 'Upload a crop or leaf photo to inspect visible symptoms and get preliminary guidance.',
  selectCrop: 'Select Crop Type',
  uploadPhoto: 'Choose photo or open camera',
  analyzePhoto: 'Analyze Photo',
  analyzing: 'Inspecting image...',
  confidence: 'Confidence Level',
  visibleSymptoms: 'Visible Symptoms',
  possibleCauses: 'Possible Causes',
  preventiveMeasures: 'Preventive Measures',
  nextSteps: 'Recommended Next Steps',
  consultExpert: 'When to Consult an Expert',
  doctorHistory: 'Previous Reports',
  assistantTitle: 'AI Kisaan Assistant',
  assistantSubtitle: 'Ask questions about Pakistani crops, soil, irrigation, and seasons by text or voice.',
  askPlaceholder: 'Type your farming question...',
  send: 'Send',
  voiceInput: 'Voice Input',
  guidanceVerified: 'Standard Agronomy',
  guidanceGeneral: 'General Guidance',
  guidanceUncertain: 'Needs Verification',
  calcTitle: 'Agriculture Calculators',
  calcSubtitle: 'Accurate Pakistan land conversions, seed, fertilizer, irrigation, expense, and profit estimators.',
  calcCaveat: 'Note: Seed, fertilizer, and water requirements depend on crop variety, soil tests, and local field conditions.',
  weatherTitle: 'Weather Forecast',
  hourlyForecast: 'Next 24 Hours',
  sevenDayForecast: '7-Day Forecast',
  humidity: 'Humidity',
  wind: 'Wind Speed',
  sunrise: 'Sunrise',
  sunset: 'Sunset',
  lastUpdated: 'Last Updated',
  providerAttribution: 'Weather data provided by Open-Meteo',
  marketTitle: 'Agriculture Marketplace',
  marketEmpty: 'No admin-approved listings yet.',
  marketEmptyHint: 'Fake products and sellers are never shown. Approved listings appear here once verified by administrators.',
  knowledgeTitle: 'Farming Knowledge Center',
  knowledgeEmpty: 'No verified articles published yet.',
  knowledgeEmptyHint: 'Authorized administrators can publish crop guides and seasonal advice from the Admin Dashboard.',
  adminTitle: 'Admin Dashboard',
  adminDenied: 'Access to this panel is restricted to authorized administrators.',
  importCsv: 'Import CSV',
  profileTitle: 'Farmer Profile & Settings',
  darkMode: 'Dark Mode',
  lightMode: 'Light Mode',
  deleteAccount: 'Delete Account & Data',
};

const pa: TranslationStrings = {
  ...ur,
  appName: 'آسان کسان',
  tagline: 'کسان دی زندگی، ہن پہلے توں سوکھی۔',
  greetingMorning: 'سلام بھراؤ',
  farmerDefault: 'کسان بھرا',
  welcomeTitle: 'آسان کسان وچ جی آیاں نوں',
  chooseLanguage: 'اپنی بولی چݨو',
  continueGuest: 'مہمان طور اگے ودھو',
  myCrops: 'میریاں فصلاں',
  noCropsYet: 'اجے کوئی فصل درج نہیں کیتی گئی۔',
  addFirstCrop: 'پہلی فصل شامل کرو',
  todaysWeather: 'اج دا موسم',
  rainChance: 'مینہہ دا امکان',
  todaysMandi: 'اج دے منڈی ریٹ',
  mandiUnavailable: 'منڈی ریٹ دا ڈیٹا ہن دستیاب نہیں اے۔',
  assistantTitle: 'اے آئی کسان مشیر',
  doctorTitle: 'اے آئی فصل ڈاکٹر',
};

const skr: TranslationStrings = {
  ...ur,
  appName: 'آسان کسان',
  tagline: 'کسان دی زندگی، ہن پہلے کنوں سوکھی۔',
  greetingMorning: 'سلام سئیں',
  farmerDefault: 'کسان سئیں',
  welcomeTitle: 'آسان کسان اچ جی آیاں نوں',
  chooseLanguage: 'اپݨی زبان چݨو',
  continueGuest: 'مہمان دے طور تے اڳوں ودھو',
  myCrops: 'میڈیاں فصلاں',
  noCropsYet: 'ہݨے کوئی فصل درج کائنی تھئی۔',
  addFirstCrop: 'پہلی فصل شامل کرو',
  todaysWeather: 'اج دا موسم',
  rainChance: 'مینہہ دا امکان',
  todaysMandi: 'اج دے منڈی ریٹ',
  mandiUnavailable: 'منڈی ریٹ دا ڈیٹا ہݨے دستیاب کائنی۔',
  assistantTitle: 'اے آئی کسان مشیر',
  doctorTitle: 'اے آئی فصل ڈاکٹر',
};

export const TRANSLATIONS: Record<AppLanguage, TranslationStrings> = { ur, en, pa, skr };
