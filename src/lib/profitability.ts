import type { LandUnit } from './schemas';

export const LAND_UNIT_TO_DECIMALS: Record<LandUnit, number> = {
  decimal: 1,
  bigha: 33,
  acre: 100,
  hectare: 247.105,
};

export function toDecimals(area: number, unit: LandUnit): number {
  if (!Number.isFinite(area) || area < 0) {
    throw new Error('Land area must be a non-negative finite number');
  }
  return Number((area * LAND_UNIT_TO_DECIMALS[unit]).toFixed(2));
}

export interface ProfitabilityInput {
  landArea: number;
  landUnit: LandUnit;
  seedCostBdt: number;
  fertilizerCostBdt: number;
  labourCostBdt: number;
  irrigationCostBdt: number;
  transportCostBdt: number;
  expectedYieldUnits: number;
  sellingPricePerUnitBdt: number;
}

export interface CostBreakdownItem {
  key: 'seed' | 'fertilizer' | 'labour' | 'irrigation' | 'transport';
  amountBdt: number;
  sharePct: number;
}

export interface ProfitabilityResult {
  areaDecimals: number;
  totalCostBdt: number;
  estimatedRevenueBdt: number;
  netProfitBdt: number;
  isProfitable: boolean;
  profitMarginPct: number;
  roiPct: number;
  breakEvenSellingPriceBdt: number;
  costPerDecimalBdt: number;
  costBreakdown: CostBreakdownItem[];
}

function assertNonNegative(value: number, label: string): number {
  if (!Number.isFinite(value) || value < 0) {
    throw new Error(`${label} must be a non-negative finite number`);
  }
  return value;
}

export function calculateProfitability(input: ProfitabilityInput): ProfitabilityResult {
  const landArea = assertNonNegative(input.landArea, 'landArea');
  if (landArea <= 0) {
    throw new Error('landArea must be greater than zero');
  }

  const seed = assertNonNegative(input.seedCostBdt, 'seedCostBdt');
  const fertilizer = assertNonNegative(input.fertilizerCostBdt, 'fertilizerCostBdt');
  const labour = assertNonNegative(input.labourCostBdt, 'labourCostBdt');
  const irrigation = assertNonNegative(input.irrigationCostBdt, 'irrigationCostBdt');
  const transport = assertNonNegative(input.transportCostBdt, 'transportCostBdt');
  const expectedYield = assertNonNegative(input.expectedYieldUnits, 'expectedYieldUnits');
  const sellingPrice = assertNonNegative(input.sellingPricePerUnitBdt, 'sellingPricePerUnitBdt');

  const areaDecimals = toDecimals(landArea, input.landUnit);
  const totalCostBdt = Number((seed + fertilizer + labour + irrigation + transport).toFixed(2));
  const estimatedRevenueBdt = Number((expectedYield * sellingPrice).toFixed(2));
  const netProfitBdt = Number((estimatedRevenueBdt - totalCostBdt).toFixed(2));
  const isProfitable = netProfitBdt >= 0;

  const profitMarginPct =
    estimatedRevenueBdt > 0
      ? Number(((netProfitBdt / estimatedRevenueBdt) * 100).toFixed(1))
      : totalCostBdt > 0
        ? -100
        : 0;

  const roiPct =
    totalCostBdt > 0
      ? Number(((netProfitBdt / totalCostBdt) * 100).toFixed(1))
      : 0;

  const breakEvenSellingPriceBdt =
    expectedYield > 0 ? Number((totalCostBdt / expectedYield).toFixed(2)) : 0;

  const costPerDecimalBdt =
    areaDecimals > 0 ? Number((totalCostBdt / areaDecimals).toFixed(2)) : 0;

  const rawCosts: Array<{ key: CostBreakdownItem['key']; amountBdt: number }> = [
    { key: 'seed', amountBdt: seed },
    { key: 'fertilizer', amountBdt: fertilizer },
    { key: 'labour', amountBdt: labour },
    { key: 'irrigation', amountBdt: irrigation },
    { key: 'transport', amountBdt: transport },
  ];

  const costBreakdown: CostBreakdownItem[] = rawCosts.map((item) => ({
    key: item.key,
    amountBdt: Number(item.amountBdt.toFixed(2)),
    sharePct:
      totalCostBdt > 0 ? Number(((item.amountBdt / totalCostBdt) * 100).toFixed(1)) : 0,
  }));

  return {
    areaDecimals,
    totalCostBdt,
    estimatedRevenueBdt,
    netProfitBdt,
    isProfitable,
    profitMarginPct,
    roiPct,
    breakEvenSellingPriceBdt,
    costPerDecimalBdt,
    costBreakdown,
  };
}
