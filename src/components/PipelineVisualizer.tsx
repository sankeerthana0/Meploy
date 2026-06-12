import React from 'react';
import { 
  Cpu, 
  Package, 
  CheckCircle, 
  ArrowRight, 
  AlertTriangle, 
  RotateCcw, 
  Layers, 
  Activity, 
  Dribbble,
  Radio,
  Server
} from 'lucide-react';
import type { PipelineStage, ModelMetadata } from '../types';

interface PipelineVisualizerProps {
  currentStage: PipelineStage;
  activeModel: ModelMetadata | null;
  previousModel: ModelMetadata | null;
  rollbackActive: boolean;
  isDriftDetected: boolean;
}

export default function PipelineVisualizer({
  currentStage,
  activeModel,
  previousModel,
  rollbackActive,
  isDriftDetected
}: PipelineVisualizerProps) {
  
  // Pipeline nodes definitions
  const steps = [
    {
      id: 'TRAINING' as PipelineStage,
      label: '1. Model Train & MLflow',
      icon: <Cpu className="w-5 h-5" />,
      desc: 'Hyperparameters & Registry',
      colorClass: (stage: PipelineStage) => {
        if (stage === 'TRAINING') return 'bg-[#C9B081] border-[#C9B081] text-[#080808] shadow-[0_0_15px_rgba(201,176,129,0.4)] animate-pulse';
        if (stage !== 'IDLE') return 'bg-[#1a1a1a] border-[#C9B081]/40 text-[#C9B081]';
        return 'bg-[#080808] border-white/5 text-white/30';
      }
    },
    {
      id: 'DOCKER_BUILD' as PipelineStage,
      label: '2. Containerization',
      icon: <Package className="w-5 h-5" />,
      desc: 'Docker Multi-stage Build',
      colorClass: (stage: PipelineStage) => {
        const priority = ['IDLE', 'TRAINING', 'MLFLOW_REGISTER'];
        if (stage === 'DOCKER_BUILD') return 'bg-[#C9B081] border-[#C9B081] text-[#080808] shadow-[0_0_15px_rgba(201,176,129,0.4)] animate-pulse';
        if (!priority.includes(stage) && stage !== 'IDLE') return 'bg-[#1a1a1a] border-[#C9B081]/40 text-[#C9B081]';
        return 'bg-[#080808] border-white/5 text-white/30';
      }
    },
    {
      id: 'CICD_TEST' as PipelineStage,
      label: '3. CI/CD Pipeline',
      icon: <Layers className="w-5 h-5" />,
      desc: 'Format, Test & Push',
      colorClass: (stage: PipelineStage) => {
        const pre = ['IDLE', 'TRAINING', 'MLFLOW_REGISTER', 'DOCKER_BUILD'];
        if (stage === 'CICD_TEST') return 'bg-[#C9B081] border-[#C9B081] text-[#080808] shadow-[0_0_15px_rgba(201,176,129,0.4)] animate-pulse';
        if (!pre.includes(stage) && stage !== 'IDLE') return 'bg-[#1a1a1a] border-[#C9B081]/40 text-[#C9B081]';
        return 'bg-[#080808] border-white/5 text-white/30';
      }
    },
    {
      id: 'FASTAPI_DEPLOY' as PipelineStage,
      label: '4. FastAPI Live',
      icon: <Server className="w-5 h-5" />,
      desc: 'Kubernetes/Cloud Run REST',
      colorClass: (stage: PipelineStage) => {
        if (stage === 'FASTAPI_DEPLOY') return 'bg-[#C9B081] border-[#C9B081] text-[#080808] shadow-[0_0_15px_rgba(201,176,129,0.4)] animate-pulse';
        if (stage === 'ONLINE') return 'bg-[#1a1a1a] border-[#C9B081] text-[#C9B081]';
        return 'bg-[#080808] border-white/5 text-white/30';
      }
    }
  ];

  return (
    <div className="bg-[#121212] border border-white/10 rounded p-6 shadow-md relative overflow-hidden">
      {/* Visual background grid texture */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff03_1px,transparent_1px),linear-gradient(to_bottom,#ffffff03_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-40" />

      <div className="relative z-10">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h3 className="text-sm font-semibold text-white tracking-tight flex items-center gap-2">
              <Radio size={16} className={`sophisticated-accent-text ${currentStage === 'ONLINE' ? 'animate-ping' : ''}`} />
              Real-Time End-to-End ML Pipeline Architecture
            </h3>
            <p className="text-xs text-white/50 mt-0.5">Interactive live operational roadmap of the active deployment container environment</p>
          </div>
          
          {/* Status Badge */}
          <div className="flex items-center gap-2">
            {rollbackActive && (
              <span className="flex items-center gap-1.5 bg-rose-950/40 border border-rose-950 text-rose-400 text-xs font-semibold px-3 py-1 rounded shadow-md animate-pulse">
                <RotateCcw size={12} className="animate-spin" />
                Triggered Auto-Rollback
              </span>
            )}
            {isDriftDetected && !rollbackActive && (
              <span className="flex items-center gap-1.5 bg-amber-950/40 border border-amber-950/85 text-amber-400 text-xs font-semibold px-3 py-1 rounded shadow-md animate-bounce">
                <AlertTriangle size={12} />
                Drift Alarm Trigger
              </span>
            )}
            {!isDriftDetected && !rollbackActive && currentStage === 'ONLINE' && (
              <span className="flex items-center gap-1.5 bg-[#121212] border border-[#C9B081]/80 text-[#C9B081] text-xs font-semibold px-3 py-1 rounded shadow-sm">
                <CheckCircle size={12} />
                Stage: Production Active
              </span>
            )}
          </div>
        </div>

        {/* Visual Blocks Link Flow */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 relative pt-2">
          {steps.map((step, idx) => {
            const isHighlight = currentStage === step.id;
            return (
              <React.Fragment key={step.id}>
                <div 
                  className={`relative flex flex-col p-4 rounded border transition-all duration-300 bg-[#080808]/60 ${
                    isHighlight 
                      ? 'border-[#C9B081] scale-102 ring-1 ring-[#C9B081]/30 bg-[#121212]' 
                      : 'border-white/10'
                  }`}
                >
                  {/* Step status connection glow */}
                  <div className="flex items-center gap-3 mb-2">
                    <div className={`p-2 rounded border transition-colors duration-500 ${step.colorClass(currentStage)}`}>
                      {step.icon}
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-white/90">{step.label}</h4>
                      <p className="text-[10px] text-white/40 line-clamp-1">{step.desc}</p>
                    </div>
                  </div>

                  {/* Operational status tags on the block */}
                  <div className="mt-2.5 pt-2 border-t border-white/5 flex justify-between items-center text-[10px]">
                    <span className="text-white/30 select-none">Status:</span>
                    <span className={`font-semibold ${
                      currentStage === step.id 
                        ? 'text-[#C9B081] animate-pulse' 
                        : (currentStage === 'ONLINE' || idx < steps.findIndex(s => s.id === currentStage)) 
                          ? 'text-[#C9B081]' 
                          : 'text-white/20'
                    }`}>
                      {currentStage === step.id 
                        ? 'ACTIVE' 
                        : (currentStage === 'ONLINE' || idx < steps.findIndex(s => s.id === currentStage)) 
                          ? 'COMPLETED' 
                          : 'STANDBY'
                      }
                    </span>
                  </div>

                  {/* Flow pipeline labels */}
                  {step.id === 'TRAINING' && activeModel && (
                    <div className="mt-2 text-[9px] text-white/50 font-mono bg-[#121212]/60 p-1 rounded border border-white/5">
                      MLflow Registry: <span className="sophisticated-accent-text font-semibold">v{activeModel.version}</span> (F1: {(activeModel.accuracy * 100).toFixed(1)}%)
                    </div>
                  )}

                  {step.id === 'DOCKER_BUILD' && (
                    <div className="mt-2 text-[9px] text-white/50 font-mono bg-[#121212]/60 p-1 rounded border border-white/5 justify-between flex">
                      <span>Base: python:3.10-slim</span>
                      <span className="sophisticated-accent-text font-semibold">85.4MB</span>
                    </div>
                  )}

                  {step.id === 'CICD_TEST' && (
                    <div className="mt-2 text-[9px] text-white/50 font-mono bg-[#121212]/60 p-1 rounded border border-white/5 flex justify-between">
                      <span>Pytest coverage</span>
                      <span className="sophisticated-accent-text font-semibold">96.8%</span>
                    </div>
                  )}

                  {step.id === 'FASTAPI_DEPLOY' && activeModel && (
                    <div className="mt-2 text-[9px] text-white/50 font-mono bg-[#121212]/60 p-1 rounded border border-white/5 flex justify-between items-center">
                      <span className="flex items-center gap-1 text-[9px]">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse inline-block" />
                        PORT: 3000
                      </span>
                      <span className="sophisticated-accent-text font-semibold">API Live</span>
                    </div>
                  )}
                </div>

                {/* Connecting arrow with moving neon dot */}
                {idx < steps.length - 1 && (
                  <div className="hidden md:flex items-center justify-center absolute z-20 pointer-events-none" style={{ left: `${(idx + 1) * 25 - 2}%`, width: '4%', top: '48%' }}>
                    <div className="relative w-full flex items-center justify-center">
                      <ArrowRight className={`text-white/20 w-3 h-3 ${idx < steps.findIndex(s => s.id === currentStage) ? 'text-[#C9B081]/60' : ''}`} />
                      {idx === steps.findIndex(s => s.id === currentStage) - 1 && (
                        <div className="absolute w-2 h-2 rounded-full bg-[#C9B081] shadow-[0_0_8px_#C9B081] animate-[ping_1.5s_infinite]" />
                      )}
                    </div>
                  </div>
                )}
              </React.Fragment>
            );
          })}
        </div>

        {/* Dynamic Rollback Closed-Loop Overlay Line */}
        {rollbackActive && (
          <div className="mt-4 p-3.5 bg-rose-950/20 border-dashed border border-rose-955 rounded flex items-center gap-3 text-xs animate-pulse">
            <RotateCcw className="text-rose-450 animate-spin flex-shrink-0" size={16} />
            <div className="flex-1">
              <span className="font-bold text-rose-300">AUTOMATIC ROLLBACK ENGAGED: </span>
              <span className="text-white/80">
                Data Drift Level (PSI score) exceeded safe limits of 0.20 for consecutive sampling windows. Re-routing production serving to stable previous container image 
                <span className="sophisticated-accent-text font-bold ml-1">v{previousModel?.version ?? 1}</span> (metrics intact, drift: low).
              </span>
            </div>
            <div className="text-[10px] bg-rose-950/25 text-rose-450 font-semibold px-2 py-0.5 rounded border border-rose-955">
              Trigger Event
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
