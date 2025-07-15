import { CONTENT_STATS_TAB } from "@/app/utils/enum";
import { CaseReducer, createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import { AxiosError } from "axios";
import dayjs from "dayjs";
import { IUsageStats, IUsageStatsDataRequest } from "./types";
import statisticsAPI from "./statisticsAPI";
import { DATEPICKER_FROM, DATEPICKER_TO } from "@/app/constants/constant";

export interface IUsageStatsFilter {
  [DATEPICKER_FROM]: string;
  [DATEPICKER_TO]: string;
  language: number;
}
export interface IRankingStatsFilter {
  fromDate: string;
  toDate: string;
  language: number;
  type: string;
  series: string;
  genre: string;
  exclusivity: string;
  searchBy: string;
  search: string;
}
export type TRankingStatsState = {
  usageStatList: IUsageStats[];
  // subscriptionAddNew: ISubscriptionAddNewData[];
  usageStatsFilter: IUsageStatsFilter;
  rankingStatsFilter: IRankingStatsFilter;
  tab: CONTENT_STATS_TAB;
  loading: boolean;
};

const initialState: TRankingStatsState = {
  usageStatList: [],
  // subscriptionAddNew: [],
  usageStatsFilter: {
    [DATEPICKER_FROM]: dayjs().startOf("month").format("YYYY-MM-DD"),
    [DATEPICKER_TO]: dayjs().format("YYYY-MM-DD"),
    language: -1,
  },
  rankingStatsFilter: {
    fromDate: dayjs().startOf("month").format("YYYY-MM-DD"),
    toDate: dayjs().format("YYYY-MM-DD"),
    language: -1,
    type: "All",
    series: "All",
    genre: "All",
    exclusivity: "All",
    searchBy: "All",
    search: "",
  },
  tab: CONTENT_STATS_TAB.CONTENT_USAGE_STATS,
  loading: false,
};

const fetchUsageStats = createAsyncThunk(
  "statistics/fetchUsageStats",
  async (params: IUsageStatsDataRequest, { rejectWithValue }) => {
    try {
      const response = await statisticsAPI.fetchUsageStats(params);
      return response.data.data;
    } catch (err) {
      if (err instanceof AxiosError) {
        return rejectWithValue(err.response?.data);
      }
      return rejectWithValue(err);
    }
  }
);
const _setUsageStatsFilter: CaseReducer<TRankingStatsState, PayloadAction<IUsageStatsFilter>> = (
  state,
  action
) => {
  state.usageStatsFilter = action.payload;
};
const _setRankingStatsFilter: CaseReducer<
  TRankingStatsState,
  PayloadAction<IRankingStatsFilter>
> = (state, action) => {
  state.rankingStatsFilter = action.payload;
};
const _setTab: CaseReducer<TRankingStatsState, PayloadAction<CONTENT_STATS_TAB>> = (
  state,
  action
) => {
  state.tab = action.payload;
};

const statisticsSlice = createSlice({
  name: "statisticsSlice",
  initialState,
  reducers: {
    resetState: () => initialState,
    setUsageStatsFilter: _setUsageStatsFilter,
    setRankingStatsFilter: _setRankingStatsFilter,
    setTab: _setTab,
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchUsageStats.fulfilled, (state, action) => {
        state.usageStatList = action.payload.data;
      })
      .addCase(fetchUsageStats.pending, () => {})
      .addCase(fetchUsageStats.rejected, () => {});
  },
});

export const statisticsActions = statisticsSlice.actions;
export const statisticsAsyncActions = {
  fetchUsageStats,
};

export default statisticsSlice.reducer;
