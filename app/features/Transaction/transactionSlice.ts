import {
  PAYMENT_STATUS,
  PaymentMethod,
  PLATFORM,
  PRODUCT_TYPE,
  PURCHASE_TYPE,
  SEARCH_BY,
  SearchDateType,
} from "@/app/utils/enum";
import { CaseReducer, createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import { AxiosError } from "axios";
import transactionAPI from "./transactionAPI";
import { IPaymentData, TPaymentHistoryListRequest } from "./types";

export interface IPaymentHistoryFilterParams {
  startDate: string;
  endDate: string;
  purchaseType: PURCHASE_TYPE | "all";
  productType: PRODUCT_TYPE | "all";
  platform: PLATFORM | "all";
  paymentType: PaymentMethod | "all";
  language: string;
  paymentStatus: "all" | PAYMENT_STATUS;
  page: number;
  limit: number;
  total: number;
  totalPage: number;
  search: string;
  searchBy: SEARCH_BY;
  email?: string;
  searchDateType?: SearchDateType;
}

export type TTransactionState = {
  paymentHistoryList: IPaymentData[];
  paymentHistoryFilter: IPaymentHistoryFilterParams;

  total: number;
  totalAmountKrw: number;
  loading: boolean;
  totalAmount?: number;
};

export const initialStateTransaction: TTransactionState = {
  paymentHistoryList: [],
  total: 0,
  totalAmountKrw: 0,
  paymentHistoryFilter: {
    startDate: "",
    endDate: "",
    purchaseType: "all",
    productType: "all",
    platform: "all",
    paymentType: "all",
    language: "all",
    paymentStatus: "all",
    search: "",
    searchBy: SEARCH_BY.ID,
    page: 1,
    limit: 10,
    total: 10,
    totalPage: 0,
    email: "",
    searchDateType: SearchDateType.PURCHASE_DATE,
  },
  loading: false,
  totalAmount: undefined,
};

const fetchPaymentHistory = createAsyncThunk(
  "content/fetchPaymentHistory",
  async (params: TPaymentHistoryListRequest, { rejectWithValue }) => {
    try {
      const response = await transactionAPI.fetchPaymentHistory(params);
      return response.data.data;
    } catch (err) {
      if (err instanceof AxiosError) {
        return rejectWithValue(err.response?.data);
      }
      return rejectWithValue(err);
    }
  }
);
const _setPaymentHistoryFilter: CaseReducer<
  TTransactionState,
  PayloadAction<IPaymentHistoryFilterParams>
> = (state, action) => {
  state.paymentHistoryFilter = action.payload;
};

const transactionSlice = createSlice({
  name: "transactionSlice",
  initialState: initialStateTransaction,
  reducers: {
    resetState: () => initialStateTransaction,
    setPaymentHistoryFilter: _setPaymentHistoryFilter,
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchPaymentHistory.fulfilled, (state, action) => {
        state.paymentHistoryFilter.totalPage = action.payload.totalPages;
        state.paymentHistoryFilter.total = action.payload.total;
        state.totalAmount = action.payload.totalAmount;
        state.paymentHistoryList = action.payload.payments;
        state.total = action.payload.total;
        state.totalAmountKrw = action.payload.totalAmountKrw;
      })
      .addCase(fetchPaymentHistory.pending, () => {})
      .addCase(fetchPaymentHistory.rejected, () => {});
  },
});

export const transactionActions = transactionSlice.actions;
export const transactionAsyncActions = {
  fetchPaymentHistory,
};

export default transactionSlice.reducer;
