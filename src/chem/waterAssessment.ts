import { clamp } from './mathUtils';

export type WaterStandardId = 'who' | 'epa' | 'bis';

export interface WaterParamSpec {
  key: string;
  name: string;
  unit: string;
  idealValue: number; // V_ideal for WQI (0 for most, 7.0 for pH, 14.6 for DO)
  limits: Record<WaterStandardId, { min?: number; max: number }>;
}

export const WATER_PARAM_SPECS: WaterParamSpec[] = [
  { key: 'ph', name: 'pH', unit: 'pH units', idealValue: 7.0, limits: { who: { min: 6.5, max: 8.5 }, epa: { min: 6.5, max: 8.5 }, bis: { min: 6.5, max: 8.5 } } },
  { key: 'ec', name: 'Electrical Conductivity', unit: 'uS/cm', idealValue: 0, limits: { who: { max: 1500 }, epa: { max: 1000 }, bis: { max: 1500 } } },
  { key: 'tds', name: 'Total Dissolved Solids', unit: 'mg/L', idealValue: 0, limits: { who: { max: 1000 }, epa: { max: 500 }, bis: { max: 500 } } },
  { key: 'hardness', name: 'Total Hardness (as CaCO3)', unit: 'mg/L', idealValue: 0, limits: { who: { max: 500 }, epa: { max: 250 }, bis: { max: 200 } } },
  { key: 'alkalinity', name: 'Total Alkalinity (as CaCO3)', unit: 'mg/L', idealValue: 0, limits: { who: { max: 200 }, epa: { max: 200 }, bis: { max: 200 } } },
  { key: 'chloride', name: 'Chloride (Cl-)', unit: 'mg/L', idealValue: 0, limits: { who: { max: 250 }, epa: { max: 250 }, bis: { max: 250 } } },
  { key: 'sulfate', name: 'Sulfate (SO4^2-)', unit: 'mg/L', idealValue: 0, limits: { who: { max: 250 }, epa: { max: 250 }, bis: { max: 200 } } },
  { key: 'nitrate', name: 'Nitrate (NO3-)', unit: 'mg/L', idealValue: 0, limits: { who: { max: 50 }, epa: { max: 44.3 }, bis: { max: 45 } } },
  { key: 'fluoride', name: 'Fluoride (F-)', unit: 'mg/L', idealValue: 0, limits: { who: { max: 1.5 }, epa: { max: 2.0 }, bis: { max: 1.0 } } },
  { key: 'turbidity', name: 'Turbidity', unit: 'NTU', idealValue: 0, limits: { who: { max: 5.0 }, epa: { max: 1.0 }, bis: { max: 1.0 } } },
];

export type WaterDatasetId =
  | 'municipal_treated'
  | 'rural_borewell'
  | 'industrial_effluent'
  | 'river_downstream'
  | 'coastal_brackish';

export interface WaterSampleDataset {
  id: WaterDatasetId;
  name: string;
  sourceType: string;
  tempC: number;
  calciumMgL: number;
  values: Record<string, number>;
}

export const WATER_DATASETS: Record<WaterDatasetId, WaterSampleDataset> = {
  municipal_treated: {
    id: 'municipal_treated',
    name: 'Municipal Treated Drinking Water',
    sourceType: 'Rapid Sand Filtration + Chlorination',
    tempC: 24.5,
    calciumMgL: 34,
    values: {
      ph: 7.35, ec: 320, tds: 205, hardness: 118, alkalinity: 96,
      chloride: 28, sulfate: 34, nitrate: 6.2, fluoride: 0.65, turbidity: 0.45,
    },
  },
  rural_borewell: {
    id: 'rural_borewell',
    name: 'Rural Hard-Rock Borewell',
    sourceType: 'Deep Aquifer Groundwater',
    tempC: 26.0,
    calciumMgL: 115,
    values: {
      ph: 7.82, ec: 1180, tds: 760, hardness: 410, alkalinity: 310,
      chloride: 165, sulfate: 112, nitrate: 52.0, fluoride: 1.75, turbidity: 1.8,
    },
  },
  industrial_effluent: {
    id: 'industrial_effluent',
    name: 'Textile / Dyeing Effluent (Untreated)',
    sourceType: 'Industrial Process Discharge',
    tempC: 33.0,
    calciumMgL: 160,
    values: {
      ph: 9.4, ec: 3150, tds: 2080, hardness: 560, alkalinity: 490,
      chloride: 640, sulfate: 420, nitrate: 68.0, fluoride: 1.2, turbidity: 28.5,
    },
  },
  river_downstream: {
    id: 'river_downstream',
    name: 'River Downstream Agricultural Zone',
    sourceType: 'Surface Water',
    tempC: 22.0,
    calciumMgL: 58,
    values: {
      ph: 7.6, ec: 690, tds: 445, hardness: 215, alkalinity: 178,
      chloride: 92, sulfate: 88, nitrate: 38.5, fluoride: 0.85, turbidity: 6.4,
    },
  },
  coastal_brackish: {
    id: 'coastal_brackish',
    name: 'Coastal Well (Saline Intrusion)',
    sourceType: 'Shallow Coastal Aquifer',
    tempC: 27.5,
    calciumMgL: 145,
    values: {
      ph: 7.9, ec: 2450, tds: 1590, hardness: 495, alkalinity: 230,
      chloride: 590, sulfate: 275, nitrate: 24.0, fluoride: 1.1, turbidity: 2.1,
    },
  },
};

