import { CaseReducer, PayloadAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import refOverallAPI, {
  TDataRefOverallReturn,
  TRefOverallDetailRequest,
  TRefOverallRequest,
} from "./refOverallAPI";
import moment from "moment";
import { TError } from "../../classes/API";
import {
  TAdminActivityFilters,
  TTypeAdminStatisticsHeader,
} from "../overallStatistics/overallStatisticSlice";
import { DAILY, HOURLY, MONTHLY } from "../../constants/constant";
import { TRefList } from "./type";

export interface IRefOverallFilters {
  startDate: string;
  endDate: string;
  search?: string;
  languageCode?: string;
  ref?: string;
}

type TRefOverallState = {
  refList: TRefList[];
  filters: IRefOverallFilters;
  currentRef: string;
  dailyList: TDataRefOverallReturn[];
  hourlyList: TDataRefOverallReturn[];
  monthlyList: TDataRefOverallReturn[];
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

type TParamsRefOverall = {
  startDate?: string;
  endDate?: string;
  search?: string;
  languageCode?: string;
};

const initialState: TRefOverallState = {
  refList: [],
  filters: {
    startDate: moment().format("YYYY-MM-DD"),
    endDate: moment().format("YYYY-MM-DD"),
    search: "",
    languageCode: "",
  },
  currentRef: "",
  dailyList: [],
  hourlyList: [],
  monthlyList: [],
  headerTab: DAILY,
  total: 1,
  totalPage: 1,
  filtersDaily: {
    from: moment().startOf("month").format("YYYY-MM-DD"),
    to: moment().format("YYYY-MM-DD"),
    languageCode: "",
  },
  filtersHourly: {
    from: moment().format("YYYY-MM-DD"),
    to: moment().format("YYYY-MM-DD"),
    languageCode: "",
  },
  filtersMonthly: {
    from: moment().startOf("year").format("YYYY-MM"),
    to: moment().endOf("year").format("YYYY-MM"),
    languageCode: "",
  },
  filtersDailyAfterSearch: {
    from: moment().startOf("month").format("YYYY-MM-DD"),
    to: moment().endOf("month").format("YYYY-MM-DD"),
    languageCode: "",
  },
  filtersHourlyAfterSearch: {
    from: moment().format("YYYY-MM-DD"),
    to: moment().format("YYYY-MM-DD"),
    languageCode: "",
  },
  filtersMonthlyAfterSearch: {
    from: moment().startOf("year").format("YYYY-MM"),
    to: moment().endOf("year").format("YYYY-MM"),
    languageCode: "",
  },
  isSearching: false,
};

const fetchRefOverall = createAsyncThunk(
  "admin/referral-stats",
  async (options: TRefOverallRequest, { rejectWithValue }) => {
    const res = await refOverallAPI
      .fetRefOverall({ ...options })
      .then((res) => res.data)
      .catch((err) => {
        const error: TError = {
          status: err.response?.status,
        };
        return rejectWithValue({ error });
      });
    return res;
  }
);

const fetchRefOverallDetail = createAsyncThunk(
  "admin/referral-stats-detail",
  async (options: TRefOverallDetailRequest, { rejectWithValue }) => {
    const res = await refOverallAPI
      .fetchRefOverallDetail({ ...options })
      .then((res) => res.data)
      .catch((err) => {
        const error: TError = {
          status: err.response?.status,
        };
        return rejectWithValue({ error });
      });
    return res;
  }
);

const _setFilter: CaseReducer<TRefOverallState, PayloadAction<TParamsRefOverall>> = (
  state,
  action
) => {
  state.filters = {
    ...state.filters,
    ...action.payload,
  };
};

const _setRef: CaseReducer<TRefOverallState, PayloadAction<string>> = (state, action) => {
  state.currentRef = action.payload;
};

const _resetState: CaseReducer<TRefOverallState> = (state) => {
  state.refList = initialState.refList;
  state.filters = initialState.filters;
  state.filtersDaily = {
    ...initialState.filtersDaily,
  };
  state.filtersHourly = {
    ...initialState.filtersHourly,
  };
  state.filtersMonthly = {
    ...initialState.filtersMonthly,
  };
  state.dailyList = [];
  state.hourlyList = [];
  state.monthlyList = [];
  state.headerTab = DAILY;
  state.currentRef = "";
};

const _changeTabHeader: CaseReducer<
  TRefOverallState,
  PayloadAction<{ tab: TTypeAdminStatisticsHeader }>
> = (state, action) => {
  state.headerTab = action.payload.tab;
};

const _handleChangeFilterDaily: CaseReducer<
  TRefOverallState,
  PayloadAction<Partial<TAdminActivityFilters>>
> = (state, action) => {
  state.filtersDaily = {
    ...state.filtersDaily,
    ...action.payload,
  };
};

const _handleChangeFilterMonthly: CaseReducer<
  TRefOverallState,
  PayloadAction<Partial<TAdminActivityFilters>>
> = (state, action) => {
  state.filtersMonthly = {
    ...state.filtersMonthly,
    ...action.payload,
  };
};
const _handleChangeFilterHourly: CaseReducer<
  TRefOverallState,
  PayloadAction<Partial<TAdminActivityFilters>>
> = (state, action) => {
  state.filtersHourly = {
    ...state.filtersHourly,
    ...action.payload,
  };
};

const _handleChangeStateSearch: CaseReducer<TRefOverallState, PayloadAction<boolean>> = (
  state,
  action
) => {
  state.isSearching = action.payload;
};

const refOverallSlice = createSlice({
  name: "refOverallSlice",
  initialState,
  reducers: {
    setFilter: _setFilter,
    resetState: _resetState,
    setRef: _setRef,
    changeHeaderTab: _changeTabHeader,
    handleChangeFilterDaily: _handleChangeFilterDaily,
    handleChangeFilterMonthly: _handleChangeFilterMonthly,
    handleChangeFilterHourly: _handleChangeFilterHourly,
    handleChangeStateSearch: _handleChangeStateSearch,
  },
  extraReducers: (builder) => {
    builder.addCase(fetchRefOverall.fulfilled, (state, action) => {
      state.refList = Array.isArray(action.payload.data)
        ? action.payload.data
        : [action.payload.data];
    });
    builder.addCase(fetchRefOverallDetail.fulfilled, (state, action) => {
      switch (state.headerTab) {
        case DAILY:
          state.dailyList = action.payload.data;
          state.isSearching = false;
          state.filtersDailyAfterSearch = { ...state.filtersDaily };
          break;
        case HOURLY:
          state.hourlyList = action.payload.data;
          state.isSearching = false;
          state.filtersHourlyAfterSearch = { ...state.filtersHourly };
          break;
        case MONTHLY:
          state.monthlyList = action.payload.data;
          state.isSearching = false;
          state.filtersMonthlyAfterSearch = { ...state.filtersMonthly };
          break;
      }
    });
  },
});

export const refOverallActions = refOverallSlice.actions;
export const refOverallAsyncActions = {
  fetchRefOverall,
  fetchRefOverallDetail,
};

export default refOverallSlice.reducer;
