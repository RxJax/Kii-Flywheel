import React from 'react';
import { useFlywheel } from '../context/FlywheelContext';
import { motion } from 'framer-motion';
import { ArrowRight, RefreshCw, ShoppingCart, Award, Lock, TrendingUp, Landmark, ShieldCheck } from 'lucide-react';

export default function FlywheelVisualizer() {
  const { activeNode, metrics } = useFlywheel();

  const nodes = [
    { name: 'FX Trade', icon: ShoppingCart, desc: 'High volume FX swaps', color: '#c084fc', shadow: 'rgba(168, 85, 247, 0.4)' },
    { name: 'Earn KII', icon: Award, desc: 'Earn transaction rebates', color: '#38bdf8', shadow: 'rgba(56, 189, 248, 0.4)' },
    { name: 'Lock veKII', icon: Lock, desc: 'Lock KII to boost power', color: '#f472b6', shadow: 'rgba(244, 114, 182, 0.4)' },
    { name: 'MM Yield', icon: TrendingUp, desc: 'Deposit LP to earn spread', color: '#22d3ee', shadow: 'rgba(34, 211, 238, 0.4)' },
    { name: 'Stable Rewards', icon: Landmark, desc: 'Real yield fee distribution', color: '#34d399', shadow: 'rgba(52, 211, 153, 0.4)' },
    { name: 'Lower Fees', icon: ShieldCheck, desc: 'High depth reduces slippage', color: '#a7f3d0', shadow: 'rgba(167, 243, 208, 0.4)' },
  ];

  // SVG dimensions
  const width = 460;
  const height = 460;
  const cx = width / 2;
  const cy = height / 2;
  const radius = 160;

  // Node coordinates generator
  const getNodeCoordinates = (index) => {
    const angle = (index * 60 - 90) * (Math.PI / 180);
    return {
      x: cx + radius * Math.cos(angle),
      y: cy + radius * Math.sin(angle),
    };
  };

  // Generate connection paths (SVG Bezier curves or simple lines)
  const getPathToNext = (index) => {
    const start = getNodeCoordinates(index);
    const end = getNodeCoordinates((index + 1) % 6);
    
    // Draw arc from start to end
    return `M ${start.x} ${start.y} A ${radius} ${radius} 0 0 1 ${end.x} ${end.y}`;
  };

  // Determine system strength description and glow level
  const getSystemStatus = () => {
    const eff = metrics.efficiency;
    if (eff < 40) return { label: 'WEAK', color: 'text-red-400', border: 'border-red-500/30 bg-red-950/20', glow: 'shadow-red-500/10' };
    if (eff < 75) return { label: 'GROWING', color: 'text-blue-400', border: 'border-blue-500/30 bg-blue-950/20', glow: 'shadow-blue-500/10' };
    if (eff < 90) return { label: 'STRONG', color: 'text-purple-400', border: 'border-purple-500/30 bg-purple-950/20', glow: 'shadow-purple-500/15' };
    return { label: 'DOMINATING', color: 'text-pink-400 border-pink-500/50 bg-pink-950/30', border: 'border-pink-500/40 bg-pink-950/20', glow: 'shadow-pink-500/30 border-pink-500' };
  };

  const status = getSystemStatus();

  return (
    <div className="flex flex-col items-center">
      {/* Dynamic Strength Meter Header */}
      <div className={`w-full max-w-md mb-6 py-2 px-4 border rounded-2xl flex items-center justify-between text-xs tracking-wider font-mono ${status.border} shadow-xl transition-all duration-500`}>
        <div className="flex items-center gap-2">
          <RefreshCw className="w-4 h-4 text-purple-400 animate-spin" />
          <span className="text-slate-400">FLYWHEEL STATUS:</span>
        </div>
        <div className="flex items-center gap-3">
          <span className={`font-bold ${status.color}`}>{status.label}</span>
          <span className="text-slate-500">|</span>
          <span className="text-white font-bold">{metrics.efficiency}% EFFICIENCY</span>
        </div>
      </div>

      {/* Centerpiece Flywheel SVG container */}
      <div className="relative w-full max-w-[460px] aspect-square flex items-center justify-center select-none bg-radial-gradient">
        {/* Glow behind the flywheel */}
        <div className="absolute w-72 h-72 rounded-full bg-purple-500/5 blur-3xl pointer-events-none"></div>

        {/* Rotating outer frame */}
        <svg 
          width={width} 
          height={height} 
          viewBox={`0 0 ${width} ${height}`} 
          className="absolute z-10 overflow-visible"
        >
          {/* Defs for gradients and shadow filters */}
          <defs>
            <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="6" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
            
            {nodes.map((node, i) => (
              <linearGradient key={`grad-${i}`} id={`grad-${i}`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor={node.color} />
                <stop offset="100%" stopColor="#09090b" />
              </linearGradient>
            ))}
          </defs>

          {/* Connection Lines (Paths) */}
          {nodes.map((_, i) => {
            const isActive = activeNode === i;
            return (
              <path
                key={`line-${i}`}
                d={getPathToNext(i)}
                fill="none"
                stroke={isActive ? nodes[i].color : 'rgba(147, 51, 234, 0.15)'}
                strokeWidth={isActive ? 3.5 : 1.5}
                className={isActive ? 'energy-line-fast' : 'energy-line'}
                style={{
                  filter: isActive ? 'url(#glow)' : 'none',
                  transition: 'stroke 0.5s ease, stroke-width 0.5s ease',
                }}
              />
            );
          })}

          {/* Central Rotating Gear/Dots */}
          <g transform={`translate(${cx}, ${cy})`}>
            {/* Spinning ticks */}
            <circle
              r={radius - 40}
              fill="none"
              stroke="rgba(168, 85, 247, 0.08)"
              strokeWidth="2"
              strokeDasharray="4 8"
              className="spin-slow"
            />
            <circle
              r={radius - 43}
              fill="none"
              stroke="rgba(56, 189, 248, 0.06)"
              strokeWidth="1"
              strokeDasharray="10 20"
              className="spin-reverse-slow"
            />
          </g>

          {/* Node SVG Circles and Icons */}
          {nodes.map((node, i) => {
            const coord = getNodeCoordinates(i);
            const isActive = activeNode === i;
            const Icon = node.icon;

            return (
              <g key={`node-group-${i}`} className="cursor-pointer">
                {/* Node Active Glow Overlay */}
                {isActive && (
                  <circle
                    cx={coord.x}
                    cy={coord.y}
                    r={32}
                    fill="none"
                    stroke={node.color}
                    strokeWidth="1.5"
                    className="animate-ping opacity-25"
                  />
                )}

                {/* Node outer circle */}
                <circle
                  cx={coord.x}
                  cy={coord.y}
                  r={24}
                  fill="#0c081c"
                  stroke={isActive ? node.color : 'rgba(147, 51, 234, 0.25)'}
                  strokeWidth={isActive ? 2 : 1}
                  className="transition-all duration-300"
                  style={{
                    filter: isActive ? `drop-shadow(0 0 10px ${node.shadow})` : 'none',
                  }}
                />

                {/* Embedded Lucide Icon */}
                <g transform={`translate(${coord.x - 10}, ${coord.y - 10})`} className="pointer-events-none">
                  <Icon 
                    className="w-5 h-5 transition-colors duration-300" 
                    color={isActive ? node.color : '#64748b'} 
                  />
                </g>

                {/* Label text */}
                <text
                  x={coord.x}
                  y={coord.y + 38}
                  textAnchor="middle"
                  fill={isActive ? '#ffffff' : '#94a3b8'}
                  className="text-[10px] font-mono tracking-wider font-semibold uppercase pointer-events-none"
                  style={{
                    textShadow: isActive ? `0 0 8px ${node.shadow}` : 'none',
                    transition: 'fill 0.3s ease',
                  }}
                >
                  {node.name}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Central Kii Core Hub */}
        <div className="absolute z-20 flex flex-col items-center justify-center w-28 h-28 rounded-full border border-purple-500/30 bg-slate-950/90 shadow-2xl p-1">
          <div className="absolute inset-0.5 rounded-full border border-dashed border-purple-500/20 animate-spin spin-slow"></div>
          <div className="flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-tr from-purple-600/20 to-blue-500/20 border border-purple-400/40 relative glow-purple">
            <span className="text-xl font-bold tracking-tight text-white font-mono glow-text-purple">KII</span>
            <span className="absolute inset-0 rounded-full border border-purple-500/30 animate-pulse"></span>
          </div>
          <span className="text-[8px] text-purple-400/80 font-bold font-mono tracking-widest mt-1.5">CORE ENGINE</span>
        </div>
      </div>

      {/* Flywheel Active Node Explanation Card */}
      <div className="w-full max-w-md mt-4 p-4 border border-purple-500/10 rounded-2xl bg-purple-950/10 backdrop-blur-md">
        <h4 className="text-xs font-bold text-purple-400 uppercase tracking-widest flex items-center gap-2">
          <span>Flywheel Loop Step {activeNode + 1} of 6</span>
          <ArrowRight className="w-3.5 h-3.5 text-slate-500" />
          <span className="text-white text-xs normal-case">{nodes[activeNode].name}</span>
        </h4>
        <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
          {activeNode === 0 && "Global users trade assets. This high swap volume generates protocol fees, feeding the network's reserve pools and demonstrating market demand."}
          {activeNode === 1 && "Every transaction generates testnet KII reward rebates back to the trader, creating economic incentive to route trades through KiiChain."}
          {activeNode === 2 && "Traders lock their earned KII for veKII. Locking reduces circulating supply, anchors governance, and unlocks a yield multiplier."}
          {activeNode === 3 && "Liquidity providers deposit stablecoins in active strategies to facilitate FX swaps, earning a share of the transaction volume spreads."}
          {activeNode === 4 && "Locked veKII holders receive stablecoin rewards from the fee reserve, distributing actual utility revenues back to long-term participants."}
          {activeNode === 5 && "As liquidity expands and locking deepens, transaction spreads tighten and slippage drops, making KiiChain cheaper, attracting more trade volume."}
        </p>
      </div>
    </div>
  );
}
