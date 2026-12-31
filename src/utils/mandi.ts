// Pure Mandi price parsing, validation, and filtering utilities.

export interface MandiPriceEntry {
  id: string;
  commodity: string;
  province: string;
  district: string;
  city: string;
  market: string;
  unit: string;
  minPrice: number;
  maxPrice: number;
  avgPrice: number;
  priceDate: string;
  source: string;
  verified: boolean;
  updatedBy?: string;
  updatedAt?: string;
}

export interface MandiFilter {
  province?: string;
  district?: string;
  city?: string;
  market?: string;
  commodity?: string;
  date?: string;
}

export function filterMandiPrices(items: MandiPriceEntry[], filter: MandiFilter): MandiPriceEntry[] {
  const norm = (s?: string) => (s ?? '').trim().toLowerCase();
  const fProv = norm(filter.province);
  const fDist = norm(filter.district);
  const fCity = norm(filter.city);
  const fMarket = norm(filter.market);
  const fComm = norm(filter.commodity);
  const fDate = norm(filter.date);

  return items.filter((item) => {
    if (fProv && norm(item.province) !== fProv) return false;
    if (fDist && !norm(item.district).includes(fDist)) return false;
    if (fCity && !norm(item.city).includes(fCity)) return false;
    if (fMarket && !norm(item.market).includes(fMarket)) return false;
    if (fComm && !norm(item.commodity).includes(fComm)) return false;
    if (fDate && item.priceDate !== fDate) return false;
    return true;
  });
}

export interface CsvRowValidationResult {
  validRows: Omit<MandiPriceEntry, 'id' | 'updatedBy' | 'updatedAt'>[];
  errors: string[];
}

export function validateMandiCsvRows(rows: Record<string, string>[]): CsvRowValidationResult {
  const validRows: Omit<MandiPriceEntry, 'id' | 'updatedBy' | 'updatedAt'>[] = [];
  const errors: string[] = [];

  rows.forEach((raw, idx) => {
    const rowNum = idx + 2; // 1-indexed header + row
    const commodity = (raw.commodity ?? '').trim();
    const province = (raw.province ?? '').trim();
    const district = (raw.district ?? '').trim();
    const city = (raw.city ?? '').trim();
    const market = (raw.market ?? '').trim();
    const unit = (raw.unit ?? '40 kg').trim();
    const priceDate = (raw.priceDate ?? '').trim();
    const source = (raw.source ?? '').trim();

    const minPrice = Number(raw.minPrice);
    const maxPrice = Number(raw.maxPrice);
    const avgPrice = raw.avgPrice !== undefined && raw.avgPrice !== ''
      ? Number(raw.avgPrice)
      : Math.round((minPrice + maxPrice) / 2);

    if (!commodity || !province || !district || !city || !market || !priceDate || !source) {
      errors.push(`Row ${rowNum}: missing required text field.`);
      return;
    }
    if (!Number.isFinite(minPrice) || minPrice < 0 || !Number.isFinite(maxPrice) || maxPrice < minPrice) {
      errors.push(`Row ${rowNum}: invalid minPrice/maxPrice range.`);
      return;
    }
    if (!Number.isFinite(avgPrice) || avgPrice < minPrice || avgPrice > maxPrice) {
      errors.push(`Row ${rowNum}: avgPrice must sit between minPrice and maxPrice.`);
      return;
    }

    const verified = String(raw.verified ?? 'true').toLowerCase() === 'true';
    validRows.push({
      commodity,
      province,
      district,
      city,
      market,
      unit,
      minPrice,
      maxPrice,
      avgPrice,
      priceDate,
      source,
      verified,
    });
  });

  return { validRows, errors };
}

export function buildMandiTrendSeries(items: MandiPriceEntry[]): Array<{ date: string; avg: number; min: number; max: number }> {
  const byDate = new Map<string, MandiPriceEntry[]>();
  for (const item of items) {
    const arr = byDate.get(item.priceDate) ?? [];
    arr.push(item);
    byDate.set(item.priceDate, arr);
  }
  return Array.from(byDate.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, group]) => ({
      date,
      avg: Math.round(group.reduce((s, r) => s + r.avgPrice, 0) / group.length),
      min: Math.min(...group.map((r) => r.minPrice)),
      max: Math.max(...group.map((r) => r.maxPrice)),
    }));
}
