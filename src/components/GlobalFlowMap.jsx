import React, { useEffect, useState } from 'react';
import { useFlywheel } from '../context/FlywheelContext';
import { Globe, RefreshCw, Send, ArrowRight, Activity } from 'lucide-react';

export default function GlobalFlowMap() {
  const { txModal } = useFlywheel();
  const [activeCorridor, setActiveCorridor] = useState(0);
  const [pulseNode, setPulseNode] = useState(null);

  const corridors = [
    { from: 'New York (USD)', to: 'São Paulo (BRL)', volume: 'R$2,450,000 BRL', latency: '240ms', fee: '< 0.001 KII' },
    { from: 'New York (USD)', to: 'Bogotá (COP)', volume: '$840,000,000 COP', latency: '260ms', fee: '< 0.001 KII' },
    { from: 'New York (USD)', to: 'Mexico City (MXN)', volume: '$5,820,000 MXN', latency: '210ms', fee: '< 0.001 KII' },
    { from: 'London (GBP)', to: 'Bogotá (COP)', volume: '£220,000 GBP', latency: '310ms', fee: '< 0.001 KII' },
  ];

  // Rotate active corridor automatically
  useEffect(() => {
    const timer = setInterval(() => {
      setActiveCorridor((prev) => (prev + 1) % corridors.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  // Listen to transaction modal success state to trigger real-time liquidity pulses!
  useEffect(() => {
    if (txModal && txModal.isOpen && txModal.status === 'success') {
      let targetNode = 'bogota';
      const details = txModal.details;

      if (details) {
        const toT = details.toToken;
        if (toT === 'KBRL') targetNode = 'saoPaulo';
        else if (toT === 'KCOP') targetNode = 'bogota';
        else if (toT === 'KMXN') targetNode = 'mexicoCity';
        else if (txModal.type === 'payment') targetNode = 'bogota';
      }

      setPulseNode(targetNode);
      const clearTimer = setTimeout(() => {
        setPulseNode(null);
      }, 4500); // Allow multiple loops of the ripple
      return () => clearTimeout(clearTimer);
    }
  }, [txModal.status, txModal.isOpen]);

  // Map coordinates (SVG scale: 500 x 250)
  const nodes = {
    newYork: { x: 100, y: 70, name: 'New York', emerging: false, symbol: 'USD' },
    london: { x: 300, y: 60, name: 'London', emerging: false, symbol: 'GBP' },
    frankfurt: { x: 350, y: 70, name: 'Frankfurt', emerging: false, symbol: 'EUR' },
    mexicoCity: { x: 60, y: 130, name: 'Mexico City', emerging: true, symbol: 'MXN' },
    bogota: { x: 120, y: 160, name: 'Bogotá', emerging: true, symbol: 'COP' },
    saoPaulo: { x: 180, y: 210, name: 'São Paulo', emerging: true, symbol: 'BRL' },
  };

  // Paths representing cross-border liquidity flows matching corridors
  const flowPaths = [
    { start: nodes.newYork, end: nodes.saoPaulo, color: '#10b981', corridorIdx: 0 }, // Green
    { start: nodes.newYork, end: nodes.bogota, color: '#38bdf8', corridorIdx: 1 },  // Sky blue
    { start: nodes.newYork, end: nodes.mexicoCity, color: '#f472b6', corridorIdx: 2 }, // Pink
    { start: nodes.london, end: nodes.bogota, color: '#a855f7', corridorIdx: 3 },   // Purple
    { start: nodes.frankfurt, end: nodes.saoPaulo, color: '#eab308', corridorIdx: -1 }, // Yellow
  ];

  // Draw smooth Bezier curve for flow lines
  const getCurvePath = (start, end) => {
    const dx = end.x - start.x;
    const dy = end.y - start.y;
    const cx1 = start.x + dx * 0.25;
    const cy1 = start.y + dy * 0.25 - (dx > 0 ? 25 : -25);
    const cx2 = start.x + dx * 0.75;
    const cy2 = start.y + dy * 0.75 - (dx > 0 ? 25 : -25);

    return `M ${start.x} ${start.y} C ${cx1} ${cy1}, ${cx2} ${cy2}, ${end.x} ${end.y}`;
  };

  return (
    <div className="w-full glass-panel border border-purple-500/15 rounded-3xl p-6 relative overflow-hidden flex flex-col justify-between h-full min-h-[400px]">
      {/* Background radial glow */}
      <div className="absolute inset-0 bg-radial-gradient from-purple-500/2 to-transparent pointer-events-none"></div>

      {/* Dynamic CSS animations */}
      <style>{`
        @keyframes energy-flow {
          0% { stroke-dashoffset: 40; }
          100% { stroke-dashoffset: 0; }
        }
        @keyframes ripple-grow {
          0% { r: 4; opacity: 1; stroke-width: 3px; }
          100% { r: 38; opacity: 0; stroke-width: 0.5px; }
        }
        .energy-line {
          stroke-dasharray: 4, 8;
          animation: energy-flow 2.5s linear infinite;
        }
        .energy-line-active {
          stroke-dasharray: 6, 4;
          animation: energy-flow 1.0s linear infinite;
        }
        .pulse-ripple-ring {
          animation: ripple-grow 1.5s cubic-bezier(0.1, 0.8, 0.3, 1) infinite;
        }
      `}</style>

      <div className="flex flex-col flex-1">
        {/* Header */}
        <div className="flex justify-between items-center mb-5">
          <div className="flex items-center gap-2">
            <Globe className="w-5 h-5 text-purple-400 animate-spin-slow" />
            <div>
              <h3 className="text-lg font-bold text-white tracking-wide">Liquidity Corridor Map</h3>
              <p className="text-xs text-slate-400">Latin American Cross-Border Corridors</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
            <span className="text-[10px] text-slate-400 font-mono uppercase tracking-widest hidden sm:inline-block">REAL-TIME BRIDGE</span>
          </div>
        </div>

        {/* Map Canvas Box - Now uses flex-1 to fill all empty space! */}
        <div className="relative border border-slate-900 bg-slate-950/70 rounded-2xl p-2 flex flex-1 items-center justify-center overflow-hidden min-h-[250px]">
          
          {/* Cyberpunk Grid Background */}
          <div className="absolute inset-0 bg-[linear-gradient(rgba(147,51,234,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(147,51,234,0.05)_1px,transparent_1px)] bg-[size:30px_30px] opacity-50"></div>
          
          {/* Glowing Radar Sweep */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[350px] h-[350px] rounded-full border border-purple-500/20 opacity-40">
            <div className="absolute inset-0 rounded-full border-t-2 border-purple-400/60 animate-[spin_4s_linear_infinite]"></div>
            <div className="absolute top-1/2 left-1/2 w-[175px] h-[175px] bg-gradient-to-br from-purple-500/20 to-transparent origin-top-left animate-[spin_4s_linear_infinite]"></div>
          </div>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[200px] h-[200px] rounded-full border border-blue-500/10"></div>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80px] h-[80px] rounded-full border border-cyan-500/10"></div>

          {/* Floating UI Elements */}
          <div className="absolute top-3 left-3 bg-purple-950/60 border border-purple-500/30 px-2 py-1 rounded-md text-[9px] font-mono text-purple-300 backdrop-blur-sm z-20">
             STATUS: GLOBAL ROUTING ACTIVE
          </div>
          <div className="absolute bottom-3 right-3 bg-cyan-950/60 border border-cyan-500/30 px-2 py-1 rounded-md text-[9px] font-mono text-cyan-300 backdrop-blur-sm z-20">
             LIQUIDITY NODES: 6 ONLINE
          </div>

          {/* Foreground SVG Map */}
          <svg viewBox="0 0 500 250" className="w-full h-full absolute inset-0 z-10 overflow-visible" preserveAspectRatio="xMidYMid meet">
            {/* Outline representation of Continents (Institutional Dots approximation) */}
            <g fill="rgba(147, 51, 234, 0.05)">
              {/* North America */}
              <rect x="20" y="35" width="130" height="65" rx="8" />
              {/* South America */}
              <rect x="110" y="105" width="80" height="120" rx="8" />
              {/* Europe */}
              <rect x="200" y="25" width="160" height="55" rx="8" />
              {/* Africa */}
              <rect x="210" y="85" width="90" height="95" rx="8" />
            </g>

            {/* Static Connection Grid Lines */}
            {flowPaths.map((path, idx) => (
              <path
                key={`bg-flow-${idx}`}
                d={getCurvePath(path.start, path.end)}
                fill="none"
                stroke="rgba(168, 85, 247, 0.05)"
                strokeWidth="1"
              />
            ))}

            {/* Animated Active Currency Flows */}
            {flowPaths.map((path, idx) => {
              const isCorridorActive = path.corridorIdx === activeCorridor;

              return (
                <path
                  key={`flow-path-${idx}`}
                  d={getCurvePath(path.start, path.end)}
                  fill="none"
                  stroke={isCorridorActive ? path.color : 'rgba(147, 51, 234, 0.12)'}
                  strokeWidth={isCorridorActive ? '2.5' : '1'}
                  className={isCorridorActive ? 'energy-line-active' : 'energy-line'}
                  style={{
                    filter: isCorridorActive ? `drop-shadow(0 0 5px ${path.color})` : 'none',
                    transition: 'stroke 0.4s, stroke-width 0.4s',
                  }}
                />
              );
            })}

            {/* Map Nodes (Cities) */}
            {Object.keys(nodes).map((key) => {
              const node = nodes[key];
              const isSelected = corridors[activeCorridor].from.includes(node.name) || corridors[activeCorridor].to.includes(node.name);
              const isPulsing = pulseNode === key;

              return (
                <g key={`map-node-${key}`}>
                  {/* Dynamic User-triggered Liquidity Pulse Ripple */}
                  {isPulsing && (
                    <>
                      <circle
                        cx={node.x}
                        cy={node.y}
                        r="10"
                        fill="none"
                        stroke="#06b6d4"
                        className="pulse-ripple-ring"
                      />
                      <circle
                        cx={node.x}
                        cy={node.y}
                        r="10"
                        fill="none"
                        stroke="#a855f7"
                        className="pulse-ripple-ring"
                        style={{ animationDelay: '0.5s' }}
                      />
                    </>
                  )}

                  {/* Standard Node Ping for emerging markets */}
                  {node.emerging && !isPulsing && (
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r="6"
                      fill="none"
                      stroke={node.emerging ? 'rgba(56, 189, 248, 0.35)' : 'rgba(168, 85, 247, 0.2)'}
                      strokeWidth="1"
                      className="animate-ping"
                    />
                  )}

                  {/* Node Center Dot */}
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={isSelected ? '4' : '2.5'}
                    fill={isPulsing ? '#22d3ee' : node.emerging ? '#38bdf8' : '#a855f7'}
                    className="transition-all duration-300"
                    style={{
                      filter: isPulsing ? 'drop-shadow(0 0 6px #22d3ee)' : 'none'
                    }}
                  />

                  {/* Node Labels */}
                  <text
                    x={node.x}
                    y={node.y - 7}
                    fill={isSelected ? '#ffffff' : 'rgba(148, 163, 184, 0.5)'}
                    fontSize="5px"
                    fontFamily="monospace"
                    textAnchor="middle"
                    fontWeight={isSelected ? 'bold' : 'normal'}
                    className="transition-colors duration-300 pointer-events-none select-none uppercase tracking-widest"
                  >
                    {node.name} ({node.symbol})
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* Corridor Statistics Feed Box */}
      <div className="mt-5 border-t border-slate-900 pt-4">
        <h4 className="text-xs font-mono font-bold text-cyan-400 mb-2 uppercase flex items-center gap-1.5">
          <Activity className="w-3.5 h-3.5 text-cyan-400 animate-pulse" /> Active Corridor metrics
        </h4>
        <div className="bg-slate-950/60 border border-slate-900 rounded-xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 font-mono text-[11px]">
          <div className="flex items-center gap-2">
            <span className="text-white font-bold">{corridors[activeCorridor].from}</span>
            <ArrowRight className="w-3.5 h-3.5 text-slate-500" />
            <span className="text-cyan-400 font-bold">{corridors[activeCorridor].to}</span>
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-slate-400">
            <div>
              <span className="text-slate-500">Volume:</span> <span className="text-white font-bold">{corridors[activeCorridor].volume}</span>
            </div>
            <div>
              <span className="text-slate-500">Settlement:</span> <span className="text-emerald-400 font-bold">{corridors[activeCorridor].latency}</span>
            </div>
            <div>
              <span className="text-slate-500">Gas:</span> <span className="text-purple-400 font-bold">{corridors[activeCorridor].fee}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
