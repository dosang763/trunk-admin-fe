import {
  DateLoginType,
  PlatformType,
  TUserType,
} from "@/app/components/pages/user-management/helper";
import { IDataWithPage, IResponseData } from "@/app/shared/types/type";
import { EUserLoginWithSocial, STATUS } from "@/app/utils/enum";
import { AxiosResponse } from "axios";
import { attachAbortController } from "../../classes/AbortSignal";
import { requestCreator, TRequest } from "../../classes/API";
import { RARITY, SLOT, TNftStatus, TOKEN_TYPE } from "../../classes/Character";
import axiosInstance from "../configuration/AxiosSetup";
import { TBenefitType, TCollection } from "../distributeNft/distributeNftAPI";
import { IResponseQA } from "../qaCustomerService/qaCustomerServiceAPI";
import { SearchByType } from "./type";
import { INftTransOrSalesHistory, IPlayer, ISocial, IUserStatistic } from "./userSlice";

interface ICharacterOfNft {
  id: number | string;
  rarity: RARITY;
}

interface INftOfData {
  id: number | string;
  type: string;
  character: ICharacterOfNft;
}

export interface IDataNftHistory {
  createdAt: string;
  priceSGT: string;
  priceSRT: string;
  feeSGT: string;
  feeSRT: string;
  event: string;
  mintCount: string | null;
  level: string | null;
  from: string;
  to: string;
  nft: INftOfData;
  fromUser: IFromOrToUser;
  toUser: IFromOrToUser;
}

export interface IFromOrToUser {
  id: number | string;
  email: string;
  socialId: string;
  signUpMethod: string;
}

type TResponse = {
  page: number;
  size: number;
  totalPage: number;
  totalRow: string;
  users: Array<IPlayer>;
  totalUsers?: number;
};

export type TNftOfSaleHistory = {
  page: number;
  purchaseCount: number;
  size: number;
  soldCount: number;
  total: number;
  totalPage: number;
  listingCount?: number;
  offerSentCount?: number;
  offerReceivedCount?: number;
  data: INftTransOrSalesHistory[];
};

export type TUserManagement = {
  id: number;
  createdAt: string;
  updatedAt: string;
  deletedAt: null;
  email: string;
  password: string;
  status: STATUS;
  forgotPasswordToken: null;
  forgotPasswordTokenExpiresAt: null;
  signUpIp: null;
  verificationIp: null;
  signInIp: null;
  lastSignInDate: null;
  restrictedDate: null;
  totalPurchases: number;
  purchasesCount: number;
  platform: PlatformType;
  ref: null;
  refreshToken: null;
  refreshTokenExpiresAt: null;
  sanctions: [];
  loginType: EUserLoginWithSocial;

  gender: string;
  agreeUseInfomation: boolean;
  agreeUseInfomationAt: null;
  isMatureContent: boolean;
  isAdultVerified: boolean;
  isAdultVerifiedAt: number;
  isAdultVerifiedIp: string | null;
  language: string;
  loginWithSocial: null | string;
  isNotEmailWhenRegisterSocial: boolean;
  userSocialId: number | null;
  userType: TUserType;
  latestSession: LatestSession;
  activeSanction: IActiveSanction | null;
  isCurrentlyRestricted: boolean;
  lastActiveTime: string;

  initialRef: null | string;
  signUpMethod: string;
  loginMethods: string[] | null;
  verifiedAt: string | null;
};
export interface IActiveSanction {
  id: number;
  type: string;
  reason: string;
  startDate: string;
  endDate: string;
  isPermanent: boolean;
  remainingDays: number;
  createdAt: string;
  deletedAt: string | null;
  updatedAt: string;
}
export interface LatestSession {
  id: number;
  ipAddress: string;
  platform: string;
  lastUpdateTimestamp: string;
  createdAt: string;
}

export type TPlayerResponse = IResponseData<IDataWithPage<TUserManagement[]>>;

export type TUserListResponse = {
  data: number[];
};

export type TBasicInfoMemberDetailResponse = IResponseData<IResponseQA>;

export type TNftOrSaleTransHistoryResponse = {
  data: TNftOfSaleHistory;
};

export type TUserSortBy = "RTEarning" | " GTEarning" | "RTSpending" | "GTSpending" | "";

export type TStatisticResponse = {
  data: IUserStatistic;
};

export type TParams = {
  from?: string;
  to?: string;
  sortBy?: string;
  direction?: "ASC" | "DESC";
  page?: number;
  size?: number;
};

