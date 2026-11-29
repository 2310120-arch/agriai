import { describe, expect, it } from 'vitest';
import { calculateProfitability, toDecimals } from './profitability';

describe('toDecimals', () => {
  it('converts Bangladesh land units accurately', () => {
    expect(toDecimals(100, 'decimal')).toBe(100);
    expect(toDecimals(1, 'bigha')).toBe(33);
    expect(toDecimals(1, 'acre')).toBe(100);
    expect(toDecimals(1, 'hectare')).toBe(247.1);
  });

  it('throws on negative land area', () => {
    expect(() => toDecimals(-5, 'decimal')).toThrow();
  });
});

describe('calculateProfitability', () => {
  it('computes total cost, revenue, net profit, margin, and break-even price accurately', () => {
    const result = calculateProfitability({
      landArea: 1,
      landUnit: 'bigha', // 33 decimals
      seedCostBdt: 2500,
      fertilizerCostBdt: 4500,
      labourCostBdt: 8000,
      irrigationCostBdt: 3500,
      transportCostBdt: 1500,
      expectedYieldUnits: 25, // maunds
      sellingPricePerUnitBdt: 1300,
    });

    expect(result.areaDecimals).toBe(33);
    expect(result.totalCostBdt).toBe(20000);
    expect(result.estimatedRevenueBdt).toBe(32500);
    expect(result.netProfitBdt).toBe(12500);
    expect(result.isProfitable).toBe(true);
    expect(result.profitMarginPct).toBe(38.5);
    expect(result.roiPct).toBe(62.5);
    expect(result.breakEvenSellingPriceBdt).toBe(800);
    expect(result.costPerDecimalBdt).toBe(606.06);
    expect(result.costBreakdown.reduce((acc, c) => acc + c.sharePct, 0)).toBeCloseTo(100, 0);
  });

  it('handles loss scenarios accurately', () => {
    const result = calculateProfitability({
      landArea: 50,
      landUnit: 'decimal',
      seedCostBdt: 5000,
      fertilizerCostBdt: 5000,
      labourCostBdt: 10000,
      irrigationCostBdt: 3000,
      transportCostBdt: 2000,
      expectedYieldUnits: 10,
      sellingPricePerUnitBdt: 1500,
    });

    expect(result.totalCostBdt).toBe(25000);
    expect(result.estimatedRevenueBdt).toBe(15000);
    expect(result.netProfitBdt).toBe(-10000);
    expect(result.isProfitable).toBe(false);
    expect(result.profitMarginPct).toBe(-66.7);
    expect(result.breakEvenSellingPriceBdt).toBe(2500);
  });

  it('handles zero yield safely without division by zero', () => {
    const result = calculateProfitability({
      landArea: 33,
      landUnit: 'decimal',
      seedCostBdt: 1000,
      fertilizerCostBdt: 0,
      labourCostBdt: 0,
      irrigationCostBdt: 0,
      transportCostBdt: 0,
      expectedYieldUnits: 0,
      sellingPricePerUnitBdt: 1000,
    });

    expect(result.estimatedRevenueBdt).toBe(0);
    expect(result.breakEvenSellingPriceBdt).toBe(0);
    expect(result.profitMarginPct).toBe(-100);
  });

  it('rejects negative cost inputs', () => {
    expect(() =>
      calculateProfitability({
        landArea: 10,
        landUnit: 'decimal',
        seedCostBdt: -100,
        fertilizerCostBdt: 0,
        labourCostBdt: 0,
        irrigationCostBdt: 0,
        transportCostBdt: 0,
        expectedYieldUnits: 10,
        sellingPricePerUnitBdt: 100,
      }),
    ).toThrow();
  });
});
