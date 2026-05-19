import React from 'react';
import { useFlywheel } from '../context/FlywheelContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, CheckCircle, ExternalLink, Loader2, X, Wallet, Network, AlertTriangle } from 'lucide-react';

export default function TransactionModal() {
  const { 
    txModal, 
    approveTransaction, 
    closeTxModal, 
    walletConnected, 
    isRealWallet,
    connectRealWeb3Wallet,
    connectSimulatedWallet,
    txError
  } = useFlywheel();

  const getTitle = () => {
    switch (txModal.type) {
      case 'connect': return 'Select Connection Type';
      case 'faucet': return 'Request Faucet Funds';
      case 'swap': return 'Confirm Swap';
      case 'lock': return 'Lock KII Tokens';
      case 'deposit': return 'Provide Liquidity';
      case 'claim': return 'Claim Yield Rewards';
      default: return 'Confirm Transaction';
    }
  };

  return (
    <AnimatePresence>
      {txModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          {/* Modal Card */}
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            className="w-full max-w-md border border-purple-500/30 rounded-2xl glass-panel overflow-hidden shadow-2xl relative"
          >
            {/* Header */}
            <div className="p-4 border-b border-purple-500/20 bg-purple-950/20 flex justify-between items-center">
              <div className="flex items-center gap-2 text-purple-400">
                <Shield className="w-5 h-5" />
                <span className="font-semibold tracking-wide text-sm uppercase">Kii Testnet Vault</span>
              </div>
              <button 
                onClick={closeTxModal}
                disabled={txModal.status === 'pending' && txModal.type !== 'connect'}
                className="text-slate-400 hover:text-white transition-colors"
                id="close-tx-modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content */}
            <div className="p-6">
              {txModal.type === 'connect' ? (
                /* ---------------- CONNECTION OPTIONS SCREEN ---------------- */
                <div className="flex flex-col items-center py-4">
                  <div className="w-12 h-12 rounded-xl bg-purple-500/10 border border-purple-400/30 flex items-center justify-center mb-4 text-purple-400">
                    <Wallet className="w-6 h-6 animate-pulse" />
                  </div>
                  <h3 className="text-lg font-bold text-white mb-1">Link Kii Wallet</h3>
                  <p className="text-xs text-slate-400 text-center mb-6 max-w-xs leading-relaxed">
                    Choose whether to connect your browser's Web3 extension to the actual testnet or use our interactive sandbox environment.
                  </p>

                  <div className="w-full space-y-3">
                    {/* Option 1: Real Web3 Wallet (DISABLED) */}
                    <button
                      disabled
                      className="w-full p-4 bg-slate-950/50 border border-slate-800 rounded-xl text-left transition-all flex items-start gap-3 relative overflow-hidden opacity-70 cursor-not-allowed"
                    >
                      <div className="absolute top-3 right-3 bg-purple-500/20 text-purple-400 border border-purple-500/30 text-[9px] font-bold px-2 py-0.5 rounded uppercase tracking-wider">
                        Coming Soon
                      </div>
                      <div className="p-2 rounded-lg bg-slate-900 text-slate-500 mt-0.5">
                        <Network className="w-5 h-5" />
                      </div>
                      <div className="flex-1">
                        <span className="text-xs font-bold text-slate-300 block">
                          Connect MetaMask / Rabby Wallet
                        </span>
                        <span className="text-[10px] text-slate-500 block mt-0.5 leading-snug pr-16">
                          Live Web3 integration is temporarily disabled. Please use the Sandbox mode.
                        </span>
                      </div>
                    </button>

                    {/* Option 2: Simulated Sandbox */}
                    <button
                      onClick={connectSimulatedWallet}
                      className="w-full p-4 bg-gradient-to-r from-purple-950/40 to-blue-950/40 hover:from-purple-900/40 hover:to-blue-900/40 border border-purple-500/30 hover:border-purple-400 rounded-xl text-left transition-all flex items-start gap-3 group relative"
                    >
                      <div className="absolute top-3 right-3 bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-[9px] font-bold px-2 py-0.5 rounded uppercase tracking-wider animate-pulse">
                        Recommended
                      </div>
                      <div className="p-2 rounded-lg bg-purple-500/20 text-purple-300 mt-0.5">
                        <Wallet className="w-5 h-5 group-hover:rotate-12 transition-transform" />
                      </div>
                      <div className="flex-1">
                        <span className="text-xs font-bold text-slate-100 block group-hover:text-purple-300 transition-colors">
                          Interactive Sandbox Environment
                        </span>
                        <span className="text-[10px] text-slate-400 block mt-0.5 leading-snug pr-16">
                          Frictionless simulation with no extensions needed. Explore the economic loops instantly!
                        </span>
                      </div>
                    </button>
                  </div>

                  {txError && (
                    <div className="mt-4 p-3 bg-red-950/20 border border-red-500/20 rounded-xl text-[10px] text-red-400 font-mono flex items-start gap-2 w-full text-left">
                      <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                      <span>{txError}</span>
                    </div>
                  )}
                </div>
              ) : txModal.status === 'error' ? (
                /* ---------------- ERROR SCREEN ---------------- */
                <div className="flex flex-col items-center text-center py-6">
                  <div className="w-16 h-16 bg-red-500/20 border border-red-500/50 rounded-full flex items-center justify-center text-red-400 mb-4 animate-bounce">
                    <AlertTriangle className="w-8 h-8" />
                  </div>

                  <h3 className="text-xl font-bold text-white mb-2">Transaction Failed</h3>
                  <p className="text-slate-400 text-xs mb-6 max-w-xs leading-relaxed">
                    {txError || 'The transaction request was rejected or failed on the Kii Chain Testnet.'}
                  </p>

                  <div className="w-full flex gap-3">
                    <button
                      onClick={approveTransaction}
                      className="flex-1 py-3 bg-purple-600 hover:bg-purple-500 text-white font-semibold rounded-xl transition-all"
                    >
                      Retry
                    </button>
                    <button
                      onClick={closeTxModal}
                      className="flex-1 py-3 bg-slate-800 hover:bg-slate-700 text-white font-semibold rounded-xl transition-all"
                    >
                      Dismiss
                    </button>
                  </div>
                </div>
              ) : txModal.status === 'pending' ? (
                /* ---------------- PENDING SCREEN ---------------- */
                <div className="flex flex-col items-center text-center py-6">
                  <div className="relative mb-6">
                    <Loader2 className="w-16 h-16 text-purple-500 animate-spin" />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Wallet className="w-6 h-6 text-purple-300 animate-pulse" />
                    </div>
                  </div>

                  <h3 className="text-xl font-bold text-white mb-2">{getTitle()}</h3>
                  <p className="text-slate-400 text-xs mb-6 max-w-xs leading-relaxed">
                    {isRealWallet 
                      ? 'Please authorize and confirm the self-transfer validation transaction in your Web3 browser extension.' 
                      : 'Please approve the transaction request in your simulated wallet provider.'}
                  </p>

                  {/* Tx Details Box */}
                  <div className="w-full text-left bg-slate-950/50 border border-slate-800 rounded-xl p-4 space-y-3 font-mono text-xs text-slate-400">
                    <div className="flex justify-between border-b border-slate-900 pb-2">
                      <span className="text-slate-500">NETWORK:</span>
                      <span className="text-purple-400 font-bold">Kii Testnet Oro</span>
                    </div>
                    <div className="flex justify-between border-b border-slate-900 pb-2">
                      <span className="text-slate-500">CHAIN ID:</span>
                      <span className="text-white">1336</span>
                    </div>
                    <div className="flex justify-between border-b border-slate-900 pb-2">
                      <span className="text-slate-500">RPC ENDPOINT:</span>
                      <span className="text-blue-400 truncate max-w-[200px]" title="json-rpc.uno.sentry.testnet.v3.kiivalidator.com">
                        json-rpc.uno.sentry.testnet.v3...
                      </span>
                    </div>

                    {txModal.type === 'swap' && txModal.details && (
                      <>
                        <div className="flex justify-between">
                          <span className="text-slate-500">ACTION:</span>
                          <span className="text-white">FX_SWAP</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500">PAYOUT:</span>
                          <span className="text-cyan-400 font-bold">{txModal.details.amount} {txModal.details.fromToken} → {txModal.details.output?.toFixed(4)} {txModal.details.toToken}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500">STABLE FEE:</span>
                          <span className="text-red-400">${txModal.details.fee} KUSD</span>
                        </div>
                      </>
                    )}

                    {txModal.type === 'lock' && txModal.details && (
                      <>
                        <div className="flex justify-between">
                          <span className="text-slate-500">ACTION:</span>
                          <span className="text-white">LOCK_VEKII</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500">LOCK AMOUNT:</span>
                          <span className="text-purple-400 font-bold">{txModal.details.amount} KII</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500">DURATION:</span>
                          <span className="text-white">{txModal.details.duration} Year(s)</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500">POWER MINT:</span>
                          <span className="text-pink-400 font-bold">+{txModal.details.veKiiGained?.toFixed(0)} veKII</span>
                        </div>
                      </>
                    )}

                    {txModal.type === 'deposit' && txModal.details && (
                      <>
                        <div className="flex justify-between">
                          <span className="text-slate-500">ACTION:</span>
                          <span className="text-white">PROVIDE_LP</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500">DEPOSIT:</span>
                          <span className="text-cyan-400 font-bold">${txModal.details.amount?.toLocaleString()} KUSD</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500">STRATEGY:</span>
                          <span className="text-white uppercase">{txModal.details.strategy}</span>
                        </div>
                      </>
                    )}

                    {txModal.type === 'claim' && txModal.details && (
                      <>
                        <div className="flex justify-between">
                          <span className="text-slate-500">ACTION:</span>
                          <span className="text-white">HARVEST_YIELD</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500">REWARD AMOUNT:</span>
                          <span className="text-emerald-400 font-bold">${txModal.details.amount} KUSD</span>
                        </div>
                      </>
                    )}

                    {txModal.type === 'faucet' && (
                      <>
                        <div className="flex justify-between">
                          <span className="text-slate-500">ACTION:</span>
                          <span className="text-white">DISBURSE_FAUCET</span>
                        </div>
                        <div className="flex justify-between text-cyan-400">
                          <span className="text-slate-500">METHOD:</span>
                          <span>Official On-chain Link</span>
                        </div>
                      </>
                    )}
                  </div>

                  <button
                    onClick={approveTransaction}
                    className="w-full mt-6 py-3 px-6 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white font-semibold rounded-xl transition-all shadow-lg shadow-purple-900/40 glow-purple flex justify-center items-center gap-2"
                    id="approve-tx"
                  >
                    <Shield className="w-4 h-4" /> Confirm Transaction
                  </button>
                </div>
              ) : (
                /* ---------------- SUCCESS SCREEN ---------------- */
                <div className="flex flex-col items-center text-center py-6">
                  <motion.div
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="w-16 h-16 bg-emerald-500/20 border border-emerald-500/50 rounded-full flex items-center justify-center text-emerald-400 mb-4"
                  >
                    <CheckCircle className="w-8 h-8" />
                  </motion.div>

                  <h3 className="text-xl font-bold text-white mb-2">Transaction Success</h3>
                  <p className="text-slate-400 text-xs mb-6 max-w-xs leading-relaxed">
                    {txModal.type === 'faucet' && isRealWallet
                      ? 'You will be redirected to KiiChain Official Faucet to claim your testnet KII tokens.'
                      : 'Ecosystem state has been securely synchronized with the validation ledger.'}
                  </p>

                  {txModal.hash && (
                    <div className="w-full bg-slate-950/50 border border-slate-800 rounded-xl p-4 space-y-3 font-mono text-xs text-left mb-6">
                      <div className="flex justify-between items-center text-slate-500">
                        <span>TX HASH:</span>
                        <span className="text-emerald-400 font-bold text-[10px] uppercase bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-500/20">Confirmed</span>
                      </div>
                      <div className="text-purple-400 break-all bg-black/60 p-2.5 rounded-lg border border-slate-900 select-all text-[11px] leading-tight shadow-inner">
                        {txModal.hash}
                      </div>
                      <div className="flex justify-between items-center border-t border-slate-900 pt-3 mt-1">
                        <span className="text-slate-500">GAS USED:</span>
                        <span className="text-white">~0.00021 KII</span>
                      </div>
                      <div className="flex justify-between items-center pt-1">
                        <span className="text-slate-500">EXPLORER:</span>
                        <a 
                          href={`https://explorer.kiichain.io/tx/${txModal.hash}`} 
                          target="_blank" 
                          rel="noreferrer"
                          className="text-blue-400 hover:text-blue-300 hover:underline flex items-center gap-1.5 font-sans font-bold bg-blue-950/30 px-2.5 py-1.5 rounded-lg border border-blue-500/20 transition-all hover:bg-blue-900/40"
                        >
                          View on block explorer <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </div>
                  )}

                  {txModal.type === 'faucet' && isRealWallet ? (
                    <a
                      href="https://explorer.kiichain.io/faucet"
                      target="_blank"
                      rel="noreferrer"
                      onClick={closeTxModal}
                      className="w-full py-3 px-6 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white font-semibold rounded-xl transition-all block text-center shadow-lg hover:scale-[1.01]"
                    >
                      Open Official Kii Faucet
                    </a>
                  ) : (
                    <button
                      onClick={closeTxModal}
                      className="w-full py-3 px-6 bg-slate-800 hover:bg-slate-700 text-white font-semibold rounded-xl transition-all"
                      id="close-tx-success"
                    >
                      Dismiss
                    </button>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
