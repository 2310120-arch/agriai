export type RiskLevel = 'low' | 'moderate' | 'high';

export interface WeatherInputsForRisk {
  tempC: number;
  humidityPct: number;
  rainfallMm: number;
  forecast3DayRainMm: number;
  cropStage: 'Seedling' | 'Vegetative' | 'Flowering / Grain Filling' | 'Harvest Ready';
}

export interface RiskItem {
  id: 'flood' | 'heat' | 'fungal';
  level: RiskLevel;
  ruleBasis: string;
  ruleBasisBn: string;
}

export function computeAgriculturalRisks(inputs: WeatherInputsForRisk): RiskItem[] {
  const { tempC, humidityPct, rainfallMm, forecast3DayRainMm, cropStage } = inputs;

  // 1. Flood / Waterlogging Risk
  let floodLevel: RiskLevel = 'low';
  if (rainfallMm >= 35 || forecast3DayRainMm >= 75) {
    floodLevel = 'high';
  } else if (rainfallMm >= 12 || forecast3DayRainMm >= 30) {
    floodLevel = 'moderate';
  }

  // 2. Heat Stress Risk (elevated sensitivity during Flowering / Grain Filling)
  let heatLevel: RiskLevel = 'low';
  const highHeatThreshold = cropStage === 'Flowering / Grain Filling' ? 34 : 36;
  const modHeatThreshold = cropStage === 'Flowering / Grain Filling' ? 31 : 33;
  if (tempC >= highHeatThreshold) {
    heatLevel = 'high';
  } else if (tempC >= modHeatThreshold) {
    heatLevel = 'moderate';
  }

  // 3. Fungal Disease Risk (high humidity + warm temp or wet foliage)
  let fungalLevel: RiskLevel = 'low';
  if (humidityPct >= 85 && tempC >= 20 && tempC <= 32) {
    fungalLevel = 'high';
  } else if (humidityPct >= 75 || (rainfallMm >= 5 && tempC >= 18)) {
    fungalLevel = 'moderate';
  }

  return [
    {
      id: 'flood',
      level: floodLevel,
      ruleBasis: `24h rain ${rainfallMm.toFixed(1)} mm · 3-day cumulative ${forecast3DayRainMm.toFixed(1)} mm (High ≥ 35 mm/day or ≥ 75 mm/3d)`,
      ruleBasisBn: `২৪ ঘণ্টার বৃষ্টি ${rainfallMm.toFixed(1)} মিমি · ৩ দিনে মোট ${forecast3DayRainMm.toFixed(1)} মিমি (উচ্চ ঝুঁকি ≥ ৩৫ মিমি/দিন বা ≥ ৭৫ মিমি/৩ দিন)`,
    },
    {
      id: 'heat',
      level: heatLevel,
      ruleBasis: `Temp ${tempC.toFixed(1)}°C at ${cropStage} stage (High ≥ ${highHeatThreshold}°C, Watch ≥ ${modHeatThreshold}°C)`,
      ruleBasisBn: `${cropStage} পর্যায়ে তাপমাত্রা ${tempC.toFixed(1)}°C (উচ্চ ঝুঁকি ≥ ${highHeatThreshold}°C, সতর্কতা ≥ ${modHeatThreshold}°C)`,
    },
    {
      id: 'fungal',
      level: fungalLevel,
      ruleBasis: `Humidity ${Math.round(humidityPct)}% & Temp ${tempC.toFixed(1)}°C (High when RH ≥ 85% at 20–32°C)`,
      ruleBasisBn: `আর্দ্রতা ${Math.round(humidityPct)}% ও তাপমাত্রা ${tempC.toFixed(1)}°C (২০–৩২°C ও আর্দ্রতা ≥ ৮৫% হলে উচ্চ ঝুঁকি)`,
    },
  ];
}
