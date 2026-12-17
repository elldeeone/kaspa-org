/* tslint:disable */
/* eslint-disable */


/**
 * `ConnectOptions` is used to configure the `WebSocket` connectivity behavior.
 *
 * @category WebSocket
 */
export interface IConnectOptions {
    /**
     * Indicates if the `async fn connect()` method should return immediately
     * or wait for connection to occur or fail before returning.
     * (default is `true`)
     */
    blockAsyncConnect? : boolean,
    /**
     * ConnectStrategy used to configure the retry or fallback behavior.
     * In retry mode, the WebSocket will continuously attempt to connect to the server.
     * (default is {link ConnectStrategy.Retry}).
     */
    strategy?: ConnectStrategy | string,
    /**
     * A custom URL that will change the current URL of the WebSocket.
     * If supplied, the URL will override the use of resolver.
     */
    url?: string,
    /**
     * A custom connection timeout in milliseconds.
     */
    timeoutDuration?: number,
    /**
     * A custom retry interval in milliseconds.
     */
    retryInterval?: number,
}




/**
 * `WebSocketConfig` is used to configure the `WebSocket`.
 *
 * @category WebSocket
 */
export interface IWebSocketConfig {
    /** Maximum size of the WebSocket message. */
    maxMessageSize: number,
    /** Maximum size of the WebSocket frame. */
    maxFrameSize: number,
}




/**
 * Interface defines the structure of a serializable UTXO entry.
 *
 * @see {@link ISerializableTransactionInput}, {@link ISerializableTransaction}
 * @category Wallet SDK
 */
export interface ISerializableUtxoEntry {
    address?: Address;
    amount: bigint;
    scriptPublicKey: ScriptPublicKey;
    blockDaaScore: bigint;
    isCoinbase: boolean;
}

/**
 * Interface defines the structure of a serializable transaction input.
 *
 * @see {@link ISerializableTransaction}
 * @category Wallet SDK
 */
export interface ISerializableTransactionInput {
    transactionId : HexString;
    index: number;
    sequence: bigint;
    sigOpCount: number;
    computeBudget?: number;
    signatureScript?: HexString;
    utxo: ISerializableUtxoEntry;
}

/**
 * Interface defines the structure of a serializable transaction output.
 *
 * @see {@link ISerializableTransaction}
 * @category Wallet SDK
 */
export interface ISerializableTransactionOutput {
    value: bigint;
    scriptPublicKey: IScriptPublicKey;
}

/**
 * Interface defines the structure of a serializable transaction.
 *
 * Serializable transactions can be produced using
 * {@link Transaction.serializeToJSON},
 * {@link Transaction.serializeToSafeJSON} and
 * {@link Transaction.serializeToObject}
 * functions for processing (signing) in external systems.
 *
 * Once the transaction is signed, it can be deserialized
 * into {@link Transaction} using {@link Transaction.deserializeFromJSON}
 * and {@link Transaction.deserializeFromSafeJSON} functions.
 *
 * @see {@link Transaction},
 * {@link ISerializableTransactionInput},
 * {@link ISerializableTransactionOutput},
 * {@link ISerializableUtxoEntry}
 *
 * @category Wallet SDK
 */
export interface ISerializableTransaction {
    id? : HexString;
    version: number;
    inputs: ISerializableTransactionInput[];
    outputs: ISerializableTransactionOutput[];
    lockTime: bigint;
    subnetworkId: HexString;
    gas: bigint;
    payload: HexString;
}





/**
 * RPC notification events.
 *
 * @see {RpcClient.addEventListener}, {RpcClient.removeEventListener}
 */
export enum RpcEventType {
    Connect = "connect",
    Disconnect = "disconnect",
    BlockAdded = "block-added",
    VirtualChainChanged = "virtual-chain-changed",
    FinalityConflict = "finality-conflict",
    FinalityConflictResolved = "finality-conflict-resolved",
    UtxosChanged = "utxos-changed",
    SinkBlueScoreChanged = "sink-blue-score-changed",
    VirtualDaaScoreChanged = "virtual-daa-score-changed",
    PruningPointUtxoSetOverride = "pruning-point-utxo-set-override",
    NewBlockTemplate = "new-block-template",
}

/**
 * RPC notification data payload.
 *
 * @category Node RPC
 */
export type RpcEventData = IBlockAdded
| IVirtualChainChanged
| IFinalityConflict
| IFinalityConflictResolved
| IUtxosChanged
| ISinkBlueScoreChanged
| IVirtualDaaScoreChanged
| IPruningPointUtxoSetOverride
| INewBlockTemplate;

/**
 * RPC notification event data map.
 *
 * @category Node RPC
 */
export type RpcEventMap = {
    "connect" : undefined,
    "disconnect" : undefined,
    "block-added" : IBlockAdded,
    "virtual-chain-changed" : IVirtualChainChanged,
    "finality-conflict" : IFinalityConflict,
    "finality-conflict-resolved" : IFinalityConflictResolved,
    "utxos-changed" : IUtxosChanged,
    "sink-blue-score-changed" : ISinkBlueScoreChanged,
    "virtual-daa-score-changed" : IVirtualDaaScoreChanged,
    "pruning-point-utxo-set-override" : IPruningPointUtxoSetOverride,
    "new-block-template" : INewBlockTemplate,
}

/**
 * RPC notification event.
 *
 * @category Node RPC
 */
export type RpcEvent = {
    [K in keyof RpcEventMap]: { event: K, data: RpcEventMap[K] }
}[keyof RpcEventMap];

/**
 * RPC notification callback type.
 *
 * This type is used to define the callback function that is called when an RPC notification is received.
 *
 * @see {@link RpcClient.subscribeVirtualDaaScoreChanged},
 * {@link RpcClient.subscribeUtxosChanged},
 * {@link RpcClient.subscribeVirtualChainChanged},
 * {@link RpcClient.subscribeBlockAdded},
 * {@link RpcClient.subscribeFinalityConflict},
 * {@link RpcClient.subscribeFinalityConflictResolved},
 * {@link RpcClient.subscribeSinkBlueScoreChanged},
 * {@link RpcClient.subscribePruningPointUtxoSetOverride},
 * {@link RpcClient.subscribeNewBlockTemplate},
 *
 * @category Node RPC
 */
export type RpcEventCallback = (event: RpcEvent) => void;




/**
 * Complete continuation cursor returned by a covenant UTXO query.
 * Pass it unchanged to the next request with the same filters.
 *
 * @category Node RPC
 */
export interface IRpcGetUtxosByCovenantIdsCursor {
    startCovenantId: HexString;
    startDaaScore: bigint;
    startScriptPublicKey: HexString;
    startOutpoint: ITransactionOutpoint;
}



/**
 * Cursor for paginating through UTXOs by address.
 *
 * @category Node RPC
 */
export interface IRpcGetUtxosByAddressesCursor {
    startAddress? : Address | string;
    startDaaScore : bigint;
    startOutpoint? : ITransactionOutpoint;
}



/**
 * Mempool entry.
 *
 * @category Node RPC
 */
export interface IMempoolEntry {
    fee : bigint;
    transaction : ITransaction;
    isOrphan : boolean;
}



/**
 * Interface defining the structure of a block.
 *
 * @category Consensus
 */
export interface IBlock {
    header: IHeader;
    transactions: ITransaction[];
    verboseData?: IBlockVerboseData;
}

/**
 * Interface defining the structure of a block verbose data.
 *
 * @category Node RPC
 */
export interface IBlockVerboseData {
    hash: HexString;
    difficulty: number;
    selectedParentHash: HexString;
    transactionIds: HexString[];
    isHeaderOnly: boolean;
    blueScore: number;
    childrenHashes: HexString[];
    mergeSetBluesHashes: HexString[];
    mergeSetRedsHashes: HexString[];
    isChainBlock: boolean;
}

/**
 * Interface defining the structure of a raw block.
 *
 * Raw block is a structure used by GetBlockTemplate and SubmitBlock RPCs
 * and differs from `IBlock` in that it does not include verbose data and carries
 * `IRawHeader` that does not include a cached block hash.
 *
 * @category Consensus
 */
export interface IRawBlock {
    header: IRawHeader;
    transactions: ITransaction[];
}




interface RpcClient {
    /**
     * @param {RpcEventCallback} callback
     */
    addEventListener(callback:RpcEventCallback): void;
    /**
     * @param {RpcEventType} event
     * @param {RpcEventCallback} [callback]
     */
    addEventListener<M extends keyof RpcEventMap>(
    event: M,
    callback: (eventData: RpcEventMap[M]) => void
    )
}


/**
 *
 *
 * @category Node RPC
 */
export interface IFeeEstimate {
    /**
     * *Top-priority* feerate bucket. Provides an estimation of the feerate required for sub-second DAG inclusion.
     *
     * Note: for all buckets, feerate values represent fee/mass of a transaction in `sompi/gram` units.
     * Given a feerate value recommendation, calculate the required fee by
     * taking the transaction mass and multiplying it by feerate: `fee = feerate * mass(tx)`
     */

    priorityBucket : IFeerateBucket;
    /**
     * A vector of *normal* priority feerate values. The first value of this vector is guaranteed to exist and
     * provide an estimation for sub-*minute* DAG inclusion. All other values will have shorter estimation
     * times than all `low_bucket` values. Therefor by chaining `[priority] | normal | low` and interpolating
     * between them, one can compose a complete feerate function on the client side. The API makes an effort
     * to sample enough "interesting" points on the feerate-to-time curve, so that the interpolation is meaningful.
     */

    normalBuckets : IFeerateBucket[];
    /**
     * An array of *low* priority feerate values. The first value of this vector is guaranteed to
     * exist and provide an estimation for sub-*hour* DAG inclusion.
     */
    lowBuckets : IFeerateBucket[];
}



/**
 *
 *
 * @category Node RPC
 */
export interface IFeeEstimateVerboseExperimentalData {
    mempoolReadyTransactionsCount : bigint;
    mempoolReadyTransactionsTotalMass : bigint;
    networkMassPerSecond : bigint;
    nextBlockTemplateFeerateMin : number;
    nextBlockTemplateFeerateMedian : number;
    nextBlockTemplateFeerateMax : number;
}



/**
 *
 *
 * @category Node RPC
 */
export interface IFeerateBucket {
    /**
     * The fee/mass ratio estimated to be required for inclusion time <= estimated_seconds
     */
    feerate : number;
    /**
     * The estimated inclusion time for a transaction with fee/mass = feerate
     */
    estimatedSeconds : number;
}



/**
 *
 * @category Node RPC
 */
export enum SubmitBlockRejectReason {
    /**
     * The block is invalid.
     */
    BlockInvalid = "BlockInvalid",
    /**
     * The node is not synced.
     */
    IsInIBD = "IsInIBD",
    /**
     * Route is full.
     */
    RouteIsFull = "RouteIsFull",
}

/**
 *
 * @category Node RPC
 */
export interface ISubmitBlockReport {
    type : "success" | "reject";
    reason? : SubmitBlockRejectReason;
}



/**
 * Accepted Acceptance Data
 *
 * @category Node RPC
 */
export interface IChainBlockAddedTransactions {
    chainBlockHeader: IOptionalHeader;
    // small hack because wasm doesn't define OptionalTransaction utility
    acceptedTransactions: Partial<ITransaction>[];
}



/**
 * Accepted transaction IDs.
 *
 * @category Node RPC
 */
export interface IAcceptedTransactionIds {
    acceptingBlockHash : HexString;
    acceptedTransactionIds : HexString[];
}



/**
 * An accepting block hash or the exact accepting DAA score in the node's current virtual
 * selected-parent chain. Reorgs can invalidate a previously observed accepting score.
 * @category Node RPC
 */
export type AcceptingBlock = { hash: HexString } | { daaScore: bigint };

/** Full transaction returned by getTransactionsByAcceptingBlock. @category Node RPC */
export interface IPopulatedRpcTransaction extends Omit<ITransaction, "inputs" | "outputs" | "verboseData"> {
    inputs: (Omit<ITransactionInput, "verboseData"> & {
        verboseData: {
            utxoEntry: Omit<IUtxoEntry, "outpoint" | "address" | "covenantId" | "scriptPublicKey"> & {
                scriptPublicKey: HexString;
                covenantId?: HexString | null;
                verboseData?: null;
            };
        };
    })[];
    outputs: (Omit<ITransactionOutput, "verboseData"> & {
        covenant?: ICovenantBinding | null;
        verboseData?: null;
    })[];
    verboseData: {
        transactionId: HexString;
        hash: HexString;
        computeMass?: bigint | null;
        blockHash?: null;
        blockTime?: null;
    };
}



/**
 * Block added notification event is produced when a new
 * block is added to the Kaspa BlockDAG.
 *
 * @category Node RPC
 */
export interface IBlockAdded {
    [key: string]: any;
}



/**
 * Data Verbosity level
 *
 * @category Node RPC
 */
export type DataVerbosityLevel = "None" | "Low" | "High" | "Full";



/**
 * Finality conflict notification event is produced when a finality
 * conflict occurs in the Kaspa BlockDAG.
 *
 * @category Node RPC
 */
export interface IFinalityConflict {
    [key: string]: any;
}



/**
 * Finality conflict resolved notification event is produced when a finality
 * conflict in the Kaspa BlockDAG is resolved.
 *
 * @category Node RPC
 */
export interface IFinalityConflictResolved {
    [key: string]: any;
}



/**
 * Generic network address representation.
 *
 * @category General
 */
export interface INetworkAddress {
    /**
     * IPv4 or IPv6 address.
     */
    ip: string;
    /**
     * Optional port number.
     */
    port?: number;
}



/**
 * New block template notification event is produced when a new block
 * template is generated for mining in the Kaspa BlockDAG.
 *
 * @category Node RPC
 */
export interface INewBlockTemplate {
    [key: string]: any;
}



/**
 * Pruning point UTXO set override notification event is produced when the
 * UTXO set override for the pruning point changes in the Kaspa BlockDAG.
 *
 * @category Node RPC
 */
export interface IPruningPointUtxoSetOverride {
    [key: string]: any;
}



/**
 * RPC Resolver configuration options
 *
 * @category Node RPC
 */
export interface IResolverConfig {
    /**
     * Optional URLs for one or multiple resolvers.
     */
    urls?: string[];
    /**
     * Use strict TLS for RPC connections.
     * If not set or `false` (default), the resolver will
     * provide the best available connection regardless of
     * whether this connection supports TLS or not.
     * If set to `true`, the resolver will only provide
     * TLS-enabled connections.
     *
     * This setting is ignored in the browser environment
     * when the browser navigator location is `https`.
     * In which case the resolver will always use TLS-enabled
     * connections.
     */
    tls?: boolean;
}



/**
 * RPC Resolver connection options
 *
 * @category Node RPC
 */
export interface IResolverConnect {
    /**
     * RPC encoding: `borsh` (default) or `json`
     */
    encoding?: Encoding | string;
    /**
     * Network identifier: `mainnet` or `testnet-11` etc.
     */
    networkId?: NetworkId | string;
}



/**
 * RPC client configuration options
 *
 * @category Node RPC
 */
export interface IRpcConfig {
    /**
     * An instance of the {@link Resolver} class to use for an automatic public node lookup.
     * If supplying a resolver, the `url` property is ignored.
     */
    resolver? : Resolver,
    /**
     * URL for wRPC node endpoint
     */
    url?: string;
    /**
     * RPC encoding: `borsh` or `json` (default is `borsh`)
     */
    encoding?: Encoding;
    /**
     * Network identifier: `mainnet`, `testnet-10` etc.
     * `networkId` is required when using a resolver.
     */
    networkId?: NetworkId | string;
}



/**
 * Sink blue score changed notification event is produced when the blue
 * score of the sink block changes in the Kaspa BlockDAG.
 *
 * @category Node RPC
 */