export type TUserListOption = {
  userType: TUserType;
  platform: PlatformType;
  dateFieldFilter: DateLoginType;
  dateFieldFilterStart: string;
  dateFieldFilterEnd: string;
  inputFieldFilter: SearchByType;
  search: string;
  email: string;
  page: number;
  limit: number;
  // is_verify?: "yes" | "no";
  // keyword?: string;
  // page?: number;
  // limit?: number;
  // sortBy?: TUserSortBy;
  // direction?: "ASC" | "DESC";
  // filter_type?: "all" | "sgt" | "srt" | "sanctions" | "deleted";
  // date_type?: "Signup" | "Login" | "Deleted";
  // start_date?: string;
  // end_date?: string;
  // search_by?: string;
};

export type TPathID = { id: string | number | string[] };

export type TParamsPermission = {
  id: string | number;
  params: {
    minting: boolean;
    levelUpCharacter: boolean;
    listCharacter: boolean;
    purchaseCharacter: boolean;
    makeCharacterOffer: boolean;
    upgradeEquipment: boolean;
    listEquipment: boolean;
    purchaseEquipment: boolean;
    makeEquipmentOffer: boolean;
    readToEarn: boolean;
  };
};

export type TParamsNftOrSaleTransHistory = {
  page: string | number;
  limit: string | number;
  userId: string | number | string[];
};

export type TStaminaHpHistoryParams = {
  page: string | number;
  limit: string | number;
  userId: string | number | string[];
  type: "stamina" | "hp";
};

export type TChangePasswordUserOptions = {
  userId: number;
  password: string;
};

export type TUpdateSafeModeOptions = {
  userId: number;
  safeModeAvailable: boolean;
};

export type TToggleSubscriptionTestingPlanWhitelistOptions = {
  userId: number;
};

export type TDescribeStaminaHpHistory = {
  id: number;
  readingTime: number;
  comics: string;
  episode: number;
};

export type TStaminaHpHistory = {
  id: number;
  userId: number;
  RTSpending: string;
  GTSpending: string;
  RTEarning: string;
  GTEarning: string;
  type: string;
  subType: string;
  asset: string;
  date: string;
  adminId: null | string;
  note: null | string;
  createdAt: string;
  updatedAt: string;
  describe: TDescribeStaminaHpHistory | null;
  admin: {
    id: number;
    username: string;
    email: string;
    password: string;
    role: string;
    activated: boolean;
    createdAt: string;
    updatedAt: string;
  };
};

export type TStaminaHpHistoryData = {
  data: TStaminaHpHistory[];
  page: number;
  size: number;
  total: number;
  totalPage: number;
};

export type TStaminaHpHistoryResponse = {
  data: TStaminaHpHistoryData;
};

type TUserInNFTHistoryReturn = {
  id: number;
  email: string;
  social: ISocial | null;
};

type TBadgeConfig = {
  id: number;
  name: string;
  imageUrl: string;
  requirementAmount: number;
  requirementType: string;
  benefitAmount: number;
  benefitType: string;
  claimCost: string;
  costToken: string;
  createdAt: string;
  updatedAt: string;
  deletedAt: string;
};

type TNFTBadge = {
  id: number;
  name: string;
  benefitAmount: number;
  benefitType: TBenefitType;
  createdAt: string;
  updatedAt: string;
  badgesConfig: TBadgeConfig;
};

type TNFTCharacter = {
  id: number;
  name: string;
  rarity: RARITY;
  totalRTEarning: string;
  totalGTEarning: string;
  mintCount: number;
  totalCount: number;
  focus: number;
  memory: number;
  luck: number;
  endurance: number;
  level: number;
  finishLevelUpAt: string;
  nftId: number;
  createdAt: string;
  updatedAt: string;
  deletedAt: string;
  averageEarning: string;
};

type TNFTEquipment = {
  id: number;
  itemType: SLOT;
  bonus: number;
  level: number;
  nftId: number;
  createdAt: string;
  updatedAt: string;
  deletedAt: string;
};

export interface ITradingHistories {
  id: string;
  createdAt: string;
  updatedAt: string;
  from: string;
  to: string;
  fromUserId: number;
  toUserId: string;
  level: number;
  mintCount: number;
  nftId: number;
}

export type TNFTHistoryData = {
  id: number;
  userId: number;
  tokenId: number;
  chainId: number;
  type: TCollection;
  token: TOKEN_TYPE;
  status: TNftStatus;
  price: string;
  imageUrl: string;
  thumbnailUrl: string;
  availableOffer: boolean;
  createdAt: string;
  updatedAt: string;
  deletedAt: null;
  latestPossessionAt: string;
  user: TUserInNFTHistoryReturn;
  badge?: TNFTBadge;
  character?: TNFTCharacter;
  equipment?: TNFTEquipment;
  isAdminMint?: number;
};

