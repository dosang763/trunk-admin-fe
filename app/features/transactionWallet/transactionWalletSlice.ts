import { CaseReducer, createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import { TError } from "../../classes/API";
import { DEFAULT_PAGE_LIMIT } from "../../constants/constant";
import transactionWalletAPI, { TTransactionWalletRequest } from "./transactionWalletAPI";

export interface IFiltersTransactionWallet {
  total: number;
  page: number;
  limit: number;
  fromTime: string;
  toTime: string;
  walletType: "all" | "Metamask Wallet" | "TOO3 Wallet";
  typeDateFilter?: "all" | "wallet_register_date" | "signup_date";
  searchBy: "user_id" | "wallet_address";
  search?: string;
}

export interface ITransactionWallet {
  id: number;
  walletType: string;
  address: string;
  userId: number;
  createdAt: string;
  updatedAt: string;
  user: {
    id: number;
    email: string;
    createdAt: string;
    social: {
      id: number;
      userId: number;
      socialId: string;
      socialName: string;
      type: string;
      createdAt: string;
      updatedAt: string;
    };
  };
}

type TTransactionWalletState = {
  transactionWalletList: ITransactionWallet[];
  filters: IFiltersTransactionWallet;
};

const initialState: TTransactionWalletState = {
  transactionWalletList: [],
  filters: {
    total: 0,
    page: 1,
    limit: DEFAULT_PAGE_LIMIT,
    fromTime: "",
    toTime: "",
    walletType: "all",
    typeDateFilter: "all",
    searchBy: "user_id",
    search: "",
  },
};

const fetchTransactionWalletList = createAsyncThunk(
  "fetch/TransactionWalletList",
  async (options: TTransactionWalletRequest, { rejectWithValue }) => {
    const res = await transactionWalletAPI
      .getTransactionWalletList({ ...options })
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

const _setFilter: CaseReducer<TTransactionWalletState, PayloadAction<IFiltersTransactionWallet>> = (
  state,
  action
) => {
  state.filters = action.payload;
};

const _resetState: CaseReducer<TTransactionWalletState> = (state) => {
  state.transactionWalletList = initialState.transactionWalletList;
  state.filters = initialState.filters;
};

const transactionWalletSlice = createSlice({
  name: "transactionWalletSlice",
  initialState,
  reducers: {
    setFilter: _setFilter,
    resetState: _resetState,
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTransactionWalletList.fulfilled, (state, action) => {
        state.filters.total = action.payload.total;
        // state.filters.totalPage = action.payload.totalPage;
        state.filters.page = action.payload.page;
        state.filters.limit = action.payload.size;
        state.transactionWalletList = action.payload.data;
      })
      .addCase(fetchTransactionWalletList.rejected, (state) => {
        state.transactionWalletList = initialState.transactionWalletList;
      });
  },
});

export const transactionWalletActions = transactionWalletSlice.actions;
export const transactionWalletAsyncActions = {
  fetchTransactionWalletList,
};

export default transactionWalletSlice.reducer;
