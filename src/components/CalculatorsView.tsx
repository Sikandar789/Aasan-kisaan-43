import { useState } from 'react';
import { Calculator } from 'lucide-react';
import { AppLanguage, TranslationStrings } from '../data/i18n';
import {
  acreToKanal,
  kanalToAcre,
  kanalToMarla,
  marlaToKanal,
  hectareToAcre,
  acreToHectare,
  calculateSeedQuantity,
  calculateFertilizerQuantity,
  calculateIrrigationWater,
  calculateTotalExpense,
  calculateCropRevenue,
  calculateProfitLoss,
} from '../utils/calculators';

type CalcTab =
  | 'land'
  | 'seed'
  | 'fertilizer'
  | 'irrigation'
  | 'profit';

interface CalculatorsViewProps {
  language: AppLanguage;
  t: TranslationStrings;
}

function parseNum(v: string): number {
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? n : NaN;
}

export function CalculatorsView({ language, t }: CalculatorsViewProps) {
  const [tab, setTab] = useState<CalcTab>('land');

  // Land conversions
  const [landValue, setLandValue] = useState('1');
  const [landMode, setLandMode] = useState<'acreToKanal' | 'kanalToAcre' | 'kanalToMarla' | 'marlaToKanal' | 'hectareToAcre' | 'acreToHectare'>('acreToKanal');

  // Seed
  const [seedArea, setSeedArea] = useState('5');
  const [seedRate, setSeedRate] = useState('50');

  // Fertilizer
  const [fertArea, setFertArea] = useState('5');
  const [fertRate, setFertRate] = useState('50');
  const [bagWeight, setBagWeight] = useState('50');

  // Irrigation
  const [irrArea, setIrrArea] = useState('5');
  const [irrDepth, setIrrDepth] = useState('3');

  // Expense, Revenue, Profit & Loss
  const [landPrep, setLandPrep] = useState('15000');
  const [seedCost, setSeedCost] = useState('8000');
  const [fertCost, setFertCost] = useState('25000');
  const [irrCost, setIrrCost] = useState('6000');
  const [sprayCost, setSprayCost] = useState('5000');
  const [laborCost, setLaborCost] = useState('12000');
  const [harvestCost, setHarvestCost] = useState('8000');
  const [otherCost, setOtherCost] = useState('2000');
  const [yieldQty, setYieldQty] = useState('40');
  const [priceUnit, setPriceUnit] = useState('3900');

  const tabs: Array<{ id: CalcTab; label: string }> = [
    { id: 'land', label: language === 'en' ? 'Land Units' : 'رقبہ تبدیلی' },
    { id: 'seed', label: language === 'en' ? 'Seed' : 'بیج' },
    { id: 'fertilizer', label: language === 'en' ? 'Fertilizer' : 'کھاد' },
    { id: 'irrigation', label: language === 'en' ? 'Irrigation Water' : 'آبپاشی' },
    { id: 'profit', label: language === 'en' ? 'Expense & Profit' : 'اخراجات اور منافع' },
  ];

  const renderLand = () => {
    const val = parseNum(landValue);
    let result: { value: number; unit: string; formula: string } | null = null;
    if (!Number.isNaN(val)) {
      if (landMode === 'acreToKanal') result = acreToKanal(val);
      else if (landMode === 'kanalToAcre') result = kanalToAcre(val);
      else if (landMode === 'kanalToMarla') result = kanalToMarla(val);
      else if (landMode === 'marlaToKanal') result = marlaToKanal(val);
      else if (landMode === 'hectareToAcre') result = hectareToAcre(val);
      else result = acreToHectare(val);
    }

    return (
      <div className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block space-y-1.5">
            <span className="text-sm font-medium">{language === 'en' ? 'Conversion Type' : 'تبدیلی کی قسم'}</span>
            <select
              value={landMode}
              onChange={(e) => setLandMode(e.target.value as typeof landMode)}
              className="w-full min-h-[44px] px-3 py-2 rounded-xl ak-surface border text-sm"
            >
              <option value="acreToKanal">{language === 'en' ? 'Acre → Kanal (× 8)' : 'ایکڑ ← کنال (× 8)'}</option>
              <option value="kanalToAcre">{language === 'en' ? 'Kanal → Acre (÷ 8)' : 'کنال ← ایکڑ (÷ 8)'}</option>
              <option value="kanalToMarla">{language === 'en' ? 'Kanal → Marla (× 20)' : 'کنال ← مرلہ (× 20)'}</option>
              <option value="marlaToKanal">{language === 'en' ? 'Marla → Kanal (÷ 20)' : 'مرلہ ← کنال (÷ 20)'}</option>
              <option value="hectareToAcre">{language === 'en' ? 'Hectare → Acre (× 2.47105)' : 'ہیکٹر ← ایکڑ (× 2.47105)'}</option>
              <option value="acreToHectare">{language === 'en' ? 'Acre → Hectare (÷ 2.47105)' : 'ایکڑ ← ہیکٹر (÷ 2.47105)'}</option>
            </select>
          </label>
          <label className="block space-y-1.5">
            <span className="text-sm font-medium">{language === 'en' ? 'Input Value' : 'مقدار درج کریں'}</span>
            <input
              type="number"
              min="0"
              step="any"
              value={landValue}
              onChange={(e) => setLandValue(e.target.value)}
              className="w-full min-h-[44px] px-3 py-2 rounded-xl ak-surface border text-sm font-mono-nums"
            />
          </label>
        </div>
        {result ? (
          <div className="p-5 rounded-2xl bg-[#EFF2E6] dark:bg-[#1E2C23] space-y-1">
            <div className="text-3xl font-bold font-mono-nums text-[#176B3A] dark:text-[#A5C957]">
              {result.value.toLocaleString()} {result.unit}
            </div>
            <div className="text-xs text-[#526157] dark:text-[#9CB0A2] font-mono-nums" dir="ltr">
              {result.formula}
            </div>
          </div>
        ) : (
          <p className="text-sm text-red-600">{language === 'en' ? 'Enter a valid non-negative number.' : 'درست مثبت عدد درج کریں۔'}</p>
        )}
      </div>
    );
  };

  const renderSeed = () => {
    const a = parseNum(seedArea);
    const r = parseNum(seedRate);
    const res = !Number.isNaN(a) && !Number.isNaN(r) ? calculateSeedQuantity(a, r) : null;
    return (
      <div className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block space-y-1.5">
            <span className="text-sm font-medium">{language === 'en' ? 'Area (Acres)' : 'رقبہ (ایکڑ)'}</span>
            <input type="number" min="0" step="any" value={seedArea} onChange={(e) => setSeedArea(e.target.value)} className="w-full min-h-[44px] px-3 py-2 rounded-xl ak-surface border text-sm font-mono-nums" />
          </label>
          <label className="block space-y-1.5">
            <span className="text-sm font-medium">{language === 'en' ? 'Seed Rate (kg / acre)' : 'شرح بیج (کلوگرام / ایکڑ)'}</span>
            <input type="number" min="0" step="any" value={seedRate} onChange={(e) => setSeedRate(e.target.value)} className="w-full min-h-[44px] px-3 py-2 rounded-xl ak-surface border text-sm font-mono-nums" />
          </label>
        </div>
        {res ? (
          <div className="p-5 rounded-2xl bg-[#EFF2E6] dark:bg-[#1E2C23] space-y-1.5">
            <div className="text-3xl font-bold font-mono-nums text-[#176B3A] dark:text-[#A5C957]">
              {res.value.toLocaleString()} kg
            </div>
            <div className="text-xs font-mono-nums text-[#526157] dark:text-[#9CB0A2]" dir="ltr">{res.formula}</div>
            <p className="text-xs text-[#526157] dark:text-[#9CB0A2]">{t.calcCaveat}</p>
          </div>
        ) : (
          <p className="text-sm text-red-600">{language === 'en' ? 'Enter valid non-negative numbers for area and seed rate.' : 'رقبہ اور شرح بیج کے لیے درست مثبت اعداد درج کریں۔'}</p>
        )}
      </div>
    );
  };

  const renderFert = () => {
    const a = parseNum(fertArea);
    const r = parseNum(fertRate);
    const b = parseNum(bagWeight);
    const res = !Number.isNaN(a) && !Number.isNaN(r) && !Number.isNaN(b) && b > 0 ? calculateFertilizerQuantity(a, r, b) : null;
    return (
      <div className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <label className="block space-y-1.5">
            <span className="text-sm font-medium">{language === 'en' ? 'Area (Acres)' : 'رقبہ (ایکڑ)'}</span>
            <input type="number" min="0" step="any" value={fertArea} onChange={(e) => setFertArea(e.target.value)} className="w-full min-h-[44px] px-3 py-2 rounded-xl ak-surface border text-sm font-mono-nums" />
          </label>
          <label className="block space-y-1.5">
            <span className="text-sm font-medium">{language === 'en' ? 'Rate (kg / acre)' : 'مقدار (کلو / ایکڑ)'}</span>
            <input type="number" min="0" step="any" value={fertRate} onChange={(e) => setFertRate(e.target.value)} className="w-full min-h-[44px] px-3 py-2 rounded-xl ak-surface border text-sm font-mono-nums" />
          </label>
          <label className="block space-y-1.5">
            <span className="text-sm font-medium">{language === 'en' ? 'Bag Weight (kg)' : 'بوری کا وزن (کلو)'}</span>
            <input type="number" min="1" step="any" value={bagWeight} onChange={(e) => setBagWeight(e.target.value)} className="w-full min-h-[44px] px-3 py-2 rounded-xl ak-surface border text-sm font-mono-nums" />
          </label>
        </div>
        {res ? (
          <div className="p-5 rounded-2xl bg-[#EFF2E6] dark:bg-[#1E2C23] space-y-1.5">
            <div className="text-3xl font-bold font-mono-nums text-[#176B3A] dark:text-[#A5C957]">
              {res.bags.toLocaleString()} {language === 'en' ? 'bags' : 'بوریاں'} ({res.totalKg.toLocaleString()} kg)
            </div>
            <div className="text-xs font-mono-nums text-[#526157] dark:text-[#9CB0A2]" dir="ltr">{res.formula}</div>
            <p className="text-xs text-[#526157] dark:text-[#9CB0A2]">{t.calcCaveat}</p>
          </div>
        ) : (
          <p className="text-sm text-red-600">{language === 'en' ? 'Area and rate must be non-negative, and bag weight must be greater than 0.' : 'رقبہ اور مقدار مثبت اور بوری کا وزن صفر سے زیادہ ہونا چاہیے۔'}</p>
        )}
      </div>
    );
  };

  const renderIrrigation = () => {
    const a = parseNum(irrArea);
    const d = parseNum(irrDepth);
    const res = !Number.isNaN(a) && !Number.isNaN(d) ? calculateIrrigationWater(a, d) : null;
    return (
      <div className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block space-y-1.5">
            <span className="text-sm font-medium">{language === 'en' ? 'Area (Acres)' : 'رقبہ (ایکڑ)'}</span>
            <input type="number" min="0" step="any" value={irrArea} onChange={(e) => setIrrArea(e.target.value)} className="w-full min-h-[44px] px-3 py-2 rounded-xl ak-surface border text-sm font-mono-nums" />
          </label>
          <label className="block space-y-1.5">
            <span className="text-sm font-medium">{language === 'en' ? 'Water Depth (inches)' : 'پانی کی گہرائی (انچ)'}</span>
            <input type="number" min="0" step="any" value={irrDepth} onChange={(e) => setIrrDepth(e.target.value)} className="w-full min-h-[44px] px-3 py-2 rounded-xl ak-surface border text-sm font-mono-nums" />
          </label>
        </div>
        {res ? (
          <div className="p-5 rounded-2xl bg-[#EFF2E6] dark:bg-[#1E2C23] space-y-1.5">
            <div className="text-3xl font-bold font-mono-nums text-[#176B3A] dark:text-[#A5C957]">
              {res.liters.toLocaleString()} L
            </div>
            <div className="text-sm font-mono-nums">
              {res.acreInches} acre-in · {res.cubicMeters.toLocaleString()} m³
            </div>
            <div className="text-xs font-mono-nums text-[#526157] dark:text-[#9CB0A2]" dir="ltr">{res.formula}</div>
            <p className="text-xs text-[#526157] dark:text-[#9CB0A2]">{res.note}</p>
          </div>
        ) : (
          <p className="text-sm text-red-600">{language === 'en' ? 'Enter valid non-negative values for area and irrigation depth.' : 'رقبہ اور پانی کی گہرائی کے لیے درست مثبت اعداد درج کریں۔'}</p>
        )}
      </div>
    );
  };

  const renderProfit = () => {
    const expFields = [
      { label: language === 'en' ? 'Land Preparation' : 'زمین کی تیاری', val: landPrep, set: setLandPrep },
      { label: language === 'en' ? 'Seed' : 'بیج', val: seedCost, set: setSeedCost },
      { label: language === 'en' ? 'Fertilizer' : 'کھاد', val: fertCost, set: setFertCost },
      { label: language === 'en' ? 'Irrigation' : 'آبپاشی', val: irrCost, set: setIrrCost },
      { label: language === 'en' ? 'Spray / Protection' : 'سپرے', val: sprayCost, set: setSprayCost },
      { label: language === 'en' ? 'Labor' : 'مزدوری', val: laborCost, set: setLaborCost },
      { label: language === 'en' ? 'Harvest / Threshing' : 'کٹائی / گہائی', val: harvestCost, set: setHarvestCost },
      { label: language === 'en' ? 'Other Expenses' : 'دیگر اخراجات', val: otherCost, set: setOtherCost },
    ];
    const nums = expFields.map((f) => parseNum(f.val));
    const yq = parseNum(yieldQty);
    const pu = parseNum(priceUnit);
    const valid = nums.every((n) => !Number.isNaN(n)) && !Number.isNaN(yq) && !Number.isNaN(pu);
    const totalExp = valid
      ? calculateTotalExpense({
          landPrep: nums[0],
          seed: nums[1],
          fertilizer: nums[2],
          irrigation: nums[3],
          pesticide: nums[4],
          labor: nums[5],
          harvest: nums[6],
          other: nums[7],
        })
      : null;
    const totalRev = valid ? calculateCropRevenue(yq, pu) : null;
    const pnl = totalExp && totalRev ? calculateProfitLoss(totalRev.value, totalExp.value) : null;

    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {expFields.map((f) => (
            <label key={f.label} className="block space-y-1">
              <span className="text-xs font-medium">{f.label} (PKR)</span>
              <input
                type="number"
                min="0"
                step="any"
                value={f.val}
                onChange={(e) => f.set(e.target.value)}
                className="w-full min-h-[42px] px-3 py-2 rounded-xl ak-surface border text-sm font-mono-nums"
              />
            </label>
          ))}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#DCE2D3] dark:border-[#283A2F]">
          <label className="block space-y-1">
            <span className="text-sm font-medium">{language === 'en' ? 'Expected Yield (maund / 40kg)' : 'متوقع پیداوار (من)'}</span>
            <input type="number" min="0" step="any" value={yieldQty} onChange={(e) => setYieldQty(e.target.value)} className="w-full min-h-[44px] px-3 py-2 rounded-xl ak-surface border text-sm font-mono-nums" />
          </label>
          <label className="block space-y-1">
            <span className="text-sm font-medium">{language === 'en' ? 'Price per Maund (PKR)' : 'فی من قیمت (روپے)'}</span>
            <input type="number" min="0" step="any" value={priceUnit} onChange={(e) => setPriceUnit(e.target.value)} className="w-full min-h-[44px] px-3 py-2 rounded-xl ak-surface border text-sm font-mono-nums" />
          </label>
        </div>
        {totalExp && totalRev && pnl ? (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-2xl bg-[#EFF2E6] dark:bg-[#1E2C23]">
              <div className="text-xs text-[#526157] dark:text-[#9CB0A2]">{language === 'en' ? 'Total Expense' : 'کل اخراجات'}</div>
              <div className="text-xl font-bold font-mono-nums mt-1">Rs {totalExp.value.toLocaleString()}</div>
            </div>
            <div className="p-4 rounded-2xl bg-[#EFF2E6] dark:bg-[#1E2C23]">
              <div className="text-xs text-[#526157] dark:text-[#9CB0A2]">{language === 'en' ? 'Gross Revenue' : 'کل آمدنی'}</div>
              <div className="text-xl font-bold font-mono-nums mt-1">Rs {totalRev.value.toLocaleString()}</div>
            </div>
            <div className="p-4 rounded-2xl bg-[#176B3A] text-white">
              <div className="text-xs text-white/80">
                {pnl.status === 'profit'
                  ? (language === 'en' ? 'Estimated Profit' : 'متوقع منافع')
                  : pnl.status === 'loss'
                    ? (language === 'en' ? 'Estimated Loss' : 'متوقع نقصان')
                    : (language === 'en' ? 'Break-even' : 'برابر')}
              </div>
              <div className="text-xl font-bold font-mono-nums mt-1">
                Rs {pnl.net.toLocaleString()}
                {pnl.marginPercent !== null ? ` (${pnl.marginPercent}%)` : ''}
              </div>
            </div>
          </div>
        ) : (
          <p className="text-sm text-red-600">{language === 'en' ? 'All expense, yield, and price values must be valid non-negative numbers.' : 'تمام اخراجات، پیداوار اور قیمت کی مقداریں درست مثبت اعداد ہونی چاہئیں۔'}</p>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2.5">
          <Calculator className="w-6 h-6 text-[#176B3A] dark:text-[#A5C957]" />
          <span>{t.calcTitle}</span>
        </h1>
        <p className="text-sm text-[#526157] dark:text-[#9CB0A2] mt-1">{t.calcSubtitle}</p>
      </div>

      <div className="flex flex-wrap gap-1.5 p-1.5 rounded-2xl bg-[#EFF2E6] dark:bg-[#1E2C23]" role="tablist">
        {tabs.map((item) => (
          <button
            key={item.id}
            role="tab"
            type="button"
            aria-selected={tab === item.id}
            onClick={() => setTab(item.id)}
            className={`min-h-[40px] px-4 py-2 rounded-xl text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
              tab === item.id
                ? 'bg-[#176B3A] text-white shadow-sm'
                : 'text-[#202B23] dark:text-[#ECF2ED] hover:bg-white/60 dark:hover:bg-white/10'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <section className="ak-surface border rounded-2xl p-6">
        {tab === 'land' && renderLand()}
        {tab === 'seed' && renderSeed()}
        {tab === 'fertilizer' && renderFert()}
        {tab === 'irrigation' && renderIrrigation()}
        {tab === 'profit' && renderProfit()}
      </section>
    </div>
  );
}
