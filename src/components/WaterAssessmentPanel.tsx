import { useMemo, useState } from 'react';
import { ClipboardCheck, Download } from 'lucide-react';
import {
  assessWaterQuality,
  WATER_DATASETS,
  WATER_PARAM_SPECS,
  type WaterDatasetId,
  type WaterStandardId,
} from '../chem/waterAssessment';
import { downloadTextFile } from '../utils/ioUtils';
import { ScientificPlot } from './ScientificPlot';

export function WaterAssessmentPanel() {
  const [datasetId, setDatasetId] = useState<WaterDatasetId>('rural_borewell');
  const [standard, setStandard] = useState<WaterStandardId>('who');
  const [values, setValues] = useState<Record<string, number>>(
    () => ({ ...WATER_DATASETS.rural_borewell.values })
  );
  const [tempC, setTempC] = useState(WATER_DATASETS.rural_borewell.tempC);
  const [calciumMgL, setCalciumMgL] = useState(WATER_DATASETS.rural_borewell.calciumMgL);

  const handleDatasetChange = (id: WaterDatasetId) => {
    setDatasetId(id);
    const ds = WATER_DATASETS[id];
    setValues({ ...ds.values });
    setTempC(ds.tempC);
    setCalciumMgL(ds.calciumMgL);
  };

  const report = useMemo(
    () => assessWaterQuality(values, standard, tempC, calciumMgL),
    [values, standard, tempC, calciumMgL]
  );

  const stdLabel =
    standard === 'who'
      ? 'WHO Drinking Water Guidelines (2022)'
      : standard === 'epa'
      ? 'US EPA Drinking Water Standards'
      : 'BIS IS 10500:2012 (Acceptable Limits)';

  return (
    <div className="module-grid">
      <aside className="panel">
        <div className="panel-header">
          <div>
            <h2 className="panel-title">
              <ClipboardCheck size={17} />
              9. Water Quality Assessment
            </h2>
            <p className="panel-subtitle">Standards compliance, WQI &amp; Langelier Saturation Index</p>
          </div>
        </div>

        <div className="control-group">
          <div className="control-label"><span>Sample Dataset</span></div>
          <select value={datasetId} onChange={(e) => handleDatasetChange(e.target.value as WaterDatasetId)}>
            {(Object.keys(WATER_DATASETS) as WaterDatasetId[]).map((id) => (
              <option key={id} value={id}>
                {WATER_DATASETS[id].name}
              </option>
            ))}
          </select>
        </div>

        <div className="control-group">
          <div className="control-label"><span>Regulatory Standard</span></div>
          <div className="segmented">
            <button type="button" className={standard === 'who' ? 'active' : ''} onClick={() => setStandard('who')}>
              WHO
            </button>
            <button type="button" className={standard === 'epa' ? 'active' : ''} onClick={() => setStandard('epa')}>
              US EPA
            </button>
            <button type="button" className={standard === 'bis' ? 'active' : ''} onClick={() => setStandard('bis')}>
              BIS IS 10500
            </button>
          </div>
        </div>

        <div className="two-col" style={{ gap: '0.5rem', marginBottom: '0.85rem' }}>
          <div>
            <div className="control-label"><span>Water Temp (°C)</span></div>
            <input type="number" step={0.5} value={tempC} onChange={(e) => setTempC(Number(e.target.value))} />
          </div>
          <div>
            <div className="control-label"><span>Calcium Ca²⁺ (mg/L)</span></div>
            <input type="number" step={1} value={calciumMgL} onChange={(e) => setCalciumMgL(Number(e.target.value))} />
          </div>
        </div>

        <hr className="divider" />
        <p className="panel-subtitle" style={{ marginBottom: '0.75rem' }}>
          <strong>Active Standard:</strong> {stdLabel}. Edit any parameter in the compliance table to test real-time WQI &amp; pass/fail impacts.
        </p>

        <button
          type="button"
          className="btn btn-primary"
          onClick={() => {
            const rows = [
              `# Water Quality Assessment Report (${stdLabel})`,
              `# WQI=${report.wqi.toFixed(1)} (${report.wqiGrade}), LSI=${report.langelierLsi.toFixed(2)}`,
              `parameter,measured,unit,limit,pct_of_limit,status`,
              ...report.rows.map(
                (r) =>
                  `"${r.name}",${r.measured},${r.unit},"${r.limitText}",${r.pctOfLimit.toFixed(1)},${r.status}`
              ),
            ];
            downloadTextFile(`water_assessment_${datasetId}_${standard}.csv`, rows.join('\n'));
          }}
        >
          <Download size={14} />
          Export Compliance CSV
        </button>
      </aside>

      <div className="canvas-stack">
        <div className="kpi-grid">
          <div className="kpi-card">
            <div className="kpi-label">Water Quality Index (WQI)</div>
            <div className="kpi-value" style={{ color: report.wqi <= 50 ? 'var(--accent-emerald)' : report.wqi <= 100 ? 'var(--accent-amber)' : 'var(--accent-rose)' }}>
              {report.wqi.toFixed(1)}
            </div>
            <div className="kpi-sub">{report.wqiGrade}</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">Regulatory Compliance</div>
            <div className="kpi-value">
              <span className={`badge ${report.overallCompliant ? 'badge-ok' : 'badge-err'}`}>
                {report.overallCompliant ? 'COMPLIANT' : `${report.failCount} EXCEEDANCES`}
              </span>
            </div>
            <div className="kpi-sub">
              {report.passCount} Pass · {report.warnCount} Warn · {report.failCount} Fail
            </div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">Langelier Index (LSI)</div>
            <div className="kpi-value">{report.langelierLsi.toFixed(2)}</div>
            <div className="kpi-sub">{report.lsiInterpretation}</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">Source Profile</div>
            <div className="kpi-value" style={{ fontSize: '0.86rem' }}>
              {WATER_DATASETS[datasetId].name}
            </div>
            <div className="kpi-sub">{WATER_DATASETS[datasetId].sourceType}</div>
          </div>
        </div>

        <ScientificPlot
          title="Parameter Utilization vs Regulatory Limit (%)"
          subtitle="Values above 100% exceed the selected regulatory threshold; 80–100% triggers warning"
          xLabel="Parameter Index (1..10)"
          yLabel="% of Regulatory Limit"
          series={[
            {
              label: '% of Limit',
              x: report.rows.map((_, i) => i + 1),
              y: report.rows.map((r) => r.pctOfLimit),
              color: '#38bdf8',
              mode: 'sticks',
              lineWidth: 10,
            },
            {
              label: '100% Compliance Limit',
              x: [1, WATER_PARAM_SPECS.length],
              y: [100, 100],
              color: '#fb7185',
              dashed: true,
            },
          ]}
          markers={report.rows.map((r, i) => ({
            x: i + 1,
            y: r.pctOfLimit,
            label: r.key.toUpperCase(),
            color: r.status === 'PASS' ? '#34d399' : r.status === 'WARN' ? '#fbbf24' : '#fb7185',
          }))}
          height={270}
          exportFilename={`water_compliance_${datasetId}.png`}
        />

        <div className="panel">
          <div className="panel-header">
            <h3 className="panel-title">Editable Water Quality Parameters &amp; Standards Evaluation</h3>
          </div>
          <div className="data-table-wrap" style={{ maxHeight: 340 }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Parameter</th>
                  <th>Measured (Editable)</th>
                  <th>Unit</th>
                  <th>{standard.toUpperCase()} Limit</th>
                  <th>% of Limit</th>
                  <th>Qi</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {report.rows.map((r) => (
                  <tr key={r.key}>
                    <td style={{ fontFamily: 'var(--font-sans)' }}>{r.name}</td>
                    <td style={{ width: 115 }}>
                      <input
                        type="number"
                        step="any"
                        value={values[r.key] ?? 0}
                        onChange={(e) => {
                          const v = Number(e.target.value);
                          setValues((prev) => ({ ...prev, [r.key]: v }));
                        }}
                      />
                    </td>
                    <td>{r.unit}</td>
                    <td>{r.limitText}</td>
                    <td>{r.pctOfLimit.toFixed(1)}%</td>
                    <td>{r.qualityRatingQi.toFixed(1)}</td>
                    <td>
                      <span
                        className={`badge ${
                          r.status === 'PASS' ? 'badge-ok' : r.status === 'WARN' ? 'badge-warn' : 'badge-err'
                        }`}
                      >
                        {r.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
