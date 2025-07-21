import { COMICS_TYPE, CONTENT_STATS_TAB, SERIES } from "@/app/utils/enum";
import { CaseReducer, createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import { AxiosError } from "axios";
import dayjs from "dayjs";
import {
  IUsageStats,
  IUsageStatsDataRequest,
  IUserStats,
  IUserStatsDailyDataRequest,
} from "./types";
import statisticsAPI from "./statisticsAPI";
import { DATEPICKER_FROM, DATEPICKER_TO } from "@/app/constants/constant";

export interface IUserStatsFilter {
  [DATEPICKER_FROM]: string;
  [DATEPICKER_TO]: string;
  language: number;
}
export interface IUsageStatsFilter {
  [DATEPICKER_FROM]: string;
  [DATEPICKER_TO]: string;
  language: number;
}
export interface IRankingStatsFilter {
  fromDate: string;
  toDate: string;
  language: number;
  type: "all" | COMICS_TYPE;
  series: "all" | SERIES;
  genre: number;
  exclusivity: string;
  searchBy: "author";
  search: string;
}
export type TRankingStatsState = {
  usageStatList: IUsageStats[];
  userStatList: IUserStats[];

  userStatsFilter: IUserStatsFilter;
  usageStatsFilter: IUsageStatsFilter;
  rankingStatsFilter: IRankingStatsFilter;
  tab: CONTENT_STATS_TAB;
  loading: boolean;
};

const initialState: TRankingStatsState = {
  usageStatList: [],
  userStatList: [],

  userStatsFilter: {
    [DATEPICKER_FROM]: dayjs().startOf("month").format("YYYY-MM-DD"),
    [DATEPICKER_TO]: dayjs().format("YYYY-MM-DD"),
    language: -1,
  },
  usageStatsFilter: {
    [DATEPICKER_FROM]: dayjs().startOf("month").format("YYYY-MM-DD"),
    [DATEPICKER_TO]: dayjs().format("YYYY-MM-DD"),
    language: -1,
  },
  rankingStatsFilter: {
    fromDate: dayjs().startOf("month").format("YYYY-MM-DD"),
    toDate: dayjs().format("YYYY-MM-DD"),
    language: -1,
    type: "all",
    series: "all",
    genre: -1,
    exclusivity: "All",
    searchBy: "author",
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
const fetchUserStatsDaily = createAsyncThunk(
  "statistics/fetchUserStatsDaily",
  async (params: IUserStatsDailyDataRequest, { rejectWithValue }) => {
    try {
      const response = await statisticsAPI.fetchUserStatsDaily(params);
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
const _setUserStatsFilter: CaseReducer<TRankingStatsState, PayloadAction<IUserStatsFilter>> = (
  state,
  action
) => {
  state.userStatsFilter = action.payload;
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
    setUserStatsFilter: _setUserStatsFilter,
    setTab: _setTab,
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchUsageStats.fulfilled, (state, action) => {
        state.usageStatList = action.payload.data;
      })
      .addCase(fetchUsageStats.pending, () => {})
      .addCase(fetchUsageStats.rejected, () => {});
    builder
      .addCase(fetchUserStatsDaily.fulfilled, (state, action) => {
        state.userStatList = action.payload.data;
      })
      .addCase(fetchUserStatsDaily.pending, () => {})
      .addCase(fetchUserStatsDaily.rejected, () => {});
  },
});

export const statisticsActions = statisticsSlice.actions;
export const statisticsAsyncActions = {
  fetchUsageStats,
  fetchUserStatsDaily,
};

export default statisticsSlice.reducer;
