import { CaseReducer, createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import { TError } from "../../classes/API";
import { DEFAULT_PAGE_LIMIT } from "../../constants/constant";
import { formatIntBalance } from "../../utils/format";
import { TUser } from "../auth/authSlice";
import claimAPI, { TRequestOption, TRequestOptionWebtoonAuthor } from "./claimAPI";
import { IFromOrToUser } from "../user/userAPI";
import { WITHDRAW_STATUS } from "../activityTracking/userTrackingSlice";
import { AuthorInfo } from "../content/author/authorType";

export const TAB_KEY = {
  PENDING: "0",
  HISTORY: "1",
};

export const CLAIM_TABS = ["0", "1"];

export type TClaimHeaderTabs = (typeof CLAIM_TABS)[number];
export type TKeyFilter = "limit" | "page" | "email" | "status";

export type TClaimData = {
  amount: string;
  createdAt: Date;
  firstLandMark: string | null;
  firstRate: string | null;
  id: number;
  secondLandMark: string | null;
  secondRate: string | null;
  status: WITHDRAW_STATUS;
  thirdLandMark: string | null;
  thirdRate: string | null;
  tokenType: "0";
  updatedAt: Date;
  user: TUser;
  nfts?: {
    id: number;
    type: string;
  }[];
  webtoonAuthorsId?: number;
  withdrawDate?: Date;
  approvedDate?: Date;
};

export type TAsset = {
  amount: string;
  tokenType: string;
  nfts: {
    type: string;
    value: string;
  };
};

export type TClaimRequestData = {
  userId: number;
  user: IFromOrToUser;
  chainId: string | number;
  email: string;
  asset: TAsset;
  id: number;
  time: Date;
  status: WITHDRAW_STATUS;
  approvedDate?: Date;
  withdrawDate?: Date;
  webtoonAuthor?: AuthorInfo;
  setIsRefeshData?: Function;
};

interface TFilters extends TRequestOption {
  total?: number;
}

type TClaimState = {
  requestsList: TClaimRequestData[];
  requestsWebtoonAuthorList: TClaimRequestData[];
  statisticByAuthor: {
    earnedGT: string;
    earningsGT: string;
    pendingGT: string;
  };
  historyList: TClaimRequestData[];
  headerTab: TClaimHeaderTabs | null;
  filters: TFilters;
  filtersWebtoonAuthor: TRequestOptionWebtoonAuthor;
  countWithdrawPending: number;
  countWithdrawByAuthorPending: number;
};

const TOKEN_TYPE = {
  "0": "EP",
  "1": "FLKZ",
};

type TNftType = "character" | "equipment" | "badge";
const NFT_TYPE = {
  character: "Character",
  equipment: "Equipment",
  badge: "Badge",
};

const initialState: TClaimState = {
  requestsList: [],
  requestsWebtoonAuthorList: [],
  statisticByAuthor: {
    earnedGT: "0",
    earningsGT: "0",
    pendingGT: "0",
  },
  historyList: [],
  headerTab: null,
  filters: {
    email: "",
    page: 1,
    limit: DEFAULT_PAGE_LIMIT,
  },
  filtersWebtoonAuthor: {
    webtoonAuthorId: 0,
    page: 1,
    limit: DEFAULT_PAGE_LIMIT,
  },
  countWithdrawPending: 0,
  countWithdrawByAuthorPending: 0,
};

const fetchClaimRequestList = createAsyncThunk(
  "claim/withdraw",
  async (options: TRequestOption, { rejectWithValue }) => {
    const res = await claimAPI
      .getClaimRequestList({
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

const fetchClaimRequestWebtoonAuthorList = createAsyncThunk(
  "claim/withdraw-webtoon-author",
  async (options: TRequestOptionWebtoonAuthor, { rejectWithValue }) => {
    const res = await claimAPI
      .getClaimRequestWebtoonAuthorList({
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

const countClaimRequest = createAsyncThunk(
  "count/ClaimRequest",
  async (options: unknown, { rejectWithValue }) => {
    const res = await claimAPI
      .countClaimRequest({})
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
  TClaimState,
  PayloadAction<{ tab: TClaimHeaderTabs | null }>
> = (state, action) => {
  state.headerTab = action.payload.tab;
  state.filters = {
    email: "",
    page: 1,
    limit: DEFAULT_PAGE_LIMIT,
  };
};

const _handleChangeFilter: CaseReducer<TClaimState, PayloadAction<TRequestOption>> = (
  state,
  action
) => {
  state.filters.email = action.payload.email;
  state.filters.page = action.payload.page;
  state.filters.limit = action.payload.limit;
  state.filters.status = action.payload.status;
};

const _handleChangeFilterWebtoonAuthor: CaseReducer<
  TClaimState,
  PayloadAction<TRequestOptionWebtoonAuthor>
> = (state, action) => {
  state.filtersWebtoonAuthor.page = action.payload.page;
  state.filtersWebtoonAuthor.limit = action.payload.limit;
  state.filtersWebtoonAuthor.webtoonAuthorId = action.payload.webtoonAuthorId;
};

const claimSlice = createSlice({
  name: "claimSlice",
  initialState,
  reducers: {
    changeHeaderTab: _changeTabHeader,
    handleChangeFilter: _handleChangeFilter,
    handleChangeFilterWebtoonAuthor: _handleChangeFilterWebtoonAuthor,
  },
  extraReducers: (builder) => {
    builder.addCase(fetchClaimRequestList.fulfilled, (state, action) => {
      const list = action.payload.data.map((item) => {
        return {
          ...item,
          asset: {
            amount: formatIntBalance(item.amount, 18),
            tokenType: TOKEN_TYPE[item.tokenType],
            nfts: {
              type: item.nfts ? NFT_TYPE[item.nfts[0].type as TNftType] : "",
              value: item.nfts
                ?.map((nft) => nft.id)
                .toString()
                .replaceAll(",", ", "),
            },
          },
          // email: item.user?.email || item.user.social?.socialId,
          id: item.id,
          time: state.headerTab === TAB_KEY.PENDING ? item.createdAt : item.updatedAt,
          status: item.status,
          userId: item.user.id,
        };
      });
      if (state.headerTab === "0") {
        state.requestsList = list as unknown as TClaimRequestData[];
      } else {
        state.historyList = list as unknown as TClaimRequestData[];
      }
      state.filters.total = action.payload.totalRow;
    });
    builder.addCase(fetchClaimRequestWebtoonAuthorList.fulfilled, (state, action) => {
      const list = action.payload.data.map((item) => {
        return {
          ...item,
          asset: {
            amount: formatIntBalance(item.amount, 4),
            tokenType: TOKEN_TYPE[item.tokenType],
          },
          id: item.id,
          time: item.createdAt,
          status: item.status,
        };
      });
      state.statisticByAuthor = {
        earnedGT: action.payload.earnedGT || "0",
        earningsGT: action.payload.earningsGT || "0",
        pendingGT: action.payload.pendingGT || "0",
      };
      state.requestsWebtoonAuthorList = list as unknown as TClaimRequestData[];
      state.filters.total = action.payload.totalRow;
    });
    builder
      .addCase(countClaimRequest.fulfilled, (state, action) => {
        state.countWithdrawPending = action.payload.countWithdrawPending;
        state.countWithdrawByAuthorPending = action.payload.countWithdrawByAuthorPending;
      })
      .addCase(countClaimRequest.rejected, (state) => {
        state.countWithdrawPending = initialState.countWithdrawPending;
        state.countWithdrawByAuthorPending = initialState.countWithdrawByAuthorPending;
      });
  },
});

export const claimRequestsActions = claimSlice.actions;
export const claimRequestsAsyncActions = {
  fetchClaimRequestList,
  fetchClaimRequestWebtoonAuthorList,
  countClaimRequest,
};

export default claimSlice.reducer;
