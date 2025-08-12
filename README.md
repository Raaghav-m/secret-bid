# Secret Bid Auction - Complete Testing Guide

A complete implementation of a secret bid auction on Midnight Network, following the [Academy Module 6](https://docs.midnight.network/academy/module-6#test-your-dapp) testing workflow and [DApp connector API](https://docs.midnight.network/develop/reference/midnight-api/dapp-connector/) for Lace wallet integration.

## 🎯 **Complete Testing Workflow**

### 1. **Prerequisites**
- ✅ **Lace Wallet**: Install the Lace wallet browser extension
- ✅ **Docker**: For running the standalone local environment
- ✅ **Node.js**: For running the CLI and frontend

### 2. **Contract Compilation**
```bash
cd contract
compactc src/bid.compact src/managed/bid
npm run build
```

### 3. **Standalone Local Testing** (Recommended First Step)

Following the [Academy Module 6](https://docs.midnight.network/academy/module-6#test-your-dapp) pattern:

```bash
# Start the complete local environment
cd bid-cli
npm run standalone
```

This will:
- ✅ Start Docker containers (node, proof-server, indexer)
- ✅ Create a disposable wallet
- ✅ Deploy the contract locally
- ✅ Provide CLI interface for testing

### 4. **Frontend Testing with Lace Wallet**

```bash
# Start the frontend
cd frontend
npm run dev
```

The frontend includes:
- ✅ **Lace Wallet Integration**: Uses `window.midnight.lace.enable()` as per [DApp connector API](https://docs.midnight.network/develop/reference/midnight-api/dapp-connector/)
- ✅ **Local Proof Server**: Connects to `http://localhost:6300`
- ✅ **Real Contract Calls**: Uses compiled contract API
- ✅ **Full Auction Flow**: Create, bid, close, withdraw, claim

## 🏗️ **Architecture**

### **Contract (`bid.compact`)**
- **7 Circuits**: `createAuction`, `commitBid`, `closeAuctionAndDetermineWinner`, `withdrawBid`, `claimWinningBid`, `getAuctionInfo`, `hasCommittedBid`
- **3 Ledgers**: `auctions`, `auctionFunds`, `bidCommitments`
- **Witness Functions**: For private bid management and winner determination

### **Frontend Integration**
Following the [DApp connector API](https://docs.midnight.network/develop/reference/midnight-api/dapp-connector/):

```typescript
// Connect to Lace wallet
const api = await window.midnight.lace.enable();

// Check if already authorized
const isEnabled = await window.midnight.lace.isEnabled();

// Use for transactions
const result = await api.balanceAndProveTransaction(transaction);
const submittedTx = await api.submitTransaction(balancedAndProvenTransaction);
```

### **CLI Testing (`bid-cli`)**
- **Standalone Mode**: Complete local environment with Docker
- **Testnet Mode**: Connect to Midnight testnet
- **Real Contract Deployment**: Uses actual deployment APIs

## 🚀 **Testing Scenarios**

### **Scenario 1: Local Standalone Testing**
```bash
cd bid-cli
npm run standalone
# Follow CLI prompts to deploy and test contract
```

### **Scenario 2: Frontend with Lace Wallet**
```bash
cd frontend
npm run dev
# Open browser, connect Lace wallet, deploy contract, test auction flow
```

### **Scenario 3: Testnet Deployment**
```bash
cd bid-cli
npm run testnet-remote
# Deploy to actual Midnight testnet
```

## 📁 **Project Structure**

```
secret-bid/
├── contract/                 # Smart contract
│   ├── src/
│   │   ├── bid.compact      # Main contract
│   │   ├── witnesses.ts     # Witness functions
│   │   └── test/           # Unit tests
│   └── dist/               # Compiled TypeScript API
├── bid-cli/                # CLI for testing
│   ├── src/
│   │   ├── standalone.ts   # Local testing
│   │   ├── cli.ts         # Main CLI logic
│   │   └── api.ts         # Contract API
│   └── package.json
├── frontend/               # Next.js frontend
│   ├── app/
│   │   └── page.tsx       # Main UI
│   ├── lib/
│   │   └── api.ts         # Frontend API integration
│   └── package.json
├── standalone.yml          # Docker Compose for local testing
└── README.md
```

## 🔧 **Configuration**

### **Local Testing (standalone.yml)**
```yaml
services:
  proof-server:
    image: "midnightnetwork/proof-server:4.0.0"
    ports: ["6300"]
  indexer:
    image: 'midnightntwrk/indexer-standalone:2.1.1'
    ports: ['0:8088']
  node:
    image: 'midnightnetwork/midnight-node:0.12.0'
    ports: ["9944"]
```

### **Frontend Configuration**
- **Proof Server**: `http://localhost:6300`
- **Indexer**: `http://localhost:8088/api/v1/graphql`
- **Network**: Local (Undeployed) for testing

## 🎮 **Usage Examples**

### **Create Auction**
```typescript
const result = await createAuction(contract, {
  auctionId: hexToUint8Array("1234567890123456789012345678901234567890123456789012345678901234"),
  title: "My First Auction",
  description: "A test auction",
  minBid: 100n,
  maxBid: 1000n,
  auctionEndTime: BigInt(Date.now() + 3600000),
  coinType: hexToUint8Array("0000000000000000000000000000000000000000000000000000000000000001")
});
```

### **Commit Bid**
```typescript
const result = await commitBid(contract, {
  coin: {
    nonce: hexToUint8Array("0000000000000000000000000000000000000000000000000000000000000001"),
    color: hexToUint8Array("0000000000000000000000000000000000000000000000000000000000000001"),
    value: 500n
  }
});
```

## 🐛 **Troubleshooting**

### **Lace Wallet Issues**
- Ensure Lace wallet extension is installed and unlocked
- Check browser console for connection errors
- Verify wallet is on the correct network

### **Proof Server Issues**
- Verify Docker containers are running: `docker ps`
- Check logs: `docker logs bid-proof-server`
- Ensure port 6300 is available

### **Contract Deployment Issues**
- Verify contract compilation: `npm run build` in contract directory
- Check proof server connectivity
- Review CLI logs for detailed error messages

## 📚 **References**

- [Academy Module 6: Test Your DApp](https://docs.midnight.network/academy/module-6#test-your-dapp)
- [DApp Connector API](https://docs.midnight.network/develop/reference/midnight-api/dapp-connector/)
- [Front-End Integration](https://docs.midnight.network/academy/module-6)
- [Counter Example](https://github.com/midnightntwrk/example-counter)

## 🎯 **Next Steps**

1. **Complete Local Testing**: Use `npm run standalone` in bid-cli
2. **Frontend Integration**: Test with Lace wallet
3. **Testnet Deployment**: Deploy to Midnight testnet
4. **Production Ready**: Optimize and deploy to mainnet 