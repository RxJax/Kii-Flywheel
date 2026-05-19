import React from 'react';
import { useFlywheel } from '../context/FlywheelContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Wallet, LogOut, CheckCircle, AlertTriangle, Coins, RefreshCw, Layers, Activity } from 'lucide-react';

export default function Header() {
  const { 
    walletConnected, 
    walletAddress, 
    balances, 
    connectWallet, 
    disconnectWallet, 
    claimFaucet,
    notifications,
    isRealWallet,
    isCorrectNetwork,
    refreshBalances,
    ecosystemLevel
  } = useFlywheel();

  const truncateAddress = (addr) => {
    if (!addr) return '';
    if (addr.startsWith('0x')) {
      return addr.substring(0, 6) + '...' + addr.substring(addr.length - 4);
    }
    return addr.substring(0, 7) + '...' + addr.substring(addr.length - 4);
  };

  return (
    <header className="relative z-40 border-b border-purple-500/10 bg-slate-950/80 backdrop-blur-md px-6 py-4">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Logo and Brand */}
        <div className="flex items-center gap-3">
          <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-tr from-purple-600 to-blue-500 shadow-lg shadow-purple-500/20">
            <Layers className="w-5 h-5 text-white" />
            <span className="absolute inset-0 rounded-xl border border-purple-400/30 animate-pulse"></span>
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-white m-0 flex items-center gap-1.5">
              KiiFlywheel 
              <span className={`text-[9px] font-mono font-bold border px-1.5 py-0.5 rounded ${
                walletConnected && isRealWallet 
                  ? 'text-emerald-400 border-emerald-500/30 bg-emerald-950/40' 
                  : 'text-purple-400 border-purple-500/20 bg-purple-950/40'
              }`}>
                {walletConnected && isRealWallet ? 'WEB3 LIVE' : 'TESTNET'}
              </span>
              <span className="text-[9px] font-mono font-bold border px-1.5 py-0.5 rounded text-cyan-400 border-cyan-500/20 bg-cyan-950/40 tracking-wider">
                RANK: {ecosystemLevel ? ecosystemLevel.toUpperCase() : 'WEAK'}
              </span>
            </h1>
            <p className="text-[10px] text-slate-400 tracking-wider uppercase">Financial Infrastructure Playground</p>
          </div>
        </div>

        {/* Live Network Pulse */}
        <div className="hidden lg:flex items-center gap-4 px-4 py-1.5 bg-slate-900/40 border border-slate-800/80 rounded-xl text-[10px] font-mono text-slate-400 shadow-inner">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2.5 w-2.5">
              <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${walletConnected && !isCorrectNetwork ? 'bg-red-400' : 'bg-emerald-400'}`}></span>
              <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${walletConnected && !isCorrectNetwork ? 'bg-red-500' : 'bg-emerald-500'}`}></span>
            </span>
            <span className="text-slate-300 font-bold tracking-widest uppercase">
              {walletConnected && !isCorrectNetwork ? 'Network Mismatch' : 'Oro Testnet Active'}
            </span>
          </div>
          <div className="border-l border-slate-800 h-4"></div>
          <div className="flex items-center gap-1.5">
            <Activity className="w-3.5 h-3.5 text-purple-400" />
            <span className="text-slate-500">AVG BLOCK:</span> 
            <span className="text-white font-bold text-xs">0.4s</span>
          </div>
          <div className="border-l border-slate-800 h-4"></div>
          <div className="flex items-center gap-1.5">
             <span className="text-slate-500">GAS:</span> 
             <span className="text-cyan-400 font-bold text-xs">2 Gwei</span>
          </div>
        </div>

        {/* Wallet Connection */}
        <div className="flex items-center gap-3 flex-wrap justify-center">
          {walletConnected ? (
            <>
              {/* Balances Display */}
              <div className="flex items-center gap-3 bg-slate-900/80 border border-purple-500/20 rounded-xl px-4 py-1.5 text-sm">
                <div className="flex items-center gap-1">
                  <span className="font-semibold text-purple-400 font-mono">
                    {typeof balances.KII === 'number' ? balances.KII.toFixed(4) : balances.KII}
                  </span>
                  <span className="text-xs text-slate-500 font-bold">KII</span>
                </div>
                {!isRealWallet && (
                  <>
                    <div className="border-l border-slate-800 h-4"></div>
                    <div className="flex items-center gap-1">
                      <span className="font-semibold text-cyan-400 font-mono">${balances.KUSD.toFixed(0)}</span>
                      <span className="text-xs text-slate-500 font-bold">KUSD</span>
                    </div>
                  </>
                )}
                {balances.veKII > 0 && (
                  <>
                    <div className="border-l border-slate-800 h-4"></div>
                    <div className="flex items-center gap-1">
                      <span className="font-semibold text-pink-400 font-mono">{balances.veKII.toFixed(0)}</span>
                      <span className="text-xs text-slate-500 font-bold">veKII</span>
                    </div>
                  </>
                )}
              </div>

              {/* Refresh balance button for Real Web3 Wallets */}
              {isRealWallet && (
                <button
                  onClick={() => refreshBalances(walletAddress, true)}
                  className="p-2 bg-slate-900/80 border border-slate-800 hover:border-slate-700 text-slate-400 hover:text-white rounded-xl transition-all"
                  title="Refresh live wallet balance"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
              )}

              {/* Faucet Link & Trigger */}
              <button 
                onClick={claimFaucet}
                className="flex items-center gap-1 px-3 py-1.5 bg-purple-950/40 hover:bg-purple-900/40 text-purple-300 border border-purple-500/30 rounded-xl text-xs transition-all hover:border-purple-400"
                title="Claim 100 testnet KII"
                id="faucet-button"
              >
                <Coins className="w-3.5 h-3.5" /> Faucet
              </button>

              {/* Connected Address dropdown/display */}
              <div className="flex items-center gap-2">
                <div className={`flex items-center gap-1.5 px-3 py-1.5 border rounded-xl text-xs font-mono text-slate-300 bg-slate-900 ${
                  isRealWallet ? 'border-emerald-500/20' : 'border-slate-800'
                }`}>
                  <div className={`w-2.5 h-2.5 rounded-full ${isRealWallet ? 'bg-emerald-500' : 'bg-purple-500'}`}></div>
                  {truncateAddress(walletAddress)}
                </div>
                <button 
                  onClick={disconnectWallet}
                  className="p-2 hover:bg-red-950/30 text-slate-400 hover:text-red-400 border border-slate-800 hover:border-red-900/30 rounded-xl transition-all"
                  title="Disconnect Wallet"
                  id="disconnect-button"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            </>
          ) : (
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={connectWallet}
              className="relative px-6 py-2 bg-gradient-to-r from-purple-600 via-fuchsia-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white text-sm font-semibold rounded-xl transition-all shadow-lg shadow-purple-950/60 glow-purple flex items-center gap-2"
              id="connect-wallet-header"
            >
              <Wallet className="w-4 h-4" /> Connect Wallet
              <span className="absolute inset-0 rounded-xl border border-white/20 animate-pulse"></span>
            </motion.button>
          )}
        </div>
      </div>

      {/* Real-time Notification System Overlays */}
      <div className="fixed top-6 right-6 z-50 flex flex-col gap-3 max-w-sm pointer-events-none">
        <AnimatePresence>
          {notifications.map((notification) => (
            <motion.div
              key={notification.id}
              initial={{ x: 50, opacity: 0, scale: 0.9 }}
              animate={{ x: 0, opacity: 1, scale: 1 }}
              exit={{ x: 50, opacity: 0, scale: 0.9 }}
              className="pointer-events-auto w-80 glass-panel border rounded-xl overflow-hidden shadow-lg p-4 flex gap-3 items-start"
              style={{
                borderColor: 
                  notification.type === 'success' ? 'rgba(16, 185, 129, 0.3)' :
                  notification.type === 'reward' ? 'rgba(236, 72, 153, 0.4)' :
                  notification.type === 'warning' ? 'rgba(245, 158, 11, 0.3)' :
                  notification.type === 'error' ? 'rgba(239, 68, 68, 0.3)' : 'rgba(168, 85, 247, 0.2)'
              }}
            >
              <div className="mt-0.5">
                {notification.type === 'success' && <CheckCircle className="w-5 h-5 text-emerald-400" />}
                {notification.type === 'reward' && <Coins className="w-5 h-5 text-pink-400" />}
                {notification.type === 'warning' && <AlertTriangle className="w-5 h-5 text-amber-400" />}
                {notification.type === 'error' && <AlertTriangle className="w-5 h-5 text-rose-500" />}
                {notification.type === 'info' && <RefreshCw className="w-5 h-5 text-purple-400" />}
              </div>
              <div className="flex-1">
                <h4 className="text-sm font-bold text-slate-100">{notification.title}</h4>
                <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">{notification.message}</p>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </header>
  );
}
