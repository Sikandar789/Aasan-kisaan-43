import { Shield } from 'lucide-react';
import { AppLanguage, TranslationStrings } from '../data/i18n';

interface PrivacyViewProps {
  language: AppLanguage;
  t: TranslationStrings;
}

export function PrivacyView({ language, t }: PrivacyViewProps) {
  return (
    <div className="space-y-6 max-w-3xl">
      <h1 className="text-2xl font-bold flex items-center gap-2.5">
        <Shield className="w-6 h-6 text-[#176B3A] dark:text-[#A5C957]" />
        <span>{language === 'en' ? 'Privacy Policy & Terms' : 'پرائیویسی پالیسی اور شرائط'}</span>
      </h1>

      <section className="ak-surface border rounded-2xl p-6 space-y-4 text-sm leading-relaxed">
        <h2 className="text-lg font-semibold">
          {language === 'en' ? 'Minimal Data Collection' : 'کم سے کم ڈیٹا جمع کرنا'}
        </h2>
        <p className="text-[#526157] dark:text-[#9CB0A2]">
          {language === 'en'
            ? 'Aasan Kisaan only stores the profile fields, crop records, task reminders, and saved AI reports you voluntarily provide. Guest Mode stores your data locally in your browser without requiring an account.'
            : 'آسان کسان صرف وہی پروفائل، فصلیں، یاددہانیاں اور AI رپورٹس محفوظ کرتا ہے جو آپ خود درج کرتے ہیں۔ مہمان موڈ میں تمام ڈیٹا آپ کے اپنے براؤزر میں محفوظ رہتا ہے۔'}
        </p>

        <h2 className="text-lg font-semibold pt-2">
          {language === 'en' ? 'Location & Camera Permissions' : 'لوکیشن اور کیمرہ اجازتیں'}
        </h2>
        <p className="text-[#526157] dark:text-[#9CB0A2]">
          {language === 'en'
            ? 'We never track continuous GPS location. You can select your Pakistan province and district manually for weather forecasts. Camera or photo access is only triggered when you choose to upload a leaf image in AI Crop Doctor.'
            : 'ہم مسلسل GPS لوکیشن اکٹھی نہیں کرتے۔ موسم کی معلومات کے لیے آپ اپنا صوبہ اور ضلع خود منتخب کر سکتے ہیں۔ کیمرہ یا تصویر صرف اس وقت استعمال ہوتی ہے جب آپ فصل ڈاکٹر میں تصویر اپ لوڈ کریں۔'}
        </p>

        <h2 className="text-lg font-semibold pt-2">
          {language === 'en' ? 'AI Guidance & Agricultural Disclaimer' : 'اے آئی رہنمائی اور ذمہ داری کا اعلان'}
        </h2>
        <p className="text-[#526157] dark:text-[#9CB0A2]">
          {language === 'en'
            ? 'AI Crop Doctor and AI Kisaan Assistant provide preliminary educational observations only and are not guaranteed diagnoses. Always consult a qualified local Agriculture Extension Officer before applying chemical pesticides or specific fertilizer doses.'
            : 'اے آئی فصل ڈاکٹر اور کسان مشیر صرف ابتدائی تعلیمی مشورہ فراہم کرتے ہیں، حتمی تشخیص نہیں۔ کسی بھی زرعی دوا یا کھاد کی مقدار کے لیے مقامی زرعی ماہر سے مشورہ ضروری ہے۔'}
        </p>

        <h2 className="text-lg font-semibold pt-2">
          {language === 'en' ? 'Account & Data Deletion' : 'اکاؤنٹ اور ڈیٹا حذف کرنے کا حق'}
        </h2>
        <p className="text-[#526157] dark:text-[#9CB0A2]">
          {language === 'en'
            ? 'You may permanently delete your account profile, saved crops, and local cache anytime from Profile & Settings.'
            : 'آپ کسی بھی وقت پروفائل اور ترتیبات سے اپنا اکاؤنٹ، فصلیں اور مقامی ڈیٹا مستقل طور پر حذف کر سکتے ہیں۔'}
        </p>

        <div className="pt-4 border-t border-[#DCE2D3] dark:border-[#283A2F] text-xs text-[#526157] dark:text-[#9CB0A2]">
          {t.appName} — {t.tagline} · {language === 'en' ? 'Developer' : 'تیار کردہ'}: {t.developer}
        </div>
      </section>
    </div>
  );
}
