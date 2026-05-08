import { COMICS_TYPE, CONTENT_STATS_TAB, SERIES } from "@/app/utils/enum";
import { CaseReducer, createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import { AxiosError } from "axios";
import dayjs from "dayjs";
import {
  IContentStatsRanking,
  IContentStatsRankingDataRequest,
  IUsageStats,
  IUsageStatsDataRequest,
  IUserStats,
  IUserStatsDailyDataRequest,
  IUserStatsHourly,
  IUserStatsHourlyDataRequest,
  IUserStatsMonthly,
  IUserStatsMonthlyDataRequest,
} from "./types";
import statisticsAPI from "./statisticsAPI";
import { DATEPICKER_FROM, DATEPICKER_TO } from "@/app/constants/constant";

export interface IUserStatsFilter {
  [DATEPICKER_FROM]: string;
  [DATEPICKER_TO]: string;
}

export interface IUserStatsDailyFilter extends IUserStatsFilter {
  language: string;
}
export type IUserStatsHourlyFilter = {
  date: string;
  language: string;
};
export type IUserStatsMonthlyFilter = {
  startMonth: string;
  endMonth: string;
};
export interface IUsageStatsFilter {
  [DATEPICKER_FROM]: string;
  [DATEPICKER_TO]: string;
  language: string;
}
export interface IRankingStatsFilter {
  startDate: string;
  endDate: string;
  language: string;
  type: COMICS_TYPE | undefined;
  series: SERIES | undefined;
  genre: {
    id: number | undefined;
    name: string;
  };
  exclusivity: string;
  searchBy: "author" | "title";
  search: string;
  day: string | undefined;
}
export type TRankingStatsState = {
  usageStatList: IUsageStats[];
  userStatList: IUserStats[];
  contentStatRankingList: IContentStatsRanking[];
  userStatHourlyList: IUserStatsHourly[];
  userStatMonthlyList: IUserStatsMonthly[];

  userStatsFilter: IUserStatsDailyFilter;
  userStatsHourlyFilter: IUserStatsHourlyFilter;
  userStatsMonthlyFilter: IUserStatsMonthlyFilter;
  usageStatsFilter: IUsageStatsFilter;
  rankingStatsFilter: IRankingStatsFilter;
  tab: CONTENT_STATS_TAB;
  loading: boolean;
};

const initialState: TRankingStatsState = {
  usageStatList: [],
  userStatList: [],
  contentStatRankingList: [],
  userStatHourlyList: [],
  userStatMonthlyList: [],

  userStatsFilter: {
    [DATEPICKER_FROM]: dayjs().startOf("month").format("YYYY-MM-DD"),
    [DATEPICKER_TO]: dayjs().format("YYYY-MM-DD"),
    language: "",
  },
  userStatsHourlyFilter: {
    date: dayjs().format("YYYY-MM-DD"),
    language: "",
  },
  userStatsMonthlyFilter: {
    startMonth: dayjs().startOf("year").format("YYYY-MM"),
    endMonth: dayjs().endOf("year").format("YYYY-MM"),
  },
  usageStatsFilter: {
    [DATEPICKER_FROM]: dayjs().startOf("month").format("YYYY-MM-DD"),
    [DATEPICKER_TO]: dayjs().format("YYYY-MM-DD"),
    language: "all",
  },
  rankingStatsFilter: {
    startDate: dayjs().format("YYYY-MM-DD"),
    endDate: dayjs().format("YYYY-MM-DD"),
    language: "all",
    type: undefined,
    series: undefined,
    genre: {
      id: undefined,
      name: "",
    },
    exclusivity: "All",
    searchBy: "title",
    search: "",
    day: undefined,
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
const fetchContentRankingStats = createAsyncThunk(
  "statistics/fetchContentRankingStats",
  async (params: Partial<IContentStatsRankingDataRequest>, { rejectWithValue }) => {
    try {
      const response = await statisticsAPI.fetchContentRankingStats(params);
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
const fetchUserStatsHourly = createAsyncThunk(
  "statistics/fetchUserStatsHourly",
  async (params: IUserStatsHourlyDataRequest, { rejectWithValue }) => {
    try {
      const response = await statisticsAPI.fetchUserStatsHourly(params);
      return response.data.data;
    } catch (err) {
      if (err instanceof AxiosError) {
        return rejectWithValue(err.response?.data);
      }
      return rejectWithValue(err);
    }
  }
);
const fetchUserStatsMonthly = createAsyncThunk(
  "statistics/fetchUserStatsMonthly",
  async (params: IUserStatsMonthlyDataRequest, { rejectWithValue }) => {
    try {
      const response = await statisticsAPI.fetchUserStatsMonthly(params);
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
  PayloadAction<Partial<IRankingStatsFilter>>
> = (state, action) => {
  state.rankingStatsFilter = {
    ...state.rankingStatsFilter,
    ...action.payload,
  };
};
const _setUserStatsFilter: CaseReducer<TRankingStatsState, PayloadAction<IUserStatsDailyFilter>> = (
  state,
  action
) => {
  state.userStatsFilter = action.payload;
};
const _setUserStatsHourlyFilter: CaseReducer<
  TRankingStatsState,
  PayloadAction<IUserStatsHourlyFilter>
> = (state, action) => {
  state.userStatsHourlyFilter = action.payload;
};
const _setUserStatsMonthlyFilter: CaseReducer<
  TRankingStatsState,
  PayloadAction<IUserStatsMonthlyFilter>
> = (state, action) => {
  state.userStatsMonthlyFilter = action.payload;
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
    setUserStatsHourlyFilter: _setUserStatsHourlyFilter,
    setUserStatsMonthlyFilter: _setUserStatsMonthlyFilter,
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
      .addCase(fetchContentRankingStats.fulfilled, (state, action) => {
        state.contentStatRankingList = action.payload.data;
      })
      .addCase(fetchContentRankingStats.pending, () => {})
      .addCase(fetchContentRankingStats.rejected, () => {});
    builder
      .addCase(fetchUserStatsDaily.fulfilled, (state, action) => {
        state.userStatList = action.payload.data;
      })
      .addCase(fetchUserStatsDaily.pending, () => {})
      .addCase(fetchUserStatsDaily.rejected, () => {});
    builder
      .addCase(fetchUserStatsHourly.fulfilled, (state, action) => {
        state.userStatHourlyList = action.payload.data;
      })
      .addCase(fetchUserStatsHourly.pending, () => {})
      .addCase(fetchUserStatsHourly.rejected, () => {});
    builder
      .addCase(fetchUserStatsMonthly.fulfilled, (state, action) => {
        state.userStatMonthlyList = action.payload.data;
      })
      .addCase(fetchUserStatsMonthly.pending, () => {})
      .addCase(fetchUserStatsMonthly.rejected, () => {});
  },
});

export const statisticsActions = statisticsSlice.actions;
export const statisticsAsyncActions = {
  fetchUsageStats,
  fetchUserStatsDaily,
  fetchUserStatsHourly,
  fetchUserStatsMonthly,
  fetchContentRankingStats,
};

export default statisticsSlice.reducer;
