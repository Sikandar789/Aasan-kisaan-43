import test from 'node:test';
import assert from 'node:assert/strict';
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
} from './calculators';

test('land unit conversions use Pakistan standards accurately', () => {
  assert.equal(acreToKanal(2).value, 16);
  assert.equal(kanalToAcre(16).value, 2);
  assert.equal(kanalToMarla(1).value, 20);
  assert.equal(marlaToKanal(40).value, 2);
  assert.equal(hectareToAcre(1).value, 2.47);
  assert.equal(acreToHectare(2.47105).value, 1);
});

test('seed and fertilizer calculators reject negative input', () => {
  assert.equal(calculateSeedQuantity(5, 50).value, 250);
  assert.throws(() => calculateSeedQuantity(-1, 50));
  const fert = calculateFertilizerQuantity(4, 50, 50);
  assert.equal(fert.totalKg, 200);
  assert.equal(fert.bags, 4);
  assert.throws(() => calculateFertilizerQuantity(4, 50, 0));
});

test('irrigation water estimator calculates liters and cubic meters', () => {
  const res = calculateIrrigationWater(2, 3);
  assert.equal(res.acreInches, 6);
  assert.equal(res.liters, 6 * 102790);
  assert.equal(res.cubicMeters, 616.74);
});

test('expense, revenue, and profit/loss calculations', () => {
  const exp = calculateTotalExpense({
    landPrep: 10000,
    seed: 5000,
    fertilizer: 15000,
    irrigation: 4000,
    pesticide: 3000,
    labor: 8000,
    harvest: 5000,
    other: 0,
  });
  assert.equal(exp.value, 50000);

  const rev = calculateCropRevenue(40, 3900);
  assert.equal(rev.value, 156000);

  const profit = calculateProfitLoss(rev.value, exp.value);
  assert.equal(profit.net, 106000);
  assert.equal(profit.status, 'profit');

  const loss = calculateProfitLoss(30000, 50000);
  assert.equal(loss.net, -20000);
  assert.equal(loss.status, 'loss');
});
