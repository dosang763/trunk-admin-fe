import { CaseReducer, createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import moment from "moment";
import { TError } from "../../classes/API";
import { DEFAULT_PAGE_LIMIT, TToken } from "../../constants/constant";
import userActivityTrackingApi, {
  TRequestOption,
  TSpendingAndEarningTotalAmount,
  TTypeActivity,
  TWalletTotalAmount,
} from "./userTrackingApi";
import { ISocial } from "../user/userSlice";

export const TAB_KEY = {
  PENDING: "0",
  HISTORY: "1",
};

export enum WITHDRAW_STATUS {
  CANCEL = "4",
  DONE = "3",
  REJECTED = "2",
  APPROVED = "1",
  PENDING = "0",
}

export enum TX_HISTORY_TYPE {
  DEPOSIT_NFT = "deposit_nft",
  DEPOSIT_TOKEN = "deposit_token",
  WITHDRAW_TOKEN = "withdraw_token",
  WITHDRAW_NFT = "withdraw_nft",
}

export type TKeyFilter = "limit" | "page" | "email" | "status";

export enum ACTIVITY_SUBTYPE {
  BUY_CHARACTER = "BUY_CHARACTER",
  SELL_CHARACTER = "SELL_CHARACTER",
  BUY_EQUIPMENT = "BUY_EQUIPMENT",
  SELL_EQUIPMENT = "SELL_EQUIPMENT",
  BUY_BADGE = "BUY_BADGE",
  CLAIM_BADGE = "CLAIM_BADGE",
  SELL_BADGE = "SELL_BADGE",
  UPGRADE_EQUIPMENT = "UPGRADE_EQUIPMENT",
  OPEN_GIFT_BOX = "OPEN_GIFT_BOX",
  MINT_NEW_CHARACTER = "MINT_NEW_CHARACTER",
  READ_TO_EARN = "READ_TO_EARN",
  READ_TO_EARN_WITH_EVENT = "READ_TO_EARN_WITH_EVENT",
  LEVEL_UP = "LEVEL_UP",
  REFILL_STAMINA = "REFILL_STAMINA",
  AUTO_REFILL_STAMINA = "AUTO_REFILL_STAMINA",
  REFILL_HP = "REFILL_HP",
  WITHDRAW_TOKEN = "WITHDRAW_TOKEN",
  ADMIN_REQUEST_PAYMENT_SGT = "ADMIN_REQUEST_PAYMENT_SGT",
  ADMIN_REQUEST_DEDUCT_SGT = "ADMIN_REQUEST_DEDUCT_SGT",
  ADMIN_REQUEST_PAYMENT_SRT = "ADMIN_REQUEST_PAYMENT_SRT",
  ADMIN_REQUEST_DEDUCT_SRT = "ADMIN_REQUEST_DEDUCT_SRT",
  ADMIN_REQUEST_PAYMENT_HP = "ADMIN_REQUEST_PAYMENT_HP",
  ADMIN_REQUEST_DEDUCT_HP = "ADMIN_REQUEST_DEDUCT_HP",
  ADMIN_REQUEST_PAYMENT_STAMINA = "ADMIN_REQUEST_PAYMENT_STAMINA",
  ADMIN_REQUEST_DEDUCT_STAMINA = "ADMIN_REQUEST_DEDUCT_STAMINA",
  ADMIN_REQUEST_PAYMENT_CHARACTER = "ADMIN_REQUEST_PAYMENT_CHARACTER",
  ADMIN_REQUEST_DEDUCT_CHARACTER = "ADMIN_REQUEST_DEDUCT_CHARACTER",
  ADMIN_REQUEST_PAYMENT_EQUIPMENT = "ADMIN_REQUEST_PAYMENT_EQUIPMENT",
  ADMIN_REQUEST_DEDUCT_EQUIPMENT = "ADMIN_REQUEST_DEDUCT_EQUIPMENT",
  ADMIN_REQUEST_PAYMENT_BADGE = "ADMIN_REQUEST_PAYMENT_BADGE",
  ADMIN_REQUEST_DEDUCT_BADGE = "ADMIN_REQUEST_DEDUCT_BADGE",
  REWARD_PAYMENT_BY_MISSION_FIRST_EARNING = "REWARD_PAYMENT_BY_MISSION_FIRST_EARNING",
  REWARD_PAYMENT_BY_MISSION_SIGNUP_FOR_TOOTHREE = "REWARD_PAYMENT_BY_MISSION_SIGNUP_FOR_TOOTHREE",
  REWARD_PAYMENT_BY_MISSION_SIGNUP_FOR_TOOMICS = "REWARD_PAYMENT_BY_MISSION_SIGNUP_FOR_TOOMICS",
  WEBTOON_BUY_EPISODE = "WEBTOON_BUY_EPISODE",
}

export type TUserActivityTrackingData = {
  GTEarning: string;
  GTSpending: string;
  RTEarning: string;
  RTSpending: string;
  asset: string;
  date: Date;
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
  id: number;
  subType: ACTIVITY_SUBTYPE;
  type: TTypeActivity;
  user: {
    id: number;
    email: string;
    social: ISocial;
  };
  activity: {
    note?: string;
  };
  note?: string;
  admin?: { username: string };
};

export type TUserWalletActivity = {
  amount: string;
  chain_id: number;
  collection_address: string | null;
  deleted_at: null | Date;
  email: string;
  nfts: string | null;
  requester: null | string;
  social_id: string;
  social_type: string;
  status: "0" | "1" | "2" | "3";
  token_address: string | null;
  token_id: string | null;
  token_type: TToken;
  tx: string | null;
  type: null;
  updated_at: Date;
  created_at: Date;
  user_id: number;
};

export type TTotalAmount = {
  wallet: TWalletTotalAmount;
  spendingAndEarning: TSpendingAndEarningTotalAmount;
};

export type TAsset = {
  amount: string;
  tokenType: string;
  nfts: {
    type: string;
    value: string;
  };
};

export interface TUserActivityFilters extends TRequestOption {
  from?: string;
  to?: string;
  total?: number;
  limit?: number;
}

type TUserActivityTracingState = {
  earningList: TUserActivityTrackingData[];
  spendingList: TUserActivityTrackingData[];
  walletList: TUserWalletActivity[];
  headerTab: TTypeActivity;
  totalAmount: TTotalAmount;
  filters: TUserActivityFilters;
};

const initialState: TUserActivityTracingState = {
  earningList: [],
  spendingList: [],
  walletList: [],
  headerTab: "earning",
  totalAmount: {
    wallet: {
      totalNfts: 0,
      totalAmountSGT: 0,
    },
    spendingAndEarning: {
      RTEarning: 0,
      GTEarning: 0,
      RTSpending: 0,
      GTSpending: 0,
    },
  },
  filters: {
    email: "",
    page: 1,
    limit: DEFAULT_PAGE_LIMIT,
    from: moment().format("YYYY-MM-DD"),
    to: moment().format("YYYY-MM-DD"),
    type: "earning",
  },
};

const fetchUserActivityTrackingList = createAsyncThunk(
  "user/activity-tracking",
  async (options: TRequestOption, { rejectWithValue }) => {
    const res = await userActivityTrackingApi
      .getUserActivityTracking({
        ...options,
      })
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

const fetchUserActivityTrackingTotalAmount = createAsyncThunk(
  "user/total-amount-by-user",
  async (options: number, { rejectWithValue }) => {
    const res = await userActivityTrackingApi
      .getUserActivityTrackingTotalAmount(options)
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

const _changeTabHeader: CaseReducer<
  TUserActivityTracingState,
  PayloadAction<{ tab: TTypeActivity }>
> = (state, action) => {
  state.headerTab = action.payload.tab;
  state.filters = {
    ...state.filters,
    page: 1,
    limit: DEFAULT_PAGE_LIMIT,
  };
};

const _handleChangeFilter: CaseReducer<TUserActivityTracingState, PayloadAction<TRequestOption>> = (
  state,
  action
) => {
  state.filters = {
    ...state.filters,
    ...action.payload,
  };
};

const _resetState: CaseReducer<TUserActivityTracingState> = (state) => {
  (state.filters = {
    ...initialState.filters,
  }),
    (state.earningList = []);
  state.spendingList = [];
  state.walletList = [];
  state.headerTab = "earning";
};

const userActivityTrackingSlice = createSlice({
  name: "userActivityTrackingSlice",
  initialState,
  reducers: {
    changeHeaderTab: _changeTabHeader,
    handleChangeFilter: _handleChangeFilter,
    resetState: _resetState,
  },
  extraReducers: (builder) => {
    builder.addCase(fetchUserActivityTrackingList.fulfilled, (state, action) => {
      const list = action.payload.data.map(
        (item: TUserActivityTrackingData | TUserWalletActivity) => {
          return { ...item };
        }
      );

      switch (state.headerTab) {
        case "earning":
          state.earningList = [...list] as TUserActivityTrackingData[];
          break;
        case "spending":
          state.spendingList = [...list] as TUserActivityTrackingData[];
          break;
        case "wallet":
          state.walletList = [...list] as TUserWalletActivity[];
          break;

        default:
          break;
      }

      state.filters.total = action.payload.totalRow;
    });
    builder.addCase(fetchUserActivityTrackingTotalAmount.fulfilled, (state, action) => {
      state.totalAmount = action.payload;
    });
  },
});

export const userActivityTracingActions = userActivityTrackingSlice.actions;
export const userActivityAsyncActions = {
  fetchUserActivityTrackingList,
  fetchUserActivityTrackingTotalAmount,
};

export default userActivityTrackingSlice.reducer;