export type TTotalNftTypesByUser = {
  totalCharacters: number;
  totalEquipment: number;
  totalBadge: number;
};

export type TNFTHistoryReturn = {
  data: {
    page: number;
    size: number;
    total: number;
    totalPage: number;
    data: TNFTHistoryData[];
    totalNftTypesByUser: TTotalNftTypesByUser;
  };
};

export type TNFTHistoryRequest = {
  page: number;
  limit: number;
  collection: "all" | TCollection;
  searchBy?: "id" | "owner";
  rarity?: RARITY;
  item?: SLOT;
  benefit?: TBenefitType;
  search?: string;
  fromTime?: string;
  toTime?: string;
  userId?: number;
};

const _getTopPlayers: TRequest<TPlayerResponse, TParams> = requestCreator<TPlayerResponse, TParams>(
  (params) => {
    return new Promise<TPlayerResponse>((resolve) => {
      const { from, to, sortBy, direction, page, size } = params;
      resolve(
        axiosInstance.get(`${process.env.NEXT_PUBLIC_API_URL}/user/top-player`, {
          params: {
            from,
            to,
            sortBy,
            direction,
            page,
            size,
          },
        }),
      );
    });
  },
);

const _getStatistic: TRequest<TStatisticResponse, TParams> = requestCreator<
  TStatisticResponse,
  TParams
>((params) => {
  return new Promise((resolve) => {
    const { from, to } = params;
    resolve(
      axiosInstance.get(`${process.env.NEXT_PUBLIC_API_URL}/user/get-statistic`, {
        params: {
          from,
          to,
        },
      }),
    );
  });
});

const _getUserList: TRequest<TPlayerResponse, Partial<TUserListOption>> = requestCreator<
  TPlayerResponse,
  Partial<TUserListOption>
>((params) => {
  return new Promise((resolve) => {
    resolve(
      axiosInstance.get(`${process.env.NEXT_PUBLIC_API_URL}/user-management`, {
        params,
      }),
    );
  });
});

const _deleteUser: TRequest<unknown, TPathID> = requestCreator<unknown, TPathID>((options) => {
  return new Promise((resolve) => {
    resolve(axiosInstance.delete(`${process.env.NEXT_PUBLIC_API_URL}/user/${options.id}`));
  });
});

const _getUserPermission: TRequest<AxiosResponse, TPathID> = requestCreator<AxiosResponse, TPathID>(
  (options) => {
    return new Promise((resolve) => {
      resolve(
        axiosInstance.get(`${process.env.NEXT_PUBLIC_API_URL}/user/permission/${options.id}`),
      );
    });
  },
);

const _setUserPermission: TRequest<AxiosResponse, TParamsPermission> = requestCreator<
  AxiosResponse,
  TParamsPermission
>((options) => {
  return new Promise((resolve) => {
    resolve(
      axiosInstance.put(`${process.env.NEXT_PUBLIC_API_URL}/user/permission/${options.id}`, {
        ...options.params,
      }),
    );
  });
});

const _getBasicInfoMemberDetail: TRequest<TBasicInfoMemberDetailResponse, TPathID> = requestCreator<
  TBasicInfoMemberDetailResponse,
  TPathID
>(({ id }) => {
  return new Promise((resolve) => {
    resolve(
      axiosInstance.get(`${process.env.NEXT_PUBLIC_API_URL}/user-management/user-by-id/${id}`),
    );
  });
});

const _getNFTTransactionHistory: TRequest<
  TNftOrSaleTransHistoryResponse,
  TParamsNftOrSaleTransHistory
> = requestCreator<TNftOrSaleTransHistoryResponse, TParamsNftOrSaleTransHistory>((options) => {
  return new Promise((resolve) => {
    resolve(
      axiosInstance.get(
        `${process.env.NEXT_PUBLIC_API_URL}/trading-history/event-completed-by-user`,
        {
          params: { ...options },
        },
      ),
    );
  });
});

const _getSaleInformation: TRequest<TNftOrSaleTransHistoryResponse, TParamsNftOrSaleTransHistory> =
  requestCreator<TNftOrSaleTransHistoryResponse, TParamsNftOrSaleTransHistory>((options) => {
    return new Promise((resolve) => {
      resolve(
        axiosInstance.get(
          `${process.env.NEXT_PUBLIC_API_URL}/trading-history/event-pending-by-user`,
          {
            params: { ...options },
          },
        ),
      );
    });
  });

