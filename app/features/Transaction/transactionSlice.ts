import { PLATFORM, PRODUCT_TYPE, PURCHASE_TYPE } from "@/app/utils/enum";
import { CaseReducer, createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import { AxiosError } from "axios";

export interface IPaymentHistoryFilterParams {
  // platform: PlatformType;
  // date_type: DateLoginType;
  fromDate: string;
  toDate: string;
  purchaseType: PURCHASE_TYPE | "All";
  productType: PRODUCT_TYPE | "All";
  platform: PLATFORM | "All";
  paymentType: "all" | "payment" | "deduction";
  language: string;
  search: string;
  page: number;
  size: number;
  total: number;
  totalPage: number;
  // sortBy: TUserSortBy;
  // direction: "ASC" | "DESC";
  searchBy: "id";
}

export type TTransactionState = {
  // subscriptionList: ISubscriptionManagementState[];
  // subscriptionAddNew: ISubscriptionAddNewData[];
  paymentHistoryFilter: IPaymentHistoryFilterParams;
  loading: boolean;
};

const initialState: TTransactionState = {
  // subscriptionList: [],
  // subscriptionAddNew: [],
  paymentHistoryFilter: {
    fromDate: "",
    toDate: "",
    purchaseType: "All",
    productType: "All",
    platform: "All",
    paymentType: "all",
    language: "",
    search: "",
    searchBy: "id",
    page: 1,
    size: 10,
    total: 0,
    totalPage: 0,
  },
  loading: false,
};

const getSubscriptionList = createAsyncThunk(
  "content/getSubscriptionList",
  async (_, { rejectWithValue }) => {
    try {
      // const response = await subscriptionAPI.fetchSubscription({});
      // return response.data.data;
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
  initialState,
  reducers: {
    resetState: () => initialState,
    setPaymentHistoryFilter: _setPaymentHistoryFilter,
  },
  extraReducers: (builder) => {
    // builder
    //   .addCase(createSubscription.fulfilled, () => {})
    //   .addCase(createSubscription.pending, () => {})
    //   .addCase(createSubscription.rejected, () => {});
  },
});

export const transactionActions = transactionSlice.actions;
export const transactionAsyncActions = {
  getSubscriptionList,
};

export default transactionSlice.reducer;
