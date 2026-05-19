import React, { useState } from 'react';
import { useFlywheel } from '../context/FlywheelContext';
import { Landmark, TrendingUp, Sparkles, Plus, ShieldCheck, Flame, ChevronRight } from 'lucide-react';

export default function MarketMakingYield() {
  const {
    walletConnected,
    balances,
    userDeposit,
    activeStrategy,
    accruedYield,
    getStrategyAPY,
    getLockMultiplier,
    executeDeposit,
    executeClaim,
    metrics
  } = useFlywheel();

  const [depositAmount, setDepositAmount] = useState('200');
  const [selectedStrategy, setSelectedStrategy] = useState('active');

  const strategies = [
    {
      id: 'passive',
      name: 'Passive Yield',
      desc: 'Broad-range stablecoin provisioning. Safe and consistent.',
      risk: 'Low Risk',
      icon: ShieldCheck,
      color: '#34d399', // green
    },
    {
      id: 'active',
      name: 'Active Range',
      desc: 'Concentrated range targeting high-volume FX corridors.',
      risk: 'Medium Risk',
      icon: TrendingUp,
      color: '#38bdf8', // blue
    },
    {
      id: 'arbitrage',
      name: 'Arbitrage Booster',
      desc: 'Cross-chain and FX arbitrage settlement pools.',
      risk: 'High Yield',
      icon: Flame,
      color: '#c084fc', // purple
    },
  ];

  const handleDeposit = (e) => {
    e.preventDefault();
    const amt = parseFloat(depositAmount);
    if (isNaN(amt) || amt <= 0) return;
    executeDeposit(amt, selectedStrategy);
  };

  const handleMaxAmount = () => {
    setDepositAmount(balances.KUSD.toString());
  };

  const lockMultiplier = getLockMultiplier();
  const baseApy = getStrategyAPY(selectedStrategy);
  const activeApy = (parseFloat(baseApy) * lockMultiplier).toFixed(1);

  return (
    <div className="w-full glass-panel border border-purple-500/15 rounded-3xl p-6 relative overflow-hidden flex flex-col justify-between h-full">
      {/* Background glowing light */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 blur-3xl pointer-events-none"></div>

      <div>
        {/* Header */}
        <div className="flex justify-between items-center mb-5">
          <div>
            <h3 className="text-lg font-bold text-white tracking-wide">Market Making Yield</h3>
            <p className="text-xs text-slate-400">Stablecoin market making & yield generator</p>
          </div>
          <div className="flex items-center gap-1 px-2.5 py-1 bg-slate-900 border border-slate-800 rounded-lg text-[10px] font-mono text-emerald-400">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>MM Yield: ACTIVE</span>
          </div>
        </div>

        {/* User LP Positions Dashboard */}
        <div className="bg-slate-950/50 border border-slate-900 rounded-2xl p-4 mb-5 flex flex-col sm:flex-row justify-between gap-4">
          <div>
            <span className="text-[10px] text-slate-500 block font-mono">YOUR DEPOSITED CAPITAL</span>
            <span className="text-xl font-bold font-mono text-slate-100">
              ${userDeposit.toLocaleString()} <span className="text-xs text-slate-500">KUSD</span>
            </span>
            {userDeposit > 0 && (
              <span className="text-[10px] text-slate-400 block font-mono mt-1">
                Strategy: <span className="text-purple-400 uppercase font-bold">{activeStrategy}</span>
              </span>
            )}
          </div>
          <div className="flex flex-col sm:items-end justify-between">
            <div>
              <span className="text-[10px] text-slate-500 block font-mono">ACCRUED YIELD REWARDS</span>
              <span className="text-xl font-bold font-mono text-emerald-400">
                ${accruedYield > 0 ? accruedYield.toFixed(5) : '0.00000'} <span className="text-xs text-slate-500">KUSD</span>
              </span>
            </div>
            {accruedYield > 0 && (
              <button
                onClick={executeClaim}
                className="mt-2 text-xs font-semibold py-1 px-3 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 border border-emerald-500/30 rounded-xl transition-all flex items-center justify-center gap-1 self-start sm:self-end"
                id="claim-yield-button"
              >
                <Sparkles className="w-3.5 h-3.5" /> Claim Yield
              </button>
            )}
          </div>
        </div>

        {/* Strategy Selection */}
        <div className="space-y-2 mb-5">
          <label className="text-xs text-slate-400 block font-mono">Select Liquidity Strategy</label>
          <div className="space-y-2">
            {strategies.map((strat) => {
              const StratIcon = strat.icon;
              const isSelected = selectedStrategy === strat.id;
              const apy = getStrategyAPY(strat.id);
              const boostedApy = (parseFloat(apy) * lockMultiplier).toFixed(1);

              return (
                <div
                  key={strat.id}
                  onClick={() => setSelectedStrategy(strat.id)}
                  className={`p-3 border rounded-xl flex items-center justify-between gap-3 cursor-pointer transition-all hover:bg-slate-900/40 ${
                    isSelected
                      ? 'bg-slate-900/60 border-purple-500/30 shadow-lg'
                      : 'bg-slate-950/20 border-slate-800'
                  }`}
                  id={`strategy-option-${strat.id}`}
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-xl" style={{ backgroundColor: `${strat.color}15`, border: `1px solid ${strat.color}30` }}>
                      <StratIcon className="w-4 h-4" style={{ color: strat.color }} />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-200">{strat.name}</h4>
                      <p className="text-[10px] text-slate-500 max-w-[200px] sm:max-w-none">{strat.desc}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-bold font-mono text-white block">
                      {boostedApy}% APY
                    </span>
                    <span className="text-[8px] text-slate-500 font-mono block uppercase">
                      {strat.risk}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Add LP Capital Input */}
        <div className="bg-slate-950/60 border border-slate-800/80 rounded-2xl p-4 mb-4">
          <div className="flex justify-between items-center text-xs text-slate-400 mb-1">
            <span>Deposit Stablecoin (KUSD)</span>
            {walletConnected && (
              <span className="cursor-pointer hover:text-white" onClick={handleMaxAmount}>
                Available: <span className="font-mono text-white">${balances.KUSD.toFixed(2)} KUSD</span>
              </span>
            )}
          </div>
          <div className="flex items-center justify-between gap-3">
            <input
              type="number"
              value={depositAmount}
              onChange={(e) => setDepositAmount(e.target.value)}
              placeholder="0.0"
              className="bg-transparent text-xl font-bold font-mono text-white outline-none w-full [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
              id="deposit-amount-input"
            />
            <span className="text-sm font-bold font-mono text-slate-400">KUSD</span>
          </div>
        </div>

        {/* Yield Details */}
        <div className="space-y-2 border-t border-slate-900 pt-4 text-xs font-mono text-slate-400">
          <div className="flex justify-between">
            <span>Target strategy APY:</span>
            <span className="text-white font-bold">{activeApy}%</span>
          </div>
          <div className="flex justify-between">
            <span>Lock Multiplier boost:</span>
            <span className="text-pink-400 font-bold">x{lockMultiplier} Boost</span>
          </div>
          <div className="flex justify-between">
            <span>Simulated Yield Payout:</span>
            <span className="text-slate-300">Continuous Real-Time KUSD</span>
          </div>
        </div>
      </div>

      {/* Execute Deposit Button */}
      <div className="mt-6">
        {walletConnected ? (
          balances.KUSD < parseFloat(depositAmount) ? (
            <button
              disabled
              className="w-full py-3.5 bg-red-950/20 border border-red-500/20 text-red-400 font-bold rounded-2xl flex justify-center items-center gap-2"
            >
              Insufficient KUSD Balance
            </button>
          ) : (
            <button
              onClick={handleDeposit}
              className="w-full py-3.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold rounded-2xl transition-all shadow-lg shadow-emerald-950/40 glow-blue flex justify-center items-center gap-2"
              id="execute-deposit-button"
            >
              <Plus className="w-4 h-4" /> Deposit to MM Strategy
            </button>
          )
        ) : (
          <div className="text-center py-2 px-3 border border-dashed border-emerald-500/20 bg-emerald-950/5 rounded-2xl">
            <p className="text-xs text-slate-400 mb-1">Simulated Web3 connection required to deploy capital</p>
            <span className="text-[10px] text-emerald-400 font-bold">Please connect your wallet to start</span>
          </div>
        )}
      </div>
    </div>
  );
}
