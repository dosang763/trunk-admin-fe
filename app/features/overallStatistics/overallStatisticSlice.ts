import { CaseReducer, createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import moment from "moment";
import { TError } from "../../classes/API";
import { DAILY, HOURLY, MONTHLY } from "../../constants/constant";
import overallStatisticsAPI, {
  OverallStatisticsBody,
  TOverallStatistics,
  TParamsOverallStatistics,
} from "./overallStatisticsAPI";

export interface TAdminActivityFilters {
  from: string;
  to: string;
  languageCode?: string;
}

export type TTypeAdminStatisticsHeader = "Daily" | "Hourly" | "Monthly";

type TAdminOverallStatistics = {
  dailyList: TOverallStatistics[];
  hourlyList: TOverallStatistics[];
  monthlyList: TOverallStatistics[];
  headerTab: TTypeAdminStatisticsHeader;
  filtersDaily: TAdminActivityFilters;
  filtersHourly: TAdminActivityFilters;
  filtersMonthly: TAdminActivityFilters;
  filtersDailyAfterSearch: TAdminActivityFilters;
  filtersHourlyAfterSearch: TAdminActivityFilters;
  filtersMonthlyAfterSearch: TAdminActivityFilters;
  total: number;
  totalPage: number;
  isSearching: boolean;
};

const initialState: TAdminOverallStatistics = {
  dailyList: [],
  hourlyList: [],
  monthlyList: [],
  headerTab: DAILY,
  total: 1,
  totalPage: 1,
  filtersDaily: {
    from: moment().startOf("month").format("YYYY-MM-DD"),
    to: moment().format("YYYY-MM-DD"),
  },
  filtersHourly: {
    from: moment().format("YYYY-MM-DD"),
    to: moment().format("YYYY-MM-DD"),
  },
  filtersMonthly: {
    from: moment().startOf("year").format("YYYY-MM"),
    to: moment().endOf("year").format("YYYY-MM"),
  },
  filtersDailyAfterSearch: {
    from: moment().startOf("month").format("YYYY-MM-DD"),
    to: moment().endOf("month").format("YYYY-MM-DD"),
  },
  filtersHourlyAfterSearch: {
    from: moment().format("YYYY-MM-DD"),
    to: moment().format("YYYY-MM-DD"),
  },
  filtersMonthlyAfterSearch: {
    from: moment().startOf("year").format("YYYY-MM"),
    to: moment().endOf("year").format("YYYY-MM"),
  },
  isSearching: false,
};

const fetchOverallStatistics = createAsyncThunk(
  "admin/overall-stats",
  async (options: OverallStatisticsBody, { rejectWithValue }) => {
    const res = await overallStatisticsAPI
      .fetchOverallStatistics({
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
  TAdminOverallStatistics,
  PayloadAction<{ tab: TTypeAdminStatisticsHeader }>
> = (state, action) => {
  state.headerTab = action.payload.tab;
};

const _handleChangeFilterDaily: CaseReducer<
  TAdminOverallStatistics,
  PayloadAction<TParamsOverallStatistics>
> = (state, action) => {
  state.filtersDaily = {
    ...state.filtersDaily,
    ...action.payload,
  };
};

const _handleChangeFilterMonthly: CaseReducer<
  TAdminOverallStatistics,
  PayloadAction<TParamsOverallStatistics>
> = (state, action) => {
  state.filtersMonthly = {
    ...state.filtersMonthly,
    ...action.payload,
  };
};
const _handleChangeFilterHourly: CaseReducer<
  TAdminOverallStatistics,
  PayloadAction<TParamsOverallStatistics>
> = (state, action) => {
  state.filtersHourly = {
    ...state.filtersHourly,
    ...action.payload,
  };
};

const _handleChangeStateSearch: CaseReducer<TAdminOverallStatistics, PayloadAction<boolean>> = (
  state,
  action
) => {
  state.isSearching = action.payload;
};

const _resetState: CaseReducer<TAdminOverallStatistics> = (state) => {
  (state.filtersDaily = {
    ...initialState.filtersDaily,
  }),
    (state.filtersHourly = {
      ...initialState.filtersHourly,
    }),
    (state.filtersMonthly = {
      ...initialState.filtersMonthly,
    }),
    (state.dailyList = []);
  state.hourlyList = [];
  state.monthlyList = [];
  state.headerTab = DAILY;
};

const adminOverallStatisticSlice = createSlice({
  name: "adminOverallStatisticSlice",
  initialState,
  reducers: {
    changeHeaderTab: _changeTabHeader,
    handleChangeFilterDaily: _handleChangeFilterDaily,
    handleChangeFilterMonthly: _handleChangeFilterMonthly,
    handleChangeFilterHourly: _handleChangeFilterHourly,
    resetState: _resetState,
    handleChangeStateSearch: _handleChangeStateSearch,
  },
  extraReducers: (builder) => {
    builder.addCase(fetchOverallStatistics.fulfilled, (state, action) => {
      switch (state.headerTab) {
        case DAILY:
          state.dailyList = action.payload;
          state.isSearching = false;
          state.filtersDailyAfterSearch = { ...state.filtersDaily };
          break;
        case HOURLY:
          state.hourlyList = action.payload;
          state.isSearching = false;
          state.filtersHourlyAfterSearch = { ...state.filtersHourly };
          break;
        case MONTHLY:
          state.monthlyList = action.payload;
          state.isSearching = false;
          state.filtersMonthlyAfterSearch = { ...state.filtersMonthly };
          break;
      }
    });
  },
});

export const adminOverallStatisticsActions = adminOverallStatisticSlice.actions;
export const adminOverallStatisticsAsyncActions = {
  fetchOverallStatistics,
};

export default adminOverallStatisticSlice.reducer;
