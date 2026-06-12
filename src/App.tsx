import React, { useState, useEffect, useRef } from 'react';
import { 
  Activity, 
  Cpu, 
  Terminal as TermIcon, 
  Zap, 
  RotateCcw, 
  Sliders, 
  AlertTriangle, 
  Info, 
  Server,
  Database,
  ArrowRight,
  TrendingUp,
  HelpCircle,
  FileCode,
  Sparkles,
  GitPullRequest
} from 'lucide-react';
import type { 
  ModelMetadata, 
  PipelineStage, 
  MetricDataPoint, 
  TerminalLog, 
  PredictionInput 
} from './types';
import TerminalLogs from './components/TerminalLogs';
import PipelineVisualizer from './components/PipelineVisualizer';
import MetricCharts from './components/MetricCharts';
import SwaggerDocs from './components/SwaggerDocs';
import MlflowRegistry from './components/MlflowRegistry';

export default function App() {
  const [activeTab, setActiveTab] = useState<'OPERATIONS' | 'MLFLOW' | 'FASTAPI'>('OPERATIONS');
  const [simulationSpeed, setSimulationSpeed] = useState<number>(2000); // ms per tick
  const [isDriftSimulated, setIsDriftSimulated] = useState<boolean>(false);
  const [isTraining, setIsTraining] = useState<boolean>(false);
  const [currentStage, setCurrentStage] = useState<PipelineStage>('ONLINE');
  const [consecutiveDriftTicks, setConsecutiveDriftTicks] = useState<number>(0);
  const [rollbackActive, setRollbackActive] = useState<boolean>(false);
  
  // Operational stats trackers
  const [manualEffortSaved, setManualEffortSaved] = useState<string>("~40%");
  const [automatedRollbacksCount, setAutomatedRollbacksCount] = useState<number>(1);
  const [apiRequestsCount, setApiRequestsCount] = useState<number>(412);

  // Model history
  const [models, setModels] = useState<ModelMetadata[]>([
    {
      version: 1,
      runId: 'mlf_run_87f98a2d',
      accuracy: 0.894,
      latency: 11,
      status: 'archived',
      createdAt: new Date(Date.now() - 3 * 3600 * 1000).toLocaleTimeString(),
      hyperparameters: {
        learningRate: 0.1,
        batchSize: 128,
        epochs: 30,
        optimizer: 'SGD',
        modelType: 'XGBoost Classifier'
      }
    },
    {
      version: 2,
      runId: 'mlf_run_3fa9081e',
      accuracy: 0.918,
      latency: 13,
      status: 'production',
      createdAt: new Date(Date.now() - 1 * 3600 * 1000).toLocaleTimeString(),
      hyperparameters: {
        learningRate: 0.05,
        batchSize: 64,
        epochs: 100,
        optimizer: 'Adam',
        modelType: 'XGBoost Classifier'
      }
    }
  ]);

  const activeModel = models.find(m => m.status === 'production') || models[models.length - 1];
  const previousModel = models.find(m => m.status === 'archived' || m.status === 'rolled_back') || models[0];

  // Logs state
  const [logs, setLogs] = useState<TerminalLog[]>([
    {
      id: '1',
      timestamp: new Date(Date.now() - 10000).toLocaleTimeString(),
      source: 'SYSTEM',
      type: 'info',
      message: 'Bootstrapping Real-Time ML Deployment container environment...'
    },
    {
      id: '2',
      timestamp: new Date(Date.now() - 9000).toLocaleTimeString(),
      source: 'MLFLOW',
      type: 'success',
      message: 'Connection established to MLflow Tracking server at http://mlflow.local:5000'
    },
    {
      id: '3',
      timestamp: new Date(Date.now() - 8000).toLocaleTimeString(),
      source: 'DOCKER',
      type: 'command',
      message: "docker pull gcr.io/ml-prod:v2"
    },
    {
      id: '4',
      timestamp: new Date(Date.now() - 7000).toLocaleTimeString(),
      source: 'DOCKER',
      type: 'success',
      message: "Successfully loaded container layers from cache. Host active."
    },
    {
      id: '5',
      timestamp: new Date(Date.now() - 6000).toLocaleTimeString(),
      source: 'FASTAPI',
      type: 'info',
      message: "Spanning FastAPI subprocess on http://0.0.0.0:3000..."
    },
    {
      id: '6',
      timestamp: new Date(Date.now() - 5000).toLocaleTimeString(),
      source: 'FASTAPI',
      type: 'success',
      message: "Swagger documentation serving at /docs. Liveness probe (HTTP 200) returned True."
    },
    {
      id: '7',
      timestamp: new Date(Date.now() - 4000).toLocaleTimeString(),
      source: 'DRIFT',
      type: 'info',
      message: "Telemetry daemon polling active. PSI monitor threshold: 0.20."
    }
  ]);

  const addLog = (
    source: TerminalLog['source'], 
    type: TerminalLog['type'], 
    message: string
  ) => {
    const newLog: TerminalLog = {
      id: Math.random().toString(),
      timestamp: new Date().toLocaleTimeString(),
      source,
      type,
      message
    };
    setLogs(prev => [...prev, newLog]);
  };

  // Metrics database
  const [metrics, setMetrics] = useState<MetricDataPoint[]>(
    Array.from({ length: 15 }, (_, idx) => {
      const timeOffset = (15 - idx) * 15;
      return {
        timestamp: new Date(Date.now() - timeOffset * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        latency: 11.5 + Math.random() * 2.5,
        psi: 0.03 + Math.random() * 0.04,
        throughput: 15 + Math.round(Math.random() * 8),
        accuracy: 0.918 + (Math.random() * 0.01 - 0.005)
      };
    })
  );

  // Live simulation tick
  useEffect(() => {
    if (isTraining || rollbackActive) return; // Freeze metric generation during pipeline updates

    const interval = setInterval(() => {
      const isShifted = isDriftSimulated;
      
      // Calculate current tick metrics
      const avgBaseLatency = activeModel ? activeModel.latency : 12;
      const latency = parseFloat((avgBaseLatency + Math.random() * 3.5 + (isShifted ? 4.5 : 0)).toFixed(2));
      
      // Create drift: standard PSI is low (0.04-0.10). Shifted is high (0.22-0.34)
      const psi = parseFloat((isShifted 
        ? 0.22 + Math.random() * 0.12 
        : 0.03 + Math.random() * 0.05
      ).toFixed(3));
      
      const throughput = 12 + Math.round(Math.random() * 14 + (isShifted ? -4 : 0));
      
      // Accuracy degrades under feature drift
      const baseAccuracy = activeModel ? activeModel.accuracy : 0.92;
      const accuracy = parseFloat((isShifted 
        ? baseAccuracy - 0.12 - Math.random() * 0.06 
        : baseAccuracy + (Math.random() * 0.01 - 0.005)
      ).toFixed(3));

      // Append point
      setMetrics(prev => {
        const sliced = prev.length >= 18 ? prev.slice(1) : prev;
        return [...sliced, {
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
          latency,
          psi,
          throughput,
          accuracy
        }];
      });

      // Increment predictions
      setApiRequestsCount(c => c + throughput);

      // Log request batch periodically
      if (Math.random() > 0.4) {
        addLog(
          'FASTAPI', 
          'info', 
          `Received batch of ${throughput} matching requests. Mean Latency: ${latency}ms. Status: HTTP 200 OK`
        );
      }

      // Check Drift thresholds (Rollback Trigger)
      if (psi >= 0.20) {
        setConsecutiveDriftTicks(prev => {
          const updated = prev + 1;
          addLog(
            'DRIFT', 
            'warn', 
            `[TRIGGER MONITORING] Data Drift Warning! PSI score reached ${psi} (Consecutive violations: ${updated}/3)`
          );
          
          if (updated >= 3) {
            // Trigger Automatic Rollback
            handleRollbackSequence();
            return 0;
          }
          return updated;
        });
      } else {
        setConsecutiveDriftTicks(0);
      }

    }, simulationSpeed);

    return () => clearInterval(interval);
  }, [simulationSpeed, isDriftSimulated, isTraining, rollbackActive, activeModel]);

  // Rollback Routine simulation
  const handleRollbackSequence = () => {
    setRollbackActive(true);
    setCurrentStage('CICD_TEST');
    addLog('DRIFT', 'error', '🚨 CRITICAL COVARIATE DRIFT INTENSITY DETECTED! PSI threshold 0.20 violated for 3 consecutive windows.');
    addLog('SYSTEM', 'warn', '🔥 Automatic rollback protocol activated to secure serving pipeline integrity.');
    
    let step = 0;
    const rollbackTimer = setInterval(() => {
      step++;
      if (step === 1) {
        addLog('CICD', 'command', 'pylint --fail-under=9.0 src/app/');
        addLog('CICD', 'info', '[ROLLBACK WORKFLOW] Rolling back to standard production container image...');
      } else if (step === 2) {
        setCurrentStage('FASTAPI_DEPLOY');
        addLog('DOCKER', 'command', `docker stop fastapi-service-worker-v${activeModel.version}`);
        addLog('DOCKER', 'success', `Container stopped successfully. Redeploying previous production-certified image: gcr.io/ml-prod:v${previousModel.version}`);
      } else if (step === 3) {
        addLog('FASTAPI', 'info', `Launching FastAPI pipeline server on Port 3000 mapping: v${previousModel.version}...`);
        addLog('FASTAPI', 'success', 'Probes returning HTTP 200 OK. Hot-swapping routing proxy traffic.');
      } else if (step === 4) {
        // Demote current model, promote previous model
        setModels(prev => prev.map(m => {
          if (m.version === activeModel.version) {
            return { ...m, status: 'rolled_back' };
          }
          if (m.version === previousModel.version) {
            return { ...m, status: 'production' };
          }
          return m;
        }));

        setIsDriftSimulated(false); // Stop drift simulation automatically
        setRollbackActive(false);
        setAutomatedRollbacksCount(c => c + 1);
        setCurrentStage('ONLINE');
        
        addLog('SYSTEM', 'success', `🎉 Auto-Rollback complete! Model v${previousModel.version} restored. Data drift minimized. PSI returned to baseline.`);
        clearInterval(rollbackTimer);
      }
    }, 1800);
  };

  // Train and deploy simulated model
  const trainNewModel = (hyperparameters: typeof models[0]['hyperparameters']) => {
    setIsTraining(true);
    setCurrentStage('TRAINING');
    
    addLog('MLFLOW', 'command', `mlflow run --experiment-name default_risk_scoring -P learning_rate=${hyperparameters.learningRate} -P epochs=${hyperparameters.epochs}`);
    addLog('MLFLOW', 'info', 'Initiating neural parameters evaluation loop...');

    const newVersion = models.length + 1;
    let step = 0;

    const trainingInterval = setInterval(() => {
      step++;
      if (step === 1) {
        addLog('MLFLOW', 'info', `Epoch 10/${hyperparameters.epochs} - Loss: 0.384, Validation Error: 0.125`);
        addLog('MLFLOW', 'info', `Epoch 30/${hyperparameters.epochs} - Loss: 0.214, Validation Error: 0.082`);
        addLog('MLFLOW', 'info', `Epoch ${hyperparameters.epochs}/${hyperparameters.epochs} - Loss: 0.114, Validation F1: 0.934`);
      } else if (step === 2) {
        setCurrentStage('MLFLOW_REGISTER');
        addLog('MLFLOW', 'success', `Logged metrics successfully. Artifact serialized safely as MLmodel bin.`);
        addLog('MLFLOW', 'info', `Registering model 'loan_default_classifier' at Version v${newVersion} to staging...`);
      } else if (step === 3) {
        setCurrentStage('DOCKER_BUILD');
        addLog('DOCKER', 'command', `docker build -t gcr.io/ml-prod:v${newVersion} --build-arg CONFIG_ID=${newVersion} .`);
        addLog('DOCKER', 'info', 'Step 1/4 : FROM python:3.10-slim');
        addLog('DOCKER', 'info', 'Step 2/4 : COPY requirements.txt . && RUN pip install -r requirements.txt');
        addLog('DOCKER', 'info', 'Step 3/4 : COPY src/ /app/src/');
        addLog('DOCKER', 'success', `Successfully tag and built gcr.io/ml-prod:v${newVersion}`);
      } else if (step === 4) {
        setCurrentStage('CICD_TEST');
        addLog('CICD', 'info', 'GitHub Actions: Running formatting linter and regression checks...');
        addLog('CICD', 'success', 'All tests passed. Pytest unit coverage: 96.8%. Coverage report exported.');
      } else if (step === 5) {
        setCurrentStage('FASTAPI_DEPLOY');
        addLog('SYSTEM', 'info', `Deploying container gcr.io/ml-prod:v${newVersion} on Kubernetes environment...`);
        addLog('FASTAPI', 'success', `FastAPI hot-swap ready. Container booted. /health checks valid.`);
      } else if (step === 6) {
        // Registry update
        const newModel: ModelMetadata = {
          version: newVersion,
          runId: `mlf_run_${Math.random().toString(36).substring(2, 10)}`,
          accuracy: parseFloat((0.90 + Math.random() * 0.04).toFixed(3)),
          latency: Math.round(9 + Math.random() * 5),
          status: 'production',
          createdAt: new Date().toLocaleTimeString(),
          hyperparameters
        };

        setModels(prev => {
          // Move the current production model to archived/staging
          const updatedHistory = prev.map(m => {
            if (m.status === 'production') {
              return { ...m, status: 'staging' as const };
            }
            return m;
          });
          return [...updatedHistory, newModel];
        });

        setIsTraining(false);
        setCurrentStage('ONLINE');
        addLog('SYSTEM', 'success', `🚀 Model v${newVersion} is now serving LIVE in production! Serving API routing remapped successfully.`);
        clearInterval(trainingInterval);
      }
    }, 1800);
  };

  const handlePredictRequestCallback = (input: PredictionInput, latency: number) => {
    // Adding single predictions pushes metric noise on subsequent ticks
    // If the user chooses Drift preset, trigger high drift metrics immediately
    if (input.loanAmount > 100000 && input.creditScore < 500) {
      setIsDriftSimulated(true);
      addLog('DRIFT', 'warn', '⚠️ Suspicious Out-of-Distribution prediction input received. PSI calculation showing covariate shift anomaly.');
    } else {
      addLog('FASTAPI', 'success', `Successfully processed POST /predict. Output approved: ${input.creditScore > 600}. Latency: ${latency}ms`);
    }
  };

  return (
    <div className="bg-[#080808] text-[#E0E0E0] min-h-screen font-sans antialiased overflow-x-hidden">
      {/* 1. Header & Navigation */}
      <header className="bg-[#121212]/90 border-b border-white/10 sticky top-0 z-50 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 py-5 flex flex-col md:flex-row items-center justify-between gap-5">
          
          <div className="flex items-center gap-4">
            <div className="p-2.5 bg-[#121212] border border-white/15 rounded-md shadow-md select-none">
              <Activity className="w-5 h-5 sophisticated-accent-text" />
            </div>
            <div>
              <p className="text-[9px] uppercase tracking-[0.25em] text-[#C9B081]/70 mb-0.5 font-semibold">Operational Live Engine</p>
              <h1 className="text-xl md:text-2xl font-serif font-light text-white leading-none">
                ML Deployment <span className="italic sophisticated-accent-text">Pipeline</span>
              </h1>
            </div>
          </div>

          {/* Quick Stats banner pointing to metric reductions (Bullet points target) */}
          <div className="flex items-center gap-6 text-xs font-mono">
            <div className="border-r border-white/10 pr-5 hidden md:block">
              <p className="text-white/40 uppercase tracking-widest text-[9px]">Autonomic Effort</p>
              <p className="sophisticated-accent-text font-semibold text-sm bg-white/5 px-2 py-0.5 rounded border border-white/5 mt-0.5">
                {manualEffortSaved} Redux
              </p>
            </div>

            <div className="border-r border-white/10 pr-5">
              <p className="text-white/40 uppercase tracking-widest text-[9px]">Auto rollbacks</p>
              <p className="text-white font-medium font-sans mt-0.5 flex items-center gap-1">
                <span className="text-rose-450">{automatedRollbacksCount} triggered</span>
              </p>
            </div>

            <div>
              <p className="text-white/40 uppercase tracking-widest text-[9px]">Inference Load</p>
              <p className="text-white font-medium font-sans mt-0.5">{apiRequestsCount} pred/h</p>
            </div>
          </div>

        </div>
      </header>

      {/* Main Container Layout */}
      <main className="max-w-7xl mx-auto px-6 py-8 space-y-8">
        
        {/* Project Context & High Status Indicator */}
        <div className="bg-[#121212] border border-white/10 rounded p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 font-normal">
          <div className="flex gap-3">
            <Info className="sophisticated-accent-text mt-0.5 flex-shrink-0" size={18} />
            <div>
              <p className="text-xs text-white/70 leading-relaxed">
                <span className="font-bold text-white uppercase tracking-wider text-[11px] mr-1">Ops Daemon Overview: </span>
                This simulation replicates a production-grade machine learning model lifecycle pipeline. 
                Using the control hub, you can launch training runes in <span className="sophisticated-accent-text font-semibold">MLflow</span>, package artifacts in lightweight 
                <span className="text-white font-semibold"> Docker containers</span>, and mock API predictions. Simulate data drift to watch the automated prometheus daemon flag covariate shifts and trigger rollbacks to previous production images.
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2.5 flex-shrink-0">
            <div className={`w-2 h-2 rounded-full ${isDriftSimulated ? 'bg-amber-500 animate-ping' : 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]'}`} />
            <span className="text-[10px] text-white/60 font-semibold uppercase tracking-widest font-mono">
              Env: PROD_STAGE (Active)
            </span>
          </div>
        </div>

        {/* 2. Pipeline Architecture Stage Component */}
        <PipelineVisualizer 
          currentStage={currentStage}
          activeModel={activeModel}
          previousModel={previousModel}
          rollbackActive={rollbackActive}
          isDriftDetected={consecutiveDriftTicks > 0 || isDriftSimulated}
        />

        {/* 3. Monitoring Panels (KPI Area Charts) */}
        <MetricCharts 
          metrics={metrics}
          psiThreshold={0.20}
          latencyThreshold={25}
          isDriftDetected={consecutiveDriftTicks > 0 || isDriftSimulated}
        />

        {/* 4. Controls & Interactive Tabs Section */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          
          {/* Operations Sidebar Controls */}
          <div className="lg:col-span-1 bg-[#121212] border border-white/10 rounded p-5 flex flex-col justify-between space-y-6 h-[340px] md:h-auto">
            <div className="space-y-4">
              <h3 className="text-[10px] font-bold text-white/40 uppercase tracking-[0.2em] flex items-center gap-1.5 select-none">
                <Sliders size={12} className="sophisticated-accent-text" />
                Pipeline Control center
              </h3>

              {/* Drift Simulator Injector Toggle Button */}
              <div className="p-3 bg-[#080808]/80 rounded border border-white/10 space-y-2">
                <div className="flex items-center justify-between">
                  <label htmlFor="drift-slider" className="text-xs font-semibold text-white/90">Covariate Drift Injection</label>
                  <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                    isDriftSimulated ? 'bg-amber-950 text-amber-400 animate-pulse' : 'bg-white/5 text-white/40'
                  }`}>
                    {isDriftSimulated ? 'ACTIVE' : 'NOMINAL'}
                  </span>
                </div>
                <p className="text-[10px] text-white/50 leading-tight">
                  Simulates outlier shifts in baseline user patterns (e.g. low Credit Scores with huge Loan Requests).
                </p>
                <div className="pt-2">
                  <button
                    id="drift-slider"
                    onClick={() => {
                      setIsDriftSimulated(!isDriftSimulated);
                      addLog(
                        'DRIFT', 
                        isDriftSimulated ? 'info' : 'warn', 
                        isDriftSimulated 
                          ? 'Deactivated covariate drift injection. Restoring nominal metrics...'
                          : 'INJECTING COVARIATE DRIFT: Altering evaluation distribution inputs...'
                      );
                    }}
                    className={`w-full py-2 px-3 rounded text-xs font-semibold flex items-center justify-center gap-1.5 transition duration-200 cursor-pointer ${
                      isDriftSimulated 
                        ? 'bg-amber-500 hover:bg-amber-600 text-[#080808] font-bold' 
                        : 'bg-white/5 hover:bg-white/10 text-white/90 border border-white/10'
                    }`}
                  >
                    <AlertTriangle size={13} />
                    {isDriftSimulated ? 'Stop Drift Simulation' : 'Inject Anomalous Drift'}
                  </button>
                </div>
              </div>

              {/* Telemetry Polling Frequency Slider */}
              <div className="space-y-1.5 pt-1">
                <label className="text-[11px] font-semibold text-white/60 block flex justify-between select-none">
                  <span>Inference Polling Interval</span>
                  <span className="sophisticated-accent-text font-mono">{(simulationSpeed / 1000).toFixed(1)}s</span>
                </label>
                <input 
                  type="range"
                  min="500"
                  max="4000"
                  step="500"
                  value={simulationSpeed}
                  onChange={(e) => setSimulationSpeed(Number(e.target.value))}
                  className="w-full accent-[#C9B081] cursor-pointer bg-white/10 rounded h-1"
                />
                <p className="text-[9px] text-white/40">Accelerate speed to gather live training stats faster.</p>
              </div>
            </div>

            {/* Quick Metrics highlight stats card */}
            <div className="border-t border-white/10 pt-4 bg-[#080808]/40 p-3 rounded border border-white/10 text-xs font-mono">
              <span className="font-bold text-[10px] sophisticated-accent-text block uppercase mb-1">Redeployment Efficiency</span>
              <p className="text-[10px] text-white/50 leading-relaxed">
                By maintaining active canary containers and automatic drift rollbacks, manual deployment cycles were slashed by <span className="sophisticated-accent-text font-semibold">{manualEffortSaved}</span> in simulated benchmarks.
              </p>
            </div>
          </div>

          {/* Interactive Multi-Tab Area Panel */}
          <div className="lg:col-span-3 flex flex-col space-y-4">
            
            {/* Tabs Buttons bar */}
            <div className="bg-[#121212] border border-white/10 rounded p-1 flex gap-2 select-none">
              <button
                onClick={() => setActiveTab('OPERATIONS')}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-xs font-semibold tracking-wider uppercase transition rounded ${
                  activeTab === 'OPERATIONS'
                    ? 'bg-[#1a1a1a] text-[#C9B081] shadow-sm border border-white/10'
                    : 'text-white/50 hover:text-white/80 hover:bg-white/5'
                }`}
              >
                <TermIcon size={14} className={activeTab === 'OPERATIONS' ? 'text-[#C9B081]' : 'text-white/40'} />
                Pipeline Console & Live Logs
              </button>

              <button
                onClick={() => setActiveTab('MLFLOW')}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-xs font-semibold tracking-wider uppercase transition rounded ${
                  activeTab === 'MLFLOW'
                    ? 'bg-[#1a1a1a] text-[#C9B081] shadow-sm border border-white/10'
                    : 'text-white/50 hover:text-white/80 hover:bg-white/5'
                }`}
              >
                <Database size={14} className={activeTab === 'MLFLOW' ? 'text-[#C9B081]' : 'text-white/40'} />
                MLflow Model Registry
              </button>

              <button
                onClick={() => setActiveTab('FASTAPI')}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-xs font-semibold tracking-wider uppercase transition rounded ${
                  activeTab === 'FASTAPI'
                    ? 'bg-[#1a1a1a] text-[#C9B081] shadow-sm border border-white/10'
                    : 'text-white/50 hover:text-white/80 hover:bg-white/5'
                }`}
              >
                <Server size={14} className={activeTab === 'FASTAPI' ? 'text-[#C9B081]' : 'text-white/40'} />
                FastAPI Sandbox (/docs)
              </button>
            </div>

            {/* Tab content renderer */}
            <div className="transition-all duration-300">
              {activeTab === 'OPERATIONS' && (
                <TerminalLogs 
                  logs={logs}
                  onClear={() => setLogs([])}
                />
              )}

              {activeTab === 'MLFLOW' && (
                <MlflowRegistry 
                  modelHistory={models}
                  activeModel={activeModel}
                  onTrainNewModel={trainNewModel}
                  isTraining={isTraining}
                />
              )}

              {activeTab === 'FASTAPI' && (
                <SwaggerDocs 
                  activeModel={activeModel}
                  onSendRequest={handlePredictRequestCallback}
                  isDriftSimulated={isDriftSimulated}
                />
              )}
            </div>

          </div>

        </div>

      </main>

      {/* Footer copyright */}
      <footer className="border-t border-white/10 mt-16 py-8 bg-[#121212]/90">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-white/40 select-none font-mono">
          <p>© 2026 Google AI Studio - MLOps Portfolio Engineering Showcase</p>
          <div className="flex gap-4">
            <span className="hover:text-white/70 transition">FastAPI Live: PORT 3000</span>
            <span>•</span>
            <span className="hover:text-white/70 transition">Docker Integration v2.4</span>
            <span>•</span>
            <span className="hover:text-white/70 transition">Drift Daemon: active</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