export interface ParameterAssessment {
  key: string;
  name: string;
  unit: string;
  measured: number;
  limitText: string;
  pctOfLimit: number;
  qualityRatingQi: number;
  unitWeightWi: number;
  status: 'PASS' | 'WARN' | 'FAIL';
}

export interface WaterAssessmentReport {
  standard: WaterStandardId;
  wqi: number;
  wqiGrade: 'Excellent' | 'Good' | 'Poor' | 'Very Poor' | 'Unsuitable for Drinking';
  langelierLsi: number;
  lsiInterpretation: string;
  passCount: number;
  warnCount: number;
  failCount: number;
  overallCompliant: boolean;
  rows: ParameterAssessment[];
}

export function assessWaterQuality(
  values: Record<string, number>,
  standard: WaterStandardId,
  tempC = 25,
  calciumMgL = 45
): WaterAssessmentReport {
  // Compute inverse-standard weights: w_i = K / S_i
  const invSum = WATER_PARAM_SPECS.reduce((acc, spec) => acc + 1 / spec.limits[standard].max, 0);
  const K = 1 / invSum;

  let weightedQiSum = 0;
  let weightSum = 0;
  let passCount = 0;
  let warnCount = 0;
  let failCount = 0;

  const rows: ParameterAssessment[] = WATER_PARAM_SPECS.map((spec) => {
    const val = Math.max(0, values[spec.key] ?? 0);
    const lim = spec.limits[standard];
    const wi = K / lim.max;

    let qi = 0;
    let pct = 0;
    let status: 'PASS' | 'WARN' | 'FAIL' = 'PASS';
    let limitText = `<= ${lim.max}`;

    if (lim.min !== undefined) {
      // pH range check
      limitText = `${lim.min} - ${lim.max}`;
      const halfSpan = (lim.max - lim.min) / 2;
      const mid = (lim.max + lim.min) / 2;
      const dev = Math.abs(val - mid);
      pct = (dev / halfSpan) * 100;
      qi = 100 * (Math.abs(val - spec.idealValue) / Math.max(0.1, lim.max - spec.idealValue));
      if (val < lim.min || val > lim.max) status = 'FAIL';
      else if (pct >= 80) status = 'WARN';
    } else {
      pct = (val / lim.max) * 100;
      qi = 100 * (Math.abs(val - spec.idealValue) / Math.max(1e-6, lim.max - spec.idealValue));
      if (val > lim.max) status = 'FAIL';
      else if (pct >= 80) status = 'WARN';
    }

    if (status === 'PASS') passCount++;
    else if (status === 'WARN') warnCount++;
    else failCount++;

    weightedQiSum += wi * clamp(qi, 0, 500);
    weightSum += wi;

    return {
      key: spec.key,
      name: spec.name,
      unit: spec.unit,
      measured: val,
      limitText,
      pctOfLimit: pct,
      qualityRatingQi: qi,
      unitWeightWi: wi,
      status,
    };
  });

  const wqi = weightSum > 0 ? weightedQiSum / weightSum : 0;
  let wqiGrade: WaterAssessmentReport['wqiGrade'] = 'Excellent';
  if (wqi > 100) wqiGrade = 'Unsuitable for Drinking';
  else if (wqi > 75) wqiGrade = 'Very Poor';
  else if (wqi > 50) wqiGrade = 'Poor';
  else if (wqi > 25) wqiGrade = 'Good';

  // Langelier Saturation Index (LSI = pH - pHs)
  const tds = Math.max(10, values.tds ?? 200);
  const caAsCaCO3 = Math.max(5, calciumMgL * 2.497);
  const alk = Math.max(5, values.alkalinity ?? 100);
  const A = (Math.log10(tds) - 1) / 10;
  const B = -13.12 * Math.log10(tempC + 273) + 34.55;
  const C = Math.log10(caAsCaCO3) - 0.4;
  const D = Math.log10(alk);
  const pHs = 9.3 + A + B - (C + D);
  const lsi = (values.ph ?? 7.0) - pHs;

  let lsiInterpretation = 'Balanced (Near CaCO3 Equilibrium)';
  if (lsi > 0.3) lsiInterpretation = 'Scale-Forming (Supersaturated CaCO3)';
  else if (lsi < -0.3) lsiInterpretation = 'Corrosive (Undersaturated / Aggressive Water)';

  return {
    standard,
    wqi,
    wqiGrade,
    langelierLsi: lsi,
    lsiInterpretation,
    passCount,
    warnCount,
    failCount,
    overallCompliant: failCount === 0,
    rows,
  };
}
