import React, { useState } from 'react';
import { 
  GitCommit, 
  Settings, 
  ListFilter, 
  Plus, 
  ExternalLink, 
  Activity, 
  Cpu, 
  Sliders, 
  Play, 
  Database,
  ArrowRight,
  TrendingUp,
  Tag
} from 'lucide-react';
import type { ModelMetadata } from '../types';

interface MlflowRegistryProps {
  modelHistory: ModelMetadata[];
  activeModel: ModelMetadata | null;
  onTrainNewModel: (hyperparameters: {
    modelType: string;
    learningRate: number;
    epochs: number;
    batchSize: number;
    optimizer: string;
  }) => void;
  isTraining: boolean;
}

export default function MlflowRegistry({
  modelHistory,
  activeModel,
  onTrainNewModel,
  isTraining
}: MlflowRegistryProps) {
  const [modelType, setModelType] = useState('XGBoost Classifier');
  const [learningRate, setLearningRate] = useState(0.05);
  const [epochs, setEpochs] = useState(50);
  const [batchSize, setBatchSize] = useState(64);
  const [optimizer, setOptimizer] = useState('Adam');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isTraining) return;
    onTrainNewModel({
      modelType,
      learningRate,
      epochs,
      batchSize,
      optimizer
    });
  };

  const getStatusStyle = (status: ModelMetadata['status']) => {
    switch (status) {
      case 'production':
        return 'bg-[#C9B081]/15 border-[#C9B081]/50 text-[#C9B081]';
      case 'staging':
        return 'bg-amber-950/30 border-amber-900/55 text-amber-300';
      case 'rolled_back':
        return 'bg-rose-950/20 border-rose-900/40 text-rose-450';
      case 'archived':
        return 'bg-white/5 border-white/10 text-white/40';
      default:
        return 'bg-white/5 border-white/10 text-white/50';
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* 1. ML Training Panel (Client inputting hyperparameters) */}
      <div className="lg:col-span-1 bg-[#121212] border border-white/10 rounded p-6 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-4">
            <span className="text-[10px] font-bold uppercase tracking-wider text-white/50 flex items-center gap-1.5">
              <Cpu size={14} className="sophisticated-accent-text" />
              MLflow Run Generator
            </span>
            <span className="text-[10px] text-[#C9B081] bg-[#C9B081]/10 border border-[#C9B081]/20 px-2 py-0.5 rounded font-mono font-bold select-none">
              Client Active
            </span>
          </div>

          <h3 className="text-base font-serif font-light text-white mb-1">
            Train & Version ML Model
          </h3>
          <p className="text-xs text-white/50 mb-5 leading-relaxed font-sans">
            Tune parameters. Submitting launches a simulated continuous integration deployment loop: training metrics logging, containerization, and hot-swapping.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-[11px] font-semibold text-white/60 mb-1.5 uppercase tracking-wider">Model Architecture</label>
              <select 
                value={modelType}
                onChange={(e) => setModelType(e.target.value)}
                disabled={isTraining}
                className="w-full bg-[#080808] text-white/80 border border-white/10 rounded px-2.5 py-2 text-xs outline-none focus:border-[#C9B081] cursor-pointer disabled:opacity-50"
              >
                <option value="XGBoost Classifier">XGBoost Classifier</option>
                <option value="LightGBM Classifier">LightGBM Classifier</option>
                <option value="Random Forest Ensemble">Random Forest Ensemble</option>
                <option value="Neural Net MLP">Neural Net MLP (PyTorch)</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-white/60 mb-1.5 uppercase tracking-wider">Learning Rate</label>
                <input 
                  type="number"
                  step="0.01"
                  min="0.01"
                  max="0.5"
                  value={learningRate}
                  onChange={(e) => setLearningRate(Number(e.target.value))}
                  disabled={isTraining}
                  className="w-full bg-[#080808] text-white border border-white/10 rounded px-2.5 py-2 text-xs outline-none focus:border-[#C9B081] font-mono"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-white/60 mb-1.5 uppercase tracking-wider">Optimizer</label>
                <select 
                  value={optimizer}
                  onChange={(e) => setOptimizer(e.target.value)}
                  disabled={isTraining}
                  className="w-full bg-[#080808] text-white/80 border border-white/10 rounded px-2.5 py-2 text-xs outline-none focus:border-[#C9B081] cursor-pointer disabled:opacity-50"
                >
                  <option value="Adam">Adam</option>
                  <option value="SGD">SGD</option>
                  <option value="RMSprop">RMSprop</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-white/60 mb-1.5 uppercase tracking-wider font-sans">Epochs / Trees</label>
                <input 
                  type="number"
                  min="10"
                  max="500"
                  value={epochs}
                  onChange={(e) => setEpochs(Number(e.target.value))}
                  disabled={isTraining}
                  className="w-full bg-[#080808] text-white border border-white/10 rounded px-2.5 py-2 text-xs outline-none focus:border-[#C9B081] font-mono"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-white/60 mb-1.5 uppercase tracking-wider">Batch Size</label>
                <select 
                  value={batchSize}
                  onChange={(e) => setBatchSize(Number(e.target.value))}
                  disabled={isTraining}
                  className="w-full bg-[#080808] text-white/80 border border-white/10 rounded px-2.5 py-2 text-xs outline-none focus:border-[#C9B081] cursor-pointer disabled:opacity-50"
                >
                  <option value={32}>32</option>
                  <option value={64}>64</option>
                  <option value={128}>128</option>
                  <option value={256}>256</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={isTraining}
              className="w-full mt-4 bg-[#C9B081] hover:bg-[#D4AF37] disabled:bg-white/5 disabled:text-white/30 text-[#080808] font-bold px-4 py-2.5 rounded text-xs flex items-center justify-center gap-1.5 transition active:scale-98 cursor-pointer shadow-md"
            >
              {isTraining ? (
                <>
                  <span className="w-3.5 h-3.5 border-2 border-[#080808] border-t-transparent rounded-full animate-spin inline-block" />
                  Compiling Pipeline...
                </>
              ) : (
                <>
                  <Play size={13} fill="currentColor" />
                  Train Model on MLflow
                </>
              )}
            </button>
          </form>
        </div>

        {/* Informational specs tag matching bullet points */}
        <div className="border-t border-white/10 pt-4 mt-5 text-[10px] text-white/40 flex gap-2">
          <Settings size={28} className="text-[#C9B081]/60 flex-shrink-0" />
          <p className="leading-tight">
            Models automatically save artifact binaries to standard cloud object buckets with unique ID hashing keys.
          </p>
        </div>
      </div>

      {/* 2 & 3. Model Registry Run History Table (Showing state transitions) */}
      <div className="lg:col-span-2 bg-[#121212] border border-white/10 rounded p-6 flex flex-col justify-between">
        <div className="flex-1">
          <div className="flex items-center justify-between mb-4">
            <span className="text-[10px] font-bold uppercase tracking-wider text-white/50 flex items-center gap-1.5">
              <Database size={14} className="text-white/40" />
              MLflow Registry Models List
            </span>
            <span className="text-[10px] select-none text-white/45 flex items-center gap-1 font-mono uppercase tracking-wider">
              <GitCommit size={14} className="sophisticated-accent-text" />
              loan_default_classifier
            </span>
          </div>

          <div className="overflow-x-auto scrollbar-thin">
            <table className="w-full text-left border-collapse min-w-[500px]">
              <thead>
                <tr className="border-b border-white/10 text-[10px] font-bold text-white/40 uppercase select-none tracking-widest pb-3">
                  <th className="pb-3 pr-2">Version</th>
                  <th className="pb-3 pr-2">Params Tuned</th>
                  <th className="pb-3 pr-2">Validation Metrics</th>
                  <th className="pb-3 pr-2">Registry Stage</th>
                  <th className="pb-3 text-right font-semibold">Logged run ID</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-xs">
                {modelHistory.map((model) => (
                  <tr key={model.version} className={`hover:bg-white/5 group transition ${model.status === 'production' ? 'bg-[#C9B081]/5' : ''}`}>
                    <td className="py-3 pr-2 font-bold font-mono">
                      <span className="flex items-center gap-1.5 font-mono">
                        <Tag size={12} className={model.status === 'production' ? 'text-[#C9B081] font-bold' : 'text-white/30'} />
                        v{model.version}
                      </span>
                    </td>
                    <td className="py-3 pr-2 text-white/70">
                      <span className="font-mono text-[10px] leading-relaxed block text-white/90">
                        {model.hyperparameters.modelType.split(' ')[0]} (lr={model.hyperparameters.learningRate})
                      </span>
                      <span className="text-[9px] text-white/40 block font-mono">
                        epochs: {model.hyperparameters.epochs}, batch: {model.hyperparameters.batchSize}
                      </span>
                    </td>
                    <td className="py-3 pr-2 font-semibold">
                      <span className="flex items-center gap-2 font-mono text-[11px] text-white/90">
                        <TrendingUp size={12} className="text-stone-400" />
                        F1: {(model.accuracy * 100).toFixed(1)}%
                      </span>
                      <span className="text-[9px] text-white/40 font-mono block">
                        Latency: {model.latency}ms
                      </span>
                    </td>
                    <td className="py-3 pr-2">
                      <span className={`inline-flex items-center border text-[9px] font-bold tracking-widest uppercase px-2.5 py-0.5 rounded ${getStatusStyle(model.status)}`}>
                        {model.status === 'rolled_back' ? 'ROLLED BACK' : model.status}
                      </span>
                    </td>
                    <td className="py-3 text-right text-white/30 text-[10px] font-mono select-all">
                      {model.runId}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Deployment highlights footer */}
        <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-between text-xs text-white/50 bg-[#080808]/85 p-3 rounded.5 border border-white/5">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 bg-[#C9B081] rounded-full animate-pulse shadow-[0_0_8px_#C9B081]" />
            <span className="text-white/60">Current active image version running:</span>
          </div>
          <div className="flex items-center gap-1 font-mono text-[11px] text-[#C9B081] bg-[#C9B081]/15 border border-[#C9B081]/30 px-3 py-0.5 rounded">
            gcr.io/ml-prod:v{activeModel ? activeModel.version : '1'} (F1: {activeModel ? (activeModel.accuracy * 100).toFixed(1) : '91.8'}%)
          </div>
        </div>
      </div>
    </div>
  );
}