export interface ISinkBlueScoreChanged {
    [key: string]: any;
}



/**
 * UTXOs changed notification event is produced when the set
 * of unspent transaction outputs (UTXOs) changes in the
 * Kaspa BlockDAG. The event notification is scoped to the
 * monitored list of addresses specified during the subscription.
 *
 * @category Node RPC
 */
export interface IUtxosChanged {
    [key: string]: any;
}



/**
 * Virtual DAA score changed notification event is produced when the virtual
 * Difficulty Adjustment Algorithm (DAA) score changes in the Kaspa BlockDAG.
 *
 * @category Node RPC
 */
export interface IVirtualDaaScoreChanged {
    [key: string]: any;
}



/**
 * Virtual chain changed notification event is produced when the virtual
 * chain changes in the Kaspa BlockDAG.
 *
 * @category Node RPC
 */
export interface IVirtualChainChanged {
    [key: string]: any;
}



/**
 * A compute commit encodes the input script execution budget committed by a transaction.
 *
 * Version 0 transactions use `sigOpCount`; version >= 1 transactions use `computeBudget`.
 *
 * @category Consensus
 */
export type ComputeCommitType = "sigOpCount" | "computeBudget";

/**
 * @category Consensus
 */
export interface IComputeCommit {
    type: ComputeCommitType;
    value: number;
}



/**
 * A covenant binding binds a transaction output to the covenant and input authorizing its creation.
 *
 * @category Consensus
 */
export interface ICovenantBinding {
    authorizingInput: number;
    covenantId: HexString;
}



/**
 * A genesis covenant group for bulk covenant binding population.
 *
 * @category Consensus
 */
export interface IGenesisCovenantGroup {
    authorizingInput: number;
    outputs: number[];
}



/**
 * A string containing a hexadecimal representation of the data (typically representing for IDs or Hashes).
 *
 * @category General
 */
export type HexString = string;



/**
 * An output authorized by the genesis outpoint for covenant ID derivation.
 *
 * @category Consensus
 */
export interface ICovenantAuthorizedOutput {
    index: number;
    output: ITransactionOutput | TransactionOutput;
}



/**
 * Block Color
 *
 * @category Consensus
 */
export type BlockColor = "blue" | "red" | "unknown";



/**
 * Color range configuration for Hex View.
 *
 * @category General
 */
export interface IHexViewColor {
    start: number;
    end: number;
    color?: string;
    background?: string;
}

/**
 * Configuration interface for Hex View.
 *
 * @category General
 */
export interface IHexViewConfig {
    offset? : number;
    replacementCharacter? : string;
    width? : number;
    colors? : IHexViewColor[];
}



/**
 * Interface defines the structure of a Script Public Key.
 *
 * @category Consensus
 */
export interface IScriptPublicKey {
    version : number;
    script: HexString;
}



/**
 * Interface defines the structure of a UTXO entry.
 *
 * @category Consensus
 */
export interface IUtxoEntry {
    /** @readonly */
    address?: Address;
    /** @readonly */
    outpoint: ITransactionOutpoint;
    /** @readonly */
    amount : bigint;
    /** @readonly */
    scriptPublicKey : IScriptPublicKey;
    /** @readonly */
    blockDaaScore: bigint;
    /** @readonly */
    isCoinbase: boolean;
    /** @readonly */
    covenantId?: HexString;
}




/**
 * Interface defines the structure of a transaction input.
 *
 * @category Consensus
 */
export interface ITransactionInput {
    previousOutpoint: ITransactionOutpoint;
    signatureScript?: HexString;
    sequence: bigint;
    sigOpCount: number;
    computeBudget?: number;
    utxo?: UtxoEntryReference;

    /** Optional verbose data provided by RPC */
    verboseData?: ITransactionInputVerboseData;
}

/**
 * Option transaction input verbose data.
 *
 * @category Node RPC
 */
export interface ITransactionInputVerboseData { }




/**
 * Interface defines the structure of a transaction outpoint (used by transaction input).
 *
 * @category Consensus
 */
export interface ITransactionOutpoint {
    transactionId: HexString;
    index: number;
}



/**
 * Interface defining the structure of a block header.
 *
 * @category Consensus
 */
export interface IHeader {
    hash: HexString;
    version: number;
    parentsByLevel: Array<Array<HexString>>;
    hashMerkleRoot: HexString;
    acceptedIdMerkleRoot: HexString;
    utxoCommitment: HexString;
    timestamp: bigint;
    bits: number;
    nonce: bigint;
    daaScore: bigint;
    blueWork: bigint | HexString;
    blueScore: bigint;
    pruningPoint: HexString;
}

/**
 * Interface defining the structure of a raw block header.
 *
 * This interface is explicitly used by GetBlockTemplate and SubmitBlock RPCs
 * and unlike `IHeader`, does not include a hash.
 *
 * @category Consensus
 */
export interface IRawHeader {
    version: number;
    parentsByLevel: Array<Array<HexString>>;
    hashMerkleRoot: HexString;
    acceptedIdMerkleRoot: HexString;
    utxoCommitment: HexString;
    timestamp: bigint;
    bits: number;
    nonce: bigint;
    daaScore: bigint;
    blueWork: bigint | HexString;
    blueScore: bigint;
    pruningPoint: HexString;
}



/**
 * Interface defining the structure of a transaction output.
 *
 * @category Consensus
 */
export interface ITransactionOutput {
    value: bigint;
    scriptPublicKey: IScriptPublicKey | HexString;

    /** Optional verbose data provided by RPC */
    verboseData?: ITransactionOutputVerboseData;
}

/**
 * TransactionOutput verbose data.
 *
 * @category Node RPC
 */
export interface ITransactionOutputVerboseData {
    scriptPublicKeyType : string;
    scriptPublicKeyAddress : string;
}



/**
 * Interface defining the structure of a transaction.
 *
 * @category Consensus
 */
export interface ITransaction {
    version: number;
    inputs: ITransactionInput[];
    outputs: ITransactionOutput[];
    lockTime: bigint;
    subnetworkId: HexString;
    gas: bigint;
    payload: HexString;

    /**
     * @deprecated since version 1.3.0, use `storageMass`
     */
    mass?: bigint;

    /** The mass of the transaction (the mass is undefined or zero unless explicitly set or obtained from the node) */
    storageMass?: bigint;

    /** Optional verbose data provided by RPC */
    verboseData?: ITransactionVerboseData;
}

/**
 * Optional transaction verbose data.
 *
 * @category Node RPC
 */
export interface ITransactionVerboseData {
    transactionId : HexString;
    hash : HexString;
    computeMass : bigint;
    blockHash : HexString;
    blockTime : bigint;
}



/**
 * Interface for configuring workflow-rs WASM32 bindings.
 *
 * @category General
 */
export interface IWASM32BindingsConfig {
    /**
     * This option can be used to disable the validation of class names
     * for instances of classes exported by Rust WASM32 when passing
     * these classes to WASM32 functions.
     *
     * This can be useful to programmatically disable checks when using
     * a bundler that mangles class symbol names.
     */
    validateClassNames : boolean;
}



/**
 * Represents a block header where all fields are optional.
 *
 * @category Consensus
 */
export interface IOptionalHeader {
    hash?: HexString;
    version?: number;
    parentsByLevel?: CompressedParents;
    hashMerkleRoot?: HexString;
    acceptedIdMerkleRoot?: HexString;
    utxoCommitment?: HexString;
    timestamp?: bigint;
    bits?: number;
    nonce?: bigint;
    daaScore?: bigint;
    blueWork?: bigint | HexString;
    blueScore?: bigint;
    pruningPoint?: HexString;
}



/**
 * Argument interface for the {@link RpcClient.addPeer} RPC method.
 *
 *
 * @category Node RPC
 */
export interface IAddPeerRequest {
    peerAddress : INetworkAddress;
    isPermanent : boolean;
}



/**
 * Argument interface for the {@link RpcClient.ban} RPC method.
 *
 *
 * @category Node RPC
 */
export interface IBanRequest {
    /**
     * IPv4 or IPv6 address to ban.
     */
    ip : string;
}



/**
 * Argument interface for the {@link RpcClient.estimateNetworkHashesPerSecond} RPC method.
 * @category Node RPC
 */
export interface IEstimateNetworkHashesPerSecondRequest {
    windowSize : number;
    startHash? : HexString;
}



/**
 * Argument interface for the {@link RpcClient.getBalanceByAddress} RPC method.
 * @category Node RPC
 */
export interface IGetBalanceByAddressRequest {
    address : Address | string;
}



/**
 * Argument interface for the {@link RpcClient.getBalancesByAddresses} RPC method.
 *
 *
 * @category Node RPC
 */
export interface IGetBalancesByAddressesRequest {
    addresses : Address[] | string[];
}



/**
 * Argument interface for the {@link RpcClient.getBlockCount} RPC method.
 * @category Node RPC
 */
export interface IGetBlockCountRequest { }



/**
 * Argument interface for the {@link RpcClient.getBlockDagInfo} RPC method.
 * @category Node RPC
 */
export interface IGetBlockDagInfoRequest { }



/**
 * Argument interface for the {@link RpcClient.getBlockRewardInfo} RPC method.
 * @category Node RPC
 */
export interface IGetBlockRewardInfoRequest {
    hash: HexString;
}



/**
 * Argument interface for the {@link RpcClient.getBlockTemplate} RPC method.
 *
 *
 * @category Node RPC
 */
export interface IGetBlockTemplateRequest {
    payAddress : Address | string;
    /**
     * `extraData` can contain a user-supplied plain text or a byte array represented by `Uint8array`.
     */
    extraData? : string | Uint8Array;
}



/**
 * Argument interface for the {@link RpcClient.getBlocks} RPC method.
 *
 *
 * @category Node RPC
 */
export interface IGetBlocksRequest {
    lowHash? : HexString;
    includeBlocks : boolean;
    includeTransactions : boolean;
}



/**
 * Argument interface for the {@link RpcClient.getBlock} RPC method.
 *
 *
 * @category Node RPC
 */
export interface IGetBlockRequest {
    hash : HexString;
    includeTransactions : boolean;
}



/**
 * Argument interface for the {@link RpcClient.getCoinSupply} RPC method.
 * @category Node RPC
 */
export interface IGetCoinSupplyRequest { }



/**
 * Argument interface for the {@link RpcClient.getConnectedPeerInfo} RPC method.
 * @category Node RPC
 */
export interface IGetConnectedPeerInfoRequest { }



/**
 * Argument interface for the {@link RpcClient.getConnections} RPC method.
 * @category Node RPC
 */
export interface IGetConnectionsRequest { }



/**
 * Argument interface for the {@link RpcClient.getCurrentBlockColor} RPC method.
 *
 *
 * @category Node RPC
 */
export interface IGetCurrentBlockColorRequest {
    hash: HexString;
}



/**
 * Argument interface for the {@link RpcClient.getCurrentNetwork} RPC method.
 *
 *
 * @category Node RPC
 */
export interface IGetCurrentNetworkRequest { }



/**
 * Argument interface for the {@link RpcClient.getDaaScoreTimestampEstimate} RPC method.
 *
 *
 * @category Node RPC
 */
export interface IGetDaaScoreTimestampEstimateRequest {
    daaScores : bigint[];
}



/**
 * Argument interface for the {@link RpcClient.getFeeEstimateExperimental} RPC method.
 * Get fee estimate from the node.
 *
 * @category Node RPC
 */
export interface IGetFeeEstimateExperimentalRequest { }



/**
 * Argument interface for the {@link RpcClient.getFeeEstimate} RPC method.
 * Get fee estimate from the node.
 *
 * @category Node RPC
 */
export interface IGetFeeEstimateRequest { }



/**
 * Argument interface for the {@link RpcClient.getHeaders} RPC method.
 *
 *
 * @category Node RPC
 */
export interface IGetHeadersRequest {
    startHash : HexString;
    limit : bigint;
    isAscending : boolean;
}



/**
 * Argument interface for the {@link RpcClient.getInfo} RPC method.
 * @category Node RPC
 */
export interface IGetInfoRequest { }



/**
 * Argument interface for the {@link RpcClient.getMempoolEntriesByAddresses} RPC method.
 *
 *
 * @category Node RPC
 */
export interface IGetMempoolEntriesByAddressesRequest {
    addresses : Address[] | string[];
    /** Whether or not to include the orphan pool (transactions which inputs are not known at this time) */
    includeOrphanPool: boolean;
    /** Whether or not to filter out the transaction pool */
    filterTransactionPool: boolean;
}



/**
 * Argument interface for the {@link RpcClient.getMempoolEntries} RPC method.
 * @category Node RPC
 */
export interface IGetMempoolEntriesRequest {
    /** Whether or not to include the orphan pool (transactions which inputs are not known at this time) */
    includeOrphanPool: boolean;
    /** Whether or not to filter out the transaction pool */
    filterTransactionPool: boolean;
}



/**
 * Argument interface for the {@link RpcClient.getMempoolEntry} RPC method.
 *
 *
 * @category Node RPC
 */
export interface IGetMempoolEntryRequest {
    transactionId : HexString;
    includeOrphanPool? : boolean;
    filterTransactionPool? : boolean;
}



/**
 * Argument interface for the {@link RpcClient.getMetrics} RPC method.
 * @category Node RPC
 */
export interface IGetMetricsRequest { }



/**
 * Argument interface for the {@link RpcClient.getPeerAddresses} RPC method.
 * @category Node RPC
 */
export interface IGetPeerAddressesRequest { }



/**
 * Argument interface for the {@link RpcClient.getServerInfo} RPC method.
 * @category Node RPC
 */
export interface IGetServerInfoRequest { }



/**
 * Argument interface for the {@link RpcClient.getSinkBlueScore} RPC method.
 * @category Node RPC
 */
export interface IGetSinkBlueScoreRequest { }



/**
 * Argument interface for the {@link RpcClient.getSink} RPC method.
 * @category Node RPC
 */
export interface IGetSinkRequest { }



/**
 * Argument interface for the {@link RpcClient.getSubnetwork} RPC method.
 *
 *
 * @category Node RPC
 */
export interface IGetSubnetworkRequest {
    subnetworkId : HexString;
}



/**
 * Argument interface for the {@link RpcClient.getSyncStatus} RPC method.
 * @category Node RPC
 */
export interface IGetSyncStatusRequest { }



/**
 * Argument interface for the {@link RpcClient.getTransactionsByAcceptingBlock} RPC method.
 * Retrieves full transactions and populated input UTXOs using their accepting block.
 *
 * For a UTXO received through UTXO-change notifications or a UTXO/covenant index query,
 * use its outpoint's transaction ID and its entry's blockDaaScore. The transaction must
 * still be within the node's retained history.
 *
 * The DAA score must belong to the accepting block in the current virtual selected-parent
 * chain at query time. Small reorgs can change that block and invalidate the observed score.
 * Consider waiting 1-2 seconds after observing a new UTXO, or refresh its data and retry a
 * failed lookup with the current score if the UTXO is still present. The delay reduces
 * reorg races and does not guarantee finality.
 *
 * @example
 * const { transactions } = await rpc.getTransactionsByAcceptingBlock({
 *     acceptingBlock: { daaScore: utxo.blockDaaScore },
 *     transactionIds: [utxo.outpoint.transactionId],
 * });
 *
 * @category Node RPC
 */
export interface IGetTransactionsByAcceptingBlockRequest {
    acceptingBlock: AcceptingBlock;
    /**
     * Between 1 and 8192 unique transaction IDs. Results follow this order.
     * Typical mergesets contain far fewer transactions; split larger batches across calls
     * using the same accepting-block selector.
     */
    transactionIds: HexString[];
}



/**
 * Argument interface for the {@link RpcClient.getUtxoReturnAddress} RPC method.
 *
 *
 * @category Node RPC
 */
export interface IGetUtxoReturnAddressRequest {
    txid: HexString;
    acceptingBlockDaaScore: bigint;
}



