import React from 'react';
import { useFlywheel } from '../context/FlywheelContext';
import { Activity, Coins, Lock, Users, TrendingUp, Compass, Layers } from 'lucide-react';

export default function DashboardMetrics() {
  const { metrics, ecosystemLevel } = useFlywheel();

  const cards = [
    {
      id: 'vol',
      label: 'TOTAL FX SETTLEMENT VOL',
      value: `$${metrics.totalVolume.toLocaleString()}`,
      change: '+18.4% (24h)',
      isUp: true,
      icon: Activity,
      color: 'text-purple-400',
    },
    {
      id: 'depth',
      label: 'LIQUIDITY DEPTH',
      value: `$${metrics.liquidityDepth.toLocaleString()}`,
      change: '+4.2% (24h)',
      isUp: true,
      icon: Layers,
      color: 'text-blue-400',
    },
    {
      id: 'earned',
      label: 'TOTAL KII EARNED',
      value: `${metrics.kiiEarned.toLocaleString(undefined, { maximumFractionDigits: 0 })} KII`,
      change: '+2,480 KII Rebates',
      isUp: true,
      icon: Coins,
      color: 'text-cyan-400',
    },
    {
      id: 'locked',
      label: 'TOTAL veKII LOCKED',
      value: `${metrics.veKiiLocked.toLocaleString()} veKII`,
      change: '62% of supply',
      isUp: true,
      icon: Lock,
      color: 'text-pink-400',
    },
    {
      id: 'wallets',
      label: 'ACTIVE WALLETS',
      value: metrics.activeWallets.toLocaleString(),
      change: '+42 new wallets today',
      isUp: true,
      icon: Users,
      color: 'text-emerald-400',
    },
    {
      id: 'yield',
      label: 'STABLE YIELD GENERATED',
      value: `$${metrics.yieldGenerated.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      change: 'Paid in KUSD',
      isUp: true,
      icon: TrendingUp,
      color: 'text-amber-400',
    },
  ];

  // SVG parameters for efficiency circular gauge
  const radius = 32;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (metrics.efficiency / 100) * circumference;

  return (
    <div className="w-full space-y-6">
      {/* 2x3 Grid of Institutional Counters + Large Efficiency Widget */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        
        {/* Core Efficiency Widget (Spans 1 Column) */}
        <div className="glass-panel border border-purple-500/20 rounded-3xl p-6 flex flex-col justify-between items-center text-center relative overflow-hidden bg-gradient-to-b from-purple-950/10 to-slate-950/40">
          <div className="absolute top-0 left-0 scanner-line w-full pointer-events-none opacity-20"></div>
          <div>
            <h4 className="text-[10px] text-slate-500 font-mono font-bold tracking-widest uppercase mb-1">
              FLYWHEEL HEALTH
            </h4>
            <p className="text-xs text-slate-400">System self-reinforcement ratio</p>
          </div>

          {/* Radial progress ring */}
          <div className="relative my-4 flex items-center justify-center">
            <svg className="w-24 h-24 transform -rotate-90">
              {/* Background circle */}
              <circle
                cx="48"
                cy="48"
                r={radius}
                fill="transparent"
                stroke="rgba(147, 51, 234, 0.08)"
                strokeWidth="7"
              />
              {/* Foreground circle with glow */}
              <circle
                cx="48"
                cy="48"
                r={radius}
                fill="transparent"
                stroke="url(#efficiencyGradient)"
                strokeWidth="7"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                className="transition-all duration-1000 ease-out"
              />
              {/* Definitions */}
              <defs>
                <linearGradient id="efficiencyGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#c084fc" />
                  <stop offset="100%" stopColor="#3b82f6" />
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute flex flex-col items-center justify-center">
              <span className="text-xl font-extrabold font-mono text-white tracking-tighter">
                {metrics.efficiency}%
              </span>
              <span className="text-[8px] text-slate-400 font-mono">HEALTH</span>
            </div>
          </div>

          <div className="text-xs font-mono mt-2">
            <span className="text-[10px] text-cyan-400 font-bold block uppercase tracking-wider mb-1 border border-cyan-500/30 bg-cyan-950/30 rounded px-2 py-0.5 max-w-fit mx-auto">
              Rank: {ecosystemLevel}
            </span>
            <span className="text-purple-400 font-bold uppercase tracking-wider block">
              {metrics.efficiency > 85 ? 'Optimized Corridors' : 'Liquidity Gathering'}
            </span>
            <span className="text-[10px] text-slate-500 block mt-0.5">Slippage reduction active</span>
          </div>
        </div>

        {/* Counter Cards Grid (Spans remaining 3 Columns) */}
        <div className="md:col-span-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {cards.map((card) => {
            const CardIcon = card.icon;
            return (
              <div
                key={card.id}
                className="glass-panel border border-slate-900 rounded-3xl p-5 hover:border-purple-500/10 flex flex-col justify-between transition-all"
                id={`metric-card-${card.id}`}
              >
                <div className="flex justify-between items-start mb-4">
                  <span className="text-[9px] font-bold font-mono tracking-widest text-slate-500 uppercase leading-none">
                    {card.label}
                  </span>
                  <div className={`p-2 bg-slate-900 border border-slate-800 rounded-xl`}>
                    <CardIcon className={`w-4 h-4 ${card.color}`} />
                  </div>
                </div>

                <div>
                  <h3 className="text-xl font-bold font-mono text-white tracking-wide mb-1">
                    {card.value}
                  </h3>
                  <div className="flex items-center gap-1.5 text-[10px] font-mono">
                    <span className="text-emerald-400 font-bold">{card.change}</span>
                    <span className="text-slate-600">•</span>
                    <span className="text-slate-500">KiiOro Network</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </div>
  );
}
