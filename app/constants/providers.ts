import { ethers } from "ethers";
import Web3 from "web3";
import RPC from "./rpc";
import { ChainId } from "./chains";

export const PROVIDER: { [chain: number]: ethers.providers.BaseProvider } = {
  [ChainId.MAINNET]: ethers.getDefaultProvider(
    process.env.NEXT_PUBLIC_FULLNODE_MAINNET || RPC[ChainId.MAINNET],
  ),
  [ChainId.GÖRLI]: ethers.getDefaultProvider(
    process.env.NEXT_PUBLIC_FULLNODE_GOERLI || RPC[ChainId.GÖRLI],
  ),
  [ChainId.BSC]: ethers.getDefaultProvider(
    process.env.NEXT_PUBLIC_FULLNODE_BSC || RPC[ChainId.BSC],
  ),
  [ChainId.BSC_TESTNET]: ethers.getDefaultProvider(
    process.env.NEXT_PUBLIC_FULLNODE_BSC_TESTNET || RPC[ChainId.BSC_TESTNET],
  ),
  [ChainId.MATIC]: ethers.getDefaultProvider(
    process.env.NEXT_PUBLIC_FULLNODE_MATIC || RPC[ChainId.MATIC],
  ),
  [ChainId.MATIC_TESTNET]: ethers.getDefaultProvider(
    process.env.NEXT_PUBLIC_FULLNODE_MUMBAI_TEST || RPC[ChainId.MATIC_TESTNET],
  ),
};

export const web3 = new Web3(process.env.NEXT_PUBLIC_FULLNODE_GOERLI || RPC[ChainId.GÖRLI]);
