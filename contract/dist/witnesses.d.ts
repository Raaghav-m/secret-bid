export type BidPrivateState = {
    secretKey: string;
    bidAmount: bigint;
    auctionId: string;
};
export declare const witnesses: {
    local_secret_key: () => string;
    local_bid_amount: () => bigint;
    local_auction_id: () => string;
    current_block_time: () => bigint;
    confirm_auction_expiration: (endTime: bigint, currentTime: bigint) => boolean;
    generateBidCommitment: (bidderId: string, bidAmount: bigint, auctionId: string, secretKey: string) => string;
    generateBidderPK: (secretKey: string) => string;
    findBidCommitment: (commitment: string) => any;
    getAllBids: (auctionId: string) => any[];
    verifyBidCommitment: (bidderId: string, bidAmount: bigint, auctionId: string, secretKey: string) => boolean;
    findHighestBidder: (bids: any[]) => string;
    getBidAmount: (auctionId: string, bidderId: string) => bigint;
};
