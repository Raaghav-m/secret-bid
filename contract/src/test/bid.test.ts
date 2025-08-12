// This file is part of midnightntwrk/secret-bid.
// Copyright (C) 2025 Midnight Foundation
// SPDX-License-Identifier: Apache-2.0

import { BidSimulator } from "./bid-simulator.js";
import {
  NetworkId,
  setNetworkId
} from "@midnight-ntwrk/midnight-js-network-id";
import { describe, it, expect } from "vitest";

setNetworkId(NetworkId.Undeployed);

describe("Bid smart contract", () => {
  it("generates initial ledger state deterministically", () => {
    const simulator0 = new BidSimulator();
    const simulator1 = new BidSimulator();
    expect(simulator0.getLedger()).toEqual(simulator1.getLedger());
  });

  it("properly initializes ledger state and private state", () => {
    const simulator = new BidSimulator();
    const initialLedgerState = simulator.getLedger();
    expect(initialLedgerState.auctions).toBeDefined();
    expect(initialLedgerState.auctionFunds).toBeDefined();
    expect(initialLedgerState.bidCommitments).toBeDefined();
    
    const initialPrivateState = simulator.getPrivateState();
    expect(initialPrivateState).toEqual({ 
      secretKey: "0".repeat(64), 
      bidAmount: 0n, 
      auctionId: "0".repeat(64) 
    });
  });

  it("can create an auction", () => {
    const simulator = new BidSimulator();
    const auctionId = "1234567890123456789012345678901234567890123456789012345678901234";
    const title = "Test Auction";
    const description = "A test auction for testing";
    const minBid = 100n;
    const maxBid = 1000n;
    const auctionEndTime = BigInt(Date.now() + 3600000); // 1 hour from now
    const coinType = "0000000000000000000000000000000000000000000000000000000000000001";
    
    const nextLedgerState = simulator.createAuction(
      auctionId,
      title,
      description,
      minBid,
      maxBid,
      auctionEndTime,
      coinType
    );
    
    expect(nextLedgerState.auctions).toBeDefined();
  });

  it("can commit a bid", () => {
    const simulator = new BidSimulator();
    const auctionId = "1234567890123456789012345678901234567890123456789012345678901234";
    const title = "Test Auction";
    const description = "A test auction for testing";
    const minBid = 100n;
    const maxBid = 1000n;
    const auctionEndTime = BigInt(Date.now() + 3600000); // 1 hour from now
    const coinType = "0000000000000000000000000000000000000000000000000000000000000001";
    
    // First create an auction
    simulator.createAuction(
      auctionId,
      title,
      description,
      minBid,
      maxBid,
      auctionEndTime,
      coinType
    );
    
    // Then commit a bid
    const bidAmount = 200n;
    const secretKey = "1111111111111111111111111111111111111111111111111111111111111111";
    
    const nextLedgerState = simulator.commitBid(bidAmount, secretKey, auctionId);
    expect(nextLedgerState.auctions).toBeDefined();
  });
}); 