/**
 * Argument interface for the {@link RpcClient.getUtxosByAddressesV2} RPC method.
 * Requests UTXOs for multiple addresses with optional inclusive DAA-score bounds.
 *
 * @category Node RPC
 */
export interface IGetUtxosByAddressesV2Request {
    addresses : Address[] | string[];
    fromDaaScore? : bigint;
    toDaaScore? : bigint;
    cursor? : IRpcGetUtxosByAddressesCursor;
    limit? : bigint;
}



/**
 * Argument interface for the {@link RpcClient.getUtxosByAddresses} RPC method.
 *
 *
 * @category Node RPC
 */
export interface IGetUtxosByAddressesRequest {
    addresses : Address[] | string[]
}



/**
 * Argument interface for the {@link RpcClient.getUtxosByCovenantIds} RPC method.
 * Requests UTXOs matching current covenant IDs, traversed in ascending ID order.
 * Requires a node started with `--utxoindex --covenant-index`.
 *
 * @category Node RPC
 */
export interface IGetUtxosByCovenantIdsRequest {
    covenantIds : HexString[];
    /** Omitted or empty includes every script public key. */
    scriptPublicKeys? : (ScriptPublicKey | IScriptPublicKey | HexString)[];
    /** Inclusive lower DAA-score bound. */
    fromDaaScore? : bigint;
    /** Inclusive upper DAA-score bound. */
    toDaaScore? : bigint;
    /** Echo the previous response's cursor with the same filters. */
    cursor? : IRpcGetUtxosByCovenantIdsCursor;
    /** Weighted database-operation budget, defaults to 1000, above 5000 requires `--unsaferpc`. */
    budget? : bigint;
}



/**
 * Argument interface for the {@link RpcClient.getVirtualChainFromBlockV2} RPC method.
 *
 *
 * @category Node RPC
 */
export interface IGetVirtualChainFromBlockV2Request {
    startHash : HexString;
    dataVerbosityLevel?: DataVerbosityLevel;
    /**
     * If passed, this request will only return blocks that have at least minConfirmationCount number of confirmations. Confirmation is counted through the distance from virtual chain tip.
     * If not passed, it will be interpreted as 0.
     */
    minConfirmationCount?: number;
}



/**
 * Argument interface for the {@link RpcClient.getVirtualChainFromBlock} RPC method.
 *
 *
 * @category Node RPC
 */
export interface IGetVirtualChainFromBlockRequest {
    startHash : HexString;
    includeAcceptedTransactionIds: boolean;
    /**
     * If passed, this request will only return blocks that have at least minConfirmationCount number of confirmations. Confirmation is counted through the distance from virtual chain tip.
     * If not passed, it will be interpreted as 0.
     */
    minConfirmationCount?: number;
}



/**
 * Argument interface for the {@link RpcClient.ping} RPC method.
 * @category Node RPC
 */
export interface IPingRequest {
    message?: string;
}



/**
 * Argument interface for the {@link RpcClient.resolveFinalityConflict} RPC method.
 *
 *
 * @category Node RPC
 */
export interface IResolveFinalityConflictRequest {
    finalityBlockHash: HexString;
}



/**
 * Argument interface for the {@link RpcClient.shutdown} RPC method.
 * @category Node RPC
 */
export interface IShutdownRequest { }



/**
 * Argument interface for the {@link RpcClient.submitBlock} RPC method.
 *
 *
 * @category Node RPC
 */
export interface ISubmitBlockRequest {
    block : IRawBlock;
    allowNonDAABlocks: boolean;
}



/**
 * Argument interface for the {@link RpcClient.submitTransactionReplacement} RPC method.
 * Submit transaction replacement to the node.
 *
 * @category Node RPC
 */
export interface ISubmitTransactionReplacementRequest {
    transaction : Transaction,
}



/**
 * Argument interface for the {@link RpcClient.submitTransaction} RPC method.
 * Submit transaction to the node.
 *
 * @category Node RPC
 */
export interface ISubmitTransactionRequest {
    transaction : Transaction,
    allowOrphan? : boolean
}



/**
 * Argument interface for the {@link RpcClient.unban} RPC method.
 *
 *
 * @category Node RPC
 */
export interface IUnbanRequest {
    /**
     * IPv4 or IPv6 address to unban.
     */
    ip : string;
}



/**
 * Return interface for the {@link RpcClient.addPeer} RPC method.
 *
 *
 * @category Node RPC
 */
export interface IAddPeerResponse { }



/**
 * Return interface for the {@link RpcClient.ban} RPC method.
 *
 *
 * @category Node RPC
 */
export interface IBanResponse { }



/**
 * Return interface for the {@link RpcClient.estimateNetworkHashesPerSecond} RPC method.
 * @category Node RPC
 */
export interface IEstimateNetworkHashesPerSecondResponse {
    networkHashesPerSecond : bigint;
}



/**
 * Return interface for the {@link RpcClient.getBalanceByAddress} RPC method.
 *
 *
 * @category Node RPC
 */
export interface IGetBalanceByAddressResponse {
    balance : bigint;
}



/**
 * Return interface for the {@link RpcClient.getBalancesByAddresses} RPC method.
 *
 *
 * @category Node RPC
 */
export interface IBalancesByAddressesEntry {
    address : Address;
    balance : bigint;
}
/**
 *
 *
 * @category Node RPC
 */
export interface IGetBalancesByAddressesResponse {
    entries : IBalancesByAddressesEntry[];
}



/**
 * Return interface for the {@link RpcClient.getBlockCount} RPC method.
 * @category Node RPC
 */
export interface IGetBlockCountResponse {
    headerCount : bigint;
    blockCount : bigint;
}



/**
 * Return interface for the {@link RpcClient.getBlockDagInfo} RPC method.
 * @category Node RPC
 */
export interface IGetBlockDagInfoResponse {
    network: string;
    blockCount: bigint;
    headerCount: bigint;
    tipHashes: HexString[];
    difficulty: number;
    pastMedianTime: bigint;
    virtualParentHashes: HexString[];
    pruningPointHash: HexString;
    virtualDaaScore: bigint;
    sink: HexString;
}



/**
 * Return interface for the {@link RpcClient.getBlockRewardInfo} RPC method.
 * @category Node RPC
 */
export interface IGetBlockRewardInfoResponse {
    header: IHeader;
    blockColor: BlockColor;
    confirmationCount?: bigint;
    mergingChainBlockHash?: HexString;
    rewardAmount?: bigint;
}



/**
 * Return interface for the {@link RpcClient.getBlockTemplate} RPC method.
 *
 *
 * @category Node RPC
 */
export interface IGetBlockTemplateResponse {
    block : IRawBlock;
}



/**
 * Return interface for the {@link RpcClient.getBlocks} RPC method.
 *
 *
 * @category Node RPC
 */
export interface IGetBlocksResponse {
    blockHashes : HexString[];
    blocks : IBlock[];
}



/**
 * Return interface for the {@link RpcClient.getBlock} RPC method.
 *
 *
 * @category Node RPC
 */
export interface IGetBlockResponse {
    block : IBlock;
}



/**
 * Return interface for the {@link RpcClient.getCoinSupply} RPC method.
 * @category Node RPC
 */
export interface IGetCoinSupplyResponse {
    maxSompi: bigint;
    circulatingSompi: bigint;
}



/**
 * Return interface for the {@link RpcClient.getConnectedPeerInfo} RPC method.
 * @category Node RPC
 */
export interface IGetConnectedPeerInfoResponse {
    [key: string]: any
}



/**
 * Return interface for the {@link RpcClient.getConnections} RPC method.
 * @category Node RPC
 */
export interface IGetConnectionsResponse {
    [key: string]: any
}



/**
 * Return interface for the {@link RpcClient.getCurrentBlockColor} RPC method.
 *
 *
 * @category Node RPC
 */
export interface IGetCurrentBlockColorResponse {
    blue: boolean;
}



/**
 * Return interface for the {@link RpcClient.getCurrentNetwork} RPC method.
 *
 *
 * @category Node RPC
 */
export interface IGetCurrentNetworkResponse {
    network : string;
}



/**
 * Return interface for the {@link RpcClient.getDaaScoreTimestampEstimate} RPC method.
 *
 *
 * @category Node RPC
 */
export interface IGetDaaScoreTimestampEstimateResponse {
    timestamps : bigint[];
}



/**
 * Return interface for the {@link RpcClient.getFeeEstimateExperimental} RPC method.
 *
 *
 * @category Node RPC
 */
export interface IGetFeeEstimateExperimentalResponse {
    estimate : IFeeEstimate;
    verbose? : IFeeEstimateVerboseExperimentalData
}



/**
 * Return interface for the {@link RpcClient.getFeeEstimate} RPC method.
 *
 *
 * @category Node RPC
 */
export interface IGetFeeEstimateResponse {
    estimate : IFeeEstimate;
}



/**
 * Return interface for the {@link RpcClient.getHeaders} RPC method.
 *
 *
 * @category Node RPC
 */
export interface IGetHeadersResponse {
    headers : IHeader[];
}



/**
 * Return interface for the {@link RpcClient.getInfo} RPC method.
 * @category Node RPC
 */
export interface IGetInfoResponse {
    p2pId : string;
    mempoolSize : bigint;
    serverVersion : string;
    isUtxoIndexed : boolean;
    isSynced : boolean;
    /** GRPC ONLY */
    hasNotifyCommand : boolean;
    /** GRPC ONLY */
    hasMessageId : boolean;
}



/**
 * Return interface for the {@link RpcClient.getMempoolEntriesByAddresses} RPC method.
 *
 *
 * @category Node RPC
 */
export interface IGetMempoolEntriesByAddressesResponse {
    entries : IMempoolEntry[];
}



/**
 * Return interface for the {@link RpcClient.getMempoolEntries} RPC method.
 *
 *
 * @category Node RPC
 */
export interface IGetMempoolEntriesResponse {
    mempoolEntries : IMempoolEntry[];
}



/**
 * Return interface for the {@link RpcClient.getMempoolEntry} RPC method.
 *
 *
 * @category Node RPC
 */
export interface IGetMempoolEntryResponse {
    mempoolEntry : IMempoolEntry;
}



/**
 * Return interface for the {@link RpcClient.getMetrics} RPC method.
 * @category Node RPC
 */
export interface IGetMetricsResponse {
    [key: string]: any
}



/**
 * Return interface for the {@link RpcClient.getPeerAddresses} RPC method.
 * @category Node RPC
 */
export interface IGetPeerAddressesResponse {
    [key: string]: any
}



/**
 * Return interface for the {@link RpcClient.getServerInfo} RPC method.
 * @category Node RPC
 */
export interface IGetServerInfoResponse {
    rpcApiVersion : number[];
    serverVersion : string;
    networkId : string;
    hasUtxoIndex : boolean;
    isSynced : boolean;
    virtualDaaScore : bigint;
}



/**
 * Return interface for the {@link RpcClient.getSinkBlueScore} RPC method.
 * @category Node RPC
 */
export interface IGetSinkBlueScoreResponse {
    blueScore : bigint;
}



/**
 * Return interface for the {@link RpcClient.getSink} RPC method.
 * @category Node RPC
 */
export interface IGetSinkResponse {
    sink : HexString;
}



/**
 * Return interface for the {@link RpcClient.getSubnetwork} RPC method.
 *
 *
 * @category Node RPC
 */
export interface IGetSubnetworkResponse {
    gasLimit : bigint;
}



/**
 * Return interface for the {@link RpcClient.getSyncStatus} RPC method.
 * @category Node RPC
 */
export interface IGetSyncStatusResponse {
    isSynced : boolean;
}



/**
 * Return interface for the {@link RpcClient.getTransactionsByAcceptingBlock} RPC method. @category Node RPC */
export interface IGetTransactionsByAcceptingBlockResponse {
    transactions: IPopulatedRpcTransaction[];
}



/**
 * Return interface for the {@link RpcClient.getUtxoReturnAddress} RPC method.
 *
 *
 * @category Node RPC
 */
export interface IGetUtxoReturnAddressResponse {
    returnAddress: Address;
}



/**
 * Return interface for the {@link RpcClient.getUtxosByAddressesV2} RPC method.
 *
 *
 * @category Node RPC
 */
export interface IGetUtxosByAddressesV2Response {
    entries : UtxoEntryReference[];
    nextCursor? : IRpcGetUtxosByAddressesCursor;
}



/**
 * Return interface for the {@link RpcClient.getUtxosByAddresses} RPC method.
 *
 *
 * @category Node RPC
 */
export interface IGetUtxosByAddressesResponse {
    entries : UtxoEntryReference[];
}



/**
 * Return interface for the {@link RpcClient.getUtxosByCovenantIds} RPC method.
 * @category Node RPC
 */
export interface IGetUtxosByCovenantIdsResponse {
    entries : UtxoEntryReference[];
    /** Continue while present, even when entries is empty. Absent means the query is complete. */
    nextCursor? : IRpcGetUtxosByCovenantIdsCursor;
}



/**
 * Return interface for the {@link RpcClient.getVirtualChainFromBlockV2} RPC method.
 *
 *
 * @category Node RPC
 */
export interface IGetVirtualChainFromBlockV2Response {
    removedChainBlockHashes : HexString[];
    addedChainBlockHashes : HexString[];
    chainBlockAcceptedTransactions : IChainBlockAddedTransactions[];
}



/**
 * Return interface for the {@link RpcClient.getVirtualChainFromBlock} RPC method.
 *
 *
 * @category Node RPC
 */
export interface IGetVirtualChainFromBlockResponse {
    removedChainBlockHashes : HexString[];
    addedChainBlockHashes : HexString[];
    acceptedTransactionIds : IAcceptedTransactionIds[];
}



/**
 * Return interface for the {@link RpcClient.ping} RPC method.
 * @category Node RPC
 */
export interface IPingResponse {
    message?: string;
}



/**
 * Return interface for the {@link RpcClient.resolveFinalityConflict} RPC method.
 *
 *
 * @category Node RPC
 */
export interface IResolveFinalityConflictResponse { }



/**
 * Return interface for the {@link RpcClient.shutdown} RPC method.
 * @category Node RPC
 */
export interface IShutdownResponse { }



/**
 * Return interface for the {@link RpcClient.submitBlock} RPC method.
 *
 *
 * @category Node RPC
 */
export interface ISubmitBlockResponse {
    report : ISubmitBlockReport;
}



/**
 * Return interface for the {@link RpcClient.submitTransactionReplacement} RPC method.
 *
 *
 * @category Node RPC
 */
export interface ISubmitTransactionReplacementResponse {
    transactionId : HexString;
    replacedTransaction: Transaction;
}



/**
 * Return interface for the {@link RpcClient.submitTransaction} RPC method.
 *
 *
 * @category Node RPC
 */
export interface ISubmitTransactionResponse {
    transactionId : HexString;
}



/**
 * Return interface for the {@link RpcClient.unban} RPC method.
 *
 *
 * @category Node RPC
 */
export interface IUnbanResponse { }



/**
 *
 * Abortable trigger wraps an `Arc<AtomicBool>`, which can be cloned
 * to signal task terminating using an atomic bool.
 *
 * ```text
 * let abortable = Abortable::default();
 * let result = my_task(abortable).await?;
 * // ... elsewhere
 * abortable.abort();
 * ```
 *
 * @category General
 */
export class Abortable {
    free(): void;
    [Symbol.dispose](): void;
    /**
     * Signals abort, causing subsequent [`check`](Self::check) calls to fail.
     */
    abort(): void;
    /**
     * Returns `Err(`[`Aborted`]`)` if abort has been signalled, otherwise `Ok(())`.
     */
    check(): void;
    /**
     * Returns `true` if [`abort`](Self::abort) has been signalled.
     */
    isAborted(): boolean;
    /**
     * Creates a new [`Abortable`] in the non-aborted state.
     */
    constructor();
    /**
     * Clears the abort signal, returning the trigger to its non-aborted state.
     */
    reset(): void;
}

