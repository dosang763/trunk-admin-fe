import { DEFAULT_PAGE_LIMIT } from "@/app/constants/constant";
import { CaseReducer, PayloadAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import moment from "moment";
import { TActionStage, TError } from "../../classes/API";
import vipMembershipAPI, { TConfirmVipMembershipParams } from "./vipMembershipApi";

export type TVipMembershipOptions = {
  userId: number;
  reason: string;
  adminNote: string;
  startDate?: string;
  endDate?: string;
};

export type TVipMembershipInfo = {
  id: number;
  userId: number;
  reason: string;
  adminNote: string;
  startDate: string;
  endDate: string;
};

type TFiltersVipMembershipInfo = {
  total: number;
  page: number;
  size: number;
  totalPage: number;
};

type TVipMembershipState = {
  params: TVipMembershipOptions;
  originParams: TVipMembershipOptions;
  vipMembershipInfo: TVipMembershipInfo[];
  filters: TFiltersVipMembershipInfo;
  bSuccess?: TActionStage;
  bGetInfo?: boolean;
  loading: boolean;
};

const initialState: TVipMembershipState = {
  params: {
    userId: 0,
    reason: "",
    adminNote: "",
    startDate: moment().format("YYYY-MM-DD"),
    endDate: moment().add(1, "month").format("YYYY-MM-DD"),
  },
  originParams: {
    userId: 0,
    reason: "",
    adminNote: "",
    startDate: moment().format("YYYY-MM-DD"),
    endDate: moment().add(1, "month").format("YYYY-MM-DD"),
  },
  vipMembershipInfo: [],
  filters: {
    total: 0,
    page: 1,
    size: DEFAULT_PAGE_LIMIT,
    totalPage: 0,
  },
  loading: false,
};

const confirmVipMembership = createAsyncThunk(
  "confirmVipMembership",
  async (options: TConfirmVipMembershipParams, { rejectWithValue }) => {
    const res = await vipMembershipAPI
      .confirmVipMembership(options)
      .then((res) => {
        return res;
      })
      .catch((err) => {
        const error: TError = {
          status: err.response?.status,
          message: err.response.data.message,
        };
        return rejectWithValue({ error });
      });

    console.log("------------", res);
    return res;
  }
);
const _setVipMembershipParams: CaseReducer<
  TVipMembershipState,
  PayloadAction<TVipMembershipOptions>
> = (state, action) => {
  state.params = action.payload;
};

const _resetVipMembershipParams: CaseReducer<TVipMembershipState> = (state) => {
  state.params = initialState.params;
};

const _handleSetLoading: CaseReducer<TVipMembershipState, PayloadAction<boolean>> = (
  state,
  action
) => {
  state.loading = action.payload;
};

const vipMembershipSlice = createSlice({
  name: "vipMembershipSlice",
  initialState,
  reducers: {
    setVipMembershipParams: _setVipMembershipParams,
    resetVipMembershipParams: _resetVipMembershipParams,
    handleSetLoading: _handleSetLoading,
  },
  extraReducers: (builder) => {
    builder.addCase(confirmVipMembership.fulfilled, (state) => {
      state.loading = false;
    });
    builder.addCase(confirmVipMembership.rejected, (state) => {
      state.loading = false;
    });
  },
});

export const vipMembershipActions = vipMembershipSlice.actions;
export const vipMembershipAsyncActions = {
  confirmVipMembership,
};

export default vipMembershipSlice.reducer;
