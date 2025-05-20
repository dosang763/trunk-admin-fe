import axios from "axios";
import { attachAbortController } from "../../classes/AbortSignal";
import { requestCreator, TRequest } from "../../classes/API";
import { RARITY } from "../../classes/Character";
import { IFromOrToUser } from "../user/userAPI";

interface ICharacter {
  id: number | string;
  rarity: RARITY;
}

interface INftOfData {
  id: number | string;
  userId: number;
  type: string;
  character: ICharacter;
}

export type TTransMintData = {
  id: string;
  from: string;
  createdAt: string;
  nft: INftOfData;
  nftMintingFirst: INftOfData;
  nftMintingSecond: INftOfData;
  fromUser: IFromOrToUser;
  toUser: IFromOrToUser;
};

export type TTransMintReturn = {
  data: {
    page: number;
    size: number;
    total: number;
    totalPage: number;
    data: TTransMintData[];
  };
};

export type TTransMintRequest = {
  page: number;
  take: number;
  search?: string;
  searchBy?: string;
};

const _getTransMint: TRequest<TTransMintReturn, TTransMintRequest> = requestCreator<
  TTransMintReturn,
  TTransMintRequest
>((options) => {
  return new Promise((resolve) => {
    resolve(
      axios.get(`${process.env.NEXT_PUBLIC_API_URL}/trading-history/minting`, {
        params: { ...options },
      }),
    );
  });
});

const getTransMint = attachAbortController<TTransMintReturn, TTransMintRequest>(_getTransMint);

const transMintAPI = { getTransMint };

export default transMintAPI;
