import React, { useState, useEffect } from 'react';
import { useFlywheel } from '../context/FlywheelContext';
import { RefreshCw, ArrowDownUp, AlertCircle, HelpCircle, TrendingDown, Send, Globe, Shield } from 'lucide-react';

export default function FXSwapSimulator() {
  const { 
    walletConnected, 
    balances, 
    getSlippage, 
    getSwapFeePercent, 
    executeSwap,
    executePayment,
    metrics,
    isRealWallet
  } = useFlywheel();

  const [activeTab, setActiveTab] = useState('swap'); // 'swap' | 'payment'

  // --- SWAP STATES ---
  const [fromToken, setFromToken] = useState('KUSD');
  const [toToken, setToToken] = useState('KBRL');
  const [fromAmount, setFromAmount] = useState('100');
  const [toAmount, setToAmount] = useState(0);

  // --- PAYMENT STATES ---
  const [recipient, setRecipient] = useState('');
  const [paymentAmount, setPaymentAmount] = useState('1.5');
  const [recipientError, setRecipientError] = useState('');

  // Exchange rates relative to KUSD (USD)
  // 1 KUSD = 1 USD
  // 1 KII = 4.2 KUSD
  // 1 KEUR = 1.08 KUSD
  // 1 KGBP = 1.28 KUSD
  // 1 KBRL = 0.18 KUSD (1 USD = 5.55 BRL)
  // 1 KMXN = 0.054 KUSD (1 USD = 18.52 MXN)
  // 1 KCOP = 0.00025 KUSD (1 USD = 4000 COP)
  const getRate = (from, to) => {
    const ratesInUSD = {
      KUSD: 1.0,
      KII: 4.20,
      KEUR: 1.08,
      KGBP: 1.28,
      KBRL: 0.18,
      KMXN: 0.054,
      KCOP: 0.00025,
    };

    const fromInUSD = ratesInUSD[from] || 1.0;
    const toInUSD = ratesInUSD[to] || 1.0;

    return fromInUSD / toInUSD;
  };

  const calculateOutput = () => {
    const amt = parseFloat(fromAmount);
    if (isNaN(amt) || amt <= 0) {
      setToAmount(0);
      return;
    }

    const rate = getRate(fromToken, toToken);
    const ratesInUSD = { KUSD: 1.0, KII: 4.2, KEUR: 1.08, KGBP: 1.28, KBRL: 0.18, KMXN: 0.054, KCOP: 0.00025 };
    const usdValue = amt * (ratesInUSD[fromToken] || 1.0);
    
    // Calculate slippage impact
    const slippagePct = getSlippage(usdValue);
    const feePct = parseFloat(getSwapFeePercent()) / 100;
    
    const baseOutput = amt * rate;
    const slippageDeduction = baseOutput * slippagePct;
    const feeDeduction = baseOutput * feePct;

    setToAmount(Math.max(0, baseOutput - slippageDeduction - feeDeduction));
  };

  // Recalculate output whenever inputs change
  useEffect(() => {
    calculateOutput();
  }, [fromAmount, fromToken, toToken, metrics.liquidityDepth, metrics.efficiency]);

  const handleSwapTokens = () => {
    const temp = fromToken;
    setFromToken(toToken);
    setToToken(temp);
  };

  const handleMaxAmount = () => {
    const bal = balances[fromToken] || 0;
    setFromAmount(bal.toString());
  };

  const handleMaxKii = () => {
    const bal = balances.KII || 0;
    // Leave a small buffer for gas if it's real wallet
    const gasBuffer = isRealWallet ? 0.02 : 0;
    setPaymentAmount(Math.max(0, bal - gasBuffer).toString());
  };

  const handleExecuteSwap = (e) => {
    e.preventDefault();
    const amt = parseFloat(fromAmount);
    if (isNaN(amt) || amt <= 0) return;
    executeSwap(fromToken, toToken, amt, toAmount);
  };

  // Recipient validation
  useEffect(() => {
    if (!recipient) {
      setRecipientError('');
      return;
    }

    if (isRealWallet) {
      // Must be a valid EVM address format
      const ethRegex = /^0x[a-fA-F0-9]{40}$/;
      if (!ethRegex.test(recipient)) {
        setRecipientError('Invalid Kii/EVM address (must start with 0x and be 42 characters).');
      } else {
        setRecipientError('');
      }
    } else {
      // Simulated sandbox supports kii1... or 0x...
      const simRegex = /^(0x[a-fA-F0-9]{40}|kii1[a-zA-Z0-9]{38})$/;
      if (!simRegex.test(recipient)) {
        setRecipientError('Address must be a valid 42-char EVM hex (0x...) or Kii sandbox address (kii1...).');
      } else {
        setRecipientError('');
      }
    }
  }, [recipient, isRealWallet]);

  const handleExecutePayment = (e) => {
    e.preventDefault();
    if (recipientError || !recipient) return;
    const amt = parseFloat(paymentAmount);
    if (isNaN(amt) || amt <= 0) return;
    executePayment(recipient, amt);
  };

  // Swap math vars
  const rate = getRate(fromToken, toToken);
  const ratesInUSD = { KUSD: 1.0, KII: 4.2, KEUR: 1.08, KGBP: 1.28, KBRL: 0.18, KMXN: 0.054, KCOP: 0.00025 };
  const usdValue = (parseFloat(fromAmount) || 0) * (ratesInUSD[fromToken] || 1.0);
  const slippage = getSlippage(usdValue);
  const feePct = getSwapFeePercent();
  
  const hasInsufficientSwapBalance = walletConnected && (balances[fromToken] < parseFloat(fromAmount));
  const hasInsufficientPayBalance = walletConnected && (balances.KII < parseFloat(paymentAmount));

  return (
    <div className="w-full glass-panel border border-purple-500/15 rounded-3xl p-6 relative overflow-hidden flex flex-col justify-between h-full min-h-[580px]">
      {/* Background neon blurs */}
      <div className="absolute top-0 right-0 w-36 h-36 bg-purple-500/5 blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-0 left-0 w-36 h-36 bg-blue-500/5 blur-3xl pointer-events-none"></div>

      <div>
        {/* Header Tab Switcher */}
        <div className="flex justify-between items-center mb-6">
          <div className="flex bg-slate-950/80 p-1 border border-slate-800/80 rounded-2xl w-full">
            <button
              onClick={() => setActiveTab('swap')}
              className={`flex-1 py-2 px-3 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 ${
                activeTab === 'swap'
                  ? 'bg-gradient-to-r from-purple-600/30 to-blue-600/30 border border-purple-500/30 text-white shadow-lg'
                  : 'text-slate-400 hover:text-white border border-transparent'
              }`}
              id="tab-swap-select"
            >
              <ArrowDownUp className="w-3.5 h-3.5 text-purple-400" />
              Institutional FX Swap
            </button>
            <button
              onClick={() => setActiveTab('payment')}
              className={`flex-1 py-2 px-3 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 ${
                activeTab === 'payment'
                  ? 'bg-gradient-to-r from-purple-600/30 to-blue-600/30 border border-purple-500/30 text-white shadow-lg'
                  : 'text-slate-400 hover:text-white border border-transparent'
              }`}
              id="tab-payment-select"
            >
              <Send className="w-3.5 h-3.5 text-blue-400" />
              Send Live KII
            </button>
          </div>
        </div>

        {/* Tab 1: SWAP PORTAL */}
        {activeTab === 'swap' && (
          <div className="space-y-4 animate-fadeIn">
            <div>
              <h4 className="text-sm font-semibold text-white mb-1">Cross-Border Settlement Routing</h4>
              <p className="text-xs text-slate-400 mb-3">Swap stablecoins instantly to fund local currency corridors.</p>
            </div>

            {/* Input Box */}
            <div className="bg-slate-950/60 border border-slate-800/80 rounded-2xl p-4 transition-all focus-within:border-purple-500/40 relative">
              <div className="flex justify-between items-center text-xs text-slate-400 mb-1">
                <span>Source Asset</span>
                {walletConnected && (
                  <span className="cursor-pointer hover:text-white" onClick={handleMaxAmount}>
                    Balance: <span className="font-mono text-white">{balances[fromToken]?.toLocaleString(undefined, {minimumFractionDigits:2, maximumFractionDigits:4})} {fromToken}</span> (Max)
                  </span>
                )}
              </div>
              <div className="flex items-center justify-between gap-3">
                <input
                  type="number"
                  value={fromAmount}
                  onChange={(e) => setFromAmount(e.target.value)}
                  placeholder="0.0"
                  min="0"
                  className="bg-transparent text-2xl font-bold font-mono text-white outline-none w-full [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                  id="swap-amount-input"
                />
                <select
                  value={fromToken}
                  onChange={(e) => {
                    setFromToken(e.target.value);
                    if (e.target.value === toToken) {
                      setToToken(e.target.value === 'KUSD' ? 'KBRL' : 'KUSD');
                    }
                  }}
                  className="bg-slate-900 border border-slate-800 text-white font-mono text-sm font-semibold py-1.5 px-3 rounded-xl outline-none cursor-pointer"
                  id="swap-from-select"
                >
                  <option value="KUSD">KUSD ($)</option>
                  <option value="KII">KII (Native)</option>
                  <option value="KBRL">KBRL (R$)</option>
                  <option value="KMXN">KMXN ($)</option>
                  <option value="KCOP">KCOP ($)</option>
                  <option value="KEUR">KEUR (€)</option>
                  <option value="KGBP">KGBP (£)</option>
                </select>
              </div>
            </div>

            {/* Switch button */}
            <div className="flex justify-center -my-2 relative z-10">
              <button
                onClick={handleSwapTokens}
                className="p-2.5 bg-slate-900 border border-purple-500/20 hover:border-purple-500/40 rounded-xl text-purple-400 hover:text-purple-300 transition-all hover:scale-105"
                id="swap-switch-button"
              >
                <ArrowDownUp className="w-4 h-4" />
              </button>
            </div>

            {/* Output Box */}
            <div className="bg-slate-950/60 border border-slate-800/80 rounded-2xl p-4">
              <div className="flex justify-between items-center text-xs text-slate-400 mb-1">
                <span>Settlement Target (Estimated)</span>
                {walletConnected && (
                  <span>
                    Balance: <span className="font-mono">{balances[toToken]?.toLocaleString(undefined, {minimumFractionDigits:2, maximumFractionDigits:4})} {toToken}</span>
                  </span>
                )}
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-2xl font-bold font-mono text-white">
                  {toAmount > 0 ? toAmount.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 4}) : '0.00'}
                </span>
                <select
                  value={toToken}
                  onChange={(e) => {
                    setToToken(e.target.value);
                    if (e.target.value === fromToken) {
                      setFromToken(e.target.value === 'KUSD' ? 'KBRL' : 'KUSD');
                    }
                  }}
                  className="bg-slate-900 border border-slate-800 text-white font-mono text-sm font-semibold py-1.5 px-3 rounded-xl outline-none cursor-pointer"
                  id="swap-to-select"
                >
                  <option value="KUSD">KUSD ($)</option>
                  <option value="KII">KII (Native)</option>
                  <option value="KBRL">KBRL (R$)</option>
                  <option value="KMXN">KMXN ($)</option>
                  <option value="KCOP">KCOP ($)</option>
                  <option value="KEUR">KEUR (€)</option>
                  <option value="KGBP">KGBP (£)</option>
                </select>
              </div>
            </div>

            {/* Pricing metrics */}
            <div className="mt-5 space-y-2 border-t border-slate-900 pt-4 text-xs font-mono text-slate-400">
              <div className="flex justify-between">
                <span>Exchange Rate:</span>
                <span className="text-white">1 {fromToken} = {rate >= 1000 ? rate.toFixed(2) : rate.toFixed(5)} {toToken}</span>
              </div>
              <div className="flex justify-between">
                <span>Liquidity Slippage:</span>
                <span className={slippage > 0.01 ? 'text-amber-400' : 'text-emerald-400'}>
                  {(slippage * 100).toFixed(3)}%
                </span>
              </div>
              <div className="flex justify-between">
                <span>Routing Route:</span>
                <span className="text-slate-300 flex items-center gap-1">
                  <Globe className="w-3 h-3 text-cyan-400" />
                  {fromToken} → {toToken} Pool (KiiChain)
                </span>
              </div>
              <div className="flex justify-between">
                <span>Gas Estimation:</span>
                <span className="text-purple-400">&lt; 0.0001 KII (~$0.0004)</span>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: SEND LIVE KII PAYMENT */}
        {activeTab === 'payment' && (
          <div className="space-y-4 animate-fadeIn">
            <div>
              <h4 className="text-sm font-semibold text-white mb-1">Direct Value Transmissions</h4>
              <p className="text-xs text-slate-400 mb-3">Broadcast live gas-burning payments to any recipient wallet.</p>
            </div>

            {/* Recipient Input */}
            <div className="bg-slate-950/60 border border-slate-800/80 rounded-2xl p-4 transition-all focus-within:border-blue-500/40 relative">
              <label className="text-xs text-slate-400 mb-1.5 block">Recipient EVM / Kii Address</label>
              <input
                type="text"
                value={recipient}
                onChange={(e) => setRecipient(e.target.value)}
                placeholder={isRealWallet ? "0x..." : "kii1... or 0x..."}
                className={`bg-transparent text-sm font-bold font-mono text-white outline-none w-full ${recipientError ? 'text-red-400' : ''}`}
                id="payment-recipient-input"
              />
              {recipientError && (
                <div className="text-[10px] text-red-400/90 mt-1 flex items-center gap-1 font-mono">
                  <AlertCircle className="w-3 h-3" />
                  {recipientError}
                </div>
              )}
            </div>

            {/* Amount Input */}
            <div className="bg-slate-950/60 border border-slate-800/80 rounded-2xl p-4 transition-all focus-within:border-blue-500/40">
              <div className="flex justify-between items-center text-xs text-slate-400 mb-1">
                <span>Amount to Transfer</span>
                {walletConnected && (
                  <span className="cursor-pointer hover:text-white" onClick={handleMaxKii}>
                    Balance: <span className="font-mono text-white">{balances.KII?.toFixed(4)} KII</span> (Max)
                  </span>
                )}
              </div>
              <div className="flex items-center justify-between gap-3">
                <input
                  type="number"
                  value={paymentAmount}
                  onChange={(e) => setPaymentAmount(e.target.value)}
                  placeholder="0.0"
                  min="0.0001"
                  step="0.0001"
                  className="bg-transparent text-2xl font-bold font-mono text-white outline-none w-full [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                  id="payment-amount-input"
                />
                <span className="bg-slate-900 border border-slate-800 text-white font-mono text-sm font-bold py-1.5 px-3.5 rounded-xl">
                  KII
                </span>
              </div>
              <div className="text-[11px] text-slate-500 font-mono mt-1.5">
                ≈ ${(parseFloat(paymentAmount) * 4.2 || 0).toFixed(2)} USD
              </div>
            </div>

            {/* Premium Notice box */}
            <div className="p-3 bg-gradient-to-r from-blue-950/30 to-purple-950/30 border border-blue-500/10 rounded-2xl flex gap-2.5 items-start text-xs text-slate-300">
              <Shield className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-cyan-200">Ecosystem Health Multiplier</p>
                <p className="text-slate-400 leading-relaxed mt-0.5">
                  Real transaction activity strengthens the ecosystem by burning gas, rewarding Sentry validators, and increasing general velocity.
                </p>
              </div>
            </div>

            {/* Details */}
            <div className="space-y-1.5 border-t border-slate-900 pt-4 text-xs font-mono text-slate-400">
              <div className="flex justify-between">
                <span>Ecosystem Fee:</span>
                <span className="text-white">Burned in Gas</span>
              </div>
              <div className="flex justify-between">
                <span>Validator Protection:</span>
                <span className="text-cyan-400 flex items-center gap-1">
                  Active (Proof-of-Stake consensus)
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* FOOTER BUTTON ACTION */}
      <div className="mt-6">
        {walletConnected ? (
          activeTab === 'swap' ? (
            hasInsufficientSwapBalance ? (
              <button
                disabled
                className="w-full py-3.5 bg-red-950/20 border border-red-500/20 text-red-400 font-bold rounded-2xl flex justify-center items-center gap-2"
              >
                <AlertCircle className="w-4 h-4" /> Insufficient {fromToken} Balance
              </button>
            ) : (
              <button
                onClick={handleExecuteSwap}
                className="w-full py-3.5 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white font-bold rounded-2xl transition-all shadow-lg shadow-purple-950/40 hover:scale-[1.01] active:scale-[0.99] glow-purple flex justify-center items-center gap-2"
                id="execute-swap-button"
              >
                Confirm Swap Settlement
              </button>
            )
          ) : (
            hasInsufficientPayBalance ? (
              <button
                disabled
                className="w-full py-3.5 bg-red-950/20 border border-red-500/20 text-red-400 font-bold rounded-2xl flex justify-center items-center gap-2"
              >
                <AlertCircle className="w-4 h-4" /> Insufficient KII Balance
              </button>
            ) : recipientError || !recipient ? (
              <button
                disabled
                className="w-full py-3.5 bg-slate-900 border border-slate-800 text-slate-500 font-bold rounded-2xl flex justify-center items-center gap-2"
              >
                Enter Recipient Address
              </button>
            ) : (
              <button
                onClick={handleExecutePayment}
                className="w-full py-3.5 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-bold rounded-2xl transition-all shadow-lg shadow-blue-950/40 hover:scale-[1.01] active:scale-[0.99] glow-blue flex justify-center items-center gap-2"
                id="execute-payment-button"
              >
                Broadcast Payment Transaction
              </button>
            )
          )
        ) : (
          <div className="text-center py-4 px-3 border border-dashed border-purple-500/20 bg-purple-950/5 rounded-2xl">
            <p className="text-xs text-slate-400 mb-1">Ecosystem Web3 wallet connection required</p>
            <span className="text-[10px] text-purple-400 font-bold">Click "Link Web3 Wallet" or use Sandbox mode</span>
          </div>
        )}
      </div>
    </div>
  );
}
