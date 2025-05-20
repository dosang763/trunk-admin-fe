import { CaseReducer, createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import { TError } from "../../classes/API";
import { DEFAULT_PAGE_LIMIT } from "../../constants/constant";
import detailBasicInfoAPI, { THistoryRequest } from "./detailBasicInfoAPI";

export interface ILoginHistoryList {
  ip: string;
  device: string;
  createdAt: string;
}

export interface IWalletHistoryList {
  walletType: string;
  address: string;
  createdAt: string;
}

export interface IUserPartnerHistoryList {
  createdAt: string;
  userToomicsId: number;
}

export interface IFilterHistory {
  total: number;
  page: number;
  take: number;
}

type TDetailBasicInfoState = {
  loginHistoryList: ILoginHistoryList[];
  walletHistoryList: IWalletHistoryList[];
  userPartnerHistoryList: IUserPartnerHistoryList[];
  loginHistoryFilter: IFilterHistory;
  walletHistoryFilter: IFilterHistory;
  userPartnerHistoryFilter: IFilterHistory;
};

const initialState: TDetailBasicInfoState = {
  loginHistoryList: [],
  walletHistoryList: [],
  userPartnerHistoryList: [],
  loginHistoryFilter: {
    total: 0,
    page: 1,
    take: DEFAULT_PAGE_LIMIT,
  },
  walletHistoryFilter: {
    total: 0,
    page: 1,
    take: DEFAULT_PAGE_LIMIT,
  },
  userPartnerHistoryFilter: {
    total: 0,
    page: 1,
    take: DEFAULT_PAGE_LIMIT,
  },
};

const fetchLoginHistoryList = createAsyncThunk(
  "fetch/LoginHistoryList",
  async (options: THistoryRequest, { rejectWithValue }) => {
    const res = await detailBasicInfoAPI
      .getLoginHistoryByUserId({ ...options })
      .then((res) => res.data)
      .catch((err) => {
        const error: TError = {
          status: err.response?.status,
        };
        return rejectWithValue({ error });
      });
    return res;
  },
);

const fetchWalletHistoryList = createAsyncThunk(
  "fetch/WalletHistoryList",
  async (options: THistoryRequest, { rejectWithValue }) => {
    const res = await detailBasicInfoAPI
      .getWalletHistoryByUserId({ ...options })
      .then((res) => res.data)
      .catch((err) => {
        const error: TError = {
          status: err.response?.status,
        };
        return rejectWithValue({ error });
      });
    return res;
  },
);

const fetchUserPartnerHistoryList = createAsyncThunk(
  "fetch/UserPartnerHistoryList",
  async (options: THistoryRequest, { rejectWithValue }) => {
    const res = await detailBasicInfoAPI
      .getUserPartnerHistory({ ...options })
      .then((res) => res.data)
      .catch((err) => {
        const error: TError = {
          status: err.response?.status,
        };
        return rejectWithValue({ error });
      });
    return res;
  },
);

const _setFilterLoginHistory: CaseReducer<TDetailBasicInfoState, PayloadAction<IFilterHistory>> = (
  state,
  action,
) => {
  state.loginHistoryList = initialState.loginHistoryList;
  state.loginHistoryFilter = action.payload;
};

const _setFilterWalletHistory: CaseReducer<TDetailBasicInfoState, PayloadAction<IFilterHistory>> = (
  state,
  action,
) => {
  state.walletHistoryList = initialState.walletHistoryList;
  state.walletHistoryFilter = action.payload;
};

const _setFilterUserPartnerHistory: CaseReducer<
  TDetailBasicInfoState,
  PayloadAction<IFilterHistory>
> = (state, action) => {
  state.userPartnerHistoryList = initialState.userPartnerHistoryList;
  state.userPartnerHistoryFilter = action.payload;
};

const _resetFilterLoginHistory: CaseReducer<TDetailBasicInfoState> = (state) => {
  state.loginHistoryList = initialState.loginHistoryList;
  state.loginHistoryFilter = initialState.loginHistoryFilter;
};

const _resetFilterWalletHistory: CaseReducer<TDetailBasicInfoState> = (state) => {
  state.walletHistoryList = initialState.walletHistoryList;
  state.walletHistoryFilter = initialState.walletHistoryFilter;
};

const _resetFilterUserPartnerHistory: CaseReducer<TDetailBasicInfoState> = (state) => {
  state.userPartnerHistoryList = initialState.userPartnerHistoryList;
  state.userPartnerHistoryFilter = initialState.userPartnerHistoryFilter;
};

const detailBasicInfoSlice = createSlice({
  name: "detailBasicInfo",
  initialState,
  reducers: {
    setFilterLoginHistory: _setFilterLoginHistory,
    setFilterWalletHistory: _setFilterWalletHistory,
    setFilterUserPartnerHistory: _setFilterUserPartnerHistory,
    resetFilterLoginHistory: _resetFilterLoginHistory,
    resetFilterWalletHistory: _resetFilterWalletHistory,
    resetFilterUserPartnerHistory: _resetFilterUserPartnerHistory,
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchLoginHistoryList.fulfilled, (state, action) => {
        state.loginHistoryFilter.total = action.payload.totalRow;
        state.loginHistoryList = action.payload.data;
      })
      .addCase(fetchLoginHistoryList.rejected, (state) => {
        state.loginHistoryList = initialState.loginHistoryList;
      });
    builder
      .addCase(fetchWalletHistoryList.fulfilled, (state, action) => {
        state.walletHistoryFilter.total = action.payload.totalRow;
        state.walletHistoryList = action.payload.data;
      })
      .addCase(fetchWalletHistoryList.rejected, (state) => {
        state.walletHistoryList = initialState.walletHistoryList;
      });
    builder
      .addCase(fetchUserPartnerHistoryList.fulfilled, (state, action) => {
        state.userPartnerHistoryFilter.total = action.payload.totalRow;
        state.userPartnerHistoryList = action.payload.usersToomicsHistories;
      })
      .addCase(fetchUserPartnerHistoryList.rejected, (state) => {
        state.userPartnerHistoryList = initialState.userPartnerHistoryList;
      });
  },
});

export const detailBasicInfoActions = detailBasicInfoSlice.actions;
export const detailBasicInfoAsyncActions = {
  fetchLoginHistoryList,
  fetchWalletHistoryList,
  fetchUserPartnerHistoryList,
};

export default detailBasicInfoSlice.reducer;