const _adminChangePasswordUser: TRequest<boolean, TChangePasswordUserOptions> = requestCreator<
  boolean,
  TChangePasswordUserOptions
>((options) => {
  return new Promise((resolve) => {
    resolve(
      axiosInstance.post(
        `${process.env.NEXT_PUBLIC_API_URL}/user-management/change-password-by-admin`,
        options,
      ),
    );
  });
});

const _updateSafeMode: TRequest<boolean, TUpdateSafeModeOptions> = requestCreator<
  boolean,
  TUpdateSafeModeOptions
>((options) => {
  return new Promise((resolve) => {
    resolve(
      axiosInstance.post(
        `${process.env.NEXT_PUBLIC_API_URL}/user-management/update-safe-mode`,
        options,
      ),
    );
  });
});

const _toggleSubscriptionTestingPlanWhitelist: TRequest<
  boolean,
  TToggleSubscriptionTestingPlanWhitelistOptions
> = requestCreator<boolean, TToggleSubscriptionTestingPlanWhitelistOptions>((options) => {
  return new Promise((resolve) => {
    resolve(
      axiosInstance.post(
        `${process.env.NEXT_PUBLIC_API_URL}/admin/subscription-testing-plan-whitelist/toggle`,
        options,
      ),
    );
  });
});

const _getStaminaHpHistory: TRequest<TStaminaHpHistoryResponse, TStaminaHpHistoryParams> =
  requestCreator<TStaminaHpHistoryResponse, TStaminaHpHistoryParams>((options) => {
    return new Promise((resolve) => {
      resolve(
        axiosInstance.get(
          `${process.env.NEXT_PUBLIC_API_URL}/activities/stamina-or-hp-history-by-user`,
          {
            params: { ...options },
          },
        ),
      );
    });
  });
const _getNFTHistory: TRequest<TNFTHistoryReturn, TNFTHistoryRequest> = requestCreator<
  TNFTHistoryReturn,
  TNFTHistoryRequest
>((options) => {
  return new Promise((resolve) => {
    resolve(
      axiosInstance.get(`${process.env.NEXT_PUBLIC_API_URL}/nft`, {
        params: {
          ...options,
        },
      }),
    );
  });
});

const getTopPlayers = attachAbortController<TPlayerResponse, TParams>(_getTopPlayers);
const getStatistic = attachAbortController<TStatisticResponse, TParams>(_getStatistic);
const getUserList = attachAbortController<TPlayerResponse, Partial<TUserListOption>>(_getUserList);
const deleteUser = attachAbortController<unknown, TPathID>(_deleteUser);
const getUserPermission = attachAbortController<AxiosResponse, TPathID>(_getUserPermission);
const setUserPermission = attachAbortController<AxiosResponse, TParamsPermission>(
  _setUserPermission,
);
const getBasicInfoMemberDetail = attachAbortController<TBasicInfoMemberDetailResponse, TPathID>(
  _getBasicInfoMemberDetail,
);
const getNFTTransactionHistory = attachAbortController<
  TNftOrSaleTransHistoryResponse,
  TParamsNftOrSaleTransHistory
>(_getNFTTransactionHistory);
const getStaminaHpHistory = attachAbortController<
  TStaminaHpHistoryResponse,
  TStaminaHpHistoryParams
>(_getStaminaHpHistory);
const getSaleInformation = attachAbortController<
  TNftOrSaleTransHistoryResponse,
  TParamsNftOrSaleTransHistory
>(_getSaleInformation);
const adminChangePasswordUser = attachAbortController<boolean, TChangePasswordUserOptions>(
  _adminChangePasswordUser,
);
const updateSafeMode = attachAbortController<boolean, TUpdateSafeModeOptions>(_updateSafeMode);
const toggleSubscriptionTestingPlanWhitelist = attachAbortController<
  boolean,
  TToggleSubscriptionTestingPlanWhitelistOptions
>(_toggleSubscriptionTestingPlanWhitelist);
const getNFTHistory = attachAbortController<TNFTHistoryReturn, TNFTHistoryRequest>(_getNFTHistory);

const userAPI = {
  getTopPlayers,
  getStatistic,
  getUserList,
  deleteUser,
  getUserPermission,
  setUserPermission,
  getBasicInfoMemberDetail,
  getNFTTransactionHistory,
  getSaleInformation,
  adminChangePasswordUser,
  getStaminaHpHistory,
  getNFTHistory,
  updateSafeMode,
  toggleSubscriptionTestingPlanWhitelist,
};

export default userAPI;
