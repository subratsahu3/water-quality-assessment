import { useState } from 'react';
import { ClipboardCheck } from 'lucide-react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { WaterAssessmentPanel } from './components/WaterAssessmentPanel';

export function App() {
  const [resetCounter, setResetCounter] = useState(0);

  return (
    <ErrorBoundary moduleName="Water Quality Assessment & Standards" onReset={() => setResetCounter((c) => c + 1)}>
      <div className="app-shell">
        <header className="app-header">
          <div className="header-inner">
            <div className="brand">
              <div className="brand-icon">
                <ClipboardCheck size={21} />
              </div>
              <div>
                <h1 className="brand-title">Water Quality Assessment & Standards</h1>
                <p className="brand-subtitle">WHO / US EPA / BIS IS 10500 compliance engine, WQI & Langelier Saturation Index</p>
              </div>
            </div>
            <div className="status-pill" title="100% client-side offline-ready workbench">
              <span className="status-dot" />
              24/7 OFFLINE READY
            </div>
          </div>
        </header>

        <main className="main-content">
          <ErrorBoundary
            key={resetCounter}
            moduleName="Water Quality Assessment & Standards"
            onReset={() => setResetCounter((c) => c + 1)}
          >
            <WaterAssessmentPanel />
          </ErrorBoundary>
        </main>

        <footer className="app-footer">
          Water Quality Assessment & Standards · Deployed on GitHub Pages · 100% Client-Side Numerical &amp; Analytical Workbench
        </footer>
      </div>
    </ErrorBoundary>
  );
}

export default App;