/**
 * Error emitted by [`Abortable`].
 * @category General
 */
export class Aborted {
    private constructor();
    free(): void;
    [Symbol.dispose](): void;
}

/**
 * Kaspa [`Address`] struct that serializes to and from an address format string: `kaspa:qz0s...t8cv`.
 *
 * @category Address
 */
export class Address {
    /**
     ** Return copy of self without private attributes.
     */
    toJSON(): Object;
    /**
     * Return stringified version of self.
     */
    toString(): string;
    free(): void;
    [Symbol.dispose](): void;
    constructor(address: string);
    /**
     * Convert an address to a string.
     */
    toString(): string;
    static validate(address: string): boolean;
    readonly payload: string;
    readonly prefix: string;
    set setPrefix(value: string);
    readonly version: string;
}

/**
 *
 *  Kaspa `Address` version (`PubKey`, `PubKey ECDSA`, `ScriptHash`)
 *
 * @category Address
 */
export enum AddressVersion {
    /**
     * PubKey addresses always have the version byte set to 0
     */
    PubKey = 0,
    /**
     * PubKey ECDSA addresses always have the version byte set to 1
     */
    PubKeyECDSA = 1,
    /**
     * ScriptHash addresses always have the version byte set to 8
     */
    ScriptHash = 8,
}

/**
 * An efficient cumulative-sum run-length encoding for the parents-by-level vector in the block header.
 * @category Consensus
 */
export class CompressedParents {
    /**
     ** Return copy of self without private attributes.
     */
    toJSON(): Object;
    /**
     * Return stringified version of self.
     */
    toString(): string;
    free(): void;
    [Symbol.dispose](): void;
    /**
     * The number of levels in the expanded representation.
     */
    expandedLen(): number;
    /**
     * Get the parent hashes at a specific level.
     * Returns an array of `HexString`s.
     */
    get(index: number): any;
    constructor(js_value: any);
    /**
     * Converts the compressed parents to an expanded `JsValue` of `Array<Array<HexString>>`.
     */
    toExpanded(): any;
}

/**
 * Encodes the compute mass commitment for a transaction input.
 * @category Consensus
 */
export class ComputeCommit {
    /**
     ** Return copy of self without private attributes.
     */
    toJSON(): Object;
    /**
     * Return stringified version of self.
     */
    toString(): string;
    free(): void;
    [Symbol.dispose](): void;
    constructor(value: IComputeCommit | ComputeCommit);
    static fromComputeBudget(compute_budget: number): ComputeCommit;
    static fromSigOpCount(sig_op_count: number): ComputeCommit;
    type: string;
    value: number;
}

/**
 * `ConnectionStrategy` specifies how the WebSocket `async fn connect()`
 * function should behave during the first-time connectivity phase.
 * @category WebSocket
 */
export enum ConnectStrategy {
    /**
     * Continuously attempt to connect to the server. This behavior will
     * block `connect()` function until the connection is established.
     */
    Retry = 0,
    /**
     * Causes `connect()` to return immediately if the first-time connection
     * has failed.
     */
    Fallback = 1,
}

export class CovenantBinding {
    /**
     ** Return copy of self without private attributes.
     */
    toJSON(): Object;
    /**
     * Return stringified version of self.
     */
    toString(): string;
    free(): void;
    [Symbol.dispose](): void;
    constructor(authorizing_input: number, covenant_id: Hash);
    toJSON(): object;
    authorizingInput: number;
    covenantId: Hash;
}

/**
 * wRPC protocol encoding: `Borsh` or `JSON`
 * @category Transport
 */
export enum Encoding {
    /**
     * Compact binary encoding using Borsh.
     */
    Borsh = 0,
    /**
     * Human-readable text encoding using Serde JSON.
     */
    SerdeJson = 1,
}

/**
 * A genesis covenant group for bulk covenant binding population.
 *
 * All listed outputs are bound to the same covenant id, derived from the
 * authorizing input outpoint and this exact ordered output list.
 * @category Consensus
 */
export class GenesisCovenantGroup {
    /**
     ** Return copy of self without private attributes.
     */
    toJSON(): Object;
    /**
     * Return stringified version of self.
     */
    toString(): string;
    free(): void;
    [Symbol.dispose](): void;
    constructor(authorizing_input: number, outputs: Array<number>);
    toJSON(): object;
    toString(): string;
    authorizingInput: number;
    outputs: Array<number>;
}

/**
 * @category General
 */
export class Hash {
    free(): void;
    [Symbol.dispose](): void;
    constructor(hex_str: string);
    toString(): string;
}

/**
 * Kaspa Block Header
 *
 * @category Consensus
 */
export class Header {
    /**
     ** Return copy of self without private attributes.
     */
    toJSON(): Object;
    /**
     * Return stringified version of self.
     */
    toString(): string;
    free(): void;
    [Symbol.dispose](): void;
    /**
     * Obtain `JSON` representation of the header. JSON representation
     * should be obtained using WASM, to ensure proper serialization of
     * big integers.
     */
    asJSON(): string;
    constructor(js_value: Header | IHeader | IRawHeader);
    /**
     * Finalizes the header and recomputes (updates) the header hash
     * @return { String } header hash
     */
    finalize(): string;
    getBlueWorkAsHex(): string;
    bits: number;
    blueScore: bigint;
    get blueWork(): bigint;
    set blueWork(value: any);
    daaScore: bigint;
    get acceptedIdMerkleRoot(): string;
    set acceptedIdMerkleRoot(value: any);
    readonly hash: string;
    get hashMerkleRoot(): string;
    set hashMerkleRoot(value: any);
    parentsByLevel: any;
    get pruningPoint(): string;
    set pruningPoint(value: any);
    timestamp: bigint;
    get utxoCommitment(): string;
    set utxoCommitment(value: any);
    version: number;
    nonce: bigint;
}

/**
 *
 * NetworkId is a unique identifier for a kaspa network instance.
 * It is composed of a network type and an optional suffix.
 *
 * @category Consensus
 */
export class NetworkId {
    /**
     ** Return copy of self without private attributes.
     */
    toJSON(): Object;
    /**
     * Return stringified version of self.
     */
    toString(): string;
    free(): void;
    [Symbol.dispose](): void;
    addressPrefix(): string;
    constructor(value: any);
    toString(): string;
    get suffix(): number | undefined;
    set suffix(value: number | null | undefined);
    type: NetworkType;
    readonly id: string;
}

/**
 * @category Consensus
 */
export enum NetworkType {
    Mainnet = 0,
    Testnet = 1,
    Devnet = 2,
    Simnet = 3,
}

/**
 *
 * Data structure representing a Node connection endpoint
 * as provided by the {@link Resolver}.
 *
 * @category Node RPC
 */
export class NodeDescriptor {
    private constructor();
    /**
     ** Return copy of self without private attributes.
     */
    toJSON(): Object;
    /**
     * Return stringified version of self.
     */
    toString(): string;
    free(): void;
    [Symbol.dispose](): void;
    /**
     * The unique identifier of the node.
     */
    uid: string;
    /**
     * The URL of the node WebSocket (wRPC URL).
     */
    url: string;
}

export class OptionalHeader {
    /**
     ** Return copy of self without private attributes.
     */
    toJSON(): Object;
    /**
     * Return stringified version of self.
     */
    toString(): string;
    free(): void;
    [Symbol.dispose](): void;
    constructor(js_value: OptionalHeader | IOptionalHeader);
    readonly acceptedIdMerkleRoot: string | undefined;
    readonly bits: number | undefined;
    readonly blueScore: bigint | undefined;
    readonly blueWork: any;
    readonly daaScore: bigint | undefined;
    readonly hash: string | undefined;
    readonly hashMerkleRoot: string | undefined;
    readonly nonce: bigint | undefined;
    readonly parentsByLevel: CompressedParents | undefined;
    readonly pruningPoint: string | undefined;
    readonly timestamp: bigint | undefined;
    readonly utxoCommitment: string | undefined;
    readonly version: number | undefined;
}

/**
 *
 * Resolver is a client for obtaining public Kaspa wRPC URL.
 *
 * Resolver queries a list of public Kaspa Resolver URLs using HTTP to fetch
 * wRPC endpoints for the given encoding, network identifier and other
 * parameters. It then provides this information to the {@link RpcClient}.
 *
 * Each time {@link RpcClient} disconnects, it will query the resolver
 * to fetch a new wRPC URL.
 *
 * ```javascript
 * // using integrated public URLs
 * let rpc = RpcClient({
 *     resolver: new Resolver(),
 *     networkId : "mainnet"
 * });
 *
 * // specifying custom resolver URLs
 * let rpc = RpcClient({
 *     resolver: new Resolver({urls: ["<resolver-url>",...]}),
 *     networkId : "mainnet"
 * });
 * ```
 *
 * @see {@link IResolverConfig}, {@link IResolverConnect}, {@link RpcClient}
 * @category Node RPC
 */
export class Resolver {
    /**
     ** Return copy of self without private attributes.
     */
    toJSON(): Object;
    /**
     * Return stringified version of self.
     */
    toString(): string;
    free(): void;
    [Symbol.dispose](): void;
    /**
     * Connect to a public Kaspa wRPC endpoint for the given encoding and network identifier
     * supplied via {@link IResolverConnect} interface.
     * @see {@link IResolverConnect}, {@link RpcClient}
     */
    connect(options: IResolverConnect | NetworkId | string): Promise<RpcClient>;
    /**
     * Creates a new Resolver client with the given
     * configuration supplied as {@link IResolverConfig}
     * interface. If not supplied, the default configuration
     * containing a list of community-operated resolvers
     * will be used.
     */
    constructor(args?: IResolverConfig | string[] | null);
    /**
     * Fetches a public Kaspa wRPC endpoint for the given encoding and network identifier.
     * @see {@link Encoding}, {@link NetworkId}, {@link Node}
     */
    getNode(encoding: Encoding, network_id: NetworkId | string): Promise<NodeDescriptor>;
    /**
     * Fetches a public Kaspa wRPC endpoint URL for the given encoding and network identifier.
     * @see {@link Encoding}, {@link NetworkId}
     */
    getUrl(encoding: Encoding, network_id: NetworkId | string): Promise<string>;
    /**
     * List of public Kaspa Resolver URLs.
     */
    readonly urls: string[] | undefined;
}

/**
 *
 *
 * Kaspa RPC client uses ([wRPC](https://github.com/workflow-rs/workflow-rs/tree/master/rpc))
 * interface to connect directly with Kaspa Node. wRPC supports
 * two types of encodings: `borsh` (binary, default) and `json`.
 *
 * There are two ways to connect: Directly to any Kaspa Node or to a
 * community-maintained public node infrastructure using the {@link Resolver} class.
 *
 * **Connecting to a public node using a resolver**
 *
 * ```javascript
 * let rpc = new RpcClient({
 *    resolver : new Resolver(),
 *    networkId : "mainnet",
 * });
 *
 * await rpc.connect();
 * ```
 *
 * **Connecting to a Kaspa Node directly**
 *
 * ```javascript
 * let rpc = new RpcClient({
 *    // if port is not provided it will default
 *    // to the default port for the networkId
 *    url : "127.0.0.1",
 *    networkId : "mainnet",
 * });
 * ```
 *
 * **Example usage**
 *
 * ```javascript
 *
 * // Create a new RPC client with a URL
 * let rpc = new RpcClient({ url : "wss://<node-wrpc-address>" });
 *
 * // Create a new RPC client with a resolver
 * // (networkId is required when using a resolver)
 * let rpc = new RpcClient({
 *     resolver : new Resolver(),
 *     networkId : "mainnet",
 * });
 *
 * rpc.addEventListener("connect", async (event) => {
 *     console.log("Connected to", rpc.url);
 *     await rpc.subscribeDaaScore();
 * });
 *
 * rpc.addEventListener("disconnect", (event) => {
 *     console.log("Disconnected from", rpc.url);
 * });
 *
 * try {
 *     await rpc.connect();
 * } catch(err) {
 *     console.log("Error connecting:", err);
 * }
 *
 * ```
 *
 * You can register event listeners to receive notifications from the RPC client
 * using {@link RpcClient.addEventListener} and {@link RpcClient.removeEventListener} functions.
 *
 * **IMPORTANT:** If RPC is disconnected, upon reconnection you do not need
 * to re-register event listeners, but your have to re-subscribe for Kaspa node
 * notifications:
 *
 * ```typescript
 * rpc.addEventListener("connect", async (event) => {
 *     console.log("Connected to", rpc.url);
 *     // re-subscribe each time we connect
 *     await rpc.subscribeDaaScore();
 *     // ... perform wallet address subscriptions
 * });
 *
 * ```
 *
 * If using NodeJS, it is important that {@link RpcClient.disconnect} is called before
 * the process exits to ensure that the WebSocket connection is properly closed.
 * Failure to do this will prevent the process from exiting.
 *
 * @category Node RPC
 */
