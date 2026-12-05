import { describe, expect, it } from 'vitest';
import { assessWaterQuality, WATER_DATASETS } from './waterAssessment';

describe('Water Quality Assessment', () => {
  it('passes municipal treated water and flags industrial effluent exceedances', () => {
    expect(assessWaterQuality(WATER_DATASETS.municipal_treated.values, 'who', 24.5, 34).overallCompliant).toBe(true);
    expect(assessWaterQuality(WATER_DATASETS.industrial_effluent.values, 'who', 33, 160).failCount).toBeGreaterThan(3);
  });
});
