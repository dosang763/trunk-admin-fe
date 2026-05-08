import { CaseReducer, createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import moment from "moment";
import { TError } from "../../classes/API";
import { DEFAULT_PAGE_LIMIT } from "../../constants/constant";
import scheduleAPI, { TParamsSchedule } from "../configuration/scheduleAPI";
import { TSchedule } from "../configuration/swapSlice";

export interface TAdminActivityFilters extends TParamsSchedule {
  from: string;
  to: string;
}

export type TTypeAdminActivity = "swap";

type TAdminActivityTracingState = {
  swapList: TSchedule[];
  headerTab: TTypeAdminActivity;
  filters: TAdminActivityFilters;
  total: number;
  totalPage: number;
};

const initialState: TAdminActivityTracingState = {
  swapList: [],
  headerTab: "swap",
  total: 1,
  totalPage: 1,
  filters: {
    page: 1,
    limit: DEFAULT_PAGE_LIMIT,
    from: moment().format("YYYY-MM-DD"),
    to: moment().format("YYYY-MM-DD"),
  },
};

const fetchAdminActivityTrackingList = createAsyncThunk(
  "admin/activity-tracking",
  async (options: TParamsSchedule, { rejectWithValue }) => {
    const res = await scheduleAPI
      .fetchScheduleUpdateLogs({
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

const _changeTabHeader: CaseReducer<
  TAdminActivityTracingState,
  PayloadAction<{ tab: TTypeAdminActivity }>
> = (state, action) => {
  state.headerTab = action.payload.tab;
  state.filters = {
    ...state.filters,
    page: 1,
    limit: DEFAULT_PAGE_LIMIT,
  };
};

const _handleChangeFilter: CaseReducer<
  TAdminActivityTracingState,
  PayloadAction<TParamsSchedule>
> = (state, action) => {
  state.filters = {
    ...state.filters,
    ...action.payload,
  };
};

const _resetState: CaseReducer<TAdminActivityTracingState> = (state) => {
  (state.filters = {
    ...initialState.filters,
  }),
    (state.swapList = []);
  state.headerTab = "swap";
};

const adminActivityTrackingSlice = createSlice({
  name: "adminActivityTrackingSlice",
  initialState,
  reducers: {
    changeHeaderTab: _changeTabHeader,
    handleChangeFilter: _handleChangeFilter,
    resetState: _resetState,
  },
  extraReducers: (builder) => {
    builder.addCase(fetchAdminActivityTrackingList.fulfilled, (state, action) => {
      switch (state.headerTab) {
        case "swap":
          state.swapList = action.payload.data;
          state.total = action.payload.total;
          state.totalPage = action.payload.totalPage;
          break;
      }
    });
  },
});

export const adminActivityTracingActions = adminActivityTrackingSlice.actions;
export const adminActivityAsyncActions = {
  fetchAdminActivityTrackingList,
};

export default adminActivityTrackingSlice.reducer;