export class RpcClient {
    /**
     ** Return copy of self without private attributes.
     */
    toJSON(): Object;
    /**
     * Return stringified version of self.
     */
    toString(): string;
    free(): void;
    [Symbol.dispose](): void;
    /**
     * Adds a peer to the Kaspa node's list of known peers.
     * Returned information: None.
     * @see {@link IAddPeerRequest}, {@link IAddPeerResponse}
     * @throws `string` on an RPC error, a server-side error or when supplying incorrect arguments.
     */
    addPeer(request: IAddPeerRequest): Promise<IAddPeerResponse>;
    /**
     * Bans a peer from connecting to the Kaspa node for a specified duration.
     * Returned information: None.
     * @see {@link IBanRequest}, {@link IBanResponse}
     * @throws `string` on an RPC error, a server-side error or when supplying incorrect arguments.
     */
    ban(request: IBanRequest): Promise<IBanResponse>;
    /**
     *
     * Unregister a single event listener callback from all events.
     *
     *
     */
    clearEventListener(callback: RpcEventCallback): void;
    /**
     * Connect to the Kaspa RPC server. This function starts a background
     * task that connects and reconnects to the server if the connection
     * is terminated.  Use [`disconnect()`](Self::disconnect()) to
     * terminate the connection.
     * @see {@link IConnectOptions} interface for more details.
     */
    connect(args?: IConnectOptions | undefined | null): Promise<void>;
    /**
     *
     * Create a new RPC client with optional {@link Encoding} and a `url`.
     *
     * @see {@link IRpcConfig} interface for more details.
     */
    constructor(config?: IRpcConfig | null);
    static defaultPort(encoding: Encoding, network: NetworkType | NetworkId | string): number;
    /**
     * Disconnect from the Kaspa RPC server.
     */
    disconnect(): Promise<void>;
    /**
     * Estimates the network's current hash rate in hashes per second.
     * Returned information: Estimated network hashes per second.
     * @see {@link IEstimateNetworkHashesPerSecondRequest}, {@link IEstimateNetworkHashesPerSecondResponse}
     * @throws `string` on an RPC error, a server-side error or when supplying incorrect arguments.
     */
    estimateNetworkHashesPerSecond(request: IEstimateNetworkHashesPerSecondRequest): Promise<IEstimateNetworkHashesPerSecondResponse>;
    /**
     * Retrieves the balance of a specific address in the Kaspa BlockDAG.
     * Returned information: Balance of the address.
     * @see {@link IGetBalanceByAddressRequest}, {@link IGetBalanceByAddressResponse}
     * @throws `string` on an RPC error, a server-side error or when supplying incorrect arguments.
     */
    getBalanceByAddress(request: IGetBalanceByAddressRequest): Promise<IGetBalanceByAddressResponse>;
    /**
     * Retrieves balances for multiple addresses in the Kaspa BlockDAG.
     * Returned information: Balances of the addresses.
     * @see {@link IGetBalancesByAddressesRequest}, {@link IGetBalancesByAddressesResponse}
     * @throws `string` on an RPC error, a server-side error or when supplying incorrect arguments.
     */
    getBalancesByAddresses(request: IGetBalancesByAddressesRequest | Address[] | string[]): Promise<IGetBalancesByAddressesResponse>;
    /**
     * Retrieves a specific block from the Kaspa BlockDAG.
     * Returned information: Block information.
     * @see {@link IGetBlockRequest}, {@link IGetBlockResponse}
     * @throws `string` on an RPC error, a server-side error or when supplying incorrect arguments.
     */
    getBlock(request: IGetBlockRequest): Promise<IGetBlockResponse>;
    /**
     * Retrieves the current number of blocks in the Kaspa BlockDAG.
     * This is not a block count, not a "block height" and can not be
     * used for transaction validation.
     * Returned information: Current block count.
     * @see {@link IGetBlockCountRequest}, {@link IGetBlockCountResponse}
     * @throws `string` on an RPC error or a server-side error.
     */
    getBlockCount(request?: IGetBlockCountRequest | null): Promise<IGetBlockCountResponse>;
    /**
     * Provides information about the Directed Acyclic Graph (DAG)
     * structure of the Kaspa BlockDAG.
     * Returned information: Number of blocks in the DAG,
     * number of tips in the DAG, hash of the selected parent block,
     * difficulty of the selected parent block, selected parent block
     * blue score, selected parent block time.
     * @see {@link IGetBlockDagInfoRequest}, {@link IGetBlockDagInfoResponse}
     * @throws `string` on an RPC error or a server-side error.
     */
    getBlockDagInfo(request?: IGetBlockDagInfoRequest | null): Promise<IGetBlockDagInfoResponse>;
    /**
     * Retrieves reward information for a block.
     * Returned information: block color, confirmation count, reward, merging chain block, and header.
     * @see {@link IGetBlockRewardInfoRequest}, {@link IGetBlockRewardInfoResponse}
     * @throws `string` on an RPC error, a server-side error or when supplying incorrect arguments.
     */
    getBlockRewardInfo(request: IGetBlockRewardInfoRequest): Promise<IGetBlockRewardInfoResponse>;
    /**
     * Generates a new block template for mining.
     * Returned information: Block template information.
     * @see {@link IGetBlockTemplateRequest}, {@link IGetBlockTemplateResponse}
     * @throws `string` on an RPC error, a server-side error or when supplying incorrect arguments.
     */
    getBlockTemplate(request: IGetBlockTemplateRequest): Promise<IGetBlockTemplateResponse>;
    /**
     * Retrieves multiple blocks from the Kaspa BlockDAG.
     * Returned information: List of block information.
     * @see {@link IGetBlocksRequest}, {@link IGetBlocksResponse}
     * @throws `string` on an RPC error, a server-side error or when supplying incorrect arguments.
     */
    getBlocks(request: IGetBlocksRequest): Promise<IGetBlocksResponse>;
    /**
     * Returns the total current coin supply of Kaspa network.
     * Returned information: Total coin supply.
     * @see {@link IGetCoinSupplyRequest}, {@link IGetCoinSupplyResponse}
     * @throws `string` on an RPC error or a server-side error.
     */
    getCoinSupply(request?: IGetCoinSupplyRequest | null): Promise<IGetCoinSupplyResponse>;
    /**
     * Retrieves information about the peers connected to the Kaspa node.
     * Returned information: Peer ID, IP address and port, connection
     * status, protocol version.
     * @see {@link IGetConnectedPeerInfoRequest}, {@link IGetConnectedPeerInfoResponse}
     * @throws `string` on an RPC error or a server-side error.
     */
    getConnectedPeerInfo(request?: IGetConnectedPeerInfoRequest | null): Promise<IGetConnectedPeerInfoResponse>;
    /**
     * Retrieves current number of network connections
     * @see {@link IGetConnectionsRequest}, {@link IGetConnectionsResponse}
     * @throws `string` on an RPC error or a server-side error.
     */
    getConnections(request?: IGetConnectionsRequest | null): Promise<IGetConnectionsResponse>;
    /**
     * Checks if block is blue or not.
     * Returned information: Block blueness.
     * @see {@link IGetCurrentBlockColorRequest}, {@link IGetCurrentBlockColorResponse}
     * @throws `string` on an RPC error, a server-side error or when supplying incorrect arguments.
     */
    getCurrentBlockColor(request: IGetCurrentBlockColorRequest): Promise<IGetCurrentBlockColorResponse>;
    /**
     * Retrieves the current network configuration.
     * Returned information: Current network configuration.
     * @see {@link IGetCurrentNetworkRequest}, {@link IGetCurrentNetworkResponse}
     * @throws `string` on an RPC error or a server-side error.
     */
    getCurrentNetwork(request?: IGetCurrentNetworkRequest | null): Promise<IGetCurrentNetworkResponse>;
    /**
     * Retrieves the estimated DAA (Difficulty Adjustment Algorithm)
     * score timestamp estimate.
     * Returned information: DAA score timestamp estimate.
     * @see {@link IGetDaaScoreTimestampEstimateRequest}, {@link IGetDaaScoreTimestampEstimateResponse}
     * @throws `string` on an RPC error, a server-side error or when supplying incorrect arguments.
     */
    getDaaScoreTimestampEstimate(request: IGetDaaScoreTimestampEstimateRequest): Promise<IGetDaaScoreTimestampEstimateResponse>;
    /**
     * Feerate estimates
     * @see {@link IGetFeeEstimateRequest}, {@link IGetFeeEstimateResponse}
     * @throws `string` on an RPC error or a server-side error.
     */
    getFeeEstimate(request?: IGetFeeEstimateRequest | null): Promise<IGetFeeEstimateResponse>;
    /**
     * Feerate estimates (experimental)
     * @see {@link IGetFeeEstimateExperimentalRequest}, {@link IGetFeeEstimateExperimentalResponse}
     * @throws `string` on an RPC error, a server-side error or when supplying incorrect arguments.
     */
    getFeeEstimateExperimental(request: IGetFeeEstimateExperimentalRequest): Promise<IGetFeeEstimateExperimentalResponse>;
    /**
     * Retrieves block headers from the Kaspa BlockDAG.
     * Returned information: List of block headers.
     * @see {@link IGetHeadersRequest}, {@link IGetHeadersResponse}
     * @throws `string` on an RPC error, a server-side error or when supplying incorrect arguments.
     */
    getHeaders(request: IGetHeadersRequest): Promise<IGetHeadersResponse>;
    /**
     * Retrieves general information about the Kaspa node.
     * Returned information: Version of the Kaspa node, protocol
     * version, network identifier.
     * This call is primarily used by gRPC clients.
     * For wRPC clients, use {@link RpcClient.getServerInfo}.
     * @see {@link IGetInfoRequest}, {@link IGetInfoResponse}
     * @throws `string` on an RPC error or a server-side error.
     */
    getInfo(request?: IGetInfoRequest | null): Promise<IGetInfoResponse>;
    /**
     * Retrieves mempool entries from the Kaspa node's mempool.
     * Returned information: List of mempool entries.
     * @see {@link IGetMempoolEntriesRequest}, {@link IGetMempoolEntriesResponse}
     * @throws `string` on an RPC error, a server-side error or when supplying incorrect arguments.
     */
    getMempoolEntries(request: IGetMempoolEntriesRequest): Promise<IGetMempoolEntriesResponse>;
    /**
     * Retrieves mempool entries associated with specific addresses.
     * Returned information: List of mempool entries.
     * @see {@link IGetMempoolEntriesByAddressesRequest}, {@link IGetMempoolEntriesByAddressesResponse}
     * @throws `string` on an RPC error, a server-side error or when supplying incorrect arguments.
     */
    getMempoolEntriesByAddresses(request: IGetMempoolEntriesByAddressesRequest): Promise<IGetMempoolEntriesByAddressesResponse>;
    /**
     * Retrieves a specific mempool entry by transaction ID.
     * Returned information: Mempool entry information.
     * @see {@link IGetMempoolEntryRequest}, {@link IGetMempoolEntryResponse}
     * @throws `string` on an RPC error, a server-side error or when supplying incorrect arguments.
     */
    getMempoolEntry(request: IGetMempoolEntryRequest): Promise<IGetMempoolEntryResponse>;
    /**
     * Retrieves various metrics and statistics related to the
     * performance and status of the Kaspa node.
     * Returned information: Memory usage, CPU usage, network activity.
     * @see {@link IGetMetricsRequest}, {@link IGetMetricsResponse}
     * @throws `string` on an RPC error or a server-side error.
     */
    getMetrics(request?: IGetMetricsRequest | null): Promise<IGetMetricsResponse>;
    /**
     * Provides a list of addresses of known peers in the Kaspa
     * network that the node can potentially connect to.
     * Returned information: List of peer addresses.
     * @see {@link IGetPeerAddressesRequest}, {@link IGetPeerAddressesResponse}
     * @throws `string` on an RPC error or a server-side error.
     */
    getPeerAddresses(request?: IGetPeerAddressesRequest | null): Promise<IGetPeerAddressesResponse>;
    /**
     * Retrieves information about the Kaspa server.
     * Returned information: Version of the Kaspa server, protocol
     * version, network identifier.
     * @see {@link IGetServerInfoRequest}, {@link IGetServerInfoResponse}
     * @throws `string` on an RPC error or a server-side error.
     */
    getServerInfo(request?: IGetServerInfoRequest | null): Promise<IGetServerInfoResponse>;
    /**
     * Retrieves the current sink block, which is the block with
     * the highest cumulative difficulty in the Kaspa BlockDAG.
     * Returned information: Sink block hash, sink block height.
     * @see {@link IGetSinkRequest}, {@link IGetSinkResponse}
     * @throws `string` on an RPC error or a server-side error.
     */
    getSink(request?: IGetSinkRequest | null): Promise<IGetSinkResponse>;
    /**
     * Returns the blue score of the current sink block, indicating
     * the total amount of work that has been done on the main chain
     * leading up to that block.
     * Returned information: Blue score of the sink block.
     * @see {@link IGetSinkBlueScoreRequest}, {@link IGetSinkBlueScoreResponse}
     * @throws `string` on an RPC error or a server-side error.
     */
    getSinkBlueScore(request?: IGetSinkBlueScoreRequest | null): Promise<IGetSinkBlueScoreResponse>;
    /**
     * Retrieves information about a subnetwork in the Kaspa BlockDAG.
     * Returned information: Subnetwork information.
     * @see {@link IGetSubnetworkRequest}, {@link IGetSubnetworkResponse}
     * @throws `string` on an RPC error, a server-side error or when supplying incorrect arguments.
     */
    getSubnetwork(request: IGetSubnetworkRequest): Promise<IGetSubnetworkResponse>;
    /**
     * Obtains basic information about the synchronization status of the Kaspa node.
     * Returned information: Syncing status.
     * @see {@link IGetSyncStatusRequest}, {@link IGetSyncStatusResponse}
     * @throws `string` on an RPC error or a server-side error.
     */
    getSyncStatus(request?: IGetSyncStatusRequest | null): Promise<IGetSyncStatusResponse>;
    /**
     * Returns fully populated transactions accepted by a block identified by hash or DAA score.
     * Accepts 1-8192 unique transaction IDs; split larger batches across calls using the same selector.
     * Use a UTXO's outpoint transaction ID and entry blockDaaScore while its transaction is retained.
     * The score must identify the accepting block in the current virtual selected-parent chain.
     * For newly observed UTXOs, consider waiting 1-2 seconds or refreshing their data before
     * retrying lookup failures caused by small reorgs. The delay does not guarantee finality.
     * @see {@link IGetTransactionsByAcceptingBlockRequest}, {@link IGetTransactionsByAcceptingBlockResponse}
     * @throws `string` on an RPC error, a server-side error or when supplying incorrect arguments.
     */
    getTransactionsByAcceptingBlock(request: IGetTransactionsByAcceptingBlockRequest): Promise<IGetTransactionsByAcceptingBlockResponse>;
    /**
     * Get UTXO Return Addresses.
     * @see {@link IGetUtxoReturnAddressRequest}, {@link IGetUtxoReturnAddressResponse}
     * @throws `string` on an RPC error, a server-side error or when supplying incorrect arguments.
     */
    getUtxoReturnAddress(request: IGetUtxoReturnAddressRequest): Promise<IGetUtxoReturnAddressResponse>;
    /**
     * Retrieves unspent transaction outputs (UTXOs) associated with
     * specific addresses.
     * Returned information: List of UTXOs.
     * @see {@link IGetUtxosByAddressesRequest}, {@link IGetUtxosByAddressesResponse}
     * @throws `string` on an RPC error, a server-side error or when supplying incorrect arguments.
     */
    getUtxosByAddresses(request: IGetUtxosByAddressesRequest | Address[] | string[]): Promise<IGetUtxosByAddressesResponse>;
    /**
     * Retrieves unspent transaction outputs (UTXOs) for multiple addresses
     * with optional inclusive DAA-score range bounds.
     * Returned information: A list of UTXOs.
     * @see {@link IGetUtxosByAddressesV2Request}, {@link IGetUtxosByAddressesV2Response}
     * @throws `string` on an RPC error, a server-side error or when supplying incorrect arguments.
     */
    getUtxosByAddressesV2(request: IGetUtxosByAddressesV2Request | Address[] | string[]): Promise<IGetUtxosByAddressesV2Response>;
    /**
     * Retrieves UTXOs matching current covenant IDs with optional inclusive
     * DAA-score bounds and script public key filters.
     * Requires `--utxoindex --covenant-index` on the node.
     * Returned information: UTXOs and a continuation cursor, which can be
     * present even when the page contains no entries.
     * @see {@link IGetUtxosByCovenantIdsRequest}, {@link IGetUtxosByCovenantIdsResponse}
     * @throws `string` on an RPC error, a server-side error or when supplying incorrect arguments.
     */
    getUtxosByCovenantIds(request: IGetUtxosByCovenantIdsRequest): Promise<IGetUtxosByCovenantIdsResponse>;
    /**
     * Retrieves the virtual chain corresponding to a specified block hash.
     * Returned information: Virtual chain information.
     * @see {@link IGetVirtualChainFromBlockRequest}, {@link IGetVirtualChainFromBlockResponse}
     * @throws `string` on an RPC error, a server-side error or when supplying incorrect arguments.
     */
    getVirtualChainFromBlock(request: IGetVirtualChainFromBlockRequest): Promise<IGetVirtualChainFromBlockResponse>;
    /**
     * Retrieves the virtual chain corresponding to a specified block hash.
     * Returned information: Virtual chain information. (Version 2)
     * May be used to get fully populated transactions
     * @see {@link IGetVirtualChainFromBlockV2Request}, {@link IGetVirtualChainFromBlockV2Response}
     * @throws `string` on an RPC error, a server-side error or when supplying incorrect arguments.
     */
    getVirtualChainFromBlockV2(request: IGetVirtualChainFromBlockV2Request): Promise<IGetVirtualChainFromBlockV2Response>;
    /**
     * Constructs an WebSocket RPC URL given the partial URL or an IP, RPC encoding
     * and a network type.
     *
     * # Arguments
     *
     * * `url` - Partial URL or an IP address
     * * `encoding` - RPC encoding
     * * `network_type` - Network type
     */
    static parseUrl(url: string, encoding: Encoding, network: NetworkId): string;
    /**
     * Tests the connection and responsiveness of a Kaspa node.
     * Returned information: None.
     * @see {@link IPingRequest}, {@link IPingResponse}
     * @throws `string` on an RPC error or a server-side error.
     */
    ping(request?: IPingRequest | null): Promise<IPingResponse>;
    /**
     *
     * Unregister all notification callbacks for all events.
     */
    removeAllEventListeners(): void;
    /**
     *
     * Unregister an event listener.
     * This function will remove the callback for the specified event.
     * If the `callback` is not supplied, all callbacks will be
     * removed for the specified event.
     *
     * @see {@link RpcClient.addEventListener}
     */
    removeEventListener(event: RpcEventType | string, callback?: RpcEventCallback | null): void;
    /**
     * Resolves a finality conflict in the Kaspa BlockDAG.
     * Returned information: None.
     * @see {@link IResolveFinalityConflictRequest}, {@link IResolveFinalityConflictResponse}
     * @throws `string` on an RPC error, a server-side error or when supplying incorrect arguments.
     */
    resolveFinalityConflict(request: IResolveFinalityConflictRequest): Promise<IResolveFinalityConflictResponse>;
    /**
     * Set the network id for the RPC client.
     * This setting will take effect on the next connection.
     */
    setNetworkId(network_id: NetworkId | string): void;
    /**
     * Set the resolver for the RPC client.
     * This setting will take effect on the next connection.
     */
    setResolver(resolver: Resolver): void;
    /**
     * Gracefully shuts down the Kaspa node.
     * Returned information: None.
     * @see {@link IShutdownRequest}, {@link IShutdownResponse}
     * @throws `string` on an RPC error or a server-side error.
     */
    shutdown(request?: IShutdownRequest | null): Promise<IShutdownResponse>;
    /**
     * Start background RPC services (automatically started when invoking {@link RpcClient.connect}).
     */
    start(): Promise<void>;
    /**
     * Stop background RPC services (automatically stopped when invoking {@link RpcClient.disconnect}).
     */
    stop(): Promise<void>;
    /**
     * Submits a block to the Kaspa network.
     * Returned information: None.
     * @see {@link ISubmitBlockRequest}, {@link ISubmitBlockResponse}
     * @throws `string` on an RPC error, a server-side error or when supplying incorrect arguments.
     */
    submitBlock(request: ISubmitBlockRequest): Promise<ISubmitBlockResponse>;
    /**
     * Submits a transaction to the Kaspa network.
     * Returned information: Submitted Transaction Id.
     * @see {@link ISubmitTransactionRequest}, {@link ISubmitTransactionResponse}
     * @throws `string` on an RPC error, a server-side error or when supplying incorrect arguments.
     */
    submitTransaction(request: ISubmitTransactionRequest): Promise<ISubmitTransactionResponse>;
    /**
     * Submits an RBF transaction to the Kaspa network.
     * Returned information: Submitted Transaction Id, Transaction that was replaced.
     * @see {@link ISubmitTransactionReplacementRequest}, {@link ISubmitTransactionReplacementResponse}
     * @throws `string` on an RPC error, a server-side error or when supplying incorrect arguments.
     */
    submitTransactionReplacement(request: ISubmitTransactionReplacementRequest): Promise<ISubmitTransactionReplacementResponse>;
    /**
     * Manage subscription for a block added notification event.
     * Block added notification event is produced when a new
     * block is added to the Kaspa BlockDAG.
     */
    subscribeBlockAdded(): Promise<void>;
    /**
     * Manage subscription for a finality conflict notification event.
     * Finality conflict notification event is produced when a finality
     * conflict occurs in the Kaspa BlockDAG.
     */
    subscribeFinalityConflict(): Promise<void>;
    /**
     * Manage subscription for a finality conflict resolved notification event.
     * Finality conflict resolved notification event is produced when a finality
     * conflict in the Kaspa BlockDAG is resolved.
     */
    subscribeFinalityConflictResolved(): Promise<void>;
    /**
     * Manage subscription for a new block template notification event.
     * New block template notification event is produced when a new block
     * template is generated for mining in the Kaspa BlockDAG.
     */
    subscribeNewBlockTemplate(): Promise<void>;
    /**
     * Manage subscription for a pruning point UTXO set override notification event.
     * Pruning point UTXO set override notification event is produced when the
     * UTXO set override for the pruning point changes in the Kaspa BlockDAG.
     */
    subscribePruningPointUtxoSetOverride(): Promise<void>;
    /**
     * Manage subscription for a sink blue score changed notification event.
     * Sink blue score changed notification event is produced when the blue
     * score of the sink block changes in the Kaspa BlockDAG.
     */
    subscribeSinkBlueScoreChanged(): Promise<void>;
    /**
     * Subscribe for a UTXOs changed notification event.
     * UTXOs changed notification event is produced when the set
     * of unspent transaction outputs (UTXOs) changes in the
     * Kaspa BlockDAG. The event notification will be scoped to the
     * provided list of addresses.
     */
    subscribeUtxosChanged(addresses: (Address | string)[]): Promise<void>;
    /**
     * Manage subscription for a virtual chain changed notification event.
     * Virtual chain changed notification event is produced when the virtual
     * chain changes in the Kaspa BlockDAG.
     */
    subscribeVirtualChainChanged(include_accepted_transaction_ids: boolean): Promise<void>;
    /**
     * Manage subscription for a virtual DAA score changed notification event.
     * Virtual DAA score changed notification event is produced when the virtual
     * Difficulty Adjustment Algorithm (DAA) score changes in the Kaspa BlockDAG.
     */
    subscribeVirtualDaaScoreChanged(): Promise<void>;
    /**
     * Triggers a disconnection on the underlying WebSocket
     * if the WebSocket is in connected state.
     * This is intended for debug purposes only.
     * Can be used to test application reconnection logic.
     */
    triggerAbort(): void;
    /**
     * Unbans a previously banned peer, allowing it to connect
     * to the Kaspa node again.
     * Returned information: None.
     * @see {@link IUnbanRequest}, {@link IUnbanResponse}
     * @throws `string` on an RPC error, a server-side error or when supplying incorrect arguments.
     */
    unban(request: IUnbanRequest): Promise<IUnbanResponse>;
    unsubscribeBlockAdded(): Promise<void>;
    unsubscribeFinalityConflict(): Promise<void>;
    unsubscribeFinalityConflictResolved(): Promise<void>;
    unsubscribeNewBlockTemplate(): Promise<void>;
    unsubscribePruningPointUtxoSetOverride(): Promise<void>;
    unsubscribeSinkBlueScoreChanged(): Promise<void>;
    /**
     * Unsubscribe from UTXOs changed notification event
     * for a specific set of addresses.
     */
    unsubscribeUtxosChanged(addresses: (Address | string)[]): Promise<void>;
    /**
     * Manage subscription for a virtual chain changed notification event.
     * Virtual chain changed notification event is produced when the virtual
     * chain changes in the Kaspa BlockDAG.
     */
    unsubscribeVirtualChainChanged(include_accepted_transaction_ids: boolean): Promise<void>;
    /**
     * Manage subscription for a virtual DAA score changed notification event.
     * Virtual DAA score changed notification event is produced when the virtual
     * Difficulty Adjustment Algorithm (DAA) score changes in the Kaspa BlockDAG.
     */
    unsubscribeVirtualDaaScoreChanged(): Promise<void>;
    /**
     * The current protocol encoding.
     */
    readonly encoding: string;
    /**
     * The current connection status of the RPC client.
     */
    readonly isConnected: boolean;
    /**
     * Current nerwork id
     */
    readonly networkId: NetworkId | undefined;
    /**
     * Optional: Resolver node id.
     */
    readonly nodeId: string | undefined;
    /**
     * Current rpc resolver
     */
    readonly resolver: Resolver | undefined;
    /**
     * The current URL of the RPC client.
     */
    readonly url: string | undefined;
}

