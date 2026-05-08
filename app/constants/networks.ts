import { ChainId } from "./chains";

export const NETWORK_DETAILS: Record<
  number,
  { name: string; chainId: number; label: string; value: number }
> = {
  [ChainId.MAINNET]: {
    name: "Ethereum",
    label: "Ethereum",
    chainId: ChainId.MAINNET,
    value: ChainId.MAINNET,
  },
  [ChainId.BSC]: {
    name: "BSC",
    label: "BSC",
    chainId: ChainId.BSC,
    value: ChainId.BSC,
  },
  [ChainId.MATIC]: {
    name: "Polygon",
    label: "Polygon",
    chainId: ChainId.MATIC,
    value: ChainId.MATIC,
  },
  [ChainId.GÖRLI]: {
    name: "Goerli",
    label: "Goerli",
    chainId: ChainId.GÖRLI,
    value: ChainId.GÖRLI,
  },
  [ChainId.BSC_TESTNET]: {
    name: "BSC Testnet",
    label: "BSC Testnet",
    chainId: ChainId.BSC_TESTNET,
    value: ChainId.BSC_TESTNET,
  },
  [ChainId.MATIC_TESTNET]: {
    name: "Mumbai",
    label: "Mumbai",
    chainId: ChainId.MATIC_TESTNET,
    value: ChainId.MATIC_TESTNET,
  },
};

export const SUPPORTED_NETWORKS: Record<
  number,
  {
    chainId: string;
    chainName: string;
    nativeCurrency: {
      name: string;
      symbol: string;
      decimals: number;
    };
    rpcUrls: string[];
    blockExplorerUrls: string[];
    scanName?: string;
  }
> = {
  [ChainId.MAINNET]: {
    chainId: "0x1",
    chainName: "Ethereum",
    nativeCurrency: {
      name: "Ethereum",
      symbol: "ETH",
      decimals: 18,
    },
    rpcUrls: ["https://mainnet.infura.io/v3"],
    blockExplorerUrls: ["https://etherscan.com"],
  },
  [ChainId.GÖRLI]: {
    chainId: "0x5",
    chainName: "Goerli",
    nativeCurrency: {
      name: "Ethereum",
      symbol: "ETH",
      decimals: 18,
    },
    rpcUrls: ["https://goerli.infura.io/v3"],
    blockExplorerUrls: ["https://goerli.etherscan.io"],
  },
  [ChainId.RINKEBY]: {
    chainId: "0x4",
    chainName: "Rinkeby",
    nativeCurrency: {
      name: "Ethereum",
      symbol: "ETH",
      decimals: 18,
    },
    rpcUrls: ["https://goerli.infura.io/v3"],
    blockExplorerUrls: ["https://goerli.etherscan.io"],
  },
  [ChainId.BSC]: {
    chainId: "0x38",
    chainName: "Binance",
    nativeCurrency: {
      name: "Binance Coin",
      symbol: "BNB",
      decimals: 18,
    },
    rpcUrls: ["https://bsc-dataseed.binance.org"],
    blockExplorerUrls: ["https://bscscan.com"],
  },
  [ChainId.BSC_TESTNET]: {
    chainId: "0x61",
    chainName: "BSC Testnet",
    nativeCurrency: {
      name: "Binance Coin",
      symbol: "BNB",
      decimals: 18,
    },
    rpcUrls: ["https://data-seed-prebsc-1-s1.binance.org:8545/"],
    blockExplorerUrls: ["https://testnet.bscscan.com"],
  },
  [ChainId.MATIC]: {
    chainId: "0x89",
    chainName: "Matic",
    nativeCurrency: {
      name: "Matic",
      symbol: "MATIC",
      decimals: 18,
    },
    rpcUrls: ["https://polygon-rpc.com"],
    blockExplorerUrls: ["https://polygonscan.com"],
  },
  [ChainId.MATIC_TESTNET]: {
    chainId: "0x13881",
    chainName: "Mumbai",
    nativeCurrency: {
      name: "Matic",
      symbol: "MATIC",
      decimals: 18,
    },
    rpcUrls: ["https://rpc-mumbai.maticvigil.com/"],
    blockExplorerUrls: ["https://mumbai.polygonscan.com"],
  },
};
