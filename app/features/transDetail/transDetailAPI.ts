import { attachAbortController } from "../../classes/AbortSignal";
import { requestCreator, TRequest } from "../../classes/API";
import { RARITY } from "../../classes/Character";
import axiosInstance from "../configuration/AxiosSetup";
import { IFromOrToUser } from "../user/userAPI";

interface ICharacterOfNft {
  id: number | string;
  rarity: RARITY;
}

interface INftOfData {
  id: number | string;
  userId: number;
  type: string;
  character: ICharacterOfNft;
}

export type TTransDetailData = {
  id: string;
  from: string;
  to: string;
  createdAt: string;
  priceSGT: string;
  priceSRT: string;
  feeSGT: string;
  feeSRT: string;
  level: string | null;
  mintCount: string | null;
  nft: INftOfData;
  nftId: string | null;
  fromUser: IFromOrToUser;
  toUser: IFromOrToUser;
};

export type TTransDetailReturn = {
  data: {
    page: number;
    size: number;
    total: number;
    totalPage: number;
    data: TTransDetailData[];
  };
};

export type TTransDetailRequest = {
  page: number;
  limit: number;
  tokenType?: "all" | "sgt" | "srt";
  typeNft?: "all" | "badge" | "characters" | "equipment";
  searchBy: "nft" | "rarity" | "level" | "mint-count" | "owner" | "seller";
  search?: string;
  fromTime?: string;
  toTime?: string;
};

const _getTransDetail: TRequest<TTransDetailReturn, TTransDetailRequest> = requestCreator<
  TTransDetailReturn,
  TTransDetailRequest
>((options) => {
  return new Promise((resolve) => {
    resolve(
      axiosInstance.get(`${process.env.NEXT_PUBLIC_API_URL}/trading-history`, {
        params: { ...options },
      })
    );
  });
});

const getTransDetail = attachAbortController<TTransDetailReturn, TTransDetailRequest>(
  _getTransDetail
);

const transDetailAPI = { getTransDetail };

export default transDetailAPI;
