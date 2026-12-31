export interface PakistanLocation {
  id: string;
  province: string;
  provinceUr: string;
  district: string;
  districtUr: string;
  tehsil: string;
  lat: number;
  lon: number;
}

export const PAKISTAN_LOCATIONS: PakistanLocation[] = [
  { id: 'multan', province: 'Punjab', provinceUr: 'پنجاب', district: 'Multan', districtUr: 'ملتان', tehsil: 'Multan Saddar', lat: 30.1575, lon: 71.5249 },
  { id: 'lahore', province: 'Punjab', provinceUr: 'پنجاب', district: 'Lahore', districtUr: 'لاہور', tehsil: 'Lahore Cantt', lat: 31.5204, lon: 74.3587 },
  { id: 'faisalabad', province: 'Punjab', provinceUr: 'پنجاب', district: 'Faisalabad', districtUr: 'فیصل آباد', tehsil: 'Faisalabad Saddar', lat: 31.4504, lon: 73.1350 },
  { id: 'bahawalpur', province: 'Punjab', provinceUr: 'پنجاب', district: 'Bahawalpur', districtUr: 'بہاولپور', tehsil: 'Bahawalpur Saddar', lat: 29.3956, lon: 71.6836 },
  { id: 'rahim-yar-khan', province: 'Punjab', provinceUr: 'پنجاب', district: 'Rahim Yar Khan', districtUr: 'رحیم یار خان', tehsil: 'Sadiqabad', lat: 28.4212, lon: 70.2989 },
  { id: 'sahiwal', province: 'Punjab', provinceUr: 'پنجاب', district: 'Sahiwal', districtUr: 'ساہیوال', tehsil: 'Chichawatni', lat: 30.6682, lon: 73.1114 },
  { id: 'sargodha', province: 'Punjab', provinceUr: 'پنجاب', district: 'Sargodha', districtUr: 'سرگودھا', tehsil: 'Bhalwal', lat: 32.0836, lon: 72.6711 },
  { id: 'gujranwala', province: 'Punjab', provinceUr: 'پنجاب', district: 'Gujranwala', districtUr: 'گوجرانوالہ', tehsil: 'Kamoke', lat: 32.1877, lon: 74.1945 },
  { id: 'okara', province: 'Punjab', provinceUr: 'پنجاب', district: 'Okara', districtUr: 'اوکاڑہ', tehsil: 'Depalpur', lat: 30.8081, lon: 73.4458 },
  { id: 'd-g-khan', province: 'Punjab', provinceUr: 'پنجاب', district: 'Dera Ghazi Khan', districtUr: 'ڈیرہ غازی خان', tehsil: 'Kot Chutta', lat: 30.0489, lon: 70.6455 },
  { id: 'hyderabad', province: 'Sindh', provinceUr: 'سندھ', district: 'Hyderabad', districtUr: 'حیدرآباد', tehsil: 'Latifabad', lat: 25.3960, lon: 68.3578 },
  { id: 'sukkur', province: 'Sindh', provinceUr: 'سندھ', district: 'Sukkur', districtUr: 'سکھر', tehsil: 'Rohri', lat: 27.7052, lon: 68.8574 },
  { id: 'larkana', province: 'Sindh', provinceUr: 'سندھ', district: 'Larkana', districtUr: 'لاڑکانہ', tehsil: 'Ratodero', lat: 27.5570, lon: 68.2028 },
  { id: 'mirpurkhas', province: 'Sindh', provinceUr: 'سندھ', district: 'Mirpurkhas', districtUr: 'میرپورخاص', tehsil: 'Digri', lat: 25.5276, lon: 69.0159 },
  { id: 'peshawar', province: 'Khyber Pakhtunkhwa', provinceUr: 'خیبر پختونخوا', district: 'Peshawar', districtUr: 'پشاور', tehsil: 'Peshawar City', lat: 34.0151, lon: 71.5249 },
  { id: 'mardan', province: 'Khyber Pakhtunkhwa', provinceUr: 'خیبر پختونخوا', district: 'Mardan', districtUr: 'مردان', tehsil: 'Takht Bhai', lat: 34.1986, lon: 72.0404 },
  { id: 'swat', province: 'Khyber Pakhtunkhwa', provinceUr: 'خیبر پختونخوا', district: 'Swat', districtUr: 'سوات', tehsil: 'Mingora', lat: 34.7717, lon: 72.3602 },
  { id: 'quetta', province: 'Balochistan', provinceUr: 'بلوچستان', district: 'Quetta', districtUr: 'کوئٹہ', tehsil: 'Quetta Saddar', lat: 30.1798, lon: 66.9750 },
  { id: 'naseerabad', province: 'Balochistan', provinceUr: 'بلوچستان', district: 'Naseerabad', districtUr: 'نصیرآباد', tehsil: 'Dera Murad Jamali', lat: 28.5453, lon: 68.2233 },
  { id: 'islamabad', province: 'Islamabad', provinceUr: 'اسلام آباد', district: 'Islamabad', districtUr: 'اسلام آباد', tehsil: 'Islamabad Rural', lat: 33.6844, lon: 73.0479 },
  { id: 'gilgit', province: 'Gilgit-Baltistan', provinceUr: 'گلگت بلتستان', district: 'Gilgit', districtUr: 'گلگت', tehsil: 'Gilgit City', lat: 35.9208, lon: 74.3089 },
  { id: 'muzaffarabad', province: 'Azad Kashmir', provinceUr: 'آزاد کشمیر', district: 'Muzaffarabad', districtUr: 'مظفرآباد', tehsil: 'Muzaffarabad', lat: 34.3700, lon: 73.4711 },
];

export const PAKISTAN_PROVINCES = [
  'Punjab',
  'Sindh',
  'Khyber Pakhtunkhwa',
  'Balochistan',
  'Islamabad',
  'Gilgit-Baltistan',
  'Azad Kashmir',
];

export const COMMON_CROPS = [
  { id: 'wheat', en: 'Wheat', ur: 'گندم', pa: 'کنک', skr: 'کݨک' },
  { id: 'rice', en: 'Rice', ur: 'چاول (دھان)', pa: 'چاول (مونجی)', skr: 'چاول' },
  { id: 'cotton', en: 'Cotton', ur: 'کپاس', pa: 'کپاہ', skr: 'کپاہ' },
  { id: 'maize', en: 'Maize', ur: 'مکئی', pa: 'مکی', skr: 'مکی' },
  { id: 'sugarcane', en: 'Sugarcane', ur: 'گنا (کماد)', pa: 'کماد', skr: 'کماد' },
  { id: 'potato', en: 'Potato', ur: 'آلو', pa: 'آلو', skr: 'آلو' },
  { id: 'onion', en: 'Onion', ur: 'پیاز', pa: 'گھنڈا / پیاز', skr: 'وصل / پیاز' },
  { id: 'mango', en: 'Mango', ur: 'آم', pa: 'امب', skr: 'امب' },
  { id: 'citrus', en: 'Citrus (Kinnow)', ur: 'کینو', pa: 'کینو', skr: 'کینو' },
  { id: 'vegetables', en: 'Vegetables', ur: 'سبزیاں', pa: 'سبزیاں', skr: 'سبزیاں' },
];
