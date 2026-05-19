import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';

const FlywheelContext = createContext();

export const useFlywheel = () => {
  const context = useContext(FlywheelContext);
  if (!context) {
    throw new Error('useFlywheel must be used within a FlywheelProvider');
  }
  return context;
};

export const FlywheelProvider = ({ children }) => {
  // --- WALLET STATE ---
  const [walletConnected, setWalletConnected] = useState(false);
  const [walletAddress, setWalletAddress] = useState('');
  const [isRealWallet, setIsRealWallet] = useState(false);
  const [isCorrectNetwork, setIsCorrectNetwork] = useState(false);
  const [txError, setTxError] = useState('');
  const [balances, setBalances] = useState({
    KII: 250,
    veKII: 0,
    KUSD: 1000,
    lockedKII: 0,
    KBRL: 0,
    KMXN: 0,
    KCOP: 0,
    KEUR: 0,
    KGBP: 0,
  });

  // --- SYSTEM METRICS ---
  const [metrics, setMetrics] = useState({
    totalVolume: 12450200,
    liquidityDepth: 5200000,
    kiiEarned: 45210,
    veKiiLocked: 15200,
    activeWallets: 1482,
    yieldGenerated: 234500,
    efficiency: 68,
  });

  // --- LIQUIDITY DEPOSIT STATE ---
  const [userDeposit, setUserDeposit] = useState(0); // deposited KUSD
  const [activeStrategy, setActiveStrategy] = useState('passive'); // 'passive' | 'active' | 'arbitrage'
  const [accruedYield, setAccruedYield] = useState(0); // real-time accrued KUSD yield

  // --- ACTIVE FLYWHEEL NODE ---
  const [activeNode, setActiveNode] = useState(0); // 0 to 5 represent the 6 flywheel nodes

  // --- TRANSACTION MODAL / QUEUE ---
  const [txModal, setTxModal] = useState({
    isOpen: false,
    type: '', // 'swap' | 'lock' | 'deposit' | 'claim' | 'faucet' | 'connect' | 'payment'
    status: 'pending', // 'pending' | 'success' | 'error'
    details: null,
    hash: '',
  });

  // --- RECENT SIMULATED TX FEED ---
  const [transactions, setTransactions] = useState([
    { id: 1, type: 'Swap', details: '15,000 KUSD → 13,820 KEUR', wallet: 'kii1px9...f89a', time: 'Just now', size: '$15,000' },
    { id: 2, type: 'Lock', details: 'locked 2,500 KII for 4 Years', wallet: 'kii18sh...22jd', time: '1 min ago', size: '2,500 KII' },
    { id: 3, type: 'Provide LP', details: 'Added $50,000 KUSD to Active Range', wallet: 'kii1llq...uu78', time: '3 mins ago', size: '$50,000' },
    { id: 4, type: 'Swap', details: '8,400 KGBP → 10,750 KUSD', wallet: 'kii1kkj...aa99', time: '5 mins ago', size: '$10,750' },
  ]);

  // --- QUEST SYSTEM ---
  const [quests, setQuests] = useState([
    { id: 'connect', title: 'Link Web3 Wallet', description: 'Connect live MetaMask/Rabby wallet or use simulated sandbox', progress: 0, max: 1, completed: false, reward: '50 KII' },
    { id: 'faucet', title: 'Acquire Faucet KII', description: 'Claim KII testnet tokens to power your transaction gas', progress: 0, max: 1, completed: false, reward: 'Activated Engine' },
    { id: 'payment', title: 'Send First Payment', description: 'Simulate or execute a real KII value payment to any recipient', progress: 0, max: 1, completed: false, reward: 'Ecosystem Activity' },
    { id: 'swap', title: 'Route FX Corridor', description: 'Swap USD to BRL, MXN, or COP to settle cross-border flows', progress: 0, max: 1, completed: false, reward: '100 KII' },
    { id: 'lock', title: 'Lock veKII Vault', description: 'Anchor native KII to boost your yield multiplier & voting power', progress: 0, max: 1, completed: false, reward: 'Yield Multiplier' },
    { id: 'milestone', title: 'Ecosystem Dominance', description: 'Boost flywheel efficiency to 85% to reach scale milestones', progress: 0, max: 1, completed: false, reward: 'Institutional Rank' },
  ]);

  // --- NOTIFICATION STACK ---
  const [notifications, setNotifications] = useState([]);

  // Trigger temporary notification
  const addNotification = (title, message, type = 'info') => {
    const id = Date.now();
    setNotifications((prev) => [...prev, { id, title, message, type }]);
    setTimeout(() => {
      setNotifications((prev) => prev.filter((n) => n.id !== id));
    }, 4500);
  };

  // --- CALCULATION RULES ---
  const getLockMultiplier = () => {
    if (balances.lockedKII === 0) return 1.0;
    const ratio = balances.lockedKII / (balances.KII + balances.lockedKII || 1);
    return (1.0 + ratio * 4.0).toFixed(2);
  };

  const getSlippage = (amountUSD) => {
    const baseSlippage = 0.001;
    const impact = amountUSD / metrics.liquidityDepth;
    return Math.max(0.0001, baseSlippage + impact * 2.5);
  };

  const getSwapFeePercent = () => {
    const eff = metrics.efficiency / 100;
    return Math.max(0.02, 0.3 - eff * 0.28).toFixed(3);
  };

  const getStrategyAPY = (strategy) => {
    const baseAPY = {
      passive: 4.5,
      active: 8.2,
      arbitrage: 14.5,
    };
    const multiplier = 1 + (metrics.efficiency - 50) / 100;
    return (baseAPY[strategy] * multiplier).toFixed(1);
  };

  // --- REAL KII CHAIN RPC BALANCES ---
  const fetchRealKiiBalance = async (address) => {
    try {
      const response = await fetch('https://json-rpc.uno.sentry.testnet.v3.kiivalidator.com', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jsonrpc: '2.0',
          method: 'eth_getBalance',
          params: [address, 'latest'],
          id: 1,
        }),
      });
      const data = await response.json();
      if (data && data.result) {
        const hexVal = data.result;
        const decVal = parseInt(hexVal, 16);
        return parseFloat((decVal / 1e18).toFixed(4));
      }
    } catch (err) {
      console.error('Error fetching real KII balance:', err);
    }
    return 0;
  };

  const refreshBalances = async (addr = walletAddress, isReal = isRealWallet) => {
    if (isReal && addr) {
      const realKii = await fetchRealKiiBalance(addr);
      setBalances((b) => ({ ...b, KII: realKii }));
    }
  };

  // --- WALLET ACTIONS ---
  const connectWallet = () => {
    if (walletConnected) return;
    setTxModal({
      isOpen: true,
      type: 'connect',
      status: 'pending',
      details: { name: 'Kii Testnet Oro Connection' },
      hash: '',
    });
  };

  const connectSimulatedWallet = () => {
    setWalletConnected(true);
    setIsRealWallet(false);
    setIsCorrectNetwork(true);
    const generatedAddress = 'kii1' + Array.from({ length: 38 }, () => Math.floor(Math.random() * 36).toString(36)).join('');
    setWalletAddress(generatedAddress);
    setBalances({ KII: 250, veKII: 0, KUSD: 1000, lockedKII: 0 });
    completeQuest('connect');
    setTxModal({ isOpen: false, type: '', status: 'pending', details: null, hash: '' });
    addNotification('Wallet Connected', 'Linked to simulated Kii Sandbox.', 'success');
  };

  const connectRealWeb3Wallet = async () => {
    setTxError('');
    if (!window.ethereum) {
      setTxError('No Web3 wallet provider detected. Please install MetaMask!');
      addNotification('Wallet Error', 'MetaMask not detected in browser.', 'error');
      return;
    }

    try {
      // 1. Request accounts
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      const address = accounts[0];

      // 2. Network verification
      const chainId = await window.ethereum.request({ method: 'eth_chainId' });
      const kiiChainIdHex = '0x538'; // 1336 in hex

      if (chainId !== kiiChainIdHex) {
        try {
          await window.ethereum.request({
            method: 'wallet_switchEthereumChain',
            params: [{ chainId: kiiChainIdHex }],
          });
        } catch (switchError) {
          // Chain not added to wallet, try adding it
          if (switchError.code === 4902 || switchError.message?.includes('Unrecognized chain')) {
            await window.ethereum.request({
              method: 'wallet_addEthereumChain',
              params: [
                {
                  chainId: kiiChainIdHex,
                  chainName: 'Kii Testnet Oro',
                  nativeCurrency: {
                    name: 'KII',
                    symbol: 'KII',
                    decimals: 18,
                  },
                  rpcUrls: ['https://json-rpc.uno.sentry.testnet.v3.kiivalidator.com'],
                  blockExplorerUrls: ['https://explorer.kiichain.io'],
                },
              ],
            });
          } else {
            throw switchError;
          }
        }
      }

      const realKii = await fetchRealKiiBalance(address);
      setWalletAddress(address);
      setIsRealWallet(true);
      setIsCorrectNetwork(true);
      setBalances((b) => ({ ...b, KII: realKii }));
      setWalletConnected(true);
      completeQuest('connect');
      setTxModal({ isOpen: false, type: '', status: 'pending', details: null, hash: '' });
      addNotification('EVM Wallet Connected', 'Successfully connected to Kii Testnet Oro.', 'success');
    } catch (err) {
      console.error(err);
      setTxError(err.message || 'Failed to authenticate wallet.');
      addNotification('Web3 Connection Failed', err.message || 'User rejected request.', 'error');
    }
  };

  // Auto-listen to MetaMask events
  useEffect(() => {
    if (window.ethereum) {
      const handleAccounts = async (accounts) => {
        if (accounts.length === 0) {
          disconnectWallet();
        } else {
          const addr = accounts[0];
          setWalletAddress(addr);
          const realKii = await fetchRealKiiBalance(addr);
          setBalances((b) => ({ ...b, KII: realKii }));
        }
      };

      const handleChain = (chainIdHex) => {
        const isKii = chainIdHex === '0x538';
        setIsCorrectNetwork(isKii);
        if (!isKii) {
          addNotification('Incorrect Network', 'Please switch your wallet back to Kii Testnet Oro (Chain ID 1336).', 'warning');
        }
      };

      window.ethereum.on('accountsChanged', handleAccounts);
      window.ethereum.on('chainChanged', handleChain);

      return () => {
        if (window.ethereum.removeListener) {
          window.ethereum.removeListener('accountsChanged', handleAccounts);
          window.ethereum.removeListener('chainChanged', handleChain);
        }
      };
    }
  }, [walletConnected]);

  // Live balance polling for real wallets
  useEffect(() => {
    if (!walletConnected || !isRealWallet || !walletAddress) return;

    refreshBalances(walletAddress, true);

    const pollInterval = setInterval(() => {
      refreshBalances(walletAddress, true);
    }, 8000);

    return () => clearInterval(pollInterval);
  }, [walletConnected, isRealWallet, walletAddress]);

  const disconnectWallet = () => {
    setWalletConnected(false);
    setIsRealWallet(false);
    setWalletAddress('');
    setBalances({ KII: 250, veKII: 0, KUSD: 1000, lockedKII: 0 });
    setUserDeposit(0);
    setAccruedYield(0);
    addNotification('Wallet Disconnected', 'Disconnected from Kii Chain Network.', 'warning');
  };

  const claimFaucet = () => {
    if (!walletConnected) {
      addNotification('Wallet Required', 'Please connect your wallet first.', 'warning');
      return;
    }
    setTxModal({
      isOpen: true,
      type: 'faucet',
      status: 'pending',
      details: { amount: '100 KII' },
      hash: '',
    });
  };

  // --- SWAP TRANSACTION ---
  const executeSwap = (fromToken, toToken, amount, targetOutput) => {
    if (!walletConnected) {
      addNotification('Wallet Required', 'Please connect your wallet to execute trades.', 'warning');
      return;
    }

    const valueInUSD = fromToken === 'KII' ? amount * 4.2 : amount;
    const feePct = getSwapFeePercent();
    const feeAmount = (valueInUSD * (feePct / 100)).toFixed(4);

    setTxModal({
      isOpen: true,
      type: 'swap',
      status: 'pending',
      details: {
        fromToken,
        toToken,
        amount,
        output: targetOutput,
        fee: feeAmount,
        valueInUSD,
      },
      hash: '',
    });
  };

  // --- veKII LOCK TRANSACTION ---
  const executeLock = (amount, durationYears) => {
    if (!walletConnected) {
      addNotification('Wallet Required', 'Please connect your wallet.', 'warning');
      return;
    }
    if (balances.KII < amount) {
      addNotification('Insufficient Balance', 'You do not have enough KII to lock.', 'error');
      return;
    }

    let durationMultiplier = 1;
    if (durationYears === 2) durationMultiplier = 2.5;
    else if (durationYears === 4) durationMultiplier = 5;

    const veKiiGained = amount * durationMultiplier;

    setTxModal({
      isOpen: true,
      type: 'lock',
      status: 'pending',
      details: {
        amount,
        duration: durationYears,
        veKiiGained,
      },
      hash: '',
    });
  };

  // --- SEND KII PAYMENT ---
  const executePayment = (recipient, amount) => {
    if (!walletConnected) {
      addNotification('Wallet Required', 'Please connect your wallet first.', 'warning');
      return;
    }
    if (balances.KII < amount) {
      addNotification('Insufficient Balance', 'You do not have enough KII to execute this payment.', 'error');
      return;
    }

    setTxModal({
      isOpen: true,
      type: 'payment',
      status: 'pending',
      details: {
        recipient,
        amount,
      },
      hash: '',
    });
  };

  // --- PROVIDE LIQUIDITY / STRATEGY DEPOSIT ---
  const executeDeposit = (amount, strategy) => {
    if (!walletConnected) {
      addNotification('Wallet Required', 'Please connect your wallet.', 'warning');
      return;
    }
    if (balances.KUSD < amount) {
      addNotification('Insufficient KUSD', 'You do not have enough KUSD to deposit.', 'error');
      return;
    }

    setTxModal({
      isOpen: true,
      type: 'deposit',
      status: 'pending',
      details: {
        amount,
        strategy,
      },
      hash: '',
    });
  };

  // --- CLAIM YIELD ---
  const executeClaim = () => {
    if (!walletConnected || accruedYield <= 0) return;

    setTxModal({
      isOpen: true,
      type: 'claim',
      status: 'pending',
      details: {
        amount: accruedYield.toFixed(4),
      },
      hash: '',
    });
  };

  // --- APPROVE TRANSACTION ---
  const approveTransaction = async () => {
    setTxModal((prev) => ({ ...prev, status: 'pending' }));
    setTxError('');

    try {
      let finalTxHash = '';

      if (isRealWallet) {
        if (!window.ethereum) {
          throw new Error('EVM Wallet not found.');
        }

        // Switch/verify network first
        const currentChainId = await window.ethereum.request({ method: 'eth_chainId' });
        if (currentChainId !== '0x538') {
          await window.ethereum.request({
            method: 'wallet_switchEthereumChain',
            params: [{ chainId: '0x538' }],
          });
        }

        if (txModal.type === 'payment') {
          // Real on-chain value-transfer transaction to recipient!
          const { recipient, amount } = txModal.details;
          const amountWei = BigInt(Math.floor(parseFloat(amount) * 1e18));
          const valueHex = '0x' + amountWei.toString(16);
          const txParams = {
            from: walletAddress,
            to: recipient,
            value: valueHex,
            data: '0x' + Array.from("KiiChain Payment: Flywheel Sandbox").map(c => c.charCodeAt(0).toString(16).padStart(2, '0')).join(''),
          };

          const txHash = await window.ethereum.request({
            method: 'eth_sendTransaction',
            params: [txParams],
          });
          finalTxHash = txHash;
        } else {
          // Real self-transfer with transaction payload recorded in data hex
          const amountWei = BigInt(Math.floor(0.0001 * 1e18));
          const valueHex = '0x' + amountWei.toString(16);
          const payloadStr = JSON.stringify(txModal.details || { action: txModal.type });
          const txParams = {
            from: walletAddress,
            to: walletAddress,
            value: valueHex,
            data: '0x' + Array.from(payloadStr).map(c => c.charCodeAt(0).toString(16).padStart(2, '0')).join(''),
          };

          const txHash = await window.ethereum.request({
            method: 'eth_sendTransaction',
            params: [txParams],
          });
          finalTxHash = txHash;
        }
      } else {
        // Mock transaction delay
        await new Promise((resolve) => setTimeout(resolve, 1500));
        finalTxHash = '0x' + Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join('');
      }

      setTxModal((prev) => {
        const type = prev.type;
        const details = prev.details;

        if (type === 'faucet') {
          if (!isRealWallet) {
            setBalances((b) => ({ ...b, KII: b.KII + 100 }));
          }
          addNotification('Faucet Action Executed', 'Please refresh real KII balance if on-chain faucet was used.', 'success');
        } 
        
        else if (type === 'swap') {
          const { fromToken, toToken, amount, output, valueInUSD } = details;
          
          setBalances((b) => {
            const next = { ...b };
            if (fromToken === 'KII') {
              if (!isRealWallet) next.KII = Math.max(0, next.KII - amount);
            } else {
              next[fromToken] = Math.max(0, (next[fromToken] || 0) - amount);
            }
            
            if (toToken === 'KII') {
              if (!isRealWallet) next.KII += output;
            } else {
              next[toToken] = (next[toToken] || 0) + output;
            }
            
            return next;
          });

          setMetrics((m) => {
            const addedVol = parseFloat(valueInUSD);
            const kiiReward = addedVol * 0.05 * getLockMultiplier();
            
            if (!isRealWallet) {
              setBalances((b) => ({ ...b, KII: b.KII + kiiReward }));
            }
            setTimeout(() => {
              addNotification('KII Rewards Earned', `+${kiiReward.toFixed(2)} KII credited from trading flywheel!`, 'reward');
            }, 1000);

            const newVol = m.totalVolume + addedVol;
            const newKiiEarned = m.kiiEarned + kiiReward;
            const efficiencyGain = Math.min(99, m.efficiency + (addedVol / 100000));

            return {
              ...m,
              totalVolume: newVol,
              kiiEarned: newKiiEarned,
              efficiency: Math.round(efficiencyGain),
            };
          });

          const newTx = {
            id: Date.now(),
            type: 'Swap',
            details: `${amount} ${fromToken} → ${output.toFixed(2)} ${toToken}`,
            wallet: walletAddress.substring(0, 8) + '...' + walletAddress.substring(walletAddress.length - 4),
            time: 'Just now',
            size: `$${parseFloat(valueInUSD).toLocaleString()}`,
          };
          setTransactions((prevTxs) => [newTx, ...prevTxs.slice(0, 8)]);

          completeQuest('swap');
          triggerConfetti(0.2);
          addNotification('Transaction Complete', `Swapped ${amount} ${fromToken} for ${output.toFixed(2)} ${toToken}.`, 'success');
        } 
        
        else if (type === 'lock') {
          const { amount, duration, veKiiGained } = details;
          if (!isRealWallet) {
            setBalances((b) => ({
              ...b,
              KII: Math.max(0, b.KII - amount),
              lockedKII: b.lockedKII + amount,
              veKII: b.veKII + veKiiGained,
            }));
          } else {
            setBalances((b) => ({
              ...b,
              lockedKII: b.lockedKII + amount,
              veKII: b.veKII + veKiiGained,
            }));
          }

          setMetrics((m) => {
            const nextLocked = m.veKiiLocked + veKiiGained;
            const newEff = Math.min(99, m.efficiency + (amount / 50));
            return {
              ...m,
              veKiiLocked: nextLocked,
              efficiency: Math.round(newEff),
              liquidityDepth: m.liquidityDepth + (amount * 4.2),
            };
          });

          const newTx = {
            id: Date.now(),
            type: 'Lock veKII',
            details: `Locked ${amount} KII for ${duration} Year${duration > 1 ? 's' : ''}`,
            wallet: walletAddress.substring(0, 8) + '...' + walletAddress.substring(walletAddress.length - 4),
            time: 'Just now',
            size: `${amount} KII`,
          };
          setTransactions((prevTxs) => [newTx, ...prevTxs.slice(0, 8)]);

          completeQuest('lock');
          triggerConfetti(0.4);
          addNotification('Lock Secured', `Locked ${amount} KII for ${duration} years to mint ${veKiiGained.toFixed(0)} veKII.`, 'success');
        } 

        else if (type === 'payment') {
          const { recipient, amount } = details;
          if (!isRealWallet) {
            setBalances((b) => ({
              ...b,
              KII: Math.max(0, b.KII - amount),
            }));
          }

          setMetrics((m) => {
            const extraVolume = amount * 4.2; // in USD equivalent
            const newEfficiency = Math.min(99, m.efficiency + 3);
            return {
              ...m,
              totalVolume: m.totalVolume + extraVolume,
              activeWallets: m.activeWallets + 1,
              efficiency: Math.round(newEfficiency),
            };
          });

          const newTx = {
            id: Date.now(),
            type: 'Payment',
            details: `Sent ${amount} KII to ${recipient.substring(0, 6)}...${recipient.substring(recipient.length - 4)}`,
            wallet: walletAddress.substring(0, 8) + '...' + walletAddress.substring(walletAddress.length - 4),
            time: 'Just now',
            size: `${amount} KII`,
          };
          setTransactions((prevTxs) => [newTx, ...prevTxs.slice(0, 8)]);

          completeQuest('payment');
          triggerConfetti(0.3);
          addNotification('Payment Confirmed', `Sent ${amount} KII to recipient.`, 'success');
        }
        
        else if (type === 'deposit') {
          const { amount, strategy } = details;
          setBalances((b) => ({
            ...b,
            KUSD: Math.max(0, b.KUSD - amount),
          }));
          setUserDeposit((d) => d + amount);
          setActiveStrategy(strategy);

          setMetrics((m) => {
            const nextLiquidity = m.liquidityDepth + amount;
            const nextEff = Math.min(99, m.efficiency + (amount / 1000));
            return {
              ...m,
              liquidityDepth: nextLiquidity,
              efficiency: Math.round(nextEff),
            };
          });

          const newTx = {
            id: Date.now(),
            type: 'Deposit LP',
            details: `Deposited $${amount.toLocaleString()} into ${strategy.toUpperCase()} strategy`,
            wallet: walletAddress.substring(0, 8) + '...' + walletAddress.substring(walletAddress.length - 4),
            time: 'Just now',
            size: `$${amount.toLocaleString()}`,
          };
          setTransactions((prevTxs) => [newTx, ...prevTxs.slice(0, 8)]);

          addNotification('Liquidity Provided', `Deposited $${amount.toLocaleString()} into Market Making Yield.`, 'success');
        } 
        
        else if (type === 'claim') {
          const { amount } = details;
          setBalances((b) => ({
            ...b,
            KUSD: b.KUSD + parseFloat(amount),
          }));
          setAccruedYield(0);

          triggerConfetti(0.3);
          addNotification('Yield Claimed', `Harvested $${amount} KUSD stablecoin rewards.`, 'success');
        }

        // Trigger balance refresh for real wallets in 3 seconds
        if (isRealWallet) {
          setTimeout(() => refreshBalances(walletAddress, true), 3000);
        }

        return { ...prev, status: 'success', hash: finalTxHash };
      });
    } catch (err) {
      console.error(err);
      setTxError(err.message || 'Transaction rejected or failed.');
      setTxModal((prev) => ({ ...prev, status: 'error' }));
      addNotification('Blockchain Error', err.message || 'Transaction rejected.', 'error');
    }
  };

  const closeTxModal = () => {
    setTxModal((prev) => ({ ...prev, isOpen: false }));
  };

  // --- QUEST COMPLETION HELPER ---
  const completeQuest = (questId) => {
    setQuests((prevQuests) =>
      prevQuests.map((q) => {
        if (q.id === questId && !q.completed) {
          if (questId === 'connect') {
            if (!isRealWallet) setBalances((b) => ({ ...b, KII: b.KII + 50 }));
          } else if (questId === 'swap') {
            if (!isRealWallet) setBalances((b) => ({ ...b, KII: b.KII + 100 }));
          } else if (questId === 'payment') {
            if (!isRealWallet) setBalances((b) => ({ ...b, KII: b.KII + 25 }));
          }
          addNotification('Quest Completed!', `Unlocked Badge: ${q.title}!`, 'success');
          return { ...q, progress: q.max, completed: true };
        }
        return q;
      })
    );
  };

  // --- CONFETTI EFFECT ---
  const triggerConfetti = (originY = 0.5) => {
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: originY },
      colors: ['#a855f7', '#3b82f6', '#06b6d4', '#e879f9'],
    });
  };

  // --- AUTO-FAUCET BALANCE INCREASE DETECTOR ---
  const prevKiiRef = useRef(balances.KII);
  useEffect(() => {
    if (walletConnected && balances.KII > prevKiiRef.current) {
      triggerConfetti(0.35);
      addNotification('Flywheel Activated!', 'Real testnet KII detected. The sandbox engine is now alive!', 'success');
      completeQuest('faucet');
    }
    prevKiiRef.current = balances.KII;
  }, [balances.KII, walletConnected]);

  // --- REAL-TIME ACCRUING STABLECOIN YIELD ---
  useEffect(() => {
    if (userDeposit <= 0) return;

    const tickRateMs = 1000;
    const interval = setInterval(() => {
      const apy = getStrategyAPY(activeStrategy);
      const secondsInYear = 31536000;
      const speedUpFactor = 15000;
      const yieldPerSec = (userDeposit * (apy / 100) / secondsInYear) * speedUpFactor;

      setAccruedYield((prev) => prev + yieldPerSec);
      
      setMetrics((m) => ({
        ...m,
        yieldGenerated: m.yieldGenerated + yieldPerSec,
      }));
    }, tickRateMs);

    return () => clearInterval(interval);
  }, [userDeposit, activeStrategy, metrics.efficiency]);

  // --- SYSTEM SIMULATION CLOCK (BACKGROUND ECONOMICS) ---
  useEffect(() => {
    const loopInterval = setInterval(() => {
      setActiveNode((prev) => (prev + 1) % 6);
    }, 4000);
    return () => clearInterval(loopInterval);
  }, []);

  // background trading activity by bots
  useEffect(() => {
    const bgBotActivity = setInterval(() => {
      const randomVol = Math.floor(Math.random() * 85000) + 15000;
      
      setMetrics((m) => {
        const decay = Math.random() > 0.6 ? -1 : 0;
        const volumeGain = Math.floor(randomVol / 10000);
        const nextEff = Math.max(45, Math.min(99, m.efficiency + decay + (volumeGain > 5 ? 1 : 0)));
        const newLiquidity = m.liquidityDepth + (randomVol * 0.1);

        return {
          ...m,
          totalVolume: m.totalVolume + randomVol,
          activeWallets: m.activeWallets + (Math.random() > 0.7 ? 1 : 0),
          yieldGenerated: m.yieldGenerated + (randomVol * 0.001),
          efficiency: nextEff,
          liquidityDepth: newLiquidity,
        };
      });

      if (Math.random() > 0.4) {
        const bots = ['kii1hja...99da', 'kii12sa...k22l', 'kii1pp8...zz56', 'kii18ee...a029'];
        const pairs = ['KUSD → KEUR', 'KGBP → KUSD', 'KII → KUSD', 'KUSD → KCHF'];
        const chosenBot = bots[Math.floor(Math.random() * bots.length)];
        const chosenPair = pairs[Math.floor(Math.random() * pairs.length)];
        const mockAmt = (Math.random() * 25000 + 1000).toFixed(0);
        const outputAmt = (mockAmt * (1 - getSlippage(mockAmt))).toFixed(0);

        setTransactions((prevTxs) => [
          {
            id: Date.now(),
            type: 'Swap',
            details: `${parseInt(mockAmt).toLocaleString()} ${chosenPair.split(' → ')[0]} → ${parseInt(outputAmt).toLocaleString()} ${chosenPair.split(' → ')[1]}`,
            wallet: chosenBot,
            time: 'Just now',
            size: `$${parseInt(mockAmt).toLocaleString()}`,
          },
          ...prevTxs.slice(0, 8),
        ]);
      }
    }, 7000);

    return () => clearInterval(bgBotActivity);
  }, [walletAddress, metrics.efficiency]);

  // check if efficiency is high for quest
  useEffect(() => {
    if (metrics.efficiency >= 85) {
      completeQuest('milestone');
    }
  }, [metrics.efficiency]);

  // dynamic level calculation
  const getEcosystemLevel = () => {
    const completed = quests.filter((q) => q.completed).length;
    if (completed <= 1) return 'Weak';
    if (completed <= 3) return 'Growing';
    if (completed <= 5) return 'Strong';
    return 'Dominating';
  };

  const ecosystemLevel = getEcosystemLevel();

  return (
    <FlywheelContext.Provider
      value={{
        walletConnected,
        walletAddress,
        isRealWallet,
        isCorrectNetwork,
        txError,
        balances,
        metrics,
        userDeposit,
        activeStrategy,
        accruedYield,
        activeNode,
        txModal,
        transactions,
        quests,
        notifications,
        ecosystemLevel,
        getLockMultiplier,
        getSlippage,
        getSwapFeePercent,
        getStrategyAPY,
        connectWallet,
        connectSimulatedWallet,
        connectRealWeb3Wallet,
        disconnectWallet,
        claimFaucet,
        refreshBalances,
        executeSwap,
        executeLock,
        executePayment,
        executeDeposit,
        executeClaim,
        approveTransaction,
        closeTxModal,
      }}
    >
      {children}
    </FlywheelContext.Provider>
  );
};
