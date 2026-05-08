import { ContractInterface, ethers } from "ethers";
import { PROVIDER } from "../constants/providers";

export function getInternalContract(
  address: string | undefined,
  ABI: ContractInterface,
  chainId: number,
) {
  if (address) {
    const provider = PROVIDER[chainId];
    return new ethers.Contract(address, ABI, provider);
  }
  return null;
}
