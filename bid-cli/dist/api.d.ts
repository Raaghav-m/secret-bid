import { type Logger } from 'pino';
export interface BidPrivateState {
    secretKey: string;
    bidAmount: bigint;
    auctionId: string;
}
export interface BidProviders {
    privateStateProvider: any;
    publicDataProvider: any;
    zkConfigProvider: any;
    proofProvider: any;
    walletProvider: any;
    midnightProvider: any;
}
export interface DeployedBidContract {
    contractAddress: string;
    deployTxData: any;
    callTx: {
        createAuction: (auctionId: Uint8Array, title: string, description: string, minBid: bigint, maxBid: bigint, auctionEndTime: bigint, coinType: Uint8Array) => Promise<any>;
        commitBid: (coin: any) => Promise<any>;
        closeAuctionAndDetermineWinner: (auctionId: Uint8Array) => Promise<any>;
        withdrawBid: (auctionId: Uint8Array) => Promise<any>;
        claimWinningBid: (auctionId: Uint8Array) => Promise<any>;
        getAuctionInfo: (auctionId: Uint8Array) => Promise<any>;
        hasCommittedBid: () => Promise<any>;
    };
}
export declare const joinContract: (providers: BidProviders, contractAddress: string) => Promise<DeployedBidContract>;
export declare const deploy: (providers: BidProviders, privateState: BidPrivateState) => Promise<DeployedBidContract>;
export declare const createAuction: (bidContract: DeployedBidContract, auctionData: {
    auctionId: Uint8Array;
    title: string;
    description: string;
    minBid: bigint;
    maxBid: bigint;
    auctionEndTime: bigint;
    coinType: Uint8Array;
}) => Promise<any>;
export declare const commitBid: (bidContract: DeployedBidContract, coin: any) => Promise<any>;
export declare const closeAuction: (bidContract: DeployedBidContract, auctionId: Uint8Array) => Promise<any>;
export declare const withdrawBid: (bidContract: DeployedBidContract, auctionId: Uint8Array) => Promise<any>;
export declare const claimWinningBid: (bidContract: DeployedBidContract, auctionId: Uint8Array) => Promise<any>;
export declare const getAuctionInfo: (bidContract: DeployedBidContract, auctionId: Uint8Array) => Promise<any>;
export declare const checkBidCommitted: (bidContract: DeployedBidContract) => Promise<any>;
export declare const createWalletAndMidnightProvider: (wallet: any) => Promise<any>;
export declare const waitForSync: (wallet: any) => Promise<{
    synced: boolean;
}>;
export declare const waitForFunds: (wallet: any) => Promise<bigint>;
export declare const buildWalletAndWaitForFunds: (config: any, seed: string, filename: string) => Promise<any>;
export declare const randomBytes: (length: number) => Uint8Array;
export declare const buildFreshWallet: (config: any) => Promise<any>;
export declare const configureProviders: (wallet: any, config: any) => Promise<{
    privateStateProvider: {
        type: string;
    };
    publicDataProvider: {
        type: string;
    };
    zkConfigProvider: {
        type: string;
    };
    proofProvider: {
        type: string;
    };
    walletProvider: {
        type: string;
    };
    midnightProvider: {
        type: string;
    };
}>;
export declare function setLogger(_logger: Logger): void;
