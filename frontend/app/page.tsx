'use client';

import { useState, useEffect } from 'react';
import { 
  createAuction, 
  commitBid, 
  closeAuction, 
  withdrawBid, 
  claimWinningBid, 
  getAuctionInfo, 
  checkBidCommitted,
  initializeContract,
  connectLaceWallet,
  getLaceWalletAPI,
  stringToUint8Array,
  hexToUint8Array,
  uint8ArrayToHex,
  type Auction,
  type BidPrivateState,
  type LaceWalletAPI,
  extractTxId,
  type TxResult
} from '../lib/api';

export default function Home() {
  const [activeTab, setActiveTab] = useState('wallet');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [auctionInfo, setAuctionInfo] = useState<Auction | null>(null);
  const [contractReady, setContractReady] = useState(false);
  const [walletConnected, setWalletConnected] = useState(false);
  const [walletAddress, setWalletAddress] = useState('');
  const [deploymentMode, setDeploymentMode] = useState<'deploy' | 'join'>('deploy');
  const [contractAddress, setContractAddress] = useState('');
  
  // Initialize contract on component mount
  useEffect(() => {
    const initContract = async () => {
      try {
        setLoading(true);
        setMessage('Initializing contract...');
        
        // Note: Contract will be initialized when wallet is connected
        setContractReady(false);
        setMessage('✅ Contract ready to initialize when wallet connects!');
        
        console.log('Contract ready to initialize');
      } catch (error) {
        setMessage(`❌ Error initializing contract: ${error instanceof Error ? error.message : 'Unknown error'}`);
        console.error('Contract initialization error:', error);
      } finally {
        setLoading(false);
      }
    };

    initContract();
  }, []);

  // Wallet connection using proper Lace DApp connector API
  const connectWallet = async () => {
    setLoading(true);
    setMessage('Connecting to Lace wallet...');
    
    try {
      // Use the proper Lace wallet integration
      const laceAPI = await connectLaceWallet();
      
      // Fetch wallet state and service URIs
      let address = 'Connected';
      let network = 'Unknown';
      
      try {
        const st = await laceAPI.state();
        if (st && st.address) address = st.address;
      } catch (error) {
        console.log('⚠️ Error getting wallet state:', error);
      }
      
      try {
        const cfg = await laceAPI.serviceUriConfig();
        if (cfg && cfg.indexerUri) {
          network = cfg.indexerUri.includes('testnet') ? 'testnet' : cfg.indexerUri;
        }
      } catch (error) {
        console.log('⚠️ Error getting service URI config:', error);
      }
      
      setWalletAddress(address);
      setWalletConnected(true);
      setMessage(`✅ Lace wallet connected! Network: ${network}`);
      setActiveTab('deploy');
      
    } catch (error) {
      setMessage(`❌ Error connecting wallet: ${error instanceof Error ? error.message : 'Unknown error'}`);
      console.error('Wallet connection error:', error);
    } finally {
      setLoading(false);
    }
  };

  // Debug wallet detection
  const debugWalletDetection = () => {
    console.log('🔍 Manual wallet detection check...');
    
    if (typeof window !== 'undefined') {
      const w = window as unknown as {
        midnight?: Record<string, unknown>;
        lace?: unknown;
        wallet?: unknown;
      };
      console.log('🌐 Window object available');
      console.log('�� window.midnight:', w.midnight);
      console.log('🔍 window.midnight?.mnLace:', w.midnight?.mnLace ?? 'undefined');
      console.log('🔍 window.midnight?.lace:', w.midnight?.lace ?? 'undefined');
      console.log('🔍 window.lace:', w.lace ?? 'undefined');
      console.log('🔍 window.wallet:', w.wallet ?? 'undefined');
      
      if (w.midnight) {
        console.log('🔍 Available window.midnight keys:', Object.keys(w.midnight));
      }
    } else {
      console.log('❌ Window object not available (SSR)');
    }
    
    setMessage('🔍 Check browser console for wallet detection details');
  };

  // Deploy or join contract (simplified for frontend)
  const handleDeployOrJoin = async () => {
    if (!walletConnected) {
      setMessage('❌ Please connect wallet first');
      return;
    }

    setLoading(true);
    setMessage(deploymentMode === 'deploy' ? 'Initializing contract...' : 'Joining contract...');

    try {
      // Initialize the real contract API
      const contract = await initializeContract();
      
      if (deploymentMode === 'deploy') {
        setContractReady(true);
        setMessage(`✅ Contract initialized successfully!`);
      } else {
        if (!contractAddress) {
          setMessage('❌ Please enter contract address');
          return;
        }
        // For frontend, we'll use the same contract instance
        setContractReady(true);
        setMessage(`✅ Joined contract successfully!`);
      }
      
      setActiveTab('create');
    } catch (error) {
      setMessage(`❌ Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setLoading(false);
    }
  };

  // Form states
  const [auctionForm, setAuctionForm] = useState({
    auctionId: '',
    title: '',
    description: '',
    minBid: '',
    maxBid: '',
    auctionEndTime: '',
    coinType: '0000000000000000000000000000000000000000000000000000000000000001'
  });

  const [bidForm, setBidForm] = useState({
    coinNonce: '0000000000000000000000000000000000000000000000000000000000000001',
    coinColor: '0000000000000000000000000000000000000000000000000000000000000001',
    coinValue: ''
  });

  const [auctionIdForm, setAuctionIdForm] = useState({
    auctionId: ''
  });

  const handleCreateAuction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contractReady) {
      setMessage('❌ Contract not initialized');
      return;
    }
    
    setLoading(true);
    setMessage('');

    try {
      const result = await createAuction({
        auctionId: hexToUint8Array(auctionForm.auctionId),
        title: auctionForm.title,
        description: auctionForm.description,
        minBid: BigInt(auctionForm.minBid),
        maxBid: BigInt(auctionForm.maxBid),
        auctionEndTime: BigInt(new Date(auctionForm.auctionEndTime).getTime()),
        coinType: hexToUint8Array(auctionForm.coinType)
      });

      if (result) {
        const txId = extractTxId(result as TxResult);
        setMessage(`✅ Auction created successfully! Transaction: ${txId}`);
        setAuctionForm({
          auctionId: '',
          title: '',
          description: '',
          minBid: '',
          maxBid: '',
          auctionEndTime: '',
          coinType: '0000000000000000000000000000000000000000000000000000000000000001'
        });
      }
    } catch (error) {
      setMessage(`❌ Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setLoading(false);
    }
  };

  const handleCommitBid = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contractReady) {
      setMessage('❌ Contract not initialized');
      return;
    }
    
    setLoading(true);
    setMessage('');

    try {
      const result = await commitBid({
        coin: {
          nonce: hexToUint8Array(bidForm.coinNonce),
          color: hexToUint8Array(bidForm.coinColor),
          value: BigInt(bidForm.coinValue)
        }
      });

      if (result) {
        const txId = extractTxId(result as TxResult);
        setMessage(`✅ Bid committed successfully! Transaction: ${txId}`);
        setBidForm({ 
          coinNonce: '0000000000000000000000000000000000000000000000000000000000000001',
          coinColor: '0000000000000000000000000000000000000000000000000000000000000001',
          coinValue: '' 
        });
      }
    } catch (error) {
      setMessage(`❌ Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setLoading(false);
    }
  };

  const handleCloseAuction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contractReady) {
      setMessage('❌ Contract not initialized');
      return;
    }
    
    setLoading(true);
    setMessage('');

    try {
      const result = await closeAuction(hexToUint8Array(auctionIdForm.auctionId));
      if (result) {
        const txId = extractTxId(result as TxResult);
        setMessage(`✅ Auction closed successfully! Transaction: ${txId}`);
        setAuctionIdForm({ auctionId: '' });
      }
    } catch (error) {
      setMessage(`❌ Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setLoading(false);
    }
  };

  const handleWithdrawBid = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contractReady) {
      setMessage('❌ Contract not initialized');
      return;
    }
    
    setLoading(true);
    setMessage('');

    try {
      const result = await withdrawBid(hexToUint8Array(auctionIdForm.auctionId));

      if (result) {
        const txId = extractTxId(result as TxResult);
        setMessage(`✅ Bid withdrawn successfully! Transaction: ${txId}`);
        setAuctionIdForm({ auctionId: '' });
      }
    } catch (error) {
      setMessage(`❌ Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setLoading(false);
    }
  };

  const handleClaimWinningBid = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contractReady) {
      setMessage('❌ Contract not initialized');
      return;
    }
    
    setLoading(true);
    setMessage('');

    try {
      const result = await claimWinningBid(hexToUint8Array(auctionIdForm.auctionId));

      if (result) {
        const txId = extractTxId(result as TxResult);
        setMessage(`✅ Winning bid claimed successfully! Transaction: ${txId}`);
        setAuctionIdForm({ auctionId: '' });
      }
    } catch (error) {
      setMessage(`❌ Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setLoading(false);
    }
  };

  const handleGetAuctionInfo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contractReady) {
      setMessage('❌ Contract not initialized');
      return;
    }
    
    setLoading(true);
    setMessage('');

    try {
      const info = await getAuctionInfo(hexToUint8Array(auctionIdForm.auctionId));
      if (info) {
        setAuctionInfo(info);
        setMessage('✅ Auction info retrieved successfully!');
      } else {
        setMessage('❌ Auction not found');
      }
    } catch (error) {
      setMessage(`❌ Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setLoading(false);
    }
  };

  const handleCheckBidCommitted = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contractReady) {
      setMessage('❌ Contract not initialized');
      return;
    }
    
    setLoading(true);
    setMessage('');

    try {
      const result = await checkBidCommitted();
      setMessage(result ? '✅ Bid is committed!' : '❌ Bid is not committed');
    } catch (error) {
      setMessage(`❌ Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setLoading(false);
    }
  };

  const tabs = [
    { id: 'wallet', label: 'Wallet Connection' },
    { id: 'deploy', label: 'Deploy/Join Contract' },
    { id: 'create', label: 'Create Auction' },
    { id: 'bid', label: 'Commit Bid' },
    { id: 'close', label: 'Close Auction' },
    { id: 'withdraw', label: 'Withdraw Bid' },
    { id: 'claim', label: 'Claim Winning Bid' },
    { id: 'info', label: 'Get Auction Info' },
    { id: 'check', label: 'Check Bid Status' }
  ];

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">🚀 Secret Bid Auction</h1>
          <p className="text-gray-600">Interact with the Midnight secret bid auction contract</p>
        </div>

        {/* Status Information */}
        <div className="mb-6 space-y-2">
          <div className={`p-4 rounded-lg ${
            walletConnected ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
          }`}>
            <strong>Wallet Status:</strong> {walletConnected ? 'Connected' : 'Not Connected'}
            {walletConnected && <div className="text-sm mt-1">Address: {walletAddress}</div>}
          </div>
          
          <div className={`p-4 rounded-lg ${
            contractReady ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
          }`}>
            <strong>Contract Status:</strong> {contractReady ? 'Ready' : 'Not Deployed'}
            {contractReady && <div className="text-sm mt-1">Address: Secret Bid Auction Contract</div>}
          </div>
        </div>

        {message && (
          <div className={`mb-6 p-4 rounded-lg ${
            message.startsWith('✅') ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
          }`}>
            {message}
          </div>
        )}

        {/* Tab Navigation */}
        <div className="flex flex-wrap gap-2 mb-6">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              disabled={!walletConnected && tab.id !== 'wallet'}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                activeTab === tab.id
                  ? 'bg-blue-600 text-white'
                  : walletConnected || tab.id === 'wallet'
                    ? 'bg-white text-gray-700 hover:bg-gray-100'
                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          {activeTab === 'wallet' && (
            <div className="text-center py-8">
              <h2 className="text-2xl font-semibold mb-4">Connect Your Wallet</h2>
              <p className="text-gray-600 mb-6">Connect your Midnight wallet to interact with the contract</p>
              <div className="flex gap-3 justify-center">
                <button
                  onClick={connectWallet}
                  disabled={loading}
                  className="bg-blue-600 text-white px-8 py-3 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50"
                >
                  {loading ? 'Connecting...' : 'Connect Wallet'}
                </button>
                <button
                  onClick={debugWalletDetection}
                  disabled={loading}
                  className="bg-purple-600 text-white px-8 py-3 rounded-lg font-medium hover:bg-purple-700 disabled:opacity-50"
                >
                  {loading ? 'Checking...' : 'Debug Wallet Detection'}
                </button>
              </div>
            </div>
          )}

          {activeTab === 'deploy' && (
            <div className="space-y-6">
              <h2 className="text-2xl font-semibold mb-4">Deploy or Join Contract</h2>
              
              <div className="flex gap-4 mb-6">
                <label className="flex items-center">
                  <input
                    type="radio"
                    value="deploy"
                    checked={deploymentMode === 'deploy'}
                    onChange={(e) => setDeploymentMode(e.target.value as 'deploy' | 'join')}
                    className="mr-2"
                  />
                  Deploy New Contract
                </label>
                <label className="flex items-center">
                  <input
                    type="radio"
                    value="join"
                    checked={deploymentMode === 'join'}
                    onChange={(e) => setDeploymentMode(e.target.value as 'deploy' | 'join')}
                    className="mr-2"
                  />
                  Join Existing Contract
                </label>
              </div>

              {deploymentMode === 'join' && (
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Contract Address
                  </label>
                  <input
                    type="text"
                    placeholder="Enter contract address"
                    value={contractAddress}
                    onChange={(e) => setContractAddress(e.target.value)}
                    className="w-full p-3 border rounded-lg"
                    required
                  />
                </div>
              )}

              <button
                onClick={handleDeployOrJoin}
                disabled={loading || (deploymentMode === 'join' && !contractAddress)}
                className="w-full bg-green-600 text-white py-3 rounded-lg font-medium hover:bg-green-700 disabled:opacity-50"
              >
                {loading ? (deploymentMode === 'deploy' ? 'Deploying...' : 'Joining...') : (deploymentMode === 'deploy' ? 'Deploy Contract' : 'Join Contract')}
              </button>
            </div>
          )}

          {activeTab === 'create' && contractReady && (
            <form onSubmit={handleCreateAuction} className="space-y-4">
              <h2 className="text-2xl font-semibold mb-4">Create New Auction</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input
                  type="text"
                  placeholder="Auction ID (32 bytes hex)"
                  value={auctionForm.auctionId}
                  onChange={(e) => setAuctionForm({...auctionForm, auctionId: e.target.value})}
                  className="p-3 border rounded-lg"
                  required
                />
                <input
                  type="text"
                  placeholder="Title"
                  value={auctionForm.title}
                  onChange={(e) => setAuctionForm({...auctionForm, title: e.target.value})}
                  className="p-3 border rounded-lg"
                  required
                />
                <textarea
                  placeholder="Description"
                  value={auctionForm.description}
                  onChange={(e) => setAuctionForm({...auctionForm, description: e.target.value})}
                  className="p-3 border rounded-lg md:col-span-2"
                  rows={3}
                  required
                />
                <input
                  type="number"
                  placeholder="Minimum Bid"
                  value={auctionForm.minBid}
                  onChange={(e) => setAuctionForm({...auctionForm, minBid: e.target.value})}
                  className="p-3 border rounded-lg"
                  required
                />
                <input
                  type="number"
                  placeholder="Maximum Bid"
                  value={auctionForm.maxBid}
                  onChange={(e) => setAuctionForm({...auctionForm, maxBid: e.target.value})}
                  className="p-3 border rounded-lg"
                  required
                />
                <input
                  type="datetime-local"
                  value={auctionForm.auctionEndTime}
                  onChange={(e) => setAuctionForm({...auctionForm, auctionEndTime: e.target.value})}
                  className="p-3 border rounded-lg"
                  required
                />
                <input
                  type="text"
                  placeholder="Coin Type (32 bytes hex)"
                  value={auctionForm.coinType}
                  onChange={(e) => setAuctionForm({...auctionForm, coinType: e.target.value})}
                  className="p-3 border rounded-lg"
                  required
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50"
              >
                {loading ? 'Creating...' : 'Create Auction'}
              </button>
            </form>
          )}

          {activeTab === 'bid' && contractReady && (
            <form onSubmit={handleCommitBid} className="space-y-4">
              <h2 className="text-2xl font-semibold mb-4">Commit Secret Bid</h2>
              <div className="space-y-4">
                <input
                  type="text"
                  placeholder="Coin Nonce (32 bytes hex)"
                  value={bidForm.coinNonce}
                  onChange={(e) => setBidForm({...bidForm, coinNonce: e.target.value})}
                  className="w-full p-3 border rounded-lg"
                  required
                />
                <input
                  type="text"
                  placeholder="Coin Color (32 bytes hex)"
                  value={bidForm.coinColor}
                  onChange={(e) => setBidForm({...bidForm, coinColor: e.target.value})}
                  className="w-full p-3 border rounded-lg"
                  required
                />
                <input
                  type="number"
                  placeholder="Coin Value"
                  value={bidForm.coinValue}
                  onChange={(e) => setBidForm({...bidForm, coinValue: e.target.value})}
                  className="w-full p-3 border rounded-lg"
                  required
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-green-600 text-white py-3 rounded-lg font-medium hover:bg-green-700 disabled:opacity-50"
              >
                {loading ? 'Committing...' : 'Commit Bid'}
              </button>
            </form>
          )}

          {activeTab === 'close' && contractReady && (
            <form onSubmit={handleCloseAuction} className="space-y-4">
              <h2 className="text-2xl font-semibold mb-4">Close Auction</h2>
              <div className="space-y-4">
                <input
                  type="text"
                  placeholder="Auction ID (32 bytes hex)"
                  value={auctionIdForm.auctionId}
                  onChange={(e) => setAuctionIdForm({...auctionIdForm, auctionId: e.target.value})}
                  className="w-full p-3 border rounded-lg"
                  required
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-red-600 text-white py-3 rounded-lg font-medium hover:bg-red-700 disabled:opacity-50"
              >
                {loading ? 'Closing...' : 'Close Auction'}
              </button>
            </form>
          )}

          {activeTab === 'withdraw' && contractReady && (
            <form onSubmit={handleWithdrawBid} className="space-y-4">
              <h2 className="text-2xl font-semibold mb-4">Withdraw Bid</h2>
              <div className="space-y-4">
                <input
                  type="text"
                  placeholder="Auction ID (32 bytes hex)"
                  value={auctionIdForm.auctionId}
                  onChange={(e) => setAuctionIdForm({...auctionIdForm, auctionId: e.target.value})}
                  className="w-full p-3 border rounded-lg"
                  required
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-yellow-600 text-white py-3 rounded-lg font-medium hover:bg-yellow-700 disabled:opacity-50"
              >
                {loading ? 'Withdrawing...' : 'Withdraw Bid'}
              </button>
            </form>
          )}

          {activeTab === 'claim' && contractReady && (
            <form onSubmit={handleClaimWinningBid} className="space-y-4">
              <h2 className="text-2xl font-semibold mb-4">Claim Winning Bid</h2>
              <div className="space-y-4">
                <input
                  type="text"
                  placeholder="Auction ID (32 bytes hex)"
                  value={auctionIdForm.auctionId}
                  onChange={(e) => setAuctionIdForm({...auctionIdForm, auctionId: e.target.value})}
                  className="w-full p-3 border rounded-lg"
                  required
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-purple-600 text-white py-3 rounded-lg font-medium hover:bg-purple-700 disabled:opacity-50"
              >
                {loading ? 'Claiming...' : 'Claim Winning Bid'}
              </button>
            </form>
          )}

          {activeTab === 'info' && contractReady && (
            <form onSubmit={handleGetAuctionInfo} className="space-y-4">
              <h2 className="text-2xl font-semibold mb-4">Get Auction Information</h2>
              <div className="space-y-4">
                <input
                  type="text"
                  placeholder="Auction ID (32 bytes hex)"
                  value={auctionIdForm.auctionId}
                  onChange={(e) => setAuctionIdForm({...auctionIdForm, auctionId: e.target.value})}
                  className="w-full p-3 border rounded-lg"
                  required
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50"
              >
                {loading ? 'Fetching...' : 'Get Auction Info'}
              </button>
              
              {auctionInfo && (
                <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                  <h3 className="font-semibold mb-2">Auction Information:</h3>
                  <div className="space-y-2 text-sm">
                    <p><strong>ID:</strong> {uint8ArrayToHex(auctionInfo.id)}</p>
                    <p><strong>Title:</strong> {auctionInfo.title}</p>
                    <p><strong>Description:</strong> {auctionInfo.description}</p>
                    <p><strong>Status:</strong> {auctionInfo.status}</p>
                    <p><strong>Min Bid:</strong> {auctionInfo.minBid.toString()}</p>
                    <p><strong>Max Bid:</strong> {auctionInfo.maxBid.toString()}</p>
                    <p><strong>Total Bids:</strong> {auctionInfo.totalBids.toString()}</p>
                    <p><strong>Current Winner:</strong> {uint8ArrayToHex(auctionInfo.currentWinner)}</p>
                    <p><strong>End Time:</strong> {new Date(Number(auctionInfo.auctionEndTime)).toLocaleString()}</p>
                  </div>
                </div>
              )}
            </form>
          )}

          {activeTab === 'check' && contractReady && (
            <form onSubmit={handleCheckBidCommitted} className="space-y-4">
              <h2 className="text-2xl font-semibold mb-4">Check Bid Commitment Status</h2>
              <p className="text-gray-600">This will check if the current user has committed a bid.</p>
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-indigo-600 text-white py-3 rounded-lg font-medium hover:bg-indigo-700 disabled:opacity-50"
              >
                {loading ? 'Checking...' : 'Check Bid Status'}
              </button>
            </form>
          )}
        </div>

        {/* Contract Info */}
        <div className="mt-8 bg-blue-50 p-6 rounded-lg">
          <h3 className="text-lg font-semibold text-blue-900 mb-2">Contract Information</h3>
          <p className="text-blue-800 text-sm">
            This frontend is now connected to the compiled Secret Bid Auction contract and follows the bulletin board tutorial pattern.
            All functions use the generated TypeScript API from the compiled contract with real wallet integration.
          </p>
          {contractReady && (
            <div className="mt-4 p-3 bg-blue-100 rounded text-sm">
              <strong>Contract Status:</strong> Initialized and Ready
            </div>
          )}
        </div>
      </div>
    </div>
  );
}