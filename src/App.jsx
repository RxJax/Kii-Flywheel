import React from 'react';
import { FlywheelProvider, useFlywheel } from './context/FlywheelContext';
import Header from './components/Header';
import FlywheelVisualizer from './components/FlywheelVisualizer';
import FXSwapSimulator from './components/FXSwapSimulator';
import VeKiiLockPanel from './components/VeKiiLockPanel';
import MarketMakingYield from './components/MarketMakingYield';
import GlobalFlowMap from './components/GlobalFlowMap';
import DashboardMetrics from './components/DashboardMetrics';
import QuestSystem from './components/QuestSystem';
import EducationalLayer from './components/EducationalLayer';
import TransactionModal from './components/TransactionModal';
import { ArrowRight, RefreshCw, Send, Shield, Zap } from 'lucide-react';

function DashboardContent() {
  const { walletConnected, connectWallet, transactions } = useFlywheel();

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col relative">
      {/* Background Animated Grid & Gradients */}
      <div className="animated-grid"></div>
      
      {/* Glow Effects */}
      <div className="absolute top-[10%] left-[20%] w-[350px] h-[350px] rounded-full bg-purple-900/10 blur-3xl pointer-events-none"></div>
      <div className="absolute top-[50%] right-[10%] w-[400px] h-[400px] rounded-full bg-blue-900/10 blur-3xl pointer-events-none"></div>

      {/* Main vault header */}
      <Header />

      {/* Main Page Body */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-6 py-8 space-y-10 relative z-10">
        
        {/* CINEMATIC HERO SECTION */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center border-b border-purple-500/10 pb-10">
          {/* Left Column: Copy & CTAs */}
          <div className="lg:col-span-6 space-y-6 text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-purple-500/10 border border-purple-400/25 rounded-full text-xs font-semibold text-purple-300">
              <Zap className="w-3.5 h-3.5 animate-pulse" />
              <span>Kii Testnet Oro Economic Sandbox</span>
            </div>
            
            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-white leading-[1.1] m-0">
              Experience How the <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-pink-400 to-blue-400">KiiChain Flywheel</span> Works
            </h1>
            
            <p className="text-base text-slate-400 leading-relaxed max-w-xl">
              Simulate real-world financial infrastructure: run FX swaps, lock assets for veKII, deploy capital to market makers, and watch network activity reduce fees in a continuous, self-reinforcing circle.
            </p>

            <div className="flex flex-wrap items-center gap-4">
              {!walletConnected ? (
                <button
                  onClick={connectWallet}
                  className="px-8 py-3.5 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white font-bold rounded-2xl transition-all shadow-xl shadow-purple-900/30 hover:shadow-purple-500/20 flex items-center gap-2 text-sm glow-purple relative"
                  id="connect-wallet-hero"
                >
                  Connect Simulator Wallet
                  <span className="absolute inset-0 rounded-2xl border border-white/20 animate-pulse"></span>
                </button>
              ) : (
                <a
                  href="#simulation-playground"
                  className="px-8 py-3.5 bg-slate-900 border border-purple-500/30 hover:border-purple-500/60 text-purple-300 font-bold rounded-2xl transition-all flex items-center gap-2 text-sm"
                >
                  Access Playground <ArrowRight className="w-4 h-4" />
                </a>
              )}
              <a
                href="https://explorer.kiichain.io/faucet"
                target="_blank"
                rel="noreferrer"
                className="px-5 py-3.5 text-xs text-slate-400 hover:text-white transition-colors flex items-center gap-1.5"
              >
                Official Faucet <ArrowRight className="w-3 h-3" />
              </a>
            </div>

            {/* Quick stats list */}
            <div className="grid grid-cols-3 gap-4 border-t border-slate-900 pt-6 max-w-md">
              <div>
                <span className="text-[10px] text-slate-500 font-mono block">SETTLEMENT GAS</span>
                <span className="text-sm font-bold font-mono text-emerald-400">&lt; $0.001 KUSD</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-500 font-mono block">FINALITY SPEED</span>
                <span className="text-sm font-bold font-mono text-white">400ms Sub-Sec</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-500 font-mono block">NETWORK TYPE</span>
                <span className="text-sm font-bold font-mono text-purple-400">EVM Native FX</span>
              </div>
            </div>
          </div>

          {/* Right Column: Interactive Flywheel Centerpiece */}
          <div className="lg:col-span-6 flex justify-center items-center">
            <FlywheelVisualizer />
          </div>
        </section>

        {/* METRICS ROW */}
        <section className="space-y-3">
          <h2 className="text-sm font-mono font-bold text-slate-500 uppercase tracking-widest text-left">
            Live Ecosystem Indicators
          </h2>
          <DashboardMetrics />
        </section>

        {/* SIMULATION PLAYGROUND AREA */}
        <section id="simulation-playground" className="space-y-6 border-t border-purple-500/10 pt-10">
          <div className="text-left">
            <h2 className="text-2xl font-bold text-white tracking-wide">Interactive Playground</h2>
            <p className="text-xs text-slate-400">Trigger testnet transactions to see network stats adapt in real-time.</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* COLUMN 1: Action Panels (Swaps and Locking) */}
            <div className="lg:col-span-4 flex flex-col gap-8">
              <FXSwapSimulator />
              <VeKiiLockPanel />
            </div>

            {/* COLUMN 2: Visual Trackers (Map and Live Ledgers) */}
            <div className="lg:col-span-4 flex flex-col gap-8">
              {/* Map Tracker */}
              <GlobalFlowMap />

              {/* Live Ledger Feed Card */}
              <div className="glass-panel border border-slate-900 rounded-3xl p-5 flex flex-col justify-between flex-1 min-h-[350px]">
                <div>
                  <div className="flex justify-between items-center mb-3">
                    <h3 className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                      <RefreshCw className="w-3.5 h-3.5 text-purple-400 animate-spin" /> Live Ledger Stream
                    </h3>
                    <span className="text-[9px] font-mono text-slate-600 bg-slate-950 px-2 py-0.5 rounded border border-slate-900">
                      Block: 24,018
                    </span>
                  </div>

                  {/* Feed rows */}
                  <div className="space-y-2.5 max-h-[290px] overflow-y-auto pr-1">
                    {transactions.map((tx) => (
                      <div 
                        key={tx.id} 
                        className="bg-slate-950/60 border border-slate-900/60 rounded-xl p-2.5 flex items-center justify-between font-mono text-[10px] hover:border-purple-500/10 transition-colors"
                      >
                        <div className="flex items-center gap-2">
                          <span className={`px-1.5 py-0.5 rounded text-[8px] font-bold ${
                            tx.type.includes('Lock') ? 'bg-pink-950/40 text-pink-400 border border-pink-500/20' : 
                            tx.type.includes('LP') ? 'bg-emerald-950/40 text-emerald-400 border border-emerald-500/20' : 
                            'bg-blue-950/40 text-blue-400 border border-blue-500/20'
                          }`}>
                            {tx.type}
                          </span>
                          <div>
                            <span className="text-slate-300 block font-semibold">{tx.details}</span>
                            <span className="text-slate-600 text-[8px]">By wallet: {tx.wallet}</span>
                          </div>
                        </div>
                        <div className="text-right">
                          <span className="text-slate-400 block font-bold">{tx.size}</span>
                          <span className="text-slate-600 text-[8px]">{tx.time}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* COLUMN 3: Optimizer Pools, Quests, Education */}
            <div className="lg:col-span-4 flex flex-col gap-8">
              <MarketMakingYield />
              <QuestSystem />
            </div>

          </div>

          {/* Full-width Educational card row at the bottom of playground */}
          <div className="w-full">
            <EducationalLayer />
          </div>
        </section>

      </main>

      {/* Footer */}
      <footer className="border-t border-purple-500/10 bg-slate-950 py-6 text-center text-xs text-slate-500 font-mono mt-10">
        <p>© 2026 KiiChain Flywheel Sandbox. Inspired by the KiiChain financial infrastructure.</p>
        <p className="mt-1 text-[10px] text-slate-600">Simulated testnet environment. No actual capital is risked.</p>
      </footer>

      {/* Popups and wallet confirmation modals */}
      <TransactionModal />
    </div>
  );
}

export default function App() {
  return (
    <FlywheelProvider>
      <DashboardContent />
    </FlywheelProvider>
  );
}
