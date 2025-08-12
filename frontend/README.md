# Secret Bid Auction Frontend

A Next.js frontend for interacting with the Midnight Secret Bid Auction smart contract.

## Features

- **Wallet Integration**: Connect to Lace wallet or Midnight wallet
- **Local Development**: Uses local proof server for testing
- **Contract Deployment**: Deploy new contracts or join existing ones
- **Full Auction Flow**: Create, bid, close, withdraw, and claim auctions
- **Real Contract Calls**: Uses the compiled contract API with proper type safety

## Prerequisites

1. **Local Proof Server**: Make sure your proof server is running:
   ```bash
   docker run -p 6300:6300 midnightnetwork/proof-server -- 'midnight-proof-server --network testnet'
   ```

2. **Lace Wallet**: Install and set up the Lace wallet extension

3. **Contract Compilation**: The contract should be compiled:
   ```bash
   cd ../contract
   compactc src/bid.compact src/managed/bid
   npm run build
   ```

## Getting Started

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Start Development Server**:
```bash
npm run dev
   ```

3. **Connect Wallet**: 
   - Open the app in your browser
   - Click "Connect Wallet" to connect your Lace wallet
   - The app will detect and connect to your wallet

4. **Deploy/Join Contract**:
   - Choose to deploy a new contract or join an existing one
   - For local testing, deploy a new contract
   - The contract will be deployed using your local proof server

## Usage

### Wallet Connection
- The app automatically detects Lace wallet or Midnight wallet
- Falls back to mock wallet for testing if no wallet is available

### Contract Interaction
1. **Create Auction**: Set auction parameters and create a new auction
2. **Commit Bid**: Submit a secret bid with coin information
3. **Close Auction**: Close an auction and determine the winner
4. **Withdraw Bid**: Allow non-winners to withdraw their bids
5. **Claim Winning Bid**: Allow winners to claim their prizes
6. **Get Auction Info**: Query auction information
7. **Check Bid Status**: Verify if a bid has been committed

### Local Development
- Uses `LocalConfig` by default for local testing
- Connects to `http://localhost:6300` for proof server
- Uses `http://localhost:8081` for indexer (if running)

## Architecture

### API Integration
- Uses the compiled TypeScript API from the contract
- Follows the bulletin board tutorial pattern exactly
- Proper provider configuration for local development
- Real contract calls with proper error handling

### Wallet Integration
- Supports Lace wallet (primary)
- Fallback to Midnight wallet
- Mock wallet for testing
- Proper wallet state management

### Contract Deployment
- Real deployment using `deployContract` API
- Join existing contracts using `findDeployedContract`
- Proper private state management
- Transaction tracking and confirmation

## Development

### File Structure
```
frontend/
├── app/
│   └── page.tsx          # Main UI component
├── lib/
│   └── api.ts           # Contract API integration
└── README.md            # This file
```

### Key Components
- **Wallet Connection**: Handles Lace/Midnight wallet integration
- **Contract Deployment**: Manages contract deployment and joining
- **Auction Management**: Full auction lifecycle management
- **Real Contract Calls**: Direct integration with compiled contract API

### Testing
- Local proof server integration
- Mock wallet fallback
- Real contract function calls
- Proper error handling and user feedback

## Troubleshooting

### Wallet Connection Issues
- Make sure Lace wallet is installed and unlocked
- Check browser console for wallet detection errors
- Try refreshing the page if wallet doesn't connect

### Proof Server Issues
- Verify proof server is running on port 6300
- Check Docker logs for any errors
- Ensure network connectivity to localhost

### Contract Deployment Issues
- Verify contract is compiled (`npm run build` in contract directory)
- Check proof server is running and accessible
- Review browser console for detailed error messages

## Next Steps

1. **Real Wallet Integration**: Implement full Lace wallet API integration
2. **Local Indexer**: Set up local indexer for complete local testing
3. **Testnet Deployment**: Deploy to Midnight testnet
4. **UI Improvements**: Enhanced auction management interface
5. **Error Handling**: More robust error handling and user feedback
