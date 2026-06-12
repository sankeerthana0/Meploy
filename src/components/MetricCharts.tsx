import React, { useState } from 'react';
import { 
  Activity, 
  Clock, 
  Sliders, 
  Compass, 
  TrendingUp, 
  AlertCircle,
  HelpCircle
} from 'lucide-react';
import type { MetricDataPoint } from '../types';

interface MetricChartsProps {
  metrics: MetricDataPoint[];
  psiThreshold: number;
  latencyThreshold: number;
  isDriftDetected: boolean;
}

export default function MetricCharts({
  metrics,
  psiThreshold = 0.20,
  latencyThreshold = 25,
  isDriftDetected
}: MetricChartsProps) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  // SVG dimensions
  const width = 320;
  const height = 110;
  const padding = 15;

  // Render helper to map data values to SVG pixels
  const getCoordinates = (
    values: number[],
    minVal: number,
    maxVal: number
  ): { x: number; y: number }[] => {
    if (values.length === 0) return [];
    
    // Spread points evenly across width
    const stepX = (width - padding * 2) / Math.max(1, values.length - 1);
    const range = maxVal - minVal || 1;

    return values.map((val, idx) => {
      const x = padding + idx * stepX;
      // Invert Y because SVG coordinates start from top
      const valRatio = (val - minVal) / range;
      const y = height - padding - valRatio * (height - padding * 2);
      return { x, y };
    });
  };

  const drawPath = (coords: { x: number; y: number }[]) => {
    if (coords.length === 0) return '';
    return coords.reduce((acc, coord, idx) => {
      return idx === 0 ? `M ${coord.x} ${coord.y}` : `${acc} L ${coord.x} ${coord.y}`;
    }, '');
  };

  const drawAreaPath = (coords: { x: number; y: number }[]) => {
    if (coords.length === 0) return '';
    const linePath = drawPath(coords);
    const firstX = coords[0].x;
    const lastX = coords[coords.length - 1].x;
    const bottomY = height - padding;
    return `${linePath} L ${lastX} ${bottomY} L ${firstX} ${bottomY} Z`;
  };

  // Extract variables
  const latencies = metrics.map(m => m.latency);
  const psis = metrics.map(m => m.psi);
  const throughputs = metrics.map(m => m.throughput);
  const accuracies = metrics.map(m => m.accuracy * 100); // percentage

  // Extents (with fallback margins)
  const maxPsi = Math.max(0.4, ...psis, psiThreshold + 0.1);
  const maxLat = Math.max(35, ...latencies, latencyThreshold + 5);
  const maxThr = Math.max(40, ...throughputs, 30);
  const maxAcc = 100;
  const minAcc = Math.min(50, ...accuracies, 70);

  // Math coordinates
  const psiCoords = getCoordinates(psis, 0, maxPsi);
  const latCoords = getCoordinates(latencies, 0, maxLat);
  const thrCoords = getCoordinates(throughputs, 0, maxThr);
  const accCoords = getCoordinates(accuracies, minAcc, maxAcc);

  // Threshold standard horizontal lines
  const getThresholdY = (thresholdVal: number, minVal: number, maxVal: number) => {
    const range = maxVal - minVal || 1;
    const ratio = (thresholdVal - minVal) / range;
    return height - padding - ratio * (height - padding * 2);
  };

  const psiThresholdY = getThresholdY(psiThreshold, 0, maxPsi);
  const latThresholdY = getThresholdY(latencyThreshold, 0, maxLat);

  // Latest metrics
  const latest = metrics[metrics.length - 1] || {
    psi: 0.05,
    latency: 12,
    throughput: 15,
    accuracy: 0.94,
    timestamp: 'N/A'
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* 1. Population Stability Index (PSI) Drift score */}
      <div className={`bg-[#121212] border rounded p-5 transition-all duration-300 relative overflow-hidden ${
        isDriftDetected 
          ? 'border-rose-900/60 shadow-[0_0_15px_rgba(239,68,68,0.1)]' 
          : 'border-white/10'
      }`}>
        <div className="flex items-center justify-between mb-2 z-10 relative">
          <span className="text-[10px] font-bold text-white/50 uppercase tracking-wider flex items-center gap-1">
            <Compass size={14} className={isDriftDetected ? 'text-rose-450 animate-spin' : 'sophisticated-accent-text'} />
            Data Drift (PSI Score)
          </span>
          <span className={`text-[10px] font-bold font-mono py-0.5 px-2 rounded ${
            latest.psi > psiThreshold ? 'bg-rose-950/40 text-rose-400' : 'bg-[#080808] text-[#C9B081]'
          }`}>
            PSI: {latest.psi.toFixed(3)}
          </span>
        </div>
        
        {/* Visual Header Stats */}
        <p className="text-3xl font-serif font-light text-white tracking-tight mb-3">
          {latest.psi.toFixed(3)}
          <span className="text-xs font-normal text-white/40 ml-1.5 font-mono">
            / limit {psiThreshold.toFixed(2)}
          </span>
        </p>

        {/* SVG Drawing */}
        <div className="relative">
          <svg className="w-full bg-[#080808]/80 rounded border border-white/5" viewBox={`0 0 ${width} ${height}`}>
            {/* Grid helper lines */}
            <line x1={padding} y1={padding} x2={width - padding} y2={padding} stroke="rgba(255,255,255,0.03)" strokeDasharray="3,3" />
            <line x1={padding} y1={height - padding} x2={width - padding} y2={height - padding} stroke="rgba(255,255,255,0.08)" />
            
            {/* Alert threshold indicator */}
            <line 
              x1={padding} 
              y1={psiThresholdY} 
              x2={width - padding} 
              y2={psiThresholdY} 
              stroke={isDriftDetected ? '#ef4444' : '#C9B081'} 
              strokeDasharray="4,4" 
              strokeWidth="1.5"
            />
            <text x={padding + 5} y={psiThresholdY - 4} fill={isDriftDetected ? '#ef4444' : '#C9B081'} className="text-[9px] font-semibold font-mono tracking-wider">
              Drift Limit ({psiThreshold})
            </text>

            {/* Glowing neon path */}
            <path 
              d={drawAreaPath(psiCoords)} 
              fill={isDriftDetected ? 'url(#psiGradError)' : 'url(#psiGradNormal)'} 
              className="transition-all duration-300"
            />
            <path 
              d={drawPath(psiCoords)} 
              fill="none" 
              stroke={isDriftDetected ? '#f43f5e' : '#C9B081'} 
              strokeWidth="2" 
              className="transition-all duration-300"
              strokeLinecap="round"
            />

            {/* Gradient templates */}
            <defs>
              <linearGradient id="psiGradNormal" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#C9B081" stopOpacity="0.15" />
                <stop offset="100%" stopColor="#C9B081" stopOpacity="0.00" />
              </linearGradient>
              <linearGradient id="psiGradError" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#f43f5e" stopOpacity="0.20" />
                <stop offset="100%" stopColor="#f43f5e" stopOpacity="0.00" />
              </linearGradient>
            </defs>
          </svg>
        </div>
        <div className="flex justify-between text-[9px] text-white/30 uppercase mt-1.5 select-none font-mono">
          <span>10 samples ago</span>
          <span className="text-white/40">Current window</span>
        </div>
      </div>

      {/* 2. Latency Monitor */}
      <div className="bg-[#121212] border border-white/10 rounded p-5 transition-all duration-300 relative overflow-hidden">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[10px] font-bold text-white/50 uppercase tracking-wider flex items-center gap-1">
            <Clock size={14} className="text-white/40" />
            Model Response Latency
          </span>
          <span className="text-[10px] font-bold font-mono py-0.5 px-2 rounded bg-[#080808] text-white/70">
            {latest.latency.toFixed(1)} ms
          </span>
        </div>

        <p className="text-3xl font-serif font-light text-white tracking-tight mb-3">
          {latest.latency.toFixed(1)}
          <span className="text-xs font-normal text-white/30 ml-1 font-mono"> ms</span>
        </p>

        {/* SVG Drawing */}
        <div className="relative">
          <svg className="w-full bg-[#080808]/80 rounded border border-white/5" viewBox={`0 0 ${width} ${height}`}>
            <line x1={padding} y1={padding} x2={width - padding} y2={padding} stroke="rgba(255,255,255,0.03)" strokeDasharray="3,3" />
            <line x1={padding} y1={height - padding} x2={width - padding} y2={height - padding} stroke="rgba(255,255,255,0.08)" />
            
            {/* Warning limit */}
            <line x1={padding} y1={latThresholdY} x2={width - padding} y2={latThresholdY} stroke="#A89F91" strokeDasharray="3,3" strokeWidth="1" />
            <text x={padding + 5} y={latThresholdY - 4} fill="#A89F91" className="text-[9px] font-mono tracking-wider">
              Target ({latencyThreshold}ms)
            </text>

            <path d={drawAreaPath(latCoords)} fill="url(#latGrad)" />
            <path d={drawPath(latCoords)} fill="none" stroke="#A89F91" strokeWidth="2" strokeLinecap="round" />

            <defs>
              <linearGradient id="latGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#A89F91" stopOpacity="0.15" />
                <stop offset="100%" stopColor="#A89F91" stopOpacity="0.00" />
              </linearGradient>
            </defs>
          </svg>
        </div>
        <div className="flex justify-between text-[9px] text-white/30 uppercase mt-1.5 select-none font-mono">
          <span>Historical avg</span>
          <span className="text-white/40">P95: {(latest.latency * 1.25).toFixed(1)}ms</span>
        </div>
      </div>

      {/* 3. Real-Time throughput Traffic */}
      <div className="bg-[#121212] border border-white/10 rounded p-5 transition-all duration-300 relative overflow-hidden">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[10px] font-bold text-white/50 uppercase tracking-wider flex items-center gap-1">
            <Activity size={14} className="text-white/40" />
            API Traffic Throughput
          </span>
          <span className="text-[10px] font-bold font-mono py-0.5 px-2 rounded bg-[#080808] text-[#C9B081]">
            {latest.throughput} req/s
          </span>
        </div>

        <p className="text-3xl font-serif font-light text-white tracking-tight mb-3">
          {latest.throughput}
          <span className="text-xs font-normal text-white/30 ml-1 font-mono"> req/s</span>
        </p>

        {/* SVG Drawing */}
        <div className="relative">
          <svg className="w-full bg-[#080808]/80 rounded border border-white/5" viewBox={`0 0 ${width} ${height}`}>
            <line x1={padding} y1={padding} x2={width - padding} y2={padding} stroke="rgba(255,255,255,0.03)" strokeDasharray="3,3" />
            <line x1={padding} y1={height - padding} x2={width - padding} y2={height - padding} stroke="rgba(255,255,255,0.08)" />

            <path d={drawAreaPath(thrCoords)} fill="url(#thrGrad)" />
            <path d={drawPath(thrCoords)} fill="none" stroke="#C9B081" strokeWidth="2" strokeLinecap="round" />

            <defs>
              <linearGradient id="thrGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#C9B081" stopOpacity="0.12" />
                <stop offset="100%" stopColor="#C9B081" stopOpacity="0.0" />
              </linearGradient>
            </defs>
          </svg>
        </div>
        <div className="flex justify-between text-[9px] text-white/30 uppercase mt-1.5 select-none font-mono">
          <span>Active workers: 4</span>
          <span className="text-white/40">Total: {metrics.reduce((a, b) => a + b.throughput, 0) * 2}</span>
        </div>
      </div>

      {/* 4. Model Accuracy Performance */}
      <div className={`bg-[#121212] border rounded p-5 transition-all duration-300 relative overflow-hidden ${
        latest.accuracy < 0.85 
          ? 'border-amber-900/60 shadow-[0_0_15px_rgba(245,158,11,0.05)]' 
          : 'border-white/10'
      }`}>
        <div className="flex items-center justify-between mb-2">
          <span className="text-[10px] font-bold text-white/50 uppercase tracking-wider flex items-center gap-1">
            <TrendingUp size={14} className="text-white/40" />
            Real-Time Model F1-Score
          </span>
          <span className={`text-[10px] font-bold font-mono py-0.5 px-2 rounded ${
            latest.accuracy < 0.85 ? 'bg-amber-950/40 text-amber-500' : 'bg-[#080808] text-white/70'
          }`}>
            {(latest.accuracy * 100).toFixed(1)}%
          </span>
        </div>

        <p className="text-3xl font-serif font-light text-white tracking-tight mb-3">
          {(latest.accuracy * 100).toFixed(1)}%
          <span className="text-xs font-normal text-white/30 ml-1.5 font-mono">
            accuracy
          </span>
        </p>

        {/* SVG Drawing */}
        <div className="relative">
          <svg className="w-full bg-[#080808]/80 rounded border border-white/5" viewBox={`0 0 ${width} ${height}`}>
            <line x1={padding} y1={padding} x2={width - padding} y2={padding} stroke="rgba(255,255,255,0.03)" strokeDasharray="3,3" />
            <line x1={padding} y1={height - padding} x2={width - padding} y2={height - padding} stroke="rgba(255,255,255,0.08)" />

            <path d={drawAreaPath(accCoords)} fill="url(#accGrad)" />
            <path d={drawPath(accCoords)} fill="none" stroke="#E6D3B3" strokeWidth="2" strokeLinecap="round" />

            <defs>
              <linearGradient id="accGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#E6D3B3" stopOpacity="0.15" />
                <stop offset="100%" stopColor="#E6D3B3" stopOpacity="0.00" />
              </linearGradient>
            </defs>
          </svg>
        </div>
        <div className="flex justify-between text-[9px] text-white/30 uppercase mt-1.5 select-none font-mono">
          <span>Target min: 85.0%</span>
          <span className={latest.accuracy < 0.85 ? 'text-amber-500 font-semibold' : 'text-white/40'}>
            {latest.accuracy < 0.85 ? '⚠️ Quality Degraded' : '✅ Optimal Health'}
          </span>
        </div>
      </div>
    </div>
  );
}
