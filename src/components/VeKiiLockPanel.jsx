import React, { useState } from 'react';
import { useFlywheel } from '../context/FlywheelContext';
import { Lock, Award, Calendar, HelpCircle, Shield, Zap } from 'lucide-react';

export default function VeKiiLockPanel() {
  const { walletConnected, balances, getLockMultiplier, executeLock } = useFlywheel();
  const [lockAmount, setLockAmount] = useState('50');
  const [durationIndex, setDurationIndex] = useState(2); // default 4 years (index 2 in [1, 2, 4])

  const durations = [1, 2, 4];
  const durationYears = durations[durationIndex];

  const getMultiplier = (years) => {
    if (years === 1) return 1.0;
    if (years === 2) return 2.5;
    if (years === 4) return 5.0;
    return 1.0;
  };

  const calculatedVeKii = parseFloat(lockAmount) * getMultiplier(durationYears);

  const handleLock = (e) => {
    e.preventDefault();
    const amt = parseFloat(lockAmount);
    if (isNaN(amt) || amt <= 0) return;
    executeLock(amt, durationYears);
  };

  const handleMaxAmount = () => {
    setLockAmount(balances.KII.toString());
  };

  const currentMultiplier = getLockMultiplier();

  // Animation calculation variables
  const amt = parseFloat(lockAmount) || 0;
  const speedScale = Math.min(5, 1 + amt / 100 + getMultiplier(durationYears) / 2);
  const glowScale = Math.min(25, 5 + amt / 10 + getMultiplier(durationYears) * 3);
  
  // Rotating cylinder animation configurations
  const outerRotateSpeed = `${15 / speedScale}s`;
  const innerRotateSpeed = `${10 / speedScale}s`;
  const corePulseSpeed = `${2 / speedScale}s`;
  
  const neonGlowColor = durationYears === 1 
    ? 'rgba(236, 72, 153, 0.4)' // Pink
    : durationYears === 2 
      ? 'rgba(168, 85, 247, 0.5)' // Purple
      : 'rgba(59, 130, 246, 0.65)'; // Royal Blue / Cyan

  return (
    <div className="w-full glass-panel border border-pink-500/15 rounded-3xl p-6 relative overflow-hidden flex flex-col justify-between h-full min-h-[580px]">
      {/* Background neon blurs */}
      <div className="absolute top-0 right-0 w-36 h-36 bg-pink-500/5 blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-0 left-0 w-36 h-36 bg-purple-500/5 blur-3xl pointer-events-none"></div>

      {/* Inject custom inline styles for highly interactive concentric rotating elements */}
      <style>{`
        @keyframes spin-clockwise {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        @keyframes spin-counterclockwise {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(-360deg); }
        }
        @keyframes depth-pulse {
          0%, 100% { transform: scale(0.98); opacity: 0.8; }
          50% { transform: scale(1.02); opacity: 1; }
        }
        .vault-outer {
          animation: spin-clockwise ${outerRotateSpeed} linear infinite;
        }
        .vault-inner {
          animation: spin-counterclockwise ${innerRotateSpeed} linear infinite;
        }
        .vault-core {
          animation: depth-pulse ${corePulseSpeed} ease-in-out infinite;
        }
      `}</style>

      <div>
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h3 className="text-lg font-bold text-white tracking-wide">veKII Lock Vault</h3>
            <p className="text-xs text-slate-400">Escrow KII to amplify vote weight and yield</p>
          </div>
          <div className="flex items-center gap-1.5 px-2.5 py-1 bg-slate-900 border border-slate-800 rounded-lg text-[10px] font-mono text-pink-400">
            <span className="w-1.5 h-1.5 rounded-full bg-pink-500 animate-ping"></span>
            <span>Boost: {currentMultiplier}x</span>
          </div>
        </div>

        {/* Dynamic 3D Neon Cylinder Lock Animation */}
        <div className="flex justify-center my-6 relative h-36 items-center">
          <div className="relative w-32 h-32 flex items-center justify-center">
            {/* Outer Glowing Ring */}
            <div 
              className="absolute w-32 h-32 rounded-full border-2 border-dashed border-pink-500/30 vault-outer"
              style={{
                borderColor: neonGlowColor,
                boxShadow: `0 0 ${glowScale}px ${neonGlowColor}`,
                transition: 'all 0.3s ease'
              }}
            ></div>
            
            {/* Middle Segmented Ring */}
            <div 
              className="absolute w-26 h-26 rounded-full border border-double border-purple-500/40 vault-inner"
              style={{
                borderColor: durationYears === 4 ? '#3b82f6' : '#a855f7',
                boxShadow: `inset 0 0 ${glowScale/2}px ${neonGlowColor}`,
                transition: 'all 0.3s ease'
              }}
            ></div>
            
            {/* Core Cylinder Lock Pad */}
            <div 
              className="absolute w-20 h-20 rounded-full bg-slate-950/90 border border-slate-800 flex flex-col items-center justify-center vault-core shadow-inner"
              style={{
                boxShadow: `0 0 ${glowScale * 0.75}px ${neonGlowColor}`
              }}
            >
              <Lock 
                className={`w-7 h-7 mb-1 transition-all ${
                  durationYears === 4 
                    ? 'text-cyan-400 drop-shadow-[0_0_10px_rgba(34,211,238,0.6)]' 
                    : durationYears === 2 
                      ? 'text-purple-400 drop-shadow-[0_0_10px_rgba(168,85,247,0.5)]'
                      : 'text-pink-400 drop-shadow-[0_0_10px_rgba(236,72,153,0.4)]'
                }`} 
              />
              <span className="text-[10px] font-mono font-bold text-white tracking-widest uppercase">
                {durationYears} YR
              </span>
            </div>
            
            {/* Decorative speed indicators */}
            <div className="absolute -top-1 -right-1">
              <Zap className="w-4 h-4 text-amber-400 animate-pulse" />
            </div>
          </div>
        </div>

        {/* Balances Display */}
        <div className="grid grid-cols-2 gap-3 mb-5">
          <div className="bg-slate-950/40 border border-slate-900 rounded-xl p-3">
            <span className="text-[10px] text-slate-500 block font-mono">ESCROWED TOTAL</span>
            <span className="text-sm font-bold font-mono text-slate-200">
              {walletConnected ? balances.lockedKII.toFixed(0) : '0'} KII
            </span>
          </div>
          <div className="bg-slate-950/40 border border-slate-900 rounded-xl p-3">
            <span className="text-[10px] text-slate-500 block font-mono">veKII BALANCE</span>
            <span className="text-sm font-bold font-mono text-pink-400">
              {walletConnected ? balances.veKII.toFixed(0) : '0'} veKII
            </span>
          </div>
        </div>

        {/* Input box */}
        <div className="bg-slate-950/60 border border-slate-800/80 rounded-2xl p-4 mb-5 transition-all focus-within:border-pink-500/40">
          <div className="flex justify-between items-center text-xs text-slate-400 mb-1">
            <span>Lock KII Amount</span>
            {walletConnected && (
              <span className="cursor-pointer hover:text-white" onClick={handleMaxAmount}>
                Available: <span className="font-mono text-white">{balances.KII.toFixed(2)} KII</span>
              </span>
            )}
          </div>
          <div className="flex items-center justify-between gap-3">
            <input
              type="number"
              value={lockAmount}
              onChange={(e) => setLockAmount(e.target.value)}
              placeholder="0.0"
              className="bg-transparent text-xl font-bold font-mono text-white outline-none w-full [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
              id="lock-amount-input"
            />
            <span className="text-sm font-bold font-mono text-slate-400">KII</span>
          </div>
        </div>

        {/* Discrete Slider Duration Selection */}
        <div className="mb-5 bg-slate-950/40 border border-slate-900 rounded-2xl p-4">
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs text-slate-400 font-mono">Lock Period duration</span>
            <span className="text-xs bg-slate-900 border border-slate-800 px-2 py-0.5 rounded text-pink-400 font-bold font-mono">
              Multiplier: {getMultiplier(durationYears).toFixed(1)}x
            </span>
          </div>
          
          {/* Custom Slider track */}
          <div className="relative mt-4 px-2">
            <input
              type="range"
              min="0"
              max="2"
              step="1"
              value={durationIndex}
              onChange={(e) => setDurationIndex(parseInt(e.target.value))}
              className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-pink-500 focus:outline-none"
              id="lock-duration-slider"
            />
            
            {/* Custom slider labels / ticks */}
            <div className="flex justify-between text-[10px] text-slate-500 mt-2 font-mono">
              <span className={`cursor-pointer ${durationIndex === 0 ? 'text-pink-400 font-bold' : ''}`} onClick={() => setDurationIndex(0)}>1 Year</span>
              <span className={`cursor-pointer ${durationIndex === 1 ? 'text-purple-400 font-bold' : ''}`} onClick={() => setDurationIndex(1)}>2 Years</span>
              <span className={`cursor-pointer ${durationIndex === 2 ? 'text-cyan-400 font-bold' : ''}`} onClick={() => setDurationIndex(2)}>4 Years</span>
            </div>
          </div>
        </div>

        {/* Lock Preview details */}
        <div className="space-y-2 border-t border-slate-900 pt-4 text-xs font-mono text-slate-400">
          <div className="flex justify-between">
            <span>veKII to Receive:</span>
            <span className="text-pink-400 font-bold">
              {isNaN(calculatedVeKii) ? '0' : calculatedVeKii.toLocaleString(undefined, {maximumFractionDigits:0})} veKII
            </span>
          </div>
          <div className="flex justify-between">
            <span>Yield APY Multiplier:</span>
            <span className="text-emerald-400 font-bold flex items-center gap-1">
              <Award className="w-3.5 h-3.5" />
              +{getMultiplier(durationYears)}x Boost
            </span>
          </div>
          <div className="flex justify-between">
            <span>Governance Vote Power:</span>
            <span className="text-white">Active Voting Rights</span>
          </div>
        </div>
      </div>

      {/* Execute Lock Button */}
      <div className="mt-6">
        {walletConnected ? (
          balances.KII < parseFloat(lockAmount) ? (
            <button
              disabled
              className="w-full py-3.5 bg-red-950/20 border border-red-500/20 text-red-400 font-bold rounded-2xl flex justify-center items-center gap-2"
            >
              Insufficient KII Balance
            </button>
          ) : (
            <button
              onClick={handleLock}
              className="w-full py-3.5 bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-500 hover:to-purple-500 text-white font-bold rounded-2xl transition-all shadow-lg shadow-pink-950/40 hover:scale-[1.01] active:scale-[0.99] glow-purple flex justify-center items-center gap-2"
              id="execute-lock-button"
            >
              <Lock className="w-4 h-4" /> Secure veKII Lock
            </button>
          )
        ) : (
          <div className="text-center py-4 px-3 border border-dashed border-pink-500/20 bg-pink-950/5 rounded-2xl font-sans">
            <p className="text-xs text-slate-400 mb-1">Ecosystem Web3 wallet connection required</p>
            <span className="text-[10px] text-pink-400 font-bold">Connect your wallet to lock tokens</span>
          </div>
        )}
      </div>
    </div>
  );
}
