import React, { useState } from 'react';
import { BookOpen, HelpCircle, Lightbulb, ChevronDown, CheckCircle, Info } from 'lucide-react';

export default function EducationalLayer() {
  const [activeTab, setActiveTab] = useState(0);

  const topics = [
    {
      title: 'Why FX Liquidity Matters',
      question: 'Why does traditional finance need deep on-chain FX liquidity pools?',
      answer: 'Cross-border payments require swapping one currency for another (e.g. USD to EUR). Without deep pools, converting large sums causes massive price shifts (slippage) and high broker markups. Deep liquidity ensures stable pricing and low-cost transactions, connecting global trading corridors directly on-chain.',
      icon: Info,
    },
    {
      title: 'How Spreads Tighten',
      question: 'How does high trading volume lower fees for future users?',
      answer: 'In a flywheel, every trade generates small fees. Liquidity Providers (LPs) deploy capital to capture these fees. As volume rises, LPs compete for yield, which narrows the gap between buy and sell prices (spreads). Tight spreads attract even more volume, creating a self-reinforcing circle of efficiency.',
      icon: Lightbulb,
    },
    {
      title: 'Real Usage vs Speculation',
      question: 'Why is utility volume healthier than token speculation?',
      answer: 'Speculative volume relies on price hype, which is volatile and unsustainable. Utility volume (real-world FX settlement, cross-border remittance, trade invoicing) produces consistent fee revenues independent of market cycles. This creates stable, real-yield payments to the ecosystem.',
      icon: CheckCircle,
    },
    {
      title: 'Flywheels vs Linear Models',
      question: 'Why do flywheel systems outperform traditional token designs?',
      answer: 'Linear models reward speculative staking by minting new tokens, causing inflation. KiiChain’s flywheel uses real transaction revenue: Trade fees feed KUSD rewards to veKII lockers. Lockers secure the network, boosting MM yields, which attracts deeper liquidity, lowering fees and driving more trade volume.',
      icon: BookOpen,
    },
  ];

  return (
    <div className="w-full glass-panel border border-purple-500/15 rounded-3xl p-6 relative overflow-hidden h-full flex flex-col justify-between">
      {/* Background radial glow */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 blur-3xl pointer-events-none"></div>

      <div>
        {/* Header */}
        <div className="flex justify-between items-center mb-5">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-purple-400" />
            <div>
              <h3 className="text-lg font-bold text-white tracking-wide">Ecosystem Blueprint</h3>
              <p className="text-xs text-slate-400">Under the hood of the KiiChain flywheel</p>
            </div>
          </div>
        </div>

        {/* Topic Selector Tabs */}
        <div className="grid grid-cols-2 gap-2 mb-4">
          {topics.map((topic, index) => {
            const isSelected = activeTab === index;
            return (
              <button
                key={index}
                onClick={() => setActiveTab(index)}
                className={`py-2 px-3 border rounded-xl text-left transition-all flex items-center gap-2 ${
                  isSelected
                    ? 'bg-slate-900 border-purple-500/30 text-white shadow-md'
                    : 'bg-slate-950/20 border-slate-800 text-slate-400 hover:border-slate-800'
                }`}
                id={`edu-tab-${index}`}
              >
                <topic.icon className={`w-3.5 h-3.5 flex-shrink-0 ${isSelected ? 'text-purple-400 animate-pulse' : 'text-slate-500'}`} />
                <span className="text-[10px] font-bold font-mono tracking-tight uppercase truncate">
                  {topic.title.split(' ')[0]} {topic.title.split(' ')[1] || ''}
                </span>
              </button>
            );
          })}
        </div>

        {/* Active Explanation Panel */}
        <div className="bg-slate-950/50 border border-slate-900 rounded-2xl p-4 min-h-[140px] flex flex-col justify-center">
          <span className="text-[8px] font-mono font-bold text-purple-500 uppercase tracking-widest block mb-1">
            CORE QUESTION
          </span>
          <h4 className="text-xs font-bold text-white leading-normal mb-2">
            {topics[activeTab].question}
          </h4>
          <p className="text-xs text-slate-400 leading-relaxed">
            {topics[activeTab].answer}
          </p>
        </div>
      </div>

      {/* Flywheel Flow summary footer */}
      <div className="mt-4 p-3 bg-purple-950/10 border border-purple-500/10 rounded-2xl">
        <h5 className="text-[10px] font-bold text-purple-400 font-mono tracking-wide uppercase mb-1">
          KiiChain Economic Loop:
        </h5>
        <p className="text-[10px] text-slate-500 leading-snug">
          Trade → Fees → LP Revenue → veKII Lock Staking → Stable Yield → Deep Liquidity → Low Slippage → Repeat.
        </p>
      </div>
    </div>
  );
}
