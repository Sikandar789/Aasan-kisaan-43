import test from 'node:test';
import assert from 'node:assert/strict';
import { filterMandiPrices, validateMandiCsvRows, buildMandiTrendSeries, MandiPriceEntry } from './mandi';

const sample: MandiPriceEntry[] = [
  {
    id: '1',
    commodity: 'Wheat',
    province: 'Punjab',
    district: 'Multan',
    city: 'Multan',
    market: 'Grain Market Multan',
    unit: '40 kg',
    minPrice: 3800,
    maxPrice: 4000,
    avgPrice: 3900,
    priceDate: '2026-12-28',
    source: 'Admin Verified CSV',
    verified: true,
  },
  {
    id: '2',
    commodity: 'Wheat',
    province: 'Punjab',
    district: 'Multan',
    city: 'Multan',
    market: 'Grain Market Multan',
    unit: '40 kg',
    minPrice: 3850,
    maxPrice: 4050,
    avgPrice: 3950,
    priceDate: '2026-12-29',
    source: 'Admin Verified CSV',
    verified: true,
  },
  {
    id: '3',
    commodity: 'Rice',
    province: 'Sindh',
    district: 'Larkana',
    city: 'Larkana',
    market: 'Rice Mandi Larkana',
    unit: '40 kg',
    minPrice: 5200,
    maxPrice: 5600,
    avgPrice: 5400,
    priceDate: '2026-12-29',
    source: 'Admin Verified CSV',
    verified: true,
  },
];

test('filterMandiPrices narrows by province and commodity', () => {
  const res = filterMandiPrices(sample, { province: 'Punjab', commodity: 'wheat' });
  assert.equal(res.length, 2);
  assert.equal(filterMandiPrices(sample, { province: 'Sindh' }).length, 1);
  assert.equal(filterMandiPrices(sample, { city: 'Lahore' }).length, 0);
});

test('validateMandiCsvRows validates good and rejects bad rows', () => {
  const { validRows, errors } = validateMandiCsvRows([
    {
      commodity: 'Cotton',
      province: 'Punjab',
      district: 'Bahawalpur',
      city: 'Bahawalpur',
      market: 'Ghalla Mandi',
      unit: '40 kg',
      minPrice: '8000',
      maxPrice: '9000',
      avgPrice: '',
      priceDate: '2026-12-30',
      source: 'Verified Upload',
      verified: 'true',
    },
    {
      commodity: 'Maize',
      province: 'Punjab',
      district: 'Sahiwal',
      city: 'Sahiwal',
      market: 'Ghalla Mandi',
      unit: '40 kg',
      minPrice: '3500',
      maxPrice: '3000', // invalid: max < min
      priceDate: '2026-12-30',
      source: 'Bad Row',
    },
  ]);
  assert.equal(validRows.length, 1);
  assert.equal(validRows[0].avgPrice, 8500);
  assert.equal(errors.length, 1);
});

test('buildMandiTrendSeries sorts ascending by date', () => {
  const trend = buildMandiTrendSeries([sample[1], sample[0]]);
  assert.equal(trend.length, 2);
  assert.equal(trend[0].date, '2026-12-28');
  assert.equal(trend[1].avg, 3950);
});