/**
 * Represents a Kaspad ScriptPublicKey
 * @category Consensus
 */
export class ScriptPublicKey {
    /**
     ** Return copy of self without private attributes.
     */
    toJSON(): Object;
    /**
     * Return stringified version of self.
     */
    toString(): string;
    free(): void;
    [Symbol.dispose](): void;
    constructor(version: number, script: any);
    version: number;
    readonly script: string;
}

export class SigHashType {
    private constructor();
    free(): void;
    [Symbol.dispose](): void;
}

/**
 * Kaspa Sighash types allowed by consensus
 * @category Consensus
 */
export enum SighashType {
    All = 0,
    None = 1,
    Single = 2,
    AllAnyOneCanPay = 3,
    NoneAnyOneCanPay = 4,
    SingleAnyOneCanPay = 5,
}

/**
 * Represents a Kaspa transaction.
 * This is an artificial construct that includes additional
 * transaction-related data such as additional data from UTXOs
 * used by transaction inputs.
 * @category Consensus
 */
export class Transaction {
    /**
     ** Return copy of self without private attributes.
     */
    toJSON(): Object;
    /**
     * Return stringified version of self.
     */
    toString(): string;
    free(): void;
    [Symbol.dispose](): void;
    /**
     * Returns a list of unique addresses used by transaction inputs.
     * This method can be used to determine addresses used by transaction inputs
     * in order to select private keys needed for transaction signing.
     */
    addresses(network_type: NetworkType | NetworkId | string): Address[];
    constructor(js_value: ITransaction | Transaction);
    /**
     * Deserialize the {@link Transaction} Object from a JSON string.
     */
    static deserializeFromJSON(json: string): Transaction;
    /**
     * Deserialize the {@link Transaction} Object from a pure JavaScript Object.
     */
    static deserializeFromObject(js_value: any): Transaction;
    /**
     * Deserialize the {@link Transaction} Object from a "Safe" JSON schema where all `bigint` values are represented as `string`.
     */
    static deserializeFromSafeJSON(json: string): Transaction;
    /**
     * Recompute and finalize the tx id based on updated tx fields
     */
    finalize(): Hash;
    /**
     * Determines whether or not a transaction is a coinbase transaction. A coinbase
     * transaction is a special transaction created by miners that distributes fees and block subsidy
     * to the previous blocks' miners, and specifies the script_pub_key that will be used to pay the current
     * miner in future blocks.
     */
    is_coinbase(): boolean;
    populateGenesisCovenants(groups: (IGenesisCovenantGroup | GenesisCovenantGroup)[]): void;
    /**
     * Serializes the transaction to a JSON string.
     * The schema of the JSON is defined by {@link ISerializableTransaction}.
     */
    serializeToJSON(): string;
    /**
     * Serializes the transaction to a pure JavaScript Object.
     * The schema of the JavaScript object is defined by {@link ISerializableTransaction}.
     * @see {@link ISerializableTransaction}
     */
    serializeToObject(): ISerializableTransaction;
    /**
     * Serializes the transaction to a "Safe" JSON schema where it converts all `bigint` values to `string` to avoid potential client-side precision loss.
     */
    serializeToSafeJSON(): string;
    gas: bigint;
    get inputs(): TransactionInput[];
    set inputs(value: (ITransactionInput | TransactionInput)[]);
    /**
     * @deprecated Use `storageMass` instead
     */
    mass: bigint;
    get outputs(): TransactionOutput[];
    set outputs(value: (ITransactionOutput | TransactionOutput)[]);
    get payload(): string;
    set payload(value: any);
    storageMass: bigint;
    get subnetworkId(): string;
    set subnetworkId(value: any);
    /**
     * Returns the transaction ID
     */
    readonly id: string;
    lockTime: bigint;
    version: number;
}

/**
 * Represents a Kaspa transaction input
 * @category Consensus
 */
export class TransactionInput {
    /**
     ** Return copy of self without private attributes.
     */
    toJSON(): Object;
    /**
     * Return stringified version of self.
     */
    toString(): string;
    free(): void;
    [Symbol.dispose](): void;
    constructor(value: ITransactionInput | TransactionInput);
    computeBudget: number;
    get previousOutpoint(): TransactionOutpoint;
    set previousOutpoint(value: any);
    sequence: bigint;
    sigOpCount: number;
    get signatureScript(): string | undefined;
    set signatureScript(value: any);
    readonly utxo: UtxoEntryReference | undefined;
}

/**
 * Represents a Kaspa transaction outpoint.
 * NOTE: This struct is immutable - to create a custom outpoint
 * use the `TransactionOutpoint::new` constructor. (in JavaScript
 * use `new TransactionOutpoint(transactionId, index)`).
 * @category Consensus
 */
export class TransactionOutpoint {
    /**
     ** Return copy of self without private attributes.
     */
    toJSON(): Object;
    /**
     * Return stringified version of self.
     */
    toString(): string;
    free(): void;
    [Symbol.dispose](): void;
    constructor(transaction_id: Hash, index: number);
    getId(): string;
    readonly index: number;
    readonly transactionId: string;
}

/**
 * Represents a Kaspad transaction output
 * @category Consensus
 */
export class TransactionOutput {
    /**
     ** Return copy of self without private attributes.
     */
    toJSON(): Object;
    /**
     * Return stringified version of self.
     */
    toString(): string;
    free(): void;
    [Symbol.dispose](): void;
    /**
     * TransactionOutput constructor
     */
    constructor(value: bigint, script_public_key: ScriptPublicKey, covenant?: CovenantBinding | null);
    get covenant(): CovenantBinding | undefined;
    set covenant(value: CovenantBinding);
    scriptPublicKey: ScriptPublicKey;
    value: bigint;
}

/**
 * @category Wallet SDK
 */
export class TransactionSigningHash {
    free(): void;
    [Symbol.dispose](): void;
    finalize(): string;
    constructor();
    update(data: HexString | Uint8Array): void;
}

/**
 * @category Wallet SDK
 */
export class TransactionSigningHashECDSA {
    free(): void;
    [Symbol.dispose](): void;
    finalize(): string;
    constructor();
    update(data: HexString | Uint8Array): void;
}

/**
 * Holds details about an individual transaction output in a utxo
 * set such as whether or not it was contained in a coinbase tx, the daa
 * score of the block that accepts the tx, its public key script, and how
 * much it pays.
 * @category Consensus
 */
export class TransactionUtxoEntry {
    private constructor();
    /**
     ** Return copy of self without private attributes.
     */
    toJSON(): Object;
    /**
     * Return stringified version of self.
     */
    toString(): string;
    free(): void;
    [Symbol.dispose](): void;
    amount: bigint;
    blockDaaScore: bigint;
    get covenantId(): Hash | undefined;
    set covenantId(value: Hash | null | undefined);
    isCoinbase: boolean;
    scriptPublicKey: ScriptPublicKey;
}

/**
 * A simple collection of UTXO entries. This struct is used to
 * retain a set of UTXO entries in the WASM memory for faster
 * processing. This struct keeps a list of entries represented
 * by `UtxoEntryReference` struct. This data structure is used
 * internally by the framework, but is exposed for convenience.
 * Please consider using `UtxoContext` instead.
 * @category Wallet SDK
 */
export class UtxoEntries {
    /**
     ** Return copy of self without private attributes.
     */
    toJSON(): Object;
    /**
     * Return stringified version of self.
     */
    toString(): string;
    free(): void;
    [Symbol.dispose](): void;
    amount(): bigint;
    /**
     * Create a new `UtxoEntries` struct with a set of entries.
     */
    constructor(js_value: any);
    /**
     * Sort the contained entries by amount. Please note that
     * this function is not intended for use with large UTXO sets
     * as it duplicates the whole contained UTXO set while sorting.
     */
    sort(): void;
    items: any;
}

/**
 * [`UtxoEntry`] struct represents a client-side UTXO entry.
 *
 * @category Wallet SDK
 */
export class UtxoEntry {
    private constructor();
    /**
     ** Return copy of self without private attributes.
     */
    toJSON(): Object;
    /**
     * Return stringified version of self.
     */
    toString(): string;
    free(): void;
    [Symbol.dispose](): void;
    toString(): string;
    get address(): Address | undefined;
    set address(value: Address | null | undefined);
    amount: bigint;
    blockDaaScore: bigint;
    get covenantId(): Hash | undefined;
    set covenantId(value: Hash | null | undefined);
    isCoinbase: boolean;
    outpoint: TransactionOutpoint;
    scriptPublicKey: ScriptPublicKey;
}

