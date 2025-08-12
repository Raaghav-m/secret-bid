// This file is part of secret-bid auction contract.
// Following the pattern from midnightntwrk/example-counter

import { stdin as input, stdout as output } from 'node:process';
import { createInterface, type Interface } from 'node:readline/promises';
import { type Logger } from 'pino';
import { type StartedDockerComposeEnvironment, type DockerComposeEnvironment } from 'testcontainers';
import { type BidProviders, type DeployedBidContract } from './api';
import { type Config, StandaloneConfig } from './config';
import * as api from './api';

let logger: Logger;

/**
 * This seed gives access to tokens minted in the genesis block of a local development node - only
 * used in standalone networks to build a wallet with initial funds.
 */
const GENESIS_MINT_WALLET_SEED = '0000000000000000000000000000000000000000000000000000000000000001';

const DEPLOY_OR_JOIN_QUESTION = `
You can do one of the following:
  1. Deploy a new bid contract
  2. Join an existing bid contract
  3. Exit
Which would you like to do? `;

const MAIN_LOOP_QUESTION = `
You can do one of the following:
  1. Create Auction
  2. Commit Bid
  3. Close Auction
  4. Withdraw Bid
  5. Claim Winning Bid
  6. Get Auction Info
  7. Check Bid Committed
  8. Exit
Which would you like to do? `;

const join = async (providers: BidProviders, rli: Interface): Promise<DeployedBidContract> => {
  const contractAddress = await rli.question('What is the contract address (in hex)? ');
  return await api.joinContract(providers, contractAddress);
};

const deployOrJoin = async (providers: BidProviders, rli: Interface): Promise<DeployedBidContract | null> => {
  while (true) {
    const choice = await rli.question(DEPLOY_OR_JOIN_QUESTION);
    switch (choice) {
      case '1':
        return await api.deploy(providers, { secretKey: '', bidAmount: 0n, auctionId: '' });
      case '2':
        return await join(providers, rli);
      case '3':
        logger.info('Exiting...');
        return null;
      default:
        logger.error(`Invalid choice: ${choice}`);
    }
  }
};

const mainLoop = async (providers: BidProviders, rli: Interface): Promise<void> => {
  const bidContract = await deployOrJoin(providers, rli);
  if (bidContract === null) {
    return;
  }
  while (true) {
    const choice = await rli.question(MAIN_LOOP_QUESTION);
    switch (choice) {
      case '1':
        await createAuction(bidContract, rli);
        break;
      case '2':
        await commitBid(bidContract, rli);
        break;
      case '3':
        await closeAuction(bidContract, rli);
        break;
      case '4':
        await withdrawBid(bidContract, rli);
        break;
      case '5':
        await claimWinningBid(bidContract, rli);
        break;
      case '6':
        await getAuctionInfo(bidContract, rli);
        break;
      case '7':
        await checkBidCommitted(bidContract, rli);
        break;
      case '8':
        logger.info('Exiting...');
        return;
      default:
        logger.error(`Invalid choice: ${choice}`);
    }
  }
};

const createAuction = async (bidContract: DeployedBidContract, rli: Interface): Promise<void> => {
  try {
    const auctionId = await rli.question('Enter auction ID (32 bytes hex): ');
    const title = await rli.question('Enter auction title: ');
    const description = await rli.question('Enter auction description: ');
    const minBid = BigInt(await rli.question('Enter minimum bid amount: '));
    const maxBid = BigInt(await rli.question('Enter maximum bid amount: '));
    const auctionEndTime = BigInt(await rli.question('Enter auction end time (timestamp): '));
    const coinType = await rli.question('Enter coin type (32 bytes hex): ');

    const auctionData = {
      auctionId: hexToUint8Array(auctionId),
      title,
      description,
      minBid,
      maxBid,
      auctionEndTime,
      coinType: hexToUint8Array(coinType)
    };

    await api.createAuction(bidContract, auctionData);
    logger.info('Auction created successfully!');
  } catch (error) {
    logger.error(`Error creating auction: ${error instanceof Error ? error.message : String(error)}`);
  }
};

const commitBid = async (bidContract: DeployedBidContract, rli: Interface): Promise<void> => {
  try {
    const value = BigInt(await rli.question('Enter bid amount: '));
    
    // Create a simple coin object
    const coin = {
      value,
      type: 'native',
      nonce: new Uint8Array(32),
      color: new Uint8Array(32)
    };

    await api.commitBid(bidContract, coin);
    logger.info('Bid committed successfully!');
  } catch (error) {
    logger.error(`Error committing bid: ${error instanceof Error ? error.message : String(error)}`);
  }
};

