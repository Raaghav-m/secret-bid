// This file is part of midnightntwrk/secret-bid.
// Copyright (C) 2025 Midnight Foundation
// SPDX-License-Identifier: Apache-2.0

import {
  type CircuitContext,
  QueryContext,
  sampleContractAddress,
  constructorContext
} from "@midnight-ntwrk/compact-runtime";
import {
  Contract,
  type Ledger,
  ledger
} from "../managed/bid/contract/index.cjs";
import { type BidPrivateState, witnesses } from "../witnesses.js";

// Simulator for testing the bid contract
export class BidSimulator {
  readonly contract: Contract<BidPrivateState>;
  circuitContext: CircuitContext<BidPrivateState>;

  constructor() {
    this.contract = new Contract<BidPrivateState>(witnesses);
    const {
      currentPrivateState,
      currentContractState,
      currentZswapLocalState
    } = this.contract.initialState(
      constructorContext({ 
        secretKey: "0".repeat(64), 
        bidAmount: 0n, 
        auctionId: "0".repeat(64) 
      }, "0".repeat(64))
    );
    this.circuitContext = {
      currentPrivateState,
      currentZswapLocalState,
      originalState: currentContractState,
      transactionContext: new QueryContext(
        currentContractState.data,
        sampleContractAddress()
      )
    };
  }

  public getLedger(): Ledger {
    return ledger(this.circuitContext.transactionContext.state);
  }

  public getPrivateState(): BidPrivateState {
    return this.circuitContext.currentPrivateState;
  }

  public createAuction(
    auctionId: string,
    title: string,
    description: string,
    minBid: bigint,
    maxBid: bigint,
    auctionEndTime: bigint,
    coinType: string
  ): Ledger {
    // Update the current context to be the result of executing the circuit.
    this.circuitContext = this.contract.impureCircuits.createAuction(
      this.circuitContext,
      auctionId as any,
      title as any,
      description as any,
      minBid as any,
      maxBid as any,
      auctionEndTime as any,
      coinType as any
    ).context;
    return ledger(this.circuitContext.transactionContext.state);
  }

  public commitBid(
    bidAmount: bigint,
    secretKey: string,
    auctionId: string
  ): Ledger {
    // Update private state for this bid
    this.circuitContext.currentPrivateState = {
      secretKey: secretKey as any,
      bidAmount: bidAmount as any,
      auctionId: auctionId as any
    };

    // Mock coin info for the bid
    const mockCoin = {
      nonce: 0n,
      color: "0000000000000000000000000000000000000000000000000000000000000001",
      value: bidAmount,
      mt_index: 0n
    };

    // Update the current context to be the result of executing the circuit.
    this.circuitContext = this.contract.impureCircuits.commitBid(
      this.circuitContext,
      mockCoin as any
    ).context;
    return ledger(this.circuitContext.transactionContext.state);
  }

  public closeAuctionAndDetermineWinner(auctionId: string): Ledger {
    // Update the current context to be the result of executing the circuit.
    this.circuitContext = this.contract.impureCircuits.closeAuctionAndDetermineWinner(
      this.circuitContext,
      auctionId as any
    ).context;
    return ledger(this.circuitContext.transactionContext.state);
  }

  public withdrawBid(auctionId: string, secretKey: string): Ledger {
    // Update private state for this withdrawal
    this.circuitContext.currentPrivateState = {
      secretKey: secretKey as any,
      bidAmount: 0n as any,
      auctionId: auctionId as any
    };

    // Update the current context to be the result of executing the circuit.
    this.circuitContext = this.contract.impureCircuits.withdrawBid(
      this.circuitContext,
      auctionId as any
    ).context;
    return ledger(this.circuitContext.transactionContext.state);
  }

  public claimWinningBid(auctionId: string, secretKey: string): Ledger {
    // Update private state for this claim
    this.circuitContext.currentPrivateState = {
      secretKey: secretKey as any,
      bidAmount: 0n as any,
      auctionId: auctionId as any
    };

    // Update the current context to be the result of executing the circuit.
    this.circuitContext = this.contract.impureCircuits.claimWinningBid(
      this.circuitContext,
      auctionId as any
    ).context;
    return ledger(this.circuitContext.transactionContext.state);
  }

  public getAuctionInfo(auctionId: string): any {
    // Update the current context to be the result of executing the circuit.
    const result = this.contract.impureCircuits.getAuctionInfo(
      this.circuitContext,
      auctionId as any
    );
    this.circuitContext = result.context;
    return result.returnValue;
  }

  public hasCommittedBid(): boolean {
    // Update the current context to be the result of executing the circuit.
    const result = this.contract.impureCircuits.hasCommittedBid(
      this.circuitContext
    );
    this.circuitContext = result.context;
    return result.returnValue;
  }
} 