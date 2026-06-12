import React, { useEffect, useRef, useState } from 'react';
import { Terminal, Shield, Trash2, ArrowDown } from 'lucide-react';
import type { TerminalLog } from '../types';

interface TerminalLogsProps {
  logs: TerminalLog[];
  onClear: () => void;
}

export default function TerminalLogs({ logs, onClear }: TerminalLogsProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [filter, setFilter] = useState<string>('ALL');
  const [autoScroll, setAutoScroll] = useState(true);

  useEffect(() => {
    if (autoScroll && containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, [logs, autoScroll]);

  const filteredLogs = logs.filter(log => filter === 'ALL' || log.source === filter);

  // Helper colors based on log properties
  const getSourceBadge = (source: string) => {
    switch (source) {
      case 'MLFLOW':
        return 'text-emerald-400 bg-emerald-950/40 border-emerald-800/40';
      case 'DOCKER':
        return 'text-sky-400 bg-sky-950/40 border-sky-800/40';
      case 'CICD':
        return 'text-violet-400 bg-violet-950/40 border-violet-800/40';
      case 'FASTAPI':
        return 'text-amber-400 bg-amber-950/40 border-amber-800/40';
      case 'DRIFT':
        return 'text-rose-400 bg-rose-950/40 border-rose-800/40';
      default:
        return 'text-slate-400 bg-slate-800/40 border-slate-700/40';
    }
  };

  const getLogColor = (type: string) => {
    switch (type) {
      case 'success':
        return 'text-emerald-400';
      case 'error':
        return 'text-rose-400 font-semibold';
      case 'warn':
        return 'text-amber-400';
      case 'command':
        return 'text-sky-300 font-mono';
      default:
        return 'text-slate-300';
    }
  };

  return (
    <div id="terminal-logs-card" className="bg-[#121212] border border-white/10 rounded overflow-hidden flex flex-col h-[320px] font-mono shadow-md">
      {/* Terminal Title Bar */}
      <div className="bg-[#121212] border-b border-white/10 px-4 py-2.5 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="flex gap-1.5">
            <span className="w-2 h-2 rounded-full bg-rose-650/80 inline-block"></span>
            <span className="w-2 h-2 rounded-full bg-[#C9B081]/60 inline-block"></span>
            <span className="w-2 h-2 rounded-full bg-white/20 inline-block"></span>
          </div>
          <span className="text-white/40 text-xs font-semibold ml-2 flex items-center gap-1.5">
            <Terminal size={14} className="sophisticated-accent-text" />
            deployment-pipeline.sh
          </span>
        </div>
        
        {/* Terminal Controls */}
        <div className="flex items-center gap-2 text-xs">
          <select 
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="bg-[#080808] text-white/70 border border-white/10 rounded px-2.5 py-1 outline-none hover:bg-white/5 transition cursor-pointer"
          >
            <option value="ALL">All Units</option>
            <option value="MLFLOW">MLflow</option>
            <option value="DOCKER">Docker</option>
            <option value="CICD">CI/CD Engine</option>
            <option value="FASTAPI">FastAPI Service</option>
            <option value="DRIFT">Drift Monitor</option>
          </select>

          <button 
            onClick={onClear}
            title="Clear Logs"
            className="p-1 px-1.5 text-white/50 hover:text-white hover:bg-white/5 rounded transition"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      {/* Log Console Body */}
      <div 
        ref={containerRef}
        className="flex-1 p-4 bg-[#080808]/90 overflow-y-auto space-y-1.5 text-xs select-text scrollbar-thin scrollbar-thumb-white/10"
      >
        {filteredLogs.length === 0 ? (
          <div className="text-white/30 italic flex items-center justify-center h-full">
            No pipeline logs available to show for selector "{filter}"
          </div>
        ) : (
          filteredLogs.map((log) => (
            <div key={log.id} className="flex items-start gap-2 hover:bg-white/5 py-0.5 px-1 rounded transition group">
              {/* Timestamp */}
              <span className="text-white/30 select-none group-hover:text-white/50 whitespace-nowrap">
                [{log.timestamp}]
              </span>
              
              {/* Source Badge */}
              <span className={`text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 border rounded select-none ${getSourceBadge(log.source)}`}>
                {log.source}
              </span>

              {/* Message text */}
              <span className={`flex-1 leading-relaxed ${getLogColor(log.type)}`}>
                {log.type === 'command' && <span className="text-white/30 mr-1">$</span>}
                {log.message}
              </span>
            </div>
          ))
        )}
      </div>

      {/* Footer / Auto Scroll Lock alert */}
      <div className="bg-[#121212] px-4 py-2 border-t border-white/10 flex items-center justify-between text-[11px] text-white/40">
        <div className="flex items-center gap-2">
          <Shield size={12} className="sophisticated-accent-text" />
          <span>Real-time logger active</span>
        </div>
        <button
          onClick={() => setAutoScroll(!autoScroll)}
          className={`flex items-center gap-1 hover:text-white transition ${autoScroll ? 'text-[#C9B081] font-semibold' : 'text-white/40'}`}
        >
          <ArrowDown size={12} className={autoScroll ? 'animate-bounce' : ''} />
          {autoScroll ? 'Auto-scroll On' : 'Auto-scroll Off'}
        </button>
      </div>
    </div>
  );
}