const closeAuction = async (bidContract: DeployedBidContract, rli: Interface): Promise<void> => {
  try {
    const auctionId = await rli.question('Enter auction ID (32 bytes hex): ');
    await api.closeAuction(bidContract, hexToUint8Array(auctionId));
    logger.info('Auction closed successfully!');
  } catch (error) {
    logger.error(`Error closing auction: ${error instanceof Error ? error.message : String(error)}`);
  }
};

const withdrawBid = async (bidContract: DeployedBidContract, rli: Interface): Promise<void> => {
  try {
    const auctionId = await rli.question('Enter auction ID (32 bytes hex): ');
    await api.withdrawBid(bidContract, hexToUint8Array(auctionId));
    logger.info('Bid withdrawn successfully!');
  } catch (error) {
    logger.error(`Error withdrawing bid: ${error instanceof Error ? error.message : String(error)}`);
  }
};

const claimWinningBid = async (bidContract: DeployedBidContract, rli: Interface): Promise<void> => {
  try {
    const auctionId = await rli.question('Enter auction ID (32 bytes hex): ');
    await api.claimWinningBid(bidContract, hexToUint8Array(auctionId));
    logger.info('Winning bid claimed successfully!');
  } catch (error) {
    logger.error(`Error claiming winning bid: ${error instanceof Error ? error.message : String(error)}`);
  }
};

const getAuctionInfo = async (bidContract: DeployedBidContract, rli: Interface): Promise<void> => {
  try {
    const auctionId = await rli.question('Enter auction ID (32 bytes hex): ');
    await api.getAuctionInfo(bidContract, hexToUint8Array(auctionId));
    logger.info('Auction info retrieved successfully!');
  } catch (error) {
    logger.error(`Error getting auction info: ${error instanceof Error ? error.message : String(error)}`);
  }
};

const checkBidCommitted = async (bidContract: DeployedBidContract, rli: Interface): Promise<void> => {
  try {
    await api.checkBidCommitted(bidContract);
    logger.info('Bid commitment check completed!');
  } catch (error) {
    logger.error(`Error checking bid commitment: ${error instanceof Error ? error.message : String(error)}`);
  }
};

const buildWalletFromSeed = async (config: Config, rli: Interface): Promise<any> => {
  const seed = await rli.question('Enter your wallet seed: ');
  return await api.buildWalletAndWaitForFunds(config, seed, '');
};

const WALLET_LOOP_QUESTION = `
You can do one of the following:
  1. Build a fresh wallet
  2. Build wallet from seed
  3. Exit
Which would you like to do? `;

const walletLoop = async (config: Config, rli: Interface): Promise<any | null> => {
  while (true) {
    const choice = await rli.question(WALLET_LOOP_QUESTION);
    switch (choice) {
      case '1':
        return await api.buildFreshWallet(config);
      case '2':
        return await buildWalletFromSeed(config, rli);
      case '3':
        logger.info('Exiting...');
        return null;
      default:
        logger.error(`Invalid choice: ${choice}`);
    }
  }
};

export const run = async (
  config: Config,
  _logger: Logger,
  dockerEnv?: DockerComposeEnvironment,
): Promise<void> => {
  logger = _logger;
  api.setLogger(logger);

  let startedDockerEnv: StartedDockerComposeEnvironment | undefined;
  if (dockerEnv !== undefined) {
    logger.info('Starting Docker environment...');
    startedDockerEnv = await dockerEnv.up();
    logger.info('Docker environment started');
  }

  try {
    const rli = createInterface({ input, output });
    const wallet = await walletLoop(config, rli);
    if (wallet === null) {
      return;
    }

    logger.info('Configuring providers...');
    const providers = await api.configureProviders(wallet, config);
    logger.info('Providers configured');

    await mainLoop(providers, rli);
  } finally {
    if (startedDockerEnv !== undefined) {
      logger.info('Stopping Docker environment...');
      await startedDockerEnv.down();
      logger.info('Docker environment stopped');
    }
  }
};

// Utility function to convert hex string to Uint8Array
const hexToUint8Array = (hex: string): Uint8Array => {
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < hex.length; i += 2) {
    bytes[i / 2] = parseInt(hex.substr(i, 2), 16);
  }
  return bytes;
}; 