/**
 * [`Arc`] reference to a [`UtxoEntry`] used by the wallet subsystems.
 *
 * @category Wallet SDK
 */
export class UtxoEntryReference {
    private constructor();
    /**
     ** Return copy of self without private attributes.
     */
    toJSON(): Object;
    /**
     * Return stringified version of self.
     */
    toString(): string;
    free(): void;
    [Symbol.dispose](): void;
    toString(): string;
    readonly address: Address | undefined;
    readonly amount: bigint;
    readonly blockDaaScore: bigint;
    readonly entry: UtxoEntry;
    readonly isCoinbase: boolean;
    readonly outpoint: TransactionOutpoint;
    readonly scriptPublicKey: ScriptPublicKey;
}

/**
 * Returns the address encoded in a script public key.
 * @param script_public_key - The script public key ({@link ScriptPublicKey}).
 * @param network - The network type.
 * @category Wallet SDK
 */
export function addressFromScriptPublicKey(script_public_key: ScriptPublicKey | HexString, network: NetworkType | NetworkId | string): Address | undefined;

/**
 * Computes the covenant ID from the genesis outpoint and its authorized outputs.
 *
 * `genesis_outpoint` may be a [`TransactionOutpoint`] instance or a
 * compatible plain object: `{ transactionId: HexString, index: number }`.
 *
 * `auth_outputs` is a JS array of objects, each with:
 * - `index: number` — position of this output in the transaction's output array
 * - `output: TransactionOutput | ITransactionOutput` — the authorized output
 *
 * @category Consensus
 */
export function covenantId(genesis_outpoint: ITransactionOutpoint | TransactionOutpoint, auth_outputs: ICovenantAuthorizedOutput[]): Hash;

/**
 * r" Deferred promise - an object that has `resolve()` and `reject()`
 * r" functions that can be called outside of the promise body.
 * r" WARNING: This function uses `eval` and can not be used in environments
 * r" where dynamically-created code can not be executed such as web browser
 * r" extensions.
 * r" @category General
 */
export function defer(): Promise<any>;

/**
 * Initialize Rust panic handler in browser mode.
 *
 * This will output additional debug information during a panic in the browser
 * by creating a full-screen `DIV`. This is useful on mobile devices or where
 * the user otherwise has no access to console/developer tools. Use
 * {@link presentPanicHookLogs} to activate the panic logs in the
 * browser environment.
 * @see {@link presentPanicHookLogs}
 * @category General
 */
export function initBrowserPanicHook(): void;

/**
 * Initialize Rust panic handler in console mode.
 *
 * This will output additional debug information during a panic to the console.
 * This function should be called right after loading WASM libraries.
 * @category General
 */
export function initConsolePanicHook(): void;

/**
 * Configuration for the WASM32 bindings runtime interface.
 * @see {@link IWASM32BindingsConfig}
 * @category General
 */
export function initWASM32Bindings(config: IWASM32BindingsConfig): void;

/**
 * Returns true if the script passed is a pay-to-pubkey.
 * @param script - The script ({@link HexString} or Uint8Array).
 * @category Wallet SDK
 */
export function isScriptPayToPubkey(script: HexString | Uint8Array): boolean;

/**
 * Returns returns true if the script passed is an ECDSA pay-to-pubkey.
 * @param script - The script ({@link HexString} or Uint8Array).
 * @category Wallet SDK
 */
export function isScriptPayToPubkeyECDSA(script: HexString | Uint8Array): boolean;

/**
 * Returns true if the script passed is a pay-to-script-hash (P2SH) format, false otherwise.
 * @param script - The script ({@link HexString} or Uint8Array).
 * @category Wallet SDK
 */
export function isScriptPayToScriptHash(script: HexString | Uint8Array): boolean;

/**
 * Creates a new script to pay a transaction output to the specified address.
 * @category Wallet SDK
 */
export function payToAddressScript(address: Address | string): ScriptPublicKey;

/**
 * Takes a script and returns an equivalent pay-to-script-hash script.
 * @param redeem_script - The redeem script ({@link HexString} or Uint8Array).
 * @category Wallet SDK
 */
export function payToScriptHashScript(redeem_script: HexString | Uint8Array): ScriptPublicKey;

/**
 * Generates a signature script that fits a pay-to-script-hash script.
 * @param redeem_script - The redeem script ({@link HexString} or Uint8Array).
 * @param signature - The signature ({@link HexString} or Uint8Array).
 * @category Wallet SDK
 */
export function payToScriptHashSignatureScript(redeem_script: HexString | Uint8Array, signature: HexString | Uint8Array): HexString;

/**
 * Present panic logs to the user in the browser.
 *
 * This function should be called after a panic has occurred and the
 * browser-based panic hook has been activated. It will present the
 * collected panic logs in a full-screen `DIV` in the browser.
 * @see {@link initBrowserPanicHook}
 * @category General
 */
export function presentPanicHookLogs(): void;

/**
 * Set the logger log level using a string representation.
 * Available variants are: 'off', 'error', 'warn', 'info', 'debug', 'trace'
 * @category General
 */
export function setLogLevel(level: "off" | "error" | "warn" | "info" | "debug" | "trace"): void;

/**
 * Returns the version of the Rusty Kaspa framework.
 * @category General
 */
export function version(): string;

export type InitInput = RequestInfo | URL | Response | BufferSource | WebAssembly.Module;

