import React, { useEffect, useRef, useState } from 'react';
import { Terminal, Trash2, ArrowDown } from 'lucide-react';

export default function LogPanel({ logs, onClearLogs }) {
  const terminalEndRef = useRef(null);
  const [autoScroll, setAutoScroll] = useState(true);

  const scrollToBottom = () => {
    if (autoScroll && terminalEndRef.current) {
      terminalEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [logs, autoScroll]);

  // Format log lines with color highlights
  const formatLogMessage = (msg) => {
    if (msg.includes('[Success]')) {
      const parts = msg.split('[Success]');
      return (
        <span>
          {parts[0]}
          <span className="text-emerald-400 font-bold">[Success]</span>
          {parts[1]}
        </span>
      );
    }
    
    if (msg.includes('[Error]')) {
      const parts = msg.split('[Error]');
      return (
        <span>
          {parts[0]}
          <span className="text-rose-400 font-bold">[Error]</span>
          {parts[1]}
        </span>
      );
    }

    if (msg.includes('[Warning]')) {
      const parts = msg.split('[Warning]');
      return (
        <span>
          {parts[0]}
          <span className="text-amber-400 font-bold">[Warning]</span>
          {parts[1]}
        </span>
      );
    }

    if (msg.includes('[Demo Mode]')) {
      const parts = msg.split('[Demo Mode]');
      return (
        <span>
          {parts[0]}
          <span className="text-purple-400 font-medium">[Demo Mode]</span>
          {parts[1]}
        </span>
      );
    }

    return <span>{msg}</span>;
  };

  return (
    <div className="rounded-xl glass-panel border border-slate-800/80 overflow-hidden flex flex-col h-60">
      
      {/* Title Bar */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800 bg-slate-900/40">
        <div className="flex items-center gap-2">
          <Terminal className="w-4 h-4 text-indigo-400" />
          <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">Live Scraping Console</span>
          {logs.length > 0 && (
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span>
            </span>
          )}
        </div>
        
        <div className="flex items-center gap-3">
          {/* Auto scroll toggle */}
          <button 
            onClick={() => setAutoScroll(!autoScroll)}
            className={`p-1 rounded text-xs transition flex items-center gap-1 ${autoScroll ? 'text-indigo-400 hover:text-indigo-300' : 'text-slate-500 hover:text-slate-400'}`}
            title="Toggle Auto-Scroll"
          >
            <ArrowDown className={`w-3.5 h-3.5 ${autoScroll ? 'animate-bounce' : ''}`} />
            Auto-Scroll
          </button>
          
          {logs.length > 0 && (
            <button
              onClick={onClearLogs}
              className="p-1 text-slate-500 hover:text-rose-400 hover:bg-slate-800 rounded transition"
              title="Clear Logs"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Terminal logs list */}
      <div className="p-4 bg-slate-950/80 font-mono text-[11px] leading-relaxed overflow-y-auto flex-1 custom-scrollbar text-slate-300">
        {logs.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-slate-500 space-y-1.5 select-none">
            <p>&gt;_ Waiting for lead generation to start...</p>
            <p className="text-[10px] text-slate-600">Logs from the scraper will stream here in real time.</p>
          </div>
        ) : (
          <div className="space-y-1">
            {logs.map((log, index) => (
              <div key={index} className="flex items-start gap-2 hover:bg-slate-900/30 py-0.5 rounded transition">
                <span className="text-slate-500 flex-shrink-0">[{log.timestamp}]</span>
                <span className="text-slate-400 font-bold flex-shrink-0">&gt;</span>
                <span className="break-all whitespace-pre-wrap">{formatLogMessage(log.message)}</span>
              </div>
            ))}
            <div ref={terminalEndRef} />
          </div>
        )}
      </div>

    </div>
  );
}
