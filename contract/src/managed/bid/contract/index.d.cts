import type * as __compactRuntime from '@midnight-ntwrk/compact-runtime';

export type Auction = { id: Uint8Array;
                        title: string;
                        description: string;
                        minBid: bigint;
                        maxBid: bigint;
                        currentWinner: Uint8Array;
                        auctionEndTime: bigint;
                        status: AuctionStatus;
                        totalBids: bigint;
                        coinType: Uint8Array
                      };

export type BidCommitment = { bidderId: Uint8Array;
                              bidAmount: bigint;
                              auctionId: Uint8Array
                            };

export enum AuctionStatus { open = 0, closed = 1, settled = 2 }

export type Witnesses<T> = {
  local_secret_key(context: __compactRuntime.WitnessContext<Ledger, T>): [T, Uint8Array];
  local_bid_amount(context: __compactRuntime.WitnessContext<Ledger, T>): [T, bigint];
  local_auction_id(context: __compactRuntime.WitnessContext<Ledger, T>): [T, Uint8Array];
  current_block_time(context: __compactRuntime.WitnessContext<Ledger, T>): [T, bigint];
  confirm_auction_expiration(context: __compactRuntime.WitnessContext<Ledger, T>,
                             endTime_0: bigint,
                             currentTime_0: bigint): [T, boolean];
  generateBidCommitment(context: __compactRuntime.WitnessContext<Ledger, T>,
                        bidderId_0: Uint8Array,
                        bidAmount_0: bigint,
                        auctionId_0: Uint8Array,
                        secretKey_0: Uint8Array): [T, Uint8Array];
  generateBidderPK(context: __compactRuntime.WitnessContext<Ledger, T>,
                   secretKey_0: Uint8Array): [T, Uint8Array];
  findBidCommitment(context: __compactRuntime.WitnessContext<Ledger, T>,
                    commitment_0: Uint8Array): [T, { leaf: Uint8Array,
                                                     path: { sibling: { field: bigint
                                                                      },
                                                             goes_left: boolean
                                                           }[]
                                                   }];
  getAllBids(context: __compactRuntime.WitnessContext<Ledger, T>,
             auctionId_0: Uint8Array): [T, BidCommitment[]];
  verifyBidCommitment(context: __compactRuntime.WitnessContext<Ledger, T>,
                      bidderId_0: Uint8Array,
                      bidAmount_0: bigint,
                      auctionId_0: Uint8Array,
                      secretKey_0: Uint8Array): [T, boolean];
  findHighestBidder(context: __compactRuntime.WitnessContext<Ledger, T>,
                    bids_0: BidCommitment[]): [T, Uint8Array];
  getBidAmount(context: __compactRuntime.WitnessContext<Ledger, T>,
               auctionId_0: Uint8Array,
               bidderId_0: Uint8Array): [T, bigint];
}

export type ImpureCircuits<T> = {
  createAuction(context: __compactRuntime.CircuitContext<T>,
                _auctionId_0: Uint8Array,
                _title_0: string,
                _description_0: string,
                _minBid_0: bigint,
                _maxBid_0: bigint,
                _auctionEndTime_0: bigint,
                _coinType_0: Uint8Array): __compactRuntime.CircuitResults<T, []>;
  commitBid(context: __compactRuntime.CircuitContext<T>,
            coin_0: { nonce: Uint8Array, color: Uint8Array, value: bigint }): __compactRuntime.CircuitResults<T, []>;
  closeAuctionAndDetermineWinner(context: __compactRuntime.CircuitContext<T>,
                                 _auctionId_0: Uint8Array): __compactRuntime.CircuitResults<T, []>;
  withdrawBid(context: __compactRuntime.CircuitContext<T>,
              _auctionId_0: Uint8Array): __compactRuntime.CircuitResults<T, []>;
  claimWinningBid(context: __compactRuntime.CircuitContext<T>,
                  _auctionId_0: Uint8Array): __compactRuntime.CircuitResults<T, []>;
  getAuctionInfo(context: __compactRuntime.CircuitContext<T>,
                 _auctionId_0: Uint8Array): __compactRuntime.CircuitResults<T, Auction>;
  hasCommittedBid(context: __compactRuntime.CircuitContext<T>): __compactRuntime.CircuitResults<T, boolean>;
}

export type PureCircuits = {
}

export type Circuits<T> = {
  createAuction(context: __compactRuntime.CircuitContext<T>,
                _auctionId_0: Uint8Array,
                _title_0: string,
                _description_0: string,
                _minBid_0: bigint,
                _maxBid_0: bigint,
                _auctionEndTime_0: bigint,
                _coinType_0: Uint8Array): __compactRuntime.CircuitResults<T, []>;
  commitBid(context: __compactRuntime.CircuitContext<T>,
            coin_0: { nonce: Uint8Array, color: Uint8Array, value: bigint }): __compactRuntime.CircuitResults<T, []>;
  closeAuctionAndDetermineWinner(context: __compactRuntime.CircuitContext<T>,
                                 _auctionId_0: Uint8Array): __compactRuntime.CircuitResults<T, []>;
  withdrawBid(context: __compactRuntime.CircuitContext<T>,
              _auctionId_0: Uint8Array): __compactRuntime.CircuitResults<T, []>;
  claimWinningBid(context: __compactRuntime.CircuitContext<T>,
                  _auctionId_0: Uint8Array): __compactRuntime.CircuitResults<T, []>;
  getAuctionInfo(context: __compactRuntime.CircuitContext<T>,
                 _auctionId_0: Uint8Array): __compactRuntime.CircuitResults<T, Auction>;
  hasCommittedBid(context: __compactRuntime.CircuitContext<T>): __compactRuntime.CircuitResults<T, boolean>;
}

export type Ledger = {
  auctions: {
    isEmpty(): boolean;
    size(): bigint;
    member(key_0: Uint8Array): boolean;
    lookup(key_0: Uint8Array): Auction;
    [Symbol.iterator](): Iterator<[Uint8Array, Auction]>
  };
  auctionFunds: {
    isEmpty(): boolean;
    size(): bigint;
    member(key_0: Uint8Array): boolean;
    lookup(key_0: Uint8Array): { nonce: Uint8Array,
                                 color: Uint8Array,
                                 value: bigint,
                                 mt_index: bigint
                               };
    [Symbol.iterator](): Iterator<[Uint8Array, { nonce: Uint8Array, color: Uint8Array, value: bigint, mt_index: bigint }]>
  };
  bidCommitments: {
    isFull(): boolean;
    checkRoot(rt_0: { field: bigint }): boolean;
    root(): __compactRuntime.MerkleTreeDigest;
    firstFree(): bigint;
    pathForLeaf(index_0: bigint, leaf_0: Uint8Array): __compactRuntime.MerkleTreePath<Uint8Array>;
    findPathForLeaf(leaf_0: Uint8Array): __compactRuntime.MerkleTreePath<Uint8Array> | undefined
  };
}

export type ContractReferenceLocations = any;

export declare const contractReferenceLocations : ContractReferenceLocations;

export declare class Contract<T, W extends Witnesses<T> = Witnesses<T>> {
  witnesses: W;
  circuits: Circuits<T>;
  impureCircuits: ImpureCircuits<T>;
  constructor(witnesses: W);
  initialState(context: __compactRuntime.ConstructorContext<T>): __compactRuntime.ConstructorResult<T>;
}

export declare function ledger(state: __compactRuntime.StateValue): Ledger;
export declare const pureCircuits: PureCircuits;
