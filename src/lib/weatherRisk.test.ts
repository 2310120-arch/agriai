import { describe, expect, it } from 'vitest';
import { computeAgriculturalRisks } from './weatherRisk';

describe('computeAgriculturalRisks', () => {
  it('flags high flood and fungal risk during heavy monsoon rain and high humidity', () => {
    const risks = computeAgriculturalRisks({
      tempC: 27,
      humidityPct: 89,
      rainfallMm: 42,
      forecast3DayRainMm: 95,
      cropStage: 'Vegetative',
    });

    expect(risks.find((r) => r.id === 'flood')?.level).toBe('high');
    expect(risks.find((r) => r.id === 'fungal')?.level).toBe('high');
    expect(risks.find((r) => r.id === 'heat')?.level).toBe('low');
  });

  it('lowers heat stress threshold during Flowering / Grain Filling stage', () => {
    const risks = computeAgriculturalRisks({
      tempC: 34.5,
      humidityPct: 60,
      rainfallMm: 0,
      forecast3DayRainMm: 0,
      cropStage: 'Flowering / Grain Filling',
    });

    expect(risks.find((r) => r.id === 'heat')?.level).toBe('high');
  });
});
