import { attachAbortController } from "../../classes/AbortSignal";
import { requestCreator, TRequest } from "../../classes/API";
import { RARITY, SLOT } from "../../classes/Character";
import axiosInstance from "../configuration/AxiosSetup";

export type TCollection = "characters" | "equipment" | "badge";
export type TDifferentiation = "payment" | "deduct";
export type TBenefitType = "r2e_episode" | "daily_earning";

interface ICharacterDistributeNft {
  id: number;
  level: number;
}

interface IEquipmentDistributeNft {
  id: number;
  itemType: number | string;
  level: number;
}

interface IBadgeDistributeNft {
  id: number;
  benefitType: TBenefitType;
  benefitAmount: number;
}

type TDistributeNftListItems = {
  id: number;
  imageUrl: string;
  character?: ICharacterDistributeNft;
  equipment?: IEquipmentDistributeNft;
  badge?: IBadgeDistributeNft;
};

export type TDistributeNftOptions = {
  userId: number;
  collection: TCollection;
  differentiation: TDifferentiation;
  rarity?: RARITY;
  slot?: SLOT;
  benefitType?: TBenefitType;
  level?: number | string;
  deductList?: number[];
  imageUrl?: string;
  thumbnailUrl?: string;
  badgeName?: string;
  bonus?: number;
};

export type TListNftByUserRequest = {
  userId: number;
  collection: TCollection;
};

export type TDistributeNftReturn = {
  data: {
    total: number;
    totalEquipmentHat?: number;
    totalEquipmentGlass?: number;
    totalEquipmentClothes?: number;
    totalEquipmentRing?: number;
    totalBadgeEpisodes?: number;
    totalBadgeDailyEarning?: number;
    items: TDistributeNftListItems[];
  };
};

const _getNftByUser: TRequest<TDistributeNftReturn, TListNftByUserRequest> = requestCreator<
  TDistributeNftReturn,
  TListNftByUserRequest
>((options) => {
  return new Promise((resolve) => {
    resolve(
      axiosInstance.get(`${process.env.NEXT_PUBLIC_API_URL}/nft/nft-by-user/${options.userId}`, {
        params: { ...options },
      })
    );
  });
});

const _distributeNft: TRequest<boolean, TDistributeNftOptions> = requestCreator<
  boolean,
  TDistributeNftOptions
>((body) => {
  return new Promise((resolve) => {
    resolve(axiosInstance.post(`${process.env.NEXT_PUBLIC_API_URL}/nft/mint`, body));
  });
});

const getNftByUser = attachAbortController<TDistributeNftReturn, TListNftByUserRequest>(
  _getNftByUser
);
const distributeNft = attachAbortController<boolean, TDistributeNftOptions>(_distributeNft);

const distributeNftAPI = { getNftByUser, distributeNft };

export default distributeNftAPI;
