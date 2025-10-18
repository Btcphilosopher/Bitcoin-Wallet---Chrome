import React, { useState, useEffect } from 'react';
import { Wallet, Zap, Send, QrCode, Copy, ArrowDownToLine, Settings, Eye, EyeOff } from 'lucide-react';

const BitcoinLightningWallet = () => {
  const [activeTab, setActiveTab] = useState('wallet');
  const [showBalance, setShowBalance] = useState(true);
  const [network, setNetwork] = useState('bitcoin');
  const [wallet, setWallet] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [sendAmount, setSendAmount] = useState('');
  const [sendAddress, setSendAddress] = useState('');
  const [invoiceAmount, setInvoiceAmount] = useState('');
  
  // Initialize wallet on mount
  useEffect(() => {
    const savedWallet = loadWallet();
    if (!savedWallet) {
      const newWallet = generateWallet();
      setWallet(newWallet);
      saveWallet(newWallet);
    } else {
      setWallet(savedWallet);
    }
    
    const savedTxs = loadTransactions();
    setTransactions(savedTxs);
  }, []);
  
  // Generate a new wallet
  const generateWallet = () => {
    const btcAddress = 'bc1q' + generateRandomString(39);
    const lnAddress = generateRandomString(64);
    return {
      btcAddress,
      lnAddress,
      btcBalance: 0.00125,
      lnBalance: 50000,
      seed: generateSeedPhrase()
    };
  };
  
  const generateSeedPhrase = () => {
    const words = ['abandon', 'ability', 'able', 'about', 'above', 'absent', 'absorb', 'abstract', 'absurd', 'abuse', 'access', 'accident'];
    return Array.from({length: 12}, () => words[Math.floor(Math.random() * words.length)]).join(' ');
  };
  
  const generateRandomString = (length) => {
    const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
    return Array.from({length}, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  };
  
  // Storage functions (in-memory simulation)
  const [storage] = useState({});
  
  const saveWallet = (w) => {
    storage.wallet = w;
  };
  
  const loadWallet = () => {
    return storage.wallet || null;
  };
  
  const loadTransactions = () => {
    return storage.transactions || [];
  };
  
  const saveTransaction = (tx) => {
    const txs = [...transactions, tx];
    storage.transactions = txs;
    setTransactions(txs);
  };
  
  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    alert('Copied to clipboard!');
  };
  
  const handleSend = () => {
    if (!sendAmount || !sendAddress) {
      alert('Please enter amount and address');
      return;
    }
    
    const tx = {
      id: 'tx_' + Date.now(),
      type: 'send',
      network,
      amount: parseFloat(sendAmount),
      address: sendAddress,
      timestamp: new Date().toISOString(),
      status: 'confirmed'
    };
    
    if (network === 'bitcoin') {
      setWallet({...wallet, btcBalance: wallet.btcBalance - parseFloat(sendAmount)});
    } else {
      setWallet({...wallet, lnBalance: wallet.lnBalance - parseFloat(sendAmount)});
    }
    
    saveTransaction(tx);
    setSendAmount('');
    setSendAddress('');
    alert('Transaction sent!');
  };
  
  const generateInvoice = () => {
    if (!invoiceAmount) {
      alert('Please enter amount');
      return;
    }
    
    const invoice = 'lnbc' + invoiceAmount + '1' + generateRandomString(80);
    alert(`Lightning Invoice Generated:\n\n${invoice}`);
  };
  
  if (!wallet) {
    return <div className="flex items-center justify-center h-screen bg-gradient-to-br from-orange-50 to-yellow-50">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto"></div>
        <p className="mt-4 text-gray-600">Initializing wallet...</p>
      </div>
    </div>;
  }
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-yellow-50 p-4">
      <div className="max-w-md mx-auto bg-white rounded-2xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-orange-500 to-yellow-500 p-6 text-white">
          <div className="flex justify-between items-center mb-4">
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <Wallet className="w-6 h-6" />
              Crypto Wallet
            </h1>
            <Settings className="w-6 h-6 cursor-pointer hover:rotate-90 transition-transform" />
          </div>
          
          {/* Network Toggle */}
          <div className="flex gap-2 mb-4">
            <button
              onClick={() => setNetwork('bitcoin')}
              className={`flex-1 py-2 px-4 rounded-lg font-semibold transition-all ${
                network === 'bitcoin' 
                  ? 'bg-white text-orange-500 shadow-lg' 
                  : 'bg-orange-400 text-white hover:bg-orange-300'
              }`}
            >
              Bitcoin
            </button>
            <button
              onClick={() => setNetwork('lightning')}
              className={`flex-1 py-2 px-4 rounded-lg font-semibold transition-all flex items-center justify-center gap-1 ${
                network === 'lightning' 
                  ? 'bg-white text-yellow-500 shadow-lg' 
                  : 'bg-yellow-400 text-white hover:bg-yellow-300'
              }`}
            >
              <Zap className="w-4 h-4" />
              Lightning
            </button>
          </div>
          
          {/* Balance */}
          <div className="text-center">
            <p className="text-sm opacity-90 mb-1">Balance</p>
            <div className="flex items-center justify-center gap-2">
              <p className="text-3xl font-bold">
                {showBalance 
                  ? network === 'bitcoin' 
                    ? `${wallet.btcBalance.toFixed(8)} BTC` 
                    : `${wallet.lnBalance.toLocaleString()} sats`
                  : '••••••••'}
              </p>
              <button onClick={() => setShowBalance(!showBalance)}>
                {showBalance ? <Eye className="w-5 h-5" /> : <EyeOff className="w-5 h-5" />}
              </button>
            </div>
            {network === 'bitcoin' && (
              <p className="text-sm opacity-75 mt-1">≈ ${(wallet.btcBalance * 67000).toFixed(2)}</p>
            )}
          </div>
        </div>
        
        {/* Tab Navigation */}
        <div className="flex border-b">
          <button
            onClick={() => setActiveTab('wallet')}
            className={`flex-1 py-3 font-semibold ${
              activeTab === 'wallet' 
                ? 'text-orange-500 border-b-2 border-orange-500' 
                : 'text-gray-500'
            }`}
          >
            Wallet
          </button>
          <button
            onClick={() => setActiveTab('send')}
            className={`flex-1 py-3 font-semibold ${
              activeTab === 'send' 
                ? 'text-orange-500 border-b-2 border-orange-500' 
                : 'text-gray-500'
            }`}
          >
            Send
          </button>
          <button
            onClick={() => setActiveTab('receive')}
            className={`flex-1 py-3 font-semibold ${
              activeTab === 'receive' 
                ? 'text-orange-500 border-b-2 border-orange-500' 
                : 'text-gray-500'
            }`}
          >
            Receive
          </button>
        </div>
        
        {/* Content */}
        <div className="p-6">
          {activeTab === 'wallet' && (
            <div>
              <h3 className="text-lg font-semibold mb-4">Recent Transactions</h3>
              {transactions.length === 0 ? (
                <div className="text-center py-8 text-gray-400">
                  <p>No transactions yet</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {transactions.slice().reverse().map((tx) => (
                    <div key={tx.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-full ${tx.type === 'send' ? 'bg-red-100' : 'bg-green-100'}`}>
                          {tx.type === 'send' ? 
                            <Send className="w-4 h-4 text-red-500" /> : 
                            <ArrowDownToLine className="w-4 h-4 text-green-500" />
                          }
                        </div>
                        <div>
                          <p className="font-semibold">{tx.type === 'send' ? 'Sent' : 'Received'}</p>
                          <p className="text-xs text-gray-500">{new Date(tx.timestamp).toLocaleString()}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className={`font-semibold ${tx.type === 'send' ? 'text-red-500' : 'text-green-500'}`}>
                          {tx.type === 'send' ? '-' : '+'}{tx.amount} {tx.network === 'bitcoin' ? 'BTC' : 'sats'}
                        </p>
                        <p className="text-xs text-gray-500">{tx.status}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
          
          {activeTab === 'send' && (
            <div>
              <h3 className="text-lg font-semibold mb-4">Send {network === 'bitcoin' ? 'Bitcoin' : 'Lightning'}</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {network === 'bitcoin' ? 'Bitcoin Address' : 'Lightning Invoice'}
                  </label>
                  <input
                    type="text"
                    value={sendAddress}
                    onChange={(e) => setSendAddress(e.target.value)}
                    placeholder={network === 'bitcoin' ? 'bc1q...' : 'lnbc...'}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Amount ({network === 'bitcoin' ? 'BTC' : 'sats'})
                  </label>
                  <input
                    type="number"
                    value={sendAmount}
                    onChange={(e) => setSendAmount(e.target.value)}
                    placeholder="0.00"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  />
                </div>
                <button
                  onClick={handleSend}
                  className="w-full bg-gradient-to-r from-orange-500 to-yellow-500 text-white py-3 rounded-lg font-semibold hover:shadow-lg transition-all flex items-center justify-center gap-2"
                >
                  <Send className="w-5 h-5" />
                  Send Payment
                </button>
              </div>
            </div>
          )}
          
          {activeTab === 'receive' && (
            <div>
              <h3 className="text-lg font-semibold mb-4">Receive {network === 'bitcoin' ? 'Bitcoin' : 'Lightning'}</h3>
              {network === 'bitcoin' ? (
                <div className="space-y-4">
                  <div className="bg-gray-100 p-4 rounded-lg flex items-center justify-center">
                    <QrCode className="w-32 h-32 text-gray-400" />
                  </div>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <p className="text-sm text-gray-600 mb-2">Your Bitcoin Address</p>
                    <p className="font-mono text-sm break-all">{wallet.btcAddress}</p>
                  </div>
                  <button
                    onClick={() => copyToClipboard(wallet.btcAddress)}
                    className="w-full bg-gray-800 text-white py-3 rounded-lg font-semibold hover:bg-gray-700 transition-all flex items-center justify-center gap-2"
                  >
                    <Copy className="w-5 h-5" />
                    Copy Address
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Amount (sats)
                    </label>
                    <input
                      type="number"
                      value={invoiceAmount}
                      onChange={(e) => setInvoiceAmount(e.target.value)}
                      placeholder="1000"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    />
                  </div>
                  <button
                    onClick={generateInvoice}
                    className="w-full bg-gradient-to-r from-orange-500 to-yellow-500 text-white py-3 rounded-lg font-semibold hover:shadow-lg transition-all flex items-center justify-center gap-2"
                  >
                    <Zap className="w-5 h-5" />
                    Generate Invoice
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BitcoinLightningWallet;
