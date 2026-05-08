import {
  DateLoginType,
  PlatformType,
  SearchByType,
  TUserType,
} from "@/app/components/pages/user-management/helper";
import { CaseReducer, createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import { AxiosError } from "axios";
import moment from "moment";
import { ReactElement } from "react";
import { TError } from "../../classes/API";
import { LIST_CLASS, RARITY, RARITY_NAME, SLOT } from "../../classes/Character";
import { DEFAULT_PAGE_LIMIT } from "../../constants/constant";
import { formatIntBalance } from "../../utils/format";
import { convertClassification } from "../../utils/utils";
import userActivityTrackingApi, { TRequestOption } from "../activityTracking/userTrackingApi";
import {
  ACTIVITY_SUBTYPE,
  TUserWalletActivity,
  userActivityAsyncActions,
} from "../activityTracking/userTrackingSlice";
import { TBenefitType, TCollection } from "../distributeNft/distributeNftAPI";
import { EEventPartnerSite } from "../event/eventListSlice";
import { TMemberSanctionsInfo } from "../memberSanctions/memberSanctionsSlice";
import qaCustomerServiceAPI, {
  IResponseQA,
  TQaByUserIdRequest,
} from "../qaCustomerService/qaCustomerServiceAPI";
import { swapRequestAsyncActions, TSwapCoin } from "../swap/swapSlice";
import userAPI, {
  IDataNftHistory,
  IFromOrToUser,
  TNFTHistoryRequest,
  TNftOfSaleHistory,
  TParams,
  TParamsNftOrSaleTransHistory,
  TPathID,
  TStaminaHpHistory,
  TStaminaHpHistoryParams,
  TStatisticResponse,
  TTotalNftTypesByUser,
  TUserListOption,
  TUserManagement,
  TUserSortBy,
} from "./userAPI";
import { EUserLoginWithSocial } from "@/app/utils/enum";

export interface IWalletResponse {
  id: number | string;
  address: string;
  createdAt: string;
  updatedAt: string;
  userId: number | string;
  walletType: string;
}

export interface IUserToomics {
  id: number;
  userId: number;
  relationUuid: string;
  email: string;
  directionFrom: EEventPartnerSite;
  userToomicsId?: number | string;
  socialId?: number | string;
  socialName?: string;
  createdAt: string;
  updatedAt: string;
}

export type IPlayer = TUserManagement;
// export interface IPlayer {
//   id: string;
//   method: string;
//   email: string;
//   wallets?: IWalletResponse[] | null;
//   RTAvailable: string;
//   GTAvailable: string;
//   RTEarned: string;
//   GTEarned: string;
//   RTSpending: string;
//   GTSpending: string;
//   createdAt: string;
//   updatedAt: string;
//   deletedAt: string;
//   lastestLogin: string;
//   publisherId: string;
//   ipSignup: string | null;
//   ipLastestLogin: string | null;
//   countNftByUser: number;
//   countLoginByUser: number;
//   stamina: string;
//   hp: string;
//   verifyStatus: "verified" | "unverified";
//   verifiedAt: string;
//   duplicatePidNumber: number;
//   walletNewest?: IWalletResponse | null;
//   social: ISocial | null;
//   userSanctions?: IUserSanctions | null;
//   userToomics?: IUserToomics | null;
//   type?: EUserLoginWithSocial;
//   userId?: number;
//   social_id?: string;
//   comment?: string;
// }
export type IUser = TUserManagement;

export interface ISocial {
  id: number;
  userId: number;
  socialId: string;
  socialName: string;
  type: EUserLoginWithSocial;
  createdAt: string;
  updatedAt: string;
}

export type TIconSocial = {
  type: EUserLoginWithSocial;
  icon: ReactElement;
  class: string;
};

export interface IStatisticItem {
  total: string;
  average: string;
  percentile25: string;
  percentile75: string;
  standardDeviation: string;
}

export interface IStatistic {
  GTEarning?: IStatisticItem;
  GTSpending?: IStatisticItem;
  RTEarning?: IStatisticItem;
  RTSpending?: IStatisticItem;
}

export interface IMarketFee {
  GT: number;
  RT: number;
}

export interface IUserFilterParams {
  from?: string;
  to?: string;
  page?: number;
  size?: number;
  sortBy?: string;
  direction?: "ASC" | "DESC";
  total?: number;
}

export interface IStatisticFilterParams {
  from?: string;
  to?: string;
}

export interface IMemberListFilterParams {
  user: TUserType;
  platform: PlatformType;
  date_type: DateLoginType;
  fromDate: string;
  toDate: string;
  search: string;
  page: number;
  size: number;
  total: number;
  totalPage: number;
  sortBy: TUserSortBy;
  direction: "ASC" | "DESC";
  searchBy: SearchByType;
  deletedCount: number;
  restrictedCount: number;
  generalCount: number;
}

export interface INftTransOrSalesHistory extends IDataNftHistory {
  paymentMethod: string;
  status: string;
  rarity: string;
  coinsSpent: string;
  estFee: string;
}

export type INftTransHisDetailFilter = {
  total: number;
  page: number;
  size: number;
  totalPage: number;
  fromTime: string;
  toTime: string;
  typeNft: "all" | "characters" | "equipment" | "badge";
  rarity: "all" | RARITY;
  searchBy: "nft" | "rarity" | "level" | "mint-count" | "owner" | "seller";
  search?: string;
};

export interface IUserStatistic {
  activeUser?: string;
  statistic?: IStatistic;
  marketFee?: IMarketFee;
}

export interface ITokenList {
  date: Date | null;
  subType: ACTIVITY_SUBTYPE | null;
  asset: string;
  readingTime: number | undefined;
  reward: string;
  type: string;
  describe?: {
    comics: string;
    episode: number;
    episodeCode?: string;
    episodeString?: string;
    toonCode?: string;
    id: number;
    readingTime: number;
    webtoonEpisodesId?: number;
  };
  activity?: {
    note?: string;
  };
  note?: string;
}

export type TTokenList = {
  total: number;
  totalPage: number;
  page: number;
  size: number;
  data: ITokenList[];
};

export type TTokenListFilters = {
  total: number;
  totalPage: number;
  page: number;
  size: number;
  from: string;
  to: string;
  classification: "all" | "spending" | "earning" | "spending_admin" | "earning_admin";
  actionType: "all" | ACTIVITY_SUBTYPE;
};

export interface ITokenSwap {
  createdAt: string;
  fromCoin: TSwapCoin;
  fromAmount: string | number;
  toCoin: TSwapCoin;
  toAmount: string | number;
  swapFee: string | number;
  status: string;
}

export type TTokenSwap = {
  page: number;
  size: number;
  total: number;
  totalPage: number;
  data: ITokenSwap[];
};

export type TWalletTransactionHistory = {
  total: number;
  totalPage: number;
  page: number;
  size: number;
  data: TUserWalletActivity[];
};

export interface IListRes {
  createdAt: string;
  response: string;
}

export type TInquiryHistory = {
  page: number;
  size: number;
  total: number;
  totalPage: number;
  data: IResponseQA[];
};

export type TSupportTicketHistory = {
  page: number;
  size: number;
  total: number;
  totalPage: number;
  data: any[]; // Using any[] for now to match the mapped data structure
};

export type TListResponseQA = {
  page: number;
  size: number;
  total: number;
  totalPage: number;
  data: IResponseQA[];
};

export type TStaminaHpFilters = {
  page: number;
  limit: number;
  userId: number;
  type: "stamina" | "hp";
  total?: number;
};

export type TStaminaHpFiltersAction = {
  page?: number;
  limit?: number;
  userId?: number;
  type?: "stamina" | "hp";
};
export type INftHistory = {
  latestPossessionAt: string;
  typeOfNft: TCollection | null;
  thumbnailUrl: string;
  nftId: string;
  type: string;
  memory: string;
  focus: string;
  endurance: string;
  luck: string;
  bonus: string;
  email: string;
  userId: string;
  social: ISocial | null;
  user: IFromOrToUser;
};

export type INftHistoryFilter = {
  page: number;
  size: number;
  total: number;
  totalPage: number;
  collection: "all" | TCollection;
  totalNftTypesByUser: TTotalNftTypesByUser;
  searchBy: "id" | "owner";
  rarity?: RARITY;
  item?: SLOT;
  benefit?: TBenefitType;
  search?: string;
  fromTime?: string;
  toTime?: string;
  userId?: number;
};

type UserState = {
  topPlayers: Array<IPlayer>;
  totalPlayer: number;
  userStatistic: IUserStatistic;
  userFilter: IUserFilterParams;
  statisticFilter: IStatisticFilterParams;
  memberListFilter: IMemberListFilterParams;
  memberDetail: IResponseQA;
  nftHistory: INftHistory[];
  nftHistoryFilter: INftHistoryFilter;
  nftTransHistory: TNftOfSaleHistory;
  nftTransHisDetailFilter: INftTransHisDetailFilter;
  saleInformation: TNftOfSaleHistory;
  tokenList: TTokenList;
  tokenListFilters: TTokenListFilters;
  tokenSwap: TTokenSwap;
  walletTransactionHistory: TWalletTransactionHistory;
  inquiryHistory: TInquiryHistory;
  listResponseQA: TListResponseQA;
  staminaHpHistoryFilters: TStaminaHpFilters;
  listStaminaHpHistory: TStaminaHpHistory[];

  memberSanctionsInfo: TMemberSanctionsInfo[];
  memberList: IUser[];
};

export const initialStateUsers: UserState = {
  topPlayers: [],
  totalPlayer: 0,
  userStatistic: {},
  userFilter: {
    from: moment().format("YYYY-MM-DD"),
    to: moment().format("YYYY-MM-DD"),
    sortBy: "RTEarned",
    direction: "DESC",
    page: 1,
    size: 10,
  },
  statisticFilter: {
    from: moment().format("YYYY-MM-DD"),
    to: moment().format("YYYY-MM-DD"),
  },
  memberListFilter: {
    user: "all",
    platform: "all",
    date_type: "all",
    fromDate: "",
    toDate: "",
    search: "",
    page: 1,
    size: DEFAULT_PAGE_LIMIT,
    total: 0,
    totalPage: 1,
    sortBy: "",
    direction: "ASC",
    searchBy: "id",
    deletedCount: 0,
    restrictedCount: 0,
    generalCount: 0,
  },
  memberDetail: {
    id: 0,
    createdAt: "",
    updatedAt: "",
    deletedAt: "",
    email: "",
    status: "",
    signUpIp: "",
    verificationIp: "",
    totalPurchases: 0,
    totalPaymentPurchase: 0,
    platform: "",
    ref: "",
    gender: "",
    agreeUseInfomation: false,
    agreeUseInfomationAt: null,
    isMatureContent: false,
    isAdultVerified: false,
    sanctions: [],
    userContents: [],
    sessions: [],
    subscriptions: [],
    payments: [],
    supportTickets: [],
    language: "",
    loginWithSocial: "",
    isNotEmailWhenRegisterSocial: false,
    userSocialId: 0,
    userType: "all",
    latestSession: {
      id: 0,
      ipAddress: "",
      platform: "",
      lastUpdateTimestamp: "",
      createdAt: "",
    },
    activeSanction: null,
    isCurrentlyRestricted: false,
    lastActiveTime: "",
    sessionCount: 0,
    recentPaymentMethod: "",
    recentPayment: null,
    totalAmountKrwPurchase: 0,
    signUpMethod: "",
    loginMethods: [],
    activeVip: {
      id: 0,
      createdAt: "",
      updatedAt: "",
      deletedAt: "",
      adminNote: "",
      startDate: "",
      endDate: "",
      reason: "",
    },
    isWhitelistedForTestingPlans: false,
  },
  nftHistory: [],
  nftHistoryFilter: {
    page: 1,
    size: DEFAULT_PAGE_LIMIT,
    total: 0,
    totalPage: 1,
    collection: "all",
    totalNftTypesByUser: {
      totalCharacters: 0,
      totalEquipment: 0,
      totalBadge: 0,
    },
    searchBy: "id",
    fromTime: "",
    toTime: "",
  },
  nftTransHistory: {
    page: 1,
    purchaseCount: 0,
    size: DEFAULT_PAGE_LIMIT,
    soldCount: 0,
    total: 0,
    totalPage: 1,
    data: [
      {
        createdAt: "",
        paymentMethod: "FLKZ",
        priceSGT: "",
        priceSRT: "",
        feeSGT: "",
        feeSRT: "",
        event: "",
        mintCount: "",
        level: "",
        from: "",
        to: "",
        status: "",
        rarity: "",
        coinsSpent: "",
        estFee: "",
        nft: {
          id: "",
          type: "characters",
          character: {
            id: "",
            rarity: RARITY.COMMON,
          },
        },
        fromUser: {
          id: "",
          email: "",
          socialId: "",
          signUpMethod: "",
        },
        toUser: {
          id: "",
          email: "",
          socialId: "",
          signUpMethod: "",
        },
      },
    ],
  },
  nftTransHisDetailFilter: {
    total: 0,
    totalPage: 1,
    page: 1,
    size: DEFAULT_PAGE_LIMIT,
    fromTime: "",
    toTime: "",
    typeNft: "all",
    rarity: "all",
    searchBy: "nft",
    search: "",
  },
  saleInformation: {
    page: 1,
    purchaseCount: 0,
    size: DEFAULT_PAGE_LIMIT,
    soldCount: 0,
    total: 0,
    totalPage: 1,
    data: [
      {
        createdAt: "",
        paymentMethod: "FLKZ",
        priceSGT: "",
        priceSRT: "",
        feeSGT: "",
        feeSRT: "",
        event: "",
        mintCount: "",
        level: "",
        from: "",
        to: "",
        status: "",
        rarity: "",
        coinsSpent: "",
        estFee: "",
        nft: {
          id: "",
          type: "characters",
          character: {
            id: "",
            rarity: RARITY.COMMON,
          },
        },
        fromUser: {
          id: "",
          email: "",
          socialId: "",
          signUpMethod: "",
        },
        toUser: {
          id: "",
          email: "",
          socialId: "",
          signUpMethod: "",
        },
      },
    ],
  },
  tokenSwap: {
    page: 1,
    size: DEFAULT_PAGE_LIMIT,
    total: 0,
    totalPage: 1,
    data: [
      {
        createdAt: "",
        fromCoin: "0",
        fromAmount: 0,
        toCoin: "1",
        toAmount: 0,
        swapFee: 0,
        status: "",
      },
    ],
  },
  tokenList: {
    page: 1,
    size: DEFAULT_PAGE_LIMIT,
    totalPage: 1,
    total: 0,
    data: [
      {
        date: null,
        subType: null,
        asset: "",
        readingTime: 0,
        reward: "",
        type: "",
      },
    ],
  },
  tokenListFilters: {
    total: 0,
    totalPage: 1,
    page: 1,
    size: DEFAULT_PAGE_LIMIT,
    from: "",
    to: "",
    classification: "all",
    actionType: "all",
  },
  walletTransactionHistory: {
    page: 1,
    size: DEFAULT_PAGE_LIMIT,
    total: 0,
    totalPage: 1,
    data: [],
  },
  inquiryHistory: {
    page: 1,
    size: DEFAULT_PAGE_LIMIT,
    total: 0,
    totalPage: 1,
    data: [],
  },
  listResponseQA: {
    page: 1,
    size: DEFAULT_PAGE_LIMIT,
    total: 0,
    totalPage: 1,
    data: [],
  },
  staminaHpHistoryFilters: {
    page: 1,
    limit: DEFAULT_PAGE_LIMIT,
    userId: -1,
    type: "stamina",
    total: 0,
  },
  listStaminaHpHistory: [],

  memberSanctionsInfo: [],
  memberList: [],
};

const _setUserFilter: CaseReducer<UserState, PayloadAction<IUserFilterParams>> = (
  state,
  action
) => {
  state.userFilter = action.payload;
};
const _setStatisticFilter: CaseReducer<UserState, PayloadAction<IStatisticFilterParams>> = (
  state,
  action
) => {
  state.statisticFilter = action.payload;
};
const _setMemberListFilter: CaseReducer<UserState, PayloadAction<IMemberListFilterParams>> = (
  state,
  action
) => {
  state.memberListFilter = action.payload;
};
const _setNftHistoryFilter: CaseReducer<UserState, PayloadAction<INftHistoryFilter>> = (
  state,
  action
) => {
  state.nftHistoryFilter = action.payload;
};
const _resetNftHistoryFilter: CaseReducer<UserState> = (state) => {
  state.nftHistoryFilter = initialStateUsers.nftHistoryFilter;
};
const _setNftTransFilter: CaseReducer<UserState, PayloadAction<INftTransHisDetailFilter>> = (
  state,
  action
) => {
  state.nftTransHisDetailFilter = action.payload;
};
const _setSaleInfoFilter: CaseReducer<UserState, PayloadAction<TNftOfSaleHistory>> = (
  state,
  action
) => {
  state.saleInformation = action.payload;
};
const _setTokenList: CaseReducer<UserState, PayloadAction<TTokenList>> = (state, action) => {
  state.tokenList = action.payload;
};
const _setTokenListFilter: CaseReducer<UserState, PayloadAction<TTokenListFilters>> = (
  state,
  action
) => {
  state.tokenListFilters = action.payload;
};
const _resetTokenListFilter: CaseReducer<UserState> = (state) => {
  state.tokenListFilters.actionType = "all";
};
const _setTokenSwapFilter: CaseReducer<UserState, PayloadAction<TTokenSwap>> = (state, action) => {
  state.tokenSwap = action.payload;
};
const _setWalletTransFilter: CaseReducer<UserState, PayloadAction<TWalletTransactionHistory>> = (
  state,
  action
) => {
  state.walletTransactionHistory = action.payload;
};
const _setInquiryHistoryFilter: CaseReducer<UserState, PayloadAction<TInquiryHistory>> = (
  state,
  action
) => {
  state.inquiryHistory = action.payload;
};
const _setListResponseQAFilter: CaseReducer<UserState, PayloadAction<TListResponseQA>> = (
  state,
  action
) => {
  state.listResponseQA = action.payload;
};
const _setStaminaHpHistoryFilter: CaseReducer<UserState, PayloadAction<TStaminaHpFiltersAction>> = (
  state,
  action
) => {
  state.staminaHpHistoryFilters = {
    ...state.staminaHpHistoryFilters,
    ...action.payload,
  };
};

const _handleSort: CaseReducer<UserState, PayloadAction<string>> = (state, action) => {
  if (state.userFilter?.sortBy !== action.payload) {
    state.userFilter = {
      ...state.userFilter,
      sortBy: action.payload,
      direction: "ASC",
    };
  } else {
    switch (state.userFilter?.direction) {
      case "ASC":
        state.userFilter = { ...state.userFilter, direction: "DESC" };
        break;
      case "DESC":
        state.userFilter = { ...state.userFilter, direction: "ASC" };
        break;
      default:
        state.userFilter = { ...state.userFilter, direction: "ASC" };
        break;
    }
  }
};
const _handleChangePage: CaseReducer<UserState, PayloadAction<number>> = (state, action) => {
  state.userFilter.page = action.payload;
};
const _handleChangeSize: CaseReducer<UserState, PayloadAction<number>> = (state, action) => {
  state.userFilter.size = action.payload;
  state.userFilter.page = 1;
};
const _resetMemberListFilter: CaseReducer<UserState> = (state) => {
  state.memberListFilter = initialStateUsers.memberListFilter;
};
export const getTopPlayers = createAsyncThunk(
  "user/getTopPlayers",
  (params: TParams, { rejectWithValue }) => {
    const res = userAPI
      .getTopPlayers(params)
      .then((response) => {
        return response.data;
      })
      .catch((err) => {
        const error: TError = {
          status: err.response?.status,
        };
        return rejectWithValue({ error });
      });
    return res;
  }
);
const getMemberList = createAsyncThunk(
  "auth/getMemberList",
  async (params: Partial<TUserListOption>, { rejectWithValue }) => {
    try {
      const response = await userAPI.getUserList(params);
      return response.data.data;
    } catch (err) {
      if (err instanceof AxiosError) {
        return rejectWithValue(err.response?.data);
      }
      return rejectWithValue(err);
    }
  }
);
export const getStatistic = createAsyncThunk("user/getStatistic", async (params: TParams) => {
  try {
    const res: TStatisticResponse = await userAPI.getStatistic(params);
    return res.data;
  } catch {
    return {};
  }
});

export const getBasicInfoMemberDetail = createAsyncThunk(
  "detail/getBasicInfo",
  (options: TPathID, { rejectWithValue }) => {
    const res = userAPI
      .getBasicInfoMemberDetail(options)
      .then((res) => {
        return res.data;
      })
      .catch((err) => {
        const error: TError = {
          status: err.response?.status,
        };
        return rejectWithValue({ error });
      });
    return res;
  }
);

export const getNFTTransactionHistory = createAsyncThunk(
  "detail/getNFTTransHistory",
  (options: TParamsNftOrSaleTransHistory, { rejectWithValue }) => {
    const res = userAPI
      .getNFTTransactionHistory(options)
      .then((res) => {
        return res.data;
      })
      .catch((err) => {
        const error: TError = {
          status: err.response?.status,
        };
        return rejectWithValue({ error });
      });
    return res;
  }
);

export const getStaminaHpHistory = createAsyncThunk(
  "detail/getStaminaHpHistory",
  (options: TStaminaHpHistoryParams, { rejectWithValue }) => {
    const res = userAPI
      .getStaminaHpHistory(options)
      .then((res) => {
        return res.data;
      })
      .catch((err) => {
        const error: TError = {
          status: err.response?.status,
        };
        return rejectWithValue({ error });
      });
    return res;
  }
);

export const getSaleInformation = createAsyncThunk(
  "detail/getSaleInformation",
  (options: TParamsNftOrSaleTransHistory, { rejectWithValue }) => {
    const res = userAPI
      .getSaleInformation(options)
      .then((res) => {
        return res.data;
      })
      .catch((err) => {
        const error: TError = {
          status: err.response?.status,
        };
        return rejectWithValue({ error });
      });
    return res;
  }
);

const getWalletTransactionHistory = createAsyncThunk(
  "detail/getWalletTransactionHistory",
  (options: TRequestOption, { rejectWithValue }) => {
    const res = userActivityTrackingApi
      .getUserActivityTracking({ ...options })
      .then((res) => {
        return res.data;
      })
      .catch((err) => {
        const error: TError = {
          status: err.response?.status,
        };
        return rejectWithValue({ error });
      });
    return res;
  }
);

const getQAByUserId = createAsyncThunk(
  "inquiry/getQAByUserId",
  (options: TQaByUserIdRequest, { rejectWithValue }) => {
    const res = qaCustomerServiceAPI
      .getQAByUserId(options)
      .then((res) => res.data)
      .catch((err) => {
        const error: TError = {
          status: err.response?.status,
        };
        return rejectWithValue({ error });
      });
    return res;
  }
);

const getListResponseQA = createAsyncThunk(
  "popup/getListResponseQA",
  (options: TQaByUserIdRequest, { rejectWithValue }) => {
    const res = qaCustomerServiceAPI
      .getQAByUserId(options)
      .then((res) => res.data)
      .catch((err) => {
        const error: TError = {
          status: err.response?.status,
        };
        return rejectWithValue({ error });
      });
    return res;
  }
);

const getNFTHistory = createAsyncThunk(
  "fetch/listNFTHistory",
  (options: TNFTHistoryRequest, { rejectWithValue }) => {
    const res = userAPI
      .getNFTHistory({ ...options })
      .then((res) => res.data)
      .catch((err) => {
        const error: TError = {
          status: err.response?.status,
        };
        return rejectWithValue({ error });
      });
    return res;
  }
);

const updateSafeMode = createAsyncThunk(
  "user/updateSafeMode",
  (options: { userId: number; safeModeAvailable: boolean }, { rejectWithValue }) => {
    const res = userAPI
      .updateSafeMode(options)
      .then((res) => res)
      .catch((err) => {
        const error: TError = {
          status: err.response?.status,
        };
        return rejectWithValue({ error });
      });
    return res;
  }
);

const userSlice = createSlice({
  name: "user",
  initialState: initialStateUsers,
  reducers: {
    resetState: () => initialStateUsers,
    setUserFilter: _setUserFilter,
    setStatisticFilter: _setStatisticFilter,
    setMemberListFilter: _setMemberListFilter,
    setNftHistoryFilter: _setNftHistoryFilter,
    resetNftHistoryFilter: _resetNftHistoryFilter,
    setNftTransFilter: _setNftTransFilter,
    setSaleInfoFilter: _setSaleInfoFilter,
    setTokenList: _setTokenList,
    setTokenListFilter: _setTokenListFilter,
    resetTokenListFilter: _resetTokenListFilter,
    setTokenSwapFilter: _setTokenSwapFilter,
    setWalletTransFilter: _setWalletTransFilter,
    setInquiryHistoryFilter: _setInquiryHistoryFilter,
    setListResponseQAFilter: _setListResponseQAFilter,
    handleSort: _handleSort,
    handleChangePage: _handleChangePage,
    handleChangeSize: _handleChangeSize,
    resetMemberListFilter: _resetMemberListFilter,
    setStaminaHpHistoryFilter: _setStaminaHpHistoryFilter,
  },
  extraReducers: (builder) => {
    builder
      .addCase(getTopPlayers.fulfilled, (state, action) => {
        // state.topPlayers = action.payload.users;
        // state.userFilter.total = Number(action.payload.totalRow);
      })
      .addCase(getTopPlayers.rejected, (state) => {
        state.topPlayers = [];
      });
    builder
      .addCase(getStatistic.fulfilled, (state, action) => {
        state.userStatistic = action.payload;
      })
      .addCase(getStatistic.rejected, (state) => {
        state.userStatistic = {};
      });
    builder
      .addCase(getBasicInfoMemberDetail.fulfilled, (state, action) => {
        state.memberDetail = action.payload.data as IResponseQA;
        state.memberSanctionsInfo = action.payload.data.sanctions;
      })
      .addCase(getBasicInfoMemberDetail.rejected, (state) => {
        state.memberDetail = initialStateUsers.memberDetail;
      });
    builder
      .addCase(getNFTTransactionHistory.fulfilled, (state, action) => {
        state.nftTransHisDetailFilter.total = action.payload.total;
        state.nftTransHisDetailFilter.page = action.payload.page;
        state.nftTransHisDetailFilter.size = action.payload.size;
        state.nftTransHisDetailFilter.totalPage = action.payload.totalPage;
        const data = action.payload.data;
        const nftHistory = data.map((item) => {
          let paymentMethod = "FLKZ";
          let status = "";
          let rarity = "";
          let coinsSpent = "";
          let estFee = "";

          if (Number(item.priceSGT) > 0 && Number(item.priceSRT) === 0) {
            paymentMethod = "FLKZ";
            coinsSpent = item.priceSGT;
            estFee = item.feeSGT;
          } else if (Number(item.priceSGT) === 0 && Number(item.priceSRT) > 0) {
            paymentMethod = "EP";
            coinsSpent = item.priceSRT;
            estFee = item.feeSRT;
          }

          if (state.memberDetail.email === item.from) status = "Sold";
          else if (state.memberDetail.email === item.to) status = "Purchase Completed";

          if (item.nft && item.nft.character) {
            switch (item.nft.character.rarity) {
              case RARITY.COMMON:
                rarity = RARITY_NAME.COMMON;
                break;
              case RARITY.RARE:
                rarity = RARITY_NAME.RARE;
                break;
              case RARITY.UNIQUE:
                rarity = RARITY_NAME.UNIQUE;
                break;
              case RARITY.HEROIC:
                rarity = RARITY_NAME.HEROIC;
                break;
              case RARITY.LEGENDARY:
                rarity = RARITY_NAME.LEGENDARY;
                break;
              default:
                rarity = "";
                break;
            }
          }

          return {
            ...item,
            paymentMethod,
            status,
            rarity,
            coinsSpent,
            estFee,
          };
        });
        state.nftTransHistory = { ...action.payload, data: nftHistory };
      })
      .addCase(getNFTTransactionHistory.rejected, (state) => {
        state.nftTransHistory = initialStateUsers.nftTransHistory;
      });
    builder
      .addCase(getSaleInformation.fulfilled, (state, action) => {
        const data = action.payload.data;
        const saleInfor = data.map((item) => {
          let paymentMethod = "FLKZ";
          let status = "";
          let rarity = "";
          let coinsSpent = "";
          let estFee = "";

          if (Number(item.priceSGT) > 0 && Number(item.priceSRT) === 0) {
            paymentMethod = "FLKZ";
            coinsSpent = item.priceSGT;
            estFee = item.feeSGT;
          } else if (Number(item.priceSGT) === 0 && Number(item.priceSRT) > 0) {
            paymentMethod = "EP";
            coinsSpent = item.priceSRT;
            estFee = item.feeSRT;
          }

          switch (item.event) {
            case "listing":
              status = "On Sale";
              break;
            case "make_offer":
              if (state.memberDetail.email === item.from) status = "Offer Sent";
              else if (state.memberDetail.email === item.to) status = "Offer Received";
              break;
            default:
              status = "";
              break;
          }

          if (item.nft.character) {
            switch (item.nft.character.rarity) {
              case RARITY.COMMON:
                rarity = RARITY_NAME.COMMON;
                break;
              case RARITY.RARE:
                rarity = RARITY_NAME.RARE;
                break;
              case RARITY.UNIQUE:
                rarity = RARITY_NAME.UNIQUE;
                break;
              case RARITY.HEROIC:
                rarity = RARITY_NAME.HEROIC;
                break;
              case RARITY.LEGENDARY:
                rarity = RARITY_NAME.LEGENDARY;
                break;
              default:
                rarity = "";
                break;
            }
          }

          return {
            ...item,
            paymentMethod,
            status,
            rarity,
            coinsSpent,
            estFee,
          };
        });
        state.saleInformation = { ...action.payload, data: saleInfor };
      })
      .addCase(getSaleInformation.rejected, (state) => {
        state.saleInformation = initialStateUsers.saleInformation;
      });
    builder.addCase(
      userActivityAsyncActions.fetchUserActivityTrackingList.fulfilled,
      (state, action) => {
        state.tokenListFilters.total = action.payload.totalRow;
        state.tokenListFilters.totalPage = action.payload.totalPage;
        state.tokenListFilters.page = action.payload.page;
        state.tokenListFilters.size = action.payload.size;
        const data = action.payload.data;
        const tokenList = data.map((item) => {
          let reward = "";
          let readingTime: number | undefined = 0;

          if (Number(item.GTEarning) > 0 && Number(item.RTEarning) > 0)
            reward = `${formatIntBalance(item.GTEarning)} FLKZ, ${formatIntBalance(
              item.RTEarning
            )} EP`;
          else if (Number(item.GTSpending) > 0 && Number(item.RTSpending) > 0)
            reward = `${formatIntBalance(item.GTSpending)} FLKZ, ${formatIntBalance(
              item.RTSpending
            )} EP`;
          else if (Number(item.GTEarning) > 0) reward = `${formatIntBalance(item.GTEarning)} FLKZ`;
          else if (Number(item.RTEarning) > 0) reward = `${formatIntBalance(item.RTEarning)} EP`;
          else if (Number(item.GTSpending) > 0)
            reward = `${formatIntBalance(item.GTSpending)} FLKZ`;
          else if (Number(item.RTSpending) > 0) reward = `${formatIntBalance(item.RTSpending)} EP`;
          else if (
            item.subType === "ADMIN_REQUEST_PAYMENT_HP" ||
            item.subType === "ADMIN_REQUEST_DEDUCT_HP" ||
            item.subType === "ADMIN_REQUEST_PAYMENT_STAMINA" ||
            item.subType === "ADMIN_REQUEST_DEDUCT_STAMINA"
          )
            reward = `${item.asset}%`;
          else if (item.subType === "ADMIN_REQUEST_PAYMENT_CHARACTER")
            reward = `Character #${item.asset}`;
          else if (item.subType === "ADMIN_REQUEST_DEDUCT_CHARACTER") {
            reward = "Character ";
            const listDeduct: string[] = JSON.parse(item.asset);
            listDeduct.map((item, index) => {
              reward = reward + " #" + item;
              if (index !== listDeduct.length - 1) reward += ", ";
            });
          } else if (item.subType === "ADMIN_REQUEST_PAYMENT_EQUIPMENT")
            reward = `Equipment #${item.asset}`;
          else if (item.subType === "ADMIN_REQUEST_DEDUCT_EQUIPMENT") {
            reward = "Equipment ";
            const listDeduct: string[] = JSON.parse(item.asset);
            listDeduct.map((item, index) => {
              reward = reward + " #" + item;
              if (index !== listDeduct.length - 1) reward += ", ";
            });
          } else if (item.subType === "ADMIN_REQUEST_PAYMENT_BADGE")
            reward = `Badge #${item.asset}`;
          else if (item.subType === "ADMIN_REQUEST_DEDUCT_BADGE") {
            reward = "Badge ";
            const listDeduct: string[] = JSON.parse(item.asset);
            listDeduct.map((item, index) => {
              reward = reward + " #" + item;
              if (index !== listDeduct.length - 1) reward += ", ";
            });
          } else reward = "";

          if (item.describe) {
            readingTime = item.describe.readingTime;
          } else readingTime = 0;

          return {
            ...item,
            reward,
            readingTime,
            type: convertClassification(item.subType, item.type, item.admin?.username),
          };
        });
        state.tokenList = {
          ...action.payload,
          total: action.payload.totalRow,
          data: tokenList,
        };
      }
    );
    builder
      .addCase(swapRequestAsyncActions.fetchSwapRequestList.fulfilled, (state, action) => {
        const data = action.payload.data;
        const tokenSwapList = data.map((item) => {
          const swapFee = Number(item.fromAmount) * Number(item.swapRate / 100);
          return { ...item, swapFee };
        });
        state.tokenSwap = { ...action.payload, data: tokenSwapList };
      })
      .addCase(swapRequestAsyncActions.fetchSwapRequestList.rejected, (state) => {
        state.tokenSwap = initialStateUsers.tokenSwap;
      });
    builder
      .addCase(getWalletTransactionHistory.fulfilled, (state, action) => {
        state.walletTransactionHistory = {
          ...action.payload,
          total: action.payload.totalRow,
        };
      })
      .addCase(getWalletTransactionHistory.rejected, (state) => {
        state.walletTransactionHistory = initialStateUsers.walletTransactionHistory;
      });
    builder
      .addCase(getQAByUserId.fulfilled, (state, action) => {
        const data = action.payload.data;
        const supportTickets = (data as any).supportTickets || [];
        const list = supportTickets.map((item: any) => {
          return {
            id: item.id,
            createdAt: item.createdAt,
            title: item.subject || "",
            fileUpload: item.attachments ? item.attachments : "",
            status: item.status,
            handler: item.assignedAdmin?.username || null,
            responseDate: item.responseCheckTime || null,
            confirmDate: item.closedAt || null,
          };
        });
        state.inquiryHistory = {
          page: action.payload.page,
          size: action.payload.size,
          total: action.payload.totalRow,
          totalPage: action.payload.totalPage,
          data: list,
        };
      })
      .addCase(getQAByUserId.rejected, (state) => {
        state.inquiryHistory = initialStateUsers.inquiryHistory;
      });
    builder.addCase(getListResponseQA.fulfilled, (state, action) => {
      state.listResponseQA = {
        ...action.payload,
        total: action.payload.totalRow,
      };
    });
    builder.addCase(getStaminaHpHistory.fulfilled, (state, action) => {
      state.listStaminaHpHistory = action.payload.data;
      state.staminaHpHistoryFilters.total = action.payload.total;
    });
    builder.addCase(getNFTHistory.fulfilled, (state, action) => {
      const data = action.payload.data;
      state.nftHistoryFilter.total = action.payload.total;
      state.nftHistoryFilter.totalPage = action.payload.totalPage;
      state.nftHistoryFilter.page = action.payload.page;
      state.nftHistoryFilter.size = action.payload.size;
      state.nftHistoryFilter.totalNftTypesByUser = action.payload.totalNftTypesByUser;
      const listNft = data.map((item) => {
        let type = "";
        let memory = "";
        let focus = "";
        let endurance = "";
        let luck = "";
        let bonus = "";
        if (item.character) {
          type = `${LIST_CLASS[Number(item.character.rarity)]}(${item.character.level})`;
          memory = String(item.character.memory);
          focus = String(item.character.focus);
          endurance = String(item.character.endurance);
          luck = String(item.character.luck);
        } else if (item.equipment) {
          switch (item.equipment.itemType) {
            case "0":
              type = `Hat(${item.equipment.level})`;
              memory = `+${item.equipment.bonus}`;
              break;
            case "1":
              type = `Glass(${item.equipment.level})`;
              focus = `+${item.equipment.bonus}`;
              break;
            case "2":
              type = `Medicine(${item.equipment.level})`;
              endurance = `+${item.equipment.bonus}`;
              break;
            case "3":
              type = `Ring(${item.equipment.level})`;
              luck = `+${item.equipment.bonus}`;
              break;
            default:
              break;
          }
        } else if (item.badge) {
          bonus = `${item.badge.benefitAmount}%`;
          switch (item.badge.benefitType) {
            case "daily_earning":
              type = "Daily earning";
              break;
            case "r2e_episode":
              type = "Episodes limit";
              break;
            default:
              break;
          }
        } else {
          type = "";
          memory = "";
          focus = "";
          endurance = "";
          luck = "";
          bonus = "";
        }

        return {
          latestPossessionAt: item.latestPossessionAt,
          typeOfNft: item.type,
          thumbnailUrl: item.thumbnailUrl,
          nftId: `#${item.id}`,
          type,
          memory,
          focus,
          endurance,
          luck,
          bonus,
          email: item.user?.email,
          userId: String(item.userId),
          social: item.user?.social,
          user: item.user,
        };
      });
      // state.nftHistory = listNft;
    });
    builder.addCase(getMemberList.fulfilled, (state, action) => {
      state.memberList = action.payload.data;
      state.memberListFilter.total = action.payload.total;
      state.memberListFilter.totalPage = action.payload.totalPages;
    });
  },
});

export const userActions = userSlice.actions;
export const userAsyncActions = {
  getTopPlayers,
  getStatistic,
  getBasicInfoMemberDetail,
  getNFTTransactionHistory,
  getWalletTransactionHistory,
  getQAByUserId,
  getListResponseQA,
  getStaminaHpHistory,
  getNFTHistory,
  getMemberList,
  updateSafeMode,
};

export default userSlice.reducer;
