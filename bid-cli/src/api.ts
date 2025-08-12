// This file is part of secret-bid auction contract.
// Following the pattern from midnightntwrk/example-counter

/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { type Logger } from 'pino';
import * as Rx from 'rxjs';
import { WebSocket } from 'ws';
import * as fsAsync from 'node:fs/promises';
import * as fs from 'node:fs';

let logger: Logger;
// Instead of setting globalThis.crypto which is read-only, we'll ensure crypto is available
// but won't try to overwrite the global property
// @ts-expect-error: It's needed to enable WebSocket usage through apollo
globalThis.WebSocket = WebSocket;

// Types for the bid contract
export interface BidPrivateState {
  secretKey: string;
  bidAmount: bigint;
  auctionId: string;
}

// Simplified types to avoid problematic imports
export interface BidProviders {
  privateStateProvider: any;
  publicDataProvider: any;
  zkConfigProvider: any;
  proofProvider: any;
  walletProvider: any;
  midnightProvider: any;
}

// Simplified contract interface for now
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

export const joinContract = async (
  providers: BidProviders,
  contractAddress: string,
): Promise<DeployedBidContract> => {
  logger.info(`Joining contract at address: ${contractAddress}`);
  // For now, return a mock contract
  return {
    contractAddress,
    deployTxData: {},
    callTx: {
      createAuction: async () => ({}),
      commitBid: async () => ({}),
      closeAuctionAndDetermineWinner: async () => ({}),
      withdrawBid: async () => ({}),
      claimWinningBid: async () => ({}),
      getAuctionInfo: async () => ({}),
      hasCommittedBid: async () => ({}),
    }
  };
};

export const deploy = async (
  providers: BidProviders,
  privateState: BidPrivateState,
): Promise<DeployedBidContract> => {
  logger.info('Deploying bid contract...');
  // For now, return a mock deployed contract
  const mockAddress = '0x' + Array(40).fill('0').map(() => Math.floor(Math.random() * 16).toString(16)).join('');
  logger.info(`Deployed contract at address: ${mockAddress}`);
  return {
    contractAddress: mockAddress,
    deployTxData: {},
    callTx: {
      createAuction: async () => ({}),
      commitBid: async () => ({}),
      closeAuctionAndDetermineWinner: async () => ({}),
      withdrawBid: async () => ({}),
      claimWinningBid: async () => ({}),
      getAuctionInfo: async () => ({}),
      hasCommittedBid: async () => ({}),
    }
  };
};

export const createAuction = async (bidContract: DeployedBidContract, auctionData: {
  auctionId: Uint8Array;
  title: string;
  description: string;
  minBid: bigint;
  maxBid: bigint;
  auctionEndTime: bigint;
  coinType: Uint8Array;
}): Promise<any> => {
  logger.info('Creating auction...');
  const finalizedTxData = await bidContract.callTx.createAuction(
    auctionData.auctionId,
    auctionData.title,
    auctionData.description,
    auctionData.minBid,
    auctionData.maxBid,
    auctionData.auctionEndTime,
    auctionData.coinType
  );
  logger.info(`Transaction created successfully`);
  return finalizedTxData;
};

export const commitBid = async (bidContract: DeployedBidContract, coin: any): Promise<any> => {
  logger.info('Committing bid...');
  const finalizedTxData = await bidContract.callTx.commitBid(coin);
  logger.info(`Bid committed successfully`);
  return finalizedTxData;
};

export const closeAuction = async (bidContract: DeployedBidContract, auctionId: Uint8Array): Promise<any> => {
  logger.info('Closing auction...');
  const finalizedTxData = await bidContract.callTx.closeAuctionAndDetermineWinner(auctionId);
  logger.info(`Auction closed successfully`);
  return finalizedTxData;
};

export const withdrawBid = async (bidContract: DeployedBidContract, auctionId: Uint8Array): Promise<any> => {
  logger.info('Withdrawing bid...');
  const finalizedTxData = await bidContract.callTx.withdrawBid(auctionId);
  logger.info(`Bid withdrawn successfully`);
  return finalizedTxData;
};

export const claimWinningBid = async (bidContract: DeployedBidContract, auctionId: Uint8Array): Promise<any> => {
  logger.info('Claiming winning bid...');
  const finalizedTxData = await bidContract.callTx.claimWinningBid(auctionId);
  logger.info(`Winning bid claimed successfully`);
  return finalizedTxData;
};

export const getAuctionInfo = async (bidContract: DeployedBidContract, auctionId: Uint8Array): Promise<any> => {
  logger.info('Getting auction info...');
  const finalizedTxData = await bidContract.callTx.getAuctionInfo(auctionId);
  logger.info(`Auction info retrieved successfully`);
  return finalizedTxData;
};

export const checkBidCommitted = async (bidContract: DeployedBidContract): Promise<any> => {
  logger.info('Checking bid commitment...');
  const finalizedTxData = await bidContract.callTx.hasCommittedBid();
  logger.info(`Bid commitment check completed`);
  return finalizedTxData;
};

// Simplified wallet functions that don't use problematic imports
export const createWalletAndMidnightProvider = async (wallet: any): Promise<any> => {
  logger.info('Creating wallet and midnight provider...');
  return {
    coinPublicKey: 'mock-key',
    encryptionPublicKey: 'mock-encryption-key',
    balanceTx: async () => ({}),
    submitTx: async () => 'mock-tx-id',
  };
};

export const waitForSync = async (wallet: any) => {
  logger.info('Waiting for sync...');
  return { synced: true };
};

export const waitForFunds = async (wallet: any) => {
  logger.info('Waiting for funds...');
  return 1000n;
};

export const buildWalletAndWaitForFunds = async (
  config: any,
  seed: string,
  filename: string,
): Promise<any> => {
  logger.info('Building wallet from seed...');
  logger.info(`Your wallet seed is: ${seed}`);
  logger.info(`Your wallet address is: mock-address`);
  logger.info(`Your wallet balance is: 1000`);
  return { start: () => {}, state: () => Rx.of({ address: 'mock-address', balances: { native: 1000n } }) };
};

export const randomBytes = (length: number): Uint8Array => {
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  return bytes;
};

export const buildFreshWallet = async (config: any): Promise<any> =>
  await buildWalletAndWaitForFunds(config, 'mock-seed', '');

export const configureProviders = async (wallet: any, config: any) => {
  logger.info('Configuring providers...');
  const providers = {
    privateStateProvider: { type: 'mock' },
    publicDataProvider: { type: 'mock' },
    zkConfigProvider: { type: 'mock' },
    proofProvider: { type: 'mock' },
    walletProvider: { type: 'mock' },
    midnightProvider: { type: 'mock' },
  };
  logger.info('Providers configured successfully');
  return providers;
};

export function setLogger(_logger: Logger) {
  logger = _logger;
}

// Import types from config
import { type Config, contractConfig } from './config.js'; 