// Pure agricultural calculation and unit conversion logic for Pakistani farming.

export interface CalcResult {
  value: number;
  unit: string;
  formula: string;
  note?: string;
}

function assertPositive(value: number, label: string): void {
  if (!Number.isFinite(value) || value < 0) {
    throw new Error(`${label} must be a non-negative number.`);
  }
}

export function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

// 1. Acre <-> Kanal (Pakistan standard: 1 acre = 8 kanal)
export function acreToKanal(acres: number): CalcResult {
  assertPositive(acres, 'Acres');
  return {
    value: round2(acres * 8),
    unit: 'kanal',
    formula: `${acres} acre × 8 = ${round2(acres * 8)} kanal`,
  };
}

export function kanalToAcre(kanal: number): CalcResult {
  assertPositive(kanal, 'Kanal');
  return {
    value: round2(kanal / 8),
    unit: 'acre',
    formula: `${kanal} kanal ÷ 8 = ${round2(kanal / 8)} acre`,
  };
}

// 2. Kanal <-> Marla (Pakistan standard: 1 kanal = 20 marla)
export function kanalToMarla(kanal: number): CalcResult {
  assertPositive(kanal, 'Kanal');
  return {
    value: round2(kanal * 20),
    unit: 'marla',
    formula: `${kanal} kanal × 20 = ${round2(kanal * 20)} marla`,
  };
}

export function marlaToKanal(marla: number): CalcResult {
  assertPositive(marla, 'Marla');
  return {
    value: round2(marla / 20),
    unit: 'kanal',
    formula: `${marla} marla ÷ 20 = ${round2(marla / 20)} kanal`,
  };
}

// 3. Hectare <-> Acre (1 hectare = 2.47105 acres)
export const ACRES_PER_HECTARE = 2.47105;

export function hectareToAcre(hectares: number): CalcResult {
  assertPositive(hectares, 'Hectares');
  return {
    value: round2(hectares * ACRES_PER_HECTARE),
    unit: 'acre',
    formula: `${hectares} ha × ${ACRES_PER_HECTARE} = ${round2(hectares * ACRES_PER_HECTARE)} acre`,
  };
}

export function acreToHectare(acres: number): CalcResult {
  assertPositive(acres, 'Acres');
  return {
    value: round2(acres / ACRES_PER_HECTARE),
    unit: 'hectare',
    formula: `${acres} acre ÷ ${ACRES_PER_HECTARE} = ${round2(acres / ACRES_PER_HECTARE)} ha`,
  };
}

// 4. Seed Quantity
export function calculateSeedQuantity(areaAcres: number, seedRateKgPerAcre: number): CalcResult {
  assertPositive(areaAcres, 'Area (acres)');
  assertPositive(seedRateKgPerAcre, 'Seed rate (kg/acre)');
  const totalKg = round2(areaAcres * seedRateKgPerAcre);
  return {
    value: totalKg,
    unit: 'kg',
    formula: `${areaAcres} acre × ${seedRateKgPerAcre} kg/acre = ${totalKg} kg`,
    note: 'Seed rate varies by crop variety, sowing method, germination rate, and soil conditions.',
  };
}

// 5. Fertilizer Quantity (50 kg bags standard in Pakistan)
export function calculateFertilizerQuantity(
  areaAcres: number,
  rateKgPerAcre: number,
  bagWeightKg = 50
): { totalKg: number; bags: number; formula: string; note: string } {
  assertPositive(areaAcres, 'Area (acres)');
  assertPositive(rateKgPerAcre, 'Fertilizer rate (kg/acre)');
  if (!Number.isFinite(bagWeightKg) || bagWeightKg <= 0) {
    throw new Error('Bag weight must be greater than zero.');
  }
  const totalKg = round2(areaAcres * rateKgPerAcre);
  const bags = round2(totalKg / bagWeightKg);
  return {
    totalKg,
    bags,
    formula: `${areaAcres} acre × ${rateKgPerAcre} kg/acre = ${totalKg} kg (÷ ${bagWeightKg} kg/bag = ${bags} bags)`,
    note: 'Actual fertilizer dose depends on soil testing, crop stage, irrigation source, and local Agriculture Extension advice.',
  };
}

// 6. Irrigation Water Estimation (1 acre-inch = 102,790 liters ≈ 102.79 m³)
export const LITERS_PER_ACRE_INCH = 102790;

export function calculateIrrigationWater(areaAcres: number, depthInches: number): {
  acreInches: number;
  liters: number;
  cubicMeters: number;
  formula: string;
  note: string;
} {
  assertPositive(areaAcres, 'Area (acres)');
  assertPositive(depthInches, 'Irrigation depth (inches)');
  const acreInches = round2(areaAcres * depthInches);
  const liters = Math.round(acreInches * LITERS_PER_ACRE_INCH);
  const cubicMeters = round2(liters / 1000);
  return {
    acreInches,
    liters,
    cubicMeters,
    formula: `${areaAcres} acre × ${depthInches} in = ${acreInches} acre-in × ${LITERS_PER_ACRE_INCH.toLocaleString()} L`,
    note: 'Field requirement varies by soil texture, evaporation rate, rainfall, and canal/tube-well conveyance loss.',
  };
}

// 7. Farming Expense
export interface ExpenseInputs {
  landPrep: number;
  seed: number;
  fertilizer: number;
  irrigation: number;
  pesticide: number;
  labor: number;
  harvest: number;
  other: number;
}

export function calculateTotalExpense(expenses: ExpenseInputs): CalcResult {
  const entries = Object.entries(expenses);
  for (const [k, v] of entries) {
    assertPositive(v, k);
  }
  const total = round2(entries.reduce((sum, [, v]) => sum + v, 0));
  return {
    value: total,
    unit: 'PKR',
    formula: 'Land prep + Seed + Fertilizer + Irrigation + Spray + Labor + Harvest + Other',
  };
}

// 8. Crop Revenue
export function calculateCropRevenue(yieldQuantity: number, pricePerUnit: number): CalcResult {
  assertPositive(yieldQuantity, 'Yield quantity');
  assertPositive(pricePerUnit, 'Price per unit');
  const revenue = round2(yieldQuantity * pricePerUnit);
  return {
    value: revenue,
    unit: 'PKR',
    formula: `${yieldQuantity} × ${pricePerUnit} PKR = ${revenue.toLocaleString()} PKR`,
  };
}

// 9. Estimated Profit & Loss
export function calculateProfitLoss(totalRevenuePkr: number, totalExpensePkr: number): {
  net: number;
  marginPercent: number | null;
  status: 'profit' | 'loss' | 'breakeven';
  formula: string;
} {
  assertPositive(totalRevenuePkr, 'Total revenue');
  assertPositive(totalExpensePkr, 'Total expense');
  const net = round2(totalRevenuePkr - totalExpensePkr);
  const marginPercent = totalRevenuePkr > 0 ? round2((net / totalRevenuePkr) * 100) : null;
  const status = net > 0 ? 'profit' : net < 0 ? 'loss' : 'breakeven';
  return {
    net,
    marginPercent,
    status,
    formula: `${totalRevenuePkr.toLocaleString()} − ${totalExpensePkr.toLocaleString()} = ${net.toLocaleString()} PKR`,
  };
}
