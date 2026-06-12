import React, { useState, useEffect } from 'react';
import { 
  Play, 
  CornerDownRight, 
  Terminal, 
  Copy, 
  Check, 
  HelpCircle, 
  Cpu, 
  Zap, 
  Database 
} from 'lucide-react';
import type { PredictionInput, PredictionResult, ModelMetadata } from '../types';

interface SwaggerDocsProps {
  activeModel: ModelMetadata | null;
  onSendRequest: (input: PredictionInput, latency: number) => void;
  isDriftSimulated: boolean;
}

export default function SwaggerDocs({ 
  activeModel, 
  onSendRequest,
  isDriftSimulated 
}: SwaggerDocsProps) {
  const [activeTab, setActiveTab] = useState<'POST_PREDICT' | 'GET_METRICS' | 'GET_HEALTH'>('POST_PREDICT');
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);
  
  // Form values
  const [creditScore, setCreditScore] = useState(720);
  const [annualIncome, setAnnualIncome] = useState(85000);
  const [loanAmount, setLoanAmount] = useState(15000);
  const [employmentLength, setEmploymentLength] = useState(5);
  const [debtToIncomeRatio, setDebtToIncomeRatio] = useState(0.24);

  // Response output state
  const [responseOutput, setResponseOutput] = useState<PredictionResult | null>(null);

  // Profile presets
  const presets = [
    {
      name: 'Prime Client (Low Risk)',
      description: 'Standard healthy historical distribution',
      values: { creditScore: 780, annualIncome: 120000, loanAmount: 20000, employmentLength: 8, debtToIncomeRatio: 0.15 }
    },
    {
      name: 'Subprime Risk',
      description: 'Acceptable range border parameters',
      values: { creditScore: 610, annualIncome: 45000, loanAmount: 18000, employmentLength: 2, debtToIncomeRatio: 0.38 }
    },
    {
      name: 'Drift Outlier (Unusual Data)',
      description: 'Simulates covariate drift. Shifts input feature distributions.',
      values: { creditScore: 490, annualIncome: 250000, loanAmount: 140000, employmentLength: 1, debtToIncomeRatio: 0.72 }
    }
  ];

  const applyPreset = (p: typeof presets[0]) => {
    setCreditScore(p.values.creditScore);
    setAnnualIncome(p.values.annualIncome);
    setLoanAmount(p.values.loanAmount);
    setEmploymentLength(p.values.employmentLength);
    setDebtToIncomeRatio(p.values.debtToIncomeRatio);
  };

  const handlePredict = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    setTimeout(() => {
      // Calculate probability based on inputs
      // Simple logit scoring simulation
      const z = -2.5 + 
        (creditScore / 100) * 0.8 + 
        (annualIncome / 100000) * 0.6 - 
        (loanAmount / 50000) * 0.5 + 
        (employmentLength) * 0.1 - 
        (debtToIncomeRatio) * 1.5;

      const probability = 1 / (1 + Math.exp(-z));
      const approved = probability > 0.45;
      
      // Response latency incorporates some noise + model base latency
      const baseLat = activeModel ? activeModel.latency : 12;
      const finalLatency = Math.round(baseLat + Math.random() * 4 + (debtToIncomeRatio > 0.6 ? 5 : 0));

      const result: PredictionResult = {
        approved,
        probability: Number(probability.toFixed(4)),
        latency: finalLatency,
        modelVersion: activeModel ? activeModel.version : 1,
        featuresUsed: {
          credit_score: creditScore,
          annual_income: annualIncome,
          loan_amount: loanAmount,
          emp_length_years: employmentLength,
          debt_to_income: debtToIncomeRatio
        }
      };

      setResponseOutput(result);
      setLoading(false);

      // Report prediction request back to system metrics simulation
      onSendRequest({
        creditScore,
        annualIncome,
        loanAmount,
        employmentLength,
        debtToIncomeRatio
      }, finalLatency);

    }, 380);
  };

  const curlCommand = `curl -X 'POST' \\
  'https://fastapi.ml-pipeline.local/api/predict' \\
  -H 'accept: application/json' \\
  -H 'Content-Type: application/json' \\
  -d '{
    "credit_score": ${creditScore},
    "annual_income": ${annualIncome},
    "loan_amount": ${loanAmount},
    "emp_length_years": ${employmentLength},
    "debt_to_income": ${debtToIncomeRatio}
  }'`;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(curlCommand);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-[#121212] border border-white/10 rounded overflow-hidden flex flex-col md:flex-row h-[620px] shadow-md">
      {/* Sidebar - REST API Endpoints list */}
      <div className="w-full md:w-64 bg-[#080808]/60 border-b md:border-b-0 md:border-r border-white/10 p-5 flex flex-col justify-between">
        <div className="space-y-5">
          <div>
            <div className="flex items-center gap-1.5 mb-1">
              <div className="w-2 h-2 rounded-full bg-[#C9B081] animate-pulse shadow-[0_0_8px_#C9B081]" />
              <span className="text-[10px] uppercase font-bold tracking-widest text-[#C9B081]">FastAPI Pipeline API Docs</span>
            </div>
            <h3 className="text-xs font-mono text-white/50 flex items-center gap-1.5 mt-1">
              Active Server v{activeModel ? activeModel.version : '1'}.0
            </h3>
          </div>

          {/* endpoints buttons */}
          <div className="space-y-2 flex-1 select-none">
            <button
              onClick={() => setActiveTab('POST_PREDICT')}
              className={`w-full flex items-center justify-between text-left p-3 rounded text-xs font-mono transition border ${
                activeTab === 'POST_PREDICT'
                  ? 'bg-[#C9B081]/15 border-[#C9B081]/30 text-[#C9B081]'
                  : 'border-transparent text-white/50 hover:text-white hover:bg-white/5'
              }`}
            >
              <span className="flex items-center gap-2">
                <span className="bg-[#C9B081]/10 border border-[#C9B081]/30 text-[#C9B081] text-[9px] font-bold px-1.5 py-0.5 rounded">
                  POST
                </span>
                /predict
              </span>
            </button>

            <button
              onClick={() => setActiveTab('GET_METRICS')}
              className={`w-full flex items-center justify-between text-left p-3 rounded text-xs font-mono transition border ${
                activeTab === 'GET_METRICS'
                  ? 'bg-white/5 border-white/20 text-white'
                  : 'border-transparent text-white/50 hover:text-white hover:bg-white/5'
              }`}
            >
              <span className="flex items-center gap-2">
                <span className="bg-white/10 border border-white/20 text-white/80 text-[9px] font-bold px-1.5 py-0.5 rounded">
                  GET
                </span>
                /metrics
              </span>
            </button>

            <button
              onClick={() => setActiveTab('GET_HEALTH')}
              className={`w-full flex items-center justify-between text-left p-3 rounded text-xs font-mono transition border ${
                activeTab === 'GET_HEALTH'
                  ? 'bg-white/5 border-white/20 text-white'
                  : 'border-transparent text-white/50 hover:text-white hover:bg-white/5'
              }`}
            >
              <span className="flex items-center gap-2">
                <span className="bg-white/10 border border-white/20 text-white/80 text-[9px] font-bold px-1.5 py-0.5 rounded">
                  GET
                </span>
                /health
              </span>
            </button>
          </div>
        </div>

        {/* Current Active Image Info in sidebar footer */}
        <div className="border-t border-white/10 pt-4 mt-4 text-[10px] text-white/40 font-mono">
          <p className="font-semibold text-white/50 mb-1 flex items-center gap-1 uppercase tracking-wide">
            <Cpu size={12} className="sophisticated-accent-text" /> Docker Specs
          </p>
          <p className="truncate">Image: <span className="text-white/70">gcr.io/ml-prod:v{activeModel ? activeModel.version : '1'}</span></p>
          <p>Tag: <span className="text-white/70">latest-prod</span></p>
          <p className="mt-1">Framework: <span className="text-[#C9B081] font-bold">FastAPI</span></p>
        </div>
      </div>

      {/* Main interactive Swagger form */}
      <div className="flex-1 flex flex-col min-w-0 bg-[#121212]">
        {activeTab === 'POST_PREDICT' && (
          <div className="p-6 flex-1 overflow-y-auto flex flex-col md:flex-row gap-6 scrollbar-thin">
            {/* Input pane */}
            <div className="flex-1 space-y-4">
              <div>
                <h4 className="text-sm font-serif font-light text-white flex items-center gap-1.5">
                  <Database size={15} className="text-[#C9B081]/70" />
                  REST API Input Parameters
                </h4>
                <p className="text-xs text-white/40 mt-1">Pre-load representative profiles or customize features to evaluate decision responses</p>
              </div>

              {/* Presets Grid */}
              <div className="grid grid-cols-3 gap-2">
                {presets.map(p => (
                  <button
                    key={p.name}
                    type="button"
                    onClick={() => applyPreset(p)}
                    className="p-2.5 border border-white/5 bg-[#080808]/75 hover:bg-[#080808] hover:border-[#C9B081]/30 text-[10px] text-left rounded transition cursor-pointer"
                  >
                    <span className="font-semibold text-white/80 block leading-tight">{p.name}</span>
                    <span className="text-white/40 text-[8px] line-clamp-1 leading-tight mt-0.5">{p.description}</span>
                  </button>
                ))}
              </div>

              {/* Form parameters */}
              <form onSubmit={handlePredict} className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-white/50 mb-1">Credit Score</label>
                  <input 
                    type="number" 
                    min="300" 
                    max="850"
                    value={creditScore}
                    onChange={e => setCreditScore(Number(e.target.value))}
                    className="w-full bg-[#080808] border border-white/10 rounded px-3 py-2 text-xs text-white outline-none focus:border-[#C9B081] font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-white/50 mb-1">Annual Income ($)</label>
                  <input 
                    type="number" 
                    min="10000" 
                    max="1000000"
                    value={annualIncome}
                    onChange={e => setAnnualIncome(Number(e.target.value))}
                    className="w-full bg-[#080808] border border-white/10 rounded px-3 py-2 text-xs text-white outline-none focus:border-[#C9B081] font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-white/50 mb-1">Loan Amount ($)</label>
                  <input 
                    type="number" 
                    min="1000" 
                    max="500000"
                    value={loanAmount}
                    onChange={e => setLoanAmount(Number(e.target.value))}
                    className="w-full bg-[#080808] border border-white/10 rounded px-3 py-2 text-xs text-white outline-none focus:border-[#C9B081] font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-white/50 mb-1">Employment Length (Yrs)</label>
                  <input 
                    type="number" 
                    min="0" 
                    max="45"
                    value={employmentLength}
                    onChange={e => setEmploymentLength(Number(e.target.value))}
                    className="w-full bg-[#080808] border border-white/10 rounded px-3 py-2 text-xs text-white outline-none focus:border-[#C9B081] font-mono"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-white/50 mb-1.5 flex justify-between">
                    <span>Debt-to-Income (DTI) Ratio</span>
                    <span className="text-[#C9B081] font-mono">{(debtToIncomeRatio * 100).toFixed(0)}%</span>
                  </label>
                  <input 
                    type="range" 
                    min="0.01" 
                    max="0.99" 
                    step="0.01"
                    value={debtToIncomeRatio}
                    onChange={e => setDebtToIncomeRatio(Number(e.target.value))}
                    className="w-full accent-[#C9B081] cursor-pointer bg-[#080808] rounded height-1.5 outline-none"
                  />
                </div>

                <div className="sm:col-span-2 pt-2">
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-[#C9B081] hover:bg-[#D4AF37] disabled:bg-white/5 disabled:text-white/30 text-[#080808] font-bold px-4 py-2.5 rounded text-xs flex items-center justify-center gap-1.5 transition duration-200 active:scale-98 shadow-sm cursor-pointer"
                  >
                    {loading ? (
                      <span className="w-4 h-4 border-2 border-[#080808] border-t-transparent rounded-full animate-spin inline-block" />
                    ) : (
                      <Play size={14} fill="currentColor" />
                    )}
                    Send Prediction REST Request (POST /api/predict)
                  </button>
                </div>
              </form>
            </div>

            {/* Response pane */}
            <div className="flex-1 flex flex-col h-full min-w-0 md:max-w-[420px]">
              {/* cURL prompt widget */}
              <div className="flex-1 flex flex-col space-y-3 font-mono">
                <div className="flex items-center justify-between text-[11px] text-white/50 border-b border-white/10 pb-2">
                  <span className="flex items-center gap-1"><Terminal size={12} className="sophisticated-accent-text" /> Generated cURL Command</span>
                  <button 
                    onClick={copyToClipboard}
                    className="p-1 hover:bg-white/5 rounded text-white/60 hover:text-white flex items-center gap-1 transition text-[10px] cursor-pointer"
                  >
                    {copied ? <Check size={12} className="text-[#C9B081]" /> : <Copy size={12} />}
                    {copied ? 'Copied' : 'Copy'}
                  </button>
                </div>
                <div className="bg-[#080808] p-3 rounded border border-white/10 overflow-x-auto text-[10px] text-white/60 select-text leading-relaxed whitespace-pre font-mono h-[130px]">
                  {curlCommand}
                </div>

                {/* Live Response Widget */}
                <div className="flex-1 flex flex-col min-h-[220px]">
                  <div className="text-[11px] text-white/50 border-b border-white/10 pb-2 mb-2 flex items-center gap-1">
                    <CornerDownRight size={12} className="sophisticated-accent-text" />
                    <span>Response Output (HTTP 200 OK)</span>
                  </div>

                  <div className="bg-[#080808] p-3 rounded border border-white/10 flex-1 overflow-auto text-[10px] text-zinc-300 select-text leading-relaxed font-mono relative">
                    {loading ? (
                      <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#080808]/90">
                        <span className="w-5 h-5 border-2 border-[#C9B081] border-t-transparent rounded-full animate-spin inline-block mb-2" />
                        <span className="text-[10px] text-white/30">Querying active FastAPI Docker container...</span>
                      </div>
                    ) : responseOutput ? (
                      <pre className="whitespace-pre text-emerald-400">
{JSON.stringify(responseOutput, null, 2)}
                      </pre>
                    ) : (
                      <div className="text-white/30 italic h-full flex flex-col items-center justify-center text-center p-4">
                        <Terminal size={24} className="opacity-20 mb-2" />
                        Click "Send Prediction REST Request" to query classification results from the active FastAPI Docker container.
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'GET_METRICS' && (
          <div className="p-6 overflow-y-auto h-full scrollbar-thin">
            <div className="space-y-4">
              <div>
                <h4 className="text-sm font-serif font-light text-white flex items-center gap-2">
                  <Terminal size={15} className="text-[#C9B081]" />
                  Active Prometheus Target (/metrics)
                </h4>
                <p className="text-xs text-white/40 mt-1">Structured telemetry polled by Prometheus daemon for live Grafana and Drift visual trackers</p>
              </div>

              <div className="bg-[#080808] p-5 rounded border border-white/10 text-xs text-white/70 font-mono space-y-2 select-text leading-relaxed">
                <p className="text-white/30"># HELP fastapi_http_requests_total Total number of HTTP prediction inputs</p>
                <p className="text-white/30"># TYPE fastapi_http_requests_total counter</p>
                <p>fastapi_http_requests_total{'{'}method="POST",endpoint="/predict",status="200"{'}'} <span className="text-[#C9B081] font-bold">1428</span></p>

                <p className="text-white/30 mt-3"># HELP model_prediction_latency_seconds Latency of the classifier scoring</p>
                <p className="text-white/30"># TYPE model_prediction_latency_seconds summary</p>
                <p>model_prediction_latency_seconds{'{'}quantile="0.5"{'}'} <span className="text-stone-300">0.0{(activeModel ? activeModel.latency : 12) * 10}</span></p>
                <p>model_prediction_latency_seconds{'{'}quantile="0.95"{'}'} <span className="text-stone-300">0.0{Math.round((activeModel ? activeModel.latency : 12) * 1.35)}</span></p>

                <p className="text-white/30 mt-3"># HELP covariate_drift_psi Data drift Population Stability Index</p>
                <p className="text-white/30"># TYPE covariate_drift_psi gauge</p>
                <p>covariate_drift_psi{'{'}features="credit_score,dti,loan_amt"{'}'} <span className="text-rose-450 font-semibold">{isDriftSimulated ? "0.284 (ALERT)" : "0.046 (STABLE)"}</span></p>
                
                <p className="text-white/30 mt-3"># HELP active_model_metadata Model version metadata tracking</p>
                <p className="text-white/30"># TYPE active_model_metadata gauge</p>
                <p>active_model_metadata{'{'}version="v{activeModel ? activeModel.version : '1'}",run_id="{activeModel ? activeModel.runId : 'N/A'}"{'}'} <span className="text-[#C9B081]">1.0</span></p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'GET_HEALTH' && (
          <div className="p-6 overflow-y-auto h-full scrollbar-thin">
            <div className="space-y-4">
              <div>
                <h4 className="text-sm font-serif font-light text-white flex items-center gap-2">
                  <Terminal size={15} className="text-[#C9B081]" />
                  Healthcheck endpoint (/health)
                </h4>
                <p className="text-xs text-white/40 mt-1">Liveness and readiness probes monitored by orchestration ingress clusters</p>
              </div>

              <div className="bg-[#080808] p-5 rounded border border-white/10 text-xs text-zinc-300 font-mono space-y-2 select-text leading-relaxed">
                <span className="text-white/30">// GET /health</span>
                <pre className="text-emerald-450 font-mono">
{`{
  "status": "UP",
  "dependencies": {
    "model_binary": "LOADED",
    "mlflow_registry_connection": "OK"
  },
  "runtime": {
    "python_version": "3.10.12",
    "service": "FastAPI Deployment Worker",
    "active_image": "gcr.io/ml-prod:v${activeModel ? activeModel.version : '1'}"
  }
}`}
                </pre>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