export interface InitOutput {
    readonly memory: WebAssembly.Memory;
    readonly __wbg_address_free: (a: number, b: number) => void;
    readonly address_constructor: (a: number, b: number) => number;
    readonly address_payload: (a: number, b: number) => void;
    readonly address_prefix: (a: number, b: number) => void;
    readonly address_set_setPrefix: (a: number, b: number, c: number) => void;
    readonly address_toString: (a: number, b: number) => void;
    readonly address_validate: (a: number, b: number) => number;
    readonly address_version: (a: number, b: number) => void;
    readonly __wbg_get_utxoentry_address: (a: number) => number;
    readonly __wbg_get_utxoentry_amount: (a: number) => bigint;
    readonly __wbg_get_utxoentry_blockDaaScore: (a: number) => bigint;
    readonly __wbg_get_utxoentry_covenantId: (a: number) => number;
    readonly __wbg_get_utxoentry_isCoinbase: (a: number) => number;
    readonly __wbg_get_utxoentry_outpoint: (a: number) => number;
    readonly __wbg_get_utxoentry_scriptPublicKey: (a: number) => number;
    readonly __wbg_set_utxoentry_address: (a: number, b: number) => void;
    readonly __wbg_set_utxoentry_amount: (a: number, b: bigint) => void;
    readonly __wbg_set_utxoentry_blockDaaScore: (a: number, b: bigint) => void;
    readonly __wbg_set_utxoentry_covenantId: (a: number, b: number) => void;
    readonly __wbg_set_utxoentry_isCoinbase: (a: number, b: number) => void;
    readonly __wbg_set_utxoentry_outpoint: (a: number, b: number) => void;
    readonly __wbg_set_utxoentry_scriptPublicKey: (a: number, b: number) => void;
    readonly __wbg_utxoentries_free: (a: number, b: number) => void;
    readonly __wbg_utxoentry_free: (a: number, b: number) => void;
    readonly __wbg_utxoentryreference_free: (a: number, b: number) => void;
    readonly utxoentries_amount: (a: number) => bigint;
    readonly utxoentries_get_items_as_js_array: (a: number) => number;
    readonly utxoentries_js_ctor: (a: number, b: number) => void;
    readonly utxoentries_set_items_from_js_array: (a: number, b: number) => void;
    readonly utxoentries_sort: (a: number) => void;
    readonly utxoentry_toString: (a: number, b: number) => void;
    readonly utxoentryreference_address: (a: number) => number;
    readonly utxoentryreference_amount: (a: number) => bigint;
    readonly utxoentryreference_blockDaaScore: (a: number) => bigint;
    readonly utxoentryreference_entry: (a: number) => number;
    readonly utxoentryreference_isCoinbase: (a: number) => number;
    readonly utxoentryreference_outpoint: (a: number) => number;
    readonly utxoentryreference_scriptPublicKey: (a: number) => number;
    readonly utxoentryreference_toString: (a: number, b: number) => void;
    readonly __wbg_compressedparents_free: (a: number, b: number) => void;
    readonly compressedparents_expandedLen: (a: number) => number;
    readonly compressedparents_get: (a: number, b: number, c: number) => void;
    readonly compressedparents_new: (a: number, b: number) => void;
    readonly compressedparents_toExpanded: (a: number, b: number) => void;
    readonly addressFromScriptPublicKey: (a: number, b: number, c: number) => void;
    readonly isScriptPayToPubkey: (a: number, b: number) => void;
    readonly isScriptPayToPubkeyECDSA: (a: number, b: number) => void;
    readonly isScriptPayToScriptHash: (a: number, b: number) => void;
    readonly payToAddressScript: (a: number, b: number) => void;
    readonly payToScriptHashScript: (a: number, b: number) => void;
    readonly payToScriptHashSignatureScript: (a: number, b: number, c: number) => void;
    readonly __wbg_header_free: (a: number, b: number) => void;
    readonly __wbg_optionalheader_free: (a: number, b: number) => void;
    readonly header_asJSON: (a: number, b: number) => void;
    readonly header_bits: (a: number) => number;
    readonly header_blue_score: (a: number) => bigint;
    readonly header_blue_work: (a: number) => number;
    readonly header_constructor: (a: number, b: number) => void;
    readonly header_daa_score: (a: number) => bigint;
    readonly header_finalize: (a: number, b: number) => void;
    readonly header_getBlueWorkAsHex: (a: number, b: number) => void;
    readonly header_get_accepted_id_merkle_root_as_hex: (a: number, b: number) => void;
    readonly header_get_hash_as_hex: (a: number, b: number) => void;
    readonly header_get_hash_merkle_root_as_hex: (a: number, b: number) => void;
    readonly header_get_parents_by_level_as_js_value: (a: number) => number;
    readonly header_get_pruning_point_as_hex: (a: number, b: number) => void;
    readonly header_get_timestamp: (a: number) => bigint;
    readonly header_get_utxo_commitment_as_hex: (a: number, b: number) => void;
    readonly header_get_version: (a: number) => number;
    readonly header_nonce: (a: number) => bigint;
    readonly header_set_accepted_id_merkle_root_from_js_value: (a: number, b: number) => void;
    readonly header_set_bits: (a: number, b: number) => void;
    readonly header_set_blue_score: (a: number, b: bigint) => void;
    readonly header_set_blue_work_from_js_value: (a: number, b: number) => void;
    readonly header_set_daa_score: (a: number, b: bigint) => void;
    readonly header_set_hash_merkle_root_from_js_value: (a: number, b: number) => void;
    readonly header_set_nonce: (a: number, b: bigint) => void;
    readonly header_set_parents_by_level_from_js_value: (a: number, b: number) => void;
    readonly header_set_pruning_point_from_js_value: (a: number, b: number) => void;
    readonly header_set_timestamp: (a: number, b: bigint) => void;
    readonly header_set_utxo_commitment_from_js_value: (a: number, b: number) => void;
    readonly header_set_version: (a: number, b: number) => void;
    readonly optionalheader_acceptedIdMerkleRoot: (a: number, b: number) => void;
    readonly optionalheader_bits: (a: number) => number;
    readonly optionalheader_blueScore: (a: number, b: number) => void;
    readonly optionalheader_blueWork: (a: number) => number;
    readonly optionalheader_daaScore: (a: number, b: number) => void;
    readonly optionalheader_hash: (a: number, b: number) => void;
    readonly optionalheader_hashMerkleRoot: (a: number, b: number) => void;
    readonly optionalheader_new: (a: number, b: number) => void;
    readonly optionalheader_nonce: (a: number, b: number) => void;
    readonly optionalheader_parentsByLevel: (a: number) => number;
    readonly optionalheader_pruningPoint: (a: number, b: number) => void;
    readonly optionalheader_timestamp: (a: number, b: number) => void;
    readonly optionalheader_utxoCommitment: (a: number, b: number) => void;
    readonly optionalheader_version: (a: number) => number;
    readonly __wbg_transactionoutpoint_free: (a: number, b: number) => void;
    readonly __wbg_transactionoutput_free: (a: number, b: number) => void;
    readonly transactionoutpoint_ctor: (a: number, b: number) => number;
    readonly transactionoutpoint_getId: (a: number, b: number) => void;
    readonly transactionoutpoint_index: (a: number) => number;
    readonly transactionoutpoint_transactionId: (a: number, b: number) => void;
    readonly transactionoutput_covenant: (a: number) => number;
    readonly transactionoutput_ctor: (a: bigint, b: number, c: number) => number;
    readonly transactionoutput_scriptPublicKey: (a: number) => number;
    readonly transactionoutput_set_covenant: (a: number, b: number) => void;
    readonly transactionoutput_set_scriptPublicKey: (a: number, b: number) => void;
    readonly transactionoutput_set_value: (a: number, b: bigint) => void;
    readonly transactionoutput_value: (a: number) => bigint;
    readonly __wbg_transaction_free: (a: number, b: number) => void;
    readonly __wbg_transactionsigninghash_free: (a: number, b: number) => void;
    readonly __wbg_transactionsigninghashecdsa_free: (a: number, b: number) => void;
    readonly covenantId: (a: number, b: number, c: number) => void;
    readonly transaction_addresses: (a: number, b: number, c: number) => void;
    readonly transaction_constructor: (a: number, b: number) => void;
    readonly transaction_deserializeFromJSON: (a: number, b: number, c: number) => void;
    readonly transaction_deserializeFromObject: (a: number, b: number) => void;
    readonly transaction_deserializeFromSafeJSON: (a: number, b: number, c: number) => void;
    readonly transaction_finalize: (a: number, b: number) => void;
    readonly transaction_gas: (a: number) => bigint;
    readonly transaction_get_inputs_as_js_array: (a: number) => number;
    readonly transaction_get_mass: (a: number) => bigint;
    readonly transaction_get_outputs_as_js_array: (a: number) => number;
    readonly transaction_get_payload_as_hex_string: (a: number, b: number) => void;
    readonly transaction_get_subnetwork_id_as_hex: (a: number, b: number) => void;
    readonly transaction_id: (a: number, b: number) => void;
    readonly transaction_is_coinbase: (a: number) => number;
    readonly transaction_lockTime: (a: number) => bigint;
    readonly transaction_populateGenesisCovenants: (a: number, b: number, c: number) => void;
    readonly transaction_serializeToJSON: (a: number, b: number) => void;
    readonly transaction_serializeToObject: (a: number, b: number) => void;
    readonly transaction_serializeToSafeJSON: (a: number, b: number) => void;
    readonly transaction_set_gas: (a: number, b: bigint) => void;
    readonly transaction_set_inputs_from_js_array: (a: number, b: number) => void;
    readonly transaction_set_lockTime: (a: number, b: bigint) => void;
    readonly transaction_set_mass: (a: number, b: bigint) => void;
    readonly transaction_set_outputs_from_js_array: (a: number, b: number) => void;
    readonly transaction_set_payload_from_js_value: (a: number, b: number) => void;
    readonly transaction_set_subnetwork_id_from_js_value: (a: number, b: number) => void;
    readonly transaction_set_version: (a: number, b: number) => void;
    readonly transaction_version: (a: number) => number;
    readonly transactionsigninghash_finalize: (a: number, b: number) => void;
    readonly transactionsigninghash_new: () => number;
    readonly transactionsigninghash_update: (a: number, b: number, c: number) => void;
    readonly transactionsigninghashecdsa_finalize: (a: number, b: number) => void;
    readonly transactionsigninghashecdsa_new: () => number;
    readonly transactionsigninghashecdsa_update: (a: number, b: number, c: number) => void;
    readonly transaction_get_storage_mass: (a: number) => bigint;
    readonly transaction_set_storage_mass: (a: number, b: bigint) => void;
    readonly __wbg_covenantbinding_free: (a: number, b: number) => void;
    readonly __wbg_genesiscovenantgroup_free: (a: number, b: number) => void;
    readonly covenantbinding_authorizingInput: (a: number) => number;
    readonly covenantbinding_covenantId: (a: number) => number;
    readonly covenantbinding_new: (a: number, b: number) => number;
    readonly covenantbinding_set_authorizingInput: (a: number, b: number) => void;
    readonly covenantbinding_set_covenantId: (a: number, b: number) => void;
    readonly covenantbinding_toJSON: (a: number, b: number) => void;
    readonly genesiscovenantgroup_authorizingInput: (a: number) => number;
    readonly genesiscovenantgroup_ctor: (a: number, b: number, c: number) => void;
    readonly genesiscovenantgroup_outputs: (a: number) => number;
    readonly genesiscovenantgroup_set_authorizingInput: (a: number, b: number) => void;
    readonly genesiscovenantgroup_set_outputs: (a: number, b: number, c: number) => void;
    readonly genesiscovenantgroup_toJSON: (a: number, b: number) => void;
    readonly genesiscovenantgroup_toString: (a: number, b: number) => void;
    readonly __wbg_computecommit_free: (a: number, b: number) => void;
    readonly __wbg_transactioninput_free: (a: number, b: number) => void;
    readonly computecommit_constructor: (a: number, b: number) => void;
    readonly computecommit_fromComputeBudget: (a: number) => number;
    readonly computecommit_fromSigOpCount: (a: number) => number;
    readonly computecommit_get_type: (a: number, b: number) => void;
    readonly computecommit_get_value: (a: number) => number;
    readonly computecommit_set_type: (a: number, b: number, c: number, d: number) => void;
    readonly computecommit_set_value: (a: number, b: number, c: number) => void;
    readonly transactioninput_constructor: (a: number, b: number) => void;
    readonly transactioninput_get_compute_budget: (a: number) => number;
    readonly transactioninput_get_previous_outpoint: (a: number) => number;
    readonly transactioninput_get_sequence: (a: number) => bigint;
    readonly transactioninput_get_sig_op_count: (a: number) => number;
    readonly transactioninput_get_signature_script_as_hex: (a: number, b: number) => void;
    readonly transactioninput_get_utxo: (a: number) => number;
    readonly transactioninput_set_compute_budget: (a: number, b: number) => void;
    readonly transactioninput_set_previous_outpoint: (a: number, b: number, c: number) => void;
    readonly transactioninput_set_sequence: (a: number, b: bigint) => void;
    readonly transactioninput_set_sig_op_count: (a: number, b: number) => void;
    readonly transactioninput_set_signature_script_from_js_value: (a: number, b: number, c: number) => void;
    readonly __wbg_get_scriptpublickey_version: (a: number) => number;
    readonly __wbg_scriptpublickey_free: (a: number, b: number) => void;
    readonly __wbg_set_scriptpublickey_version: (a: number, b: number) => void;
    readonly scriptpublickey_constructor: (a: number, b: number, c: number) => void;
    readonly scriptpublickey_script_as_hex: (a: number, b: number) => void;
    readonly __wbg_get_networkid_suffix: (a: number) => number;
    readonly __wbg_get_networkid_type: (a: number) => number;
    readonly __wbg_networkid_free: (a: number, b: number) => void;
    readonly __wbg_set_networkid_suffix: (a: number, b: number) => void;
    readonly __wbg_set_networkid_type: (a: number, b: number) => void;
    readonly networkid_addressPrefix: (a: number, b: number) => void;
    readonly networkid_ctor: (a: number, b: number) => void;
    readonly networkid_id: (a: number, b: number) => void;
    readonly networkid_toString: (a: number, b: number) => void;
    readonly __wbg_get_transactionutxoentry_amount: (a: number) => bigint;
    readonly __wbg_get_transactionutxoentry_blockDaaScore: (a: number) => bigint;
    readonly __wbg_get_transactionutxoentry_covenantId: (a: number) => number;
    readonly __wbg_get_transactionutxoentry_isCoinbase: (a: number) => number;
    readonly __wbg_get_transactionutxoentry_scriptPublicKey: (a: number) => number;
    readonly __wbg_set_transactionutxoentry_amount: (a: number, b: bigint) => void;
    readonly __wbg_set_transactionutxoentry_blockDaaScore: (a: number, b: bigint) => void;
    readonly __wbg_set_transactionutxoentry_covenantId: (a: number, b: number) => void;
    readonly __wbg_set_transactionutxoentry_isCoinbase: (a: number, b: number) => void;
    readonly __wbg_set_transactionutxoentry_scriptPublicKey: (a: number, b: number) => void;
    readonly __wbg_sighashtype_free: (a: number, b: number) => void;
    readonly __wbg_transactionutxoentry_free: (a: number, b: number) => void;
    readonly __wbg_hash_free: (a: number, b: number) => void;
    readonly hash_constructor: (a: number, b: number) => number;
    readonly hash_toString: (a: number, b: number) => void;
    readonly version: (a: number) => void;
    readonly __wbg_get_nodedescriptor_uid: (a: number, b: number) => void;
    readonly __wbg_get_nodedescriptor_url: (a: number, b: number) => void;
    readonly __wbg_nodedescriptor_free: (a: number, b: number) => void;
    readonly __wbg_set_nodedescriptor_uid: (a: number, b: number, c: number) => void;
    readonly __wbg_set_nodedescriptor_url: (a: number, b: number, c: number) => void;
    readonly __wbg_rpcclient_free: (a: number, b: number) => void;
    readonly rpcclient_addEventListener: (a: number, b: number, c: number, d: number) => void;
    readonly rpcclient_addPeer: (a: number, b: number) => number;
    readonly rpcclient_ban: (a: number, b: number) => number;
    readonly rpcclient_clearEventListener: (a: number, b: number, c: number) => void;
    readonly rpcclient_connect: (a: number, b: number) => number;
    readonly rpcclient_ctor: (a: number, b: number) => void;
    readonly rpcclient_defaultPort: (a: number, b: number, c: number) => void;
    readonly rpcclient_disconnect: (a: number) => number;
    readonly rpcclient_encoding: (a: number, b: number) => void;
    readonly rpcclient_estimateNetworkHashesPerSecond: (a: number, b: number) => number;
    readonly rpcclient_getBalanceByAddress: (a: number, b: number) => number;
    readonly rpcclient_getBalancesByAddresses: (a: number, b: number) => number;
    readonly rpcclient_getBlock: (a: number, b: number) => number;
    readonly rpcclient_getBlockCount: (a: number, b: number) => number;
    readonly rpcclient_getBlockDagInfo: (a: number, b: number) => number;
    readonly rpcclient_getBlockRewardInfo: (a: number, b: number) => number;
    readonly rpcclient_getBlockTemplate: (a: number, b: number) => number;
    readonly rpcclient_getBlocks: (a: number, b: number) => number;
    readonly rpcclient_getCoinSupply: (a: number, b: number) => number;
    readonly rpcclient_getConnectedPeerInfo: (a: number, b: number) => number;
    readonly rpcclient_getConnections: (a: number, b: number) => number;
    readonly rpcclient_getCurrentBlockColor: (a: number, b: number) => number;
    readonly rpcclient_getCurrentNetwork: (a: number, b: number) => number;
    readonly rpcclient_getDaaScoreTimestampEstimate: (a: number, b: number) => number;
    readonly rpcclient_getFeeEstimate: (a: number, b: number) => number;
    readonly rpcclient_getFeeEstimateExperimental: (a: number, b: number) => number;
    readonly rpcclient_getHeaders: (a: number, b: number) => number;
    readonly rpcclient_getInfo: (a: number, b: number) => number;
    readonly rpcclient_getMempoolEntries: (a: number, b: number) => number;
    readonly rpcclient_getMempoolEntriesByAddresses: (a: number, b: number) => number;
    readonly rpcclient_getMempoolEntry: (a: number, b: number) => number;
    readonly rpcclient_getMetrics: (a: number, b: number) => number;
    readonly rpcclient_getPeerAddresses: (a: number, b: number) => number;
    readonly rpcclient_getServerInfo: (a: number, b: number) => number;
    readonly rpcclient_getSink: (a: number, b: number) => number;
    readonly rpcclient_getSinkBlueScore: (a: number, b: number) => number;
    readonly rpcclient_getSubnetwork: (a: number, b: number) => number;
    readonly rpcclient_getSyncStatus: (a: number, b: number) => number;
    readonly rpcclient_getTransactionsByAcceptingBlock: (a: number, b: number) => number;
    readonly rpcclient_getUtxoReturnAddress: (a: number, b: number) => number;
    readonly rpcclient_getUtxosByAddresses: (a: number, b: number) => number;
    readonly rpcclient_getUtxosByAddressesV2: (a: number, b: number) => number;
    readonly rpcclient_getUtxosByCovenantIds: (a: number, b: number) => number;
    readonly rpcclient_getVirtualChainFromBlock: (a: number, b: number) => number;
    readonly rpcclient_getVirtualChainFromBlockV2: (a: number, b: number) => number;
    readonly rpcclient_isConnected: (a: number) => number;
    readonly rpcclient_networkId: (a: number) => number;
    readonly rpcclient_nodeId: (a: number, b: number) => void;
    readonly rpcclient_parseUrl: (a: number, b: number, c: number, d: number, e: number) => void;
    readonly rpcclient_ping: (a: number, b: number) => number;
    readonly rpcclient_removeAllEventListeners: (a: number, b: number) => void;
    readonly rpcclient_removeEventListener: (a: number, b: number, c: number, d: number) => void;
    readonly rpcclient_resolveFinalityConflict: (a: number, b: number) => number;
    readonly rpcclient_resolver: (a: number) => number;
    readonly rpcclient_setNetworkId: (a: number, b: number, c: number) => void;
    readonly rpcclient_setResolver: (a: number, b: number, c: number) => void;
    readonly rpcclient_shutdown: (a: number, b: number) => number;
    readonly rpcclient_start: (a: number) => number;
    readonly rpcclient_stop: (a: number) => number;
    readonly rpcclient_submitBlock: (a: number, b: number) => number;
    readonly rpcclient_submitTransaction: (a: number, b: number) => number;
    readonly rpcclient_submitTransactionReplacement: (a: number, b: number) => number;
    readonly rpcclient_subscribeBlockAdded: (a: number) => number;
    readonly rpcclient_subscribeFinalityConflict: (a: number) => number;
    readonly rpcclient_subscribeFinalityConflictResolved: (a: number) => number;
    readonly rpcclient_subscribeNewBlockTemplate: (a: number) => number;
    readonly rpcclient_subscribePruningPointUtxoSetOverride: (a: number) => number;
    readonly rpcclient_subscribeSinkBlueScoreChanged: (a: number) => number;
    readonly rpcclient_subscribeUtxosChanged: (a: number, b: number) => number;
    readonly rpcclient_subscribeVirtualChainChanged: (a: number, b: number) => number;
    readonly rpcclient_subscribeVirtualDaaScoreChanged: (a: number) => number;
    readonly rpcclient_triggerAbort: (a: number) => void;
    readonly rpcclient_unban: (a: number, b: number) => number;
    readonly rpcclient_unsubscribeBlockAdded: (a: number) => number;
    readonly rpcclient_unsubscribeFinalityConflict: (a: number) => number;
    readonly rpcclient_unsubscribeFinalityConflictResolved: (a: number) => number;
    readonly rpcclient_unsubscribeNewBlockTemplate: (a: number) => number;
    readonly rpcclient_unsubscribePruningPointUtxoSetOverride: (a: number) => number;
    readonly rpcclient_unsubscribeSinkBlueScoreChanged: (a: number) => number;
    readonly rpcclient_unsubscribeUtxosChanged: (a: number, b: number) => number;
    readonly rpcclient_unsubscribeVirtualChainChanged: (a: number, b: number) => number;
    readonly rpcclient_unsubscribeVirtualDaaScoreChanged: (a: number) => number;
    readonly rpcclient_url: (a: number, b: number) => void;
    readonly __wbg_resolver_free: (a: number, b: number) => void;
    readonly resolver_connect: (a: number, b: number) => number;
    readonly resolver_ctor: (a: number, b: number) => void;
    readonly resolver_getNode: (a: number, b: number, c: number) => number;
    readonly resolver_getUrl: (a: number, b: number, c: number) => number;
    readonly resolver_urls: (a: number) => number;
    readonly rustsecp256k1_v0_10_0_context_create: (a: number) => number;
    readonly rustsecp256k1_v0_10_0_context_destroy: (a: number) => void;
    readonly rustsecp256k1_v0_10_0_default_error_callback_fn: (a: number, b: number) => void;
    readonly rustsecp256k1_v0_10_0_default_illegal_callback_fn: (a: number, b: number) => void;
    readonly __wbg_abortable_free: (a: number, b: number) => void;
    readonly __wbg_aborted_free: (a: number, b: number) => void;
    readonly abortable_abort: (a: number) => void;
    readonly abortable_check: (a: number, b: number) => void;
    readonly abortable_isAborted: (a: number) => number;
    readonly abortable_new: () => number;
    readonly abortable_reset: (a: number) => void;
    readonly setLogLevel: (a: number) => void;
    readonly defer: () => number;
    readonly initBrowserPanicHook: () => void;
    readonly initConsolePanicHook: () => void;
    readonly initWASM32Bindings: (a: number, b: number) => void;
    readonly presentPanicHookLogs: () => void;
    readonly __wasm_bindgen_func_elem_8265: (a: number, b: number, c: number, d: number) => number;
    readonly __wasm_bindgen_func_elem_1528: (a: number, b: number, c: number, d: number) => void;
    readonly __wasm_bindgen_func_elem_1530: (a: number, b: number, c: number, d: number) => void;
    readonly __wasm_bindgen_func_elem_8589: (a: number, b: number, c: number) => void;
    readonly __wasm_bindgen_func_elem_8589_3: (a: number, b: number, c: number) => void;
    readonly __wasm_bindgen_func_elem_8264: (a: number, b: number, c: number) => void;
    readonly __wasm_bindgen_func_elem_8264_5: (a: number, b: number, c: number) => void;
    readonly __wasm_bindgen_func_elem_6973: (a: number, b: number) => void;
    readonly __wasm_bindgen_func_elem_8263: (a: number, b: number) => void;
    readonly __wbindgen_export: (a: number) => void;
    readonly __wbindgen_export2: (a: number, b: number) => number;
    readonly __wbindgen_export3: (a: number, b: number, c: number, d: number) => number;
    readonly __wbindgen_export4: (a: number, b: number, c: number) => void;
    readonly __wbindgen_export5: (a: number, b: number) => void;
    readonly __wbindgen_add_to_stack_pointer: (a: number) => number;
}

export type SyncInitInput = BufferSource | WebAssembly.Module;

/**
 * Instantiates the given `module`, which can either be bytes or
 * a precompiled `WebAssembly.Module`.
 *
 * @param {{ module: SyncInitInput }} module - Passing `SyncInitInput` directly is deprecated.
 *
 * @returns {InitOutput}
 */
export function initSync(module: { module: SyncInitInput } | SyncInitInput): InitOutput;

/**
 * If `module_or_path` is {RequestInfo} or {URL}, makes a request and
 * for everything else, calls `WebAssembly.instantiate` directly.
 *
 * @param {{ module_or_path: InitInput | Promise<InitInput> }} module_or_path - Passing `InitInput` directly is deprecated.
 *
 * @returns {Promise<InitOutput>}
 */
export default function __wbg_init (module_or_path?: { module_or_path: InitInput | Promise<InitInput> } | InitInput | Promise<InitInput>): Promise<InitOutput>;
