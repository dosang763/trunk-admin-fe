import { CaseReducer, createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import { TError } from "../../classes/API";
import { DEFAULT_PAGE_LIMIT } from "../../constants/constant";
import swapRequestAPI, { TSwapRequestOptions } from "./swapAPI";
import { IFromOrToUser } from "../user/userAPI";

export type TSwapCoin = "0" | "1";

export type TFromField = {
  fromCoin: TSwapCoin;
  fromAmount: string;
};

export type TToField = {
  toCoin: TSwapCoin;
  toAmount: string;
};

export type TSwapRequestData = {
  userId: number;
  user: IFromOrToUser;
  time: Date;
  email: string;
  from: TFromField;
  to: TToField;
};

export interface TFiltersTransSwap extends TSwapRequestOptions {
  total: number;
  totalPage: number;
}

type TSwapRequestState = {
  historyList: TSwapRequestData[];
  filters: TFiltersTransSwap;
};

const initialState: TSwapRequestState = {
  historyList: [],
  filters: {
    total: 0,
    totalPage: 1,
    page: 1,
    limit: DEFAULT_PAGE_LIMIT,
    email: "",
    filter: "all",
    searchBy: "id",
    fromTime: "",
    toTime: "",
  },
};

const fetchSwapRequestList = createAsyncThunk(
  "fetch/SwapRequestLists",
  async (options: TSwapRequestOptions, { rejectWithValue }) => {
    const res = await swapRequestAPI
      .fetchSwapRequestLists({
        ...options,
      })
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

const _setFilter: CaseReducer<TSwapRequestState, PayloadAction<TFiltersTransSwap>> = (
  state,
  action
) => {
  state.filters = action.payload;
};

const _resetState: CaseReducer<TSwapRequestState> = (state) => {
  state.historyList = initialState.historyList;
  state.filters = initialState.filters;
};

const swapSlice = createSlice({
  name: "swapRequestSlice",
  initialState,
  reducers: {
    setFilter: _setFilter,
    resetState: _resetState,
  },
  extraReducers: (builder) => {
    builder.addCase(fetchSwapRequestList.fulfilled, (state, action) => {
      state.filters.total = action.payload.total;
      state.filters.totalPage = action.payload.totalPage;
      state.filters.page = action.payload.page;
      state.filters.limit = action.payload.size;
      const list = action.payload.data.map((item) => {
        return {
          ...item,
          time: item.createdAt,
          user: item.user,
          from: {
            fromCoin: item.fromCoin,
            fromAmount: item.fromAmount,
          },
          to: {
            toCoin: item.toCoin,
            toAmount: item.toAmount,
          },
        };
      });
      state.historyList = list as unknown as TSwapRequestData[];
    });
  },
});

export const swapRequestActions = swapSlice.actions;
export const swapRequestAsyncActions = {
  fetchSwapRequestList,
};

export default swapSlice.reducer;
