import { CaseReducer, createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import { TError } from "../../classes/API";
import { DEFAULT_PAGE_LIMIT } from "../../constants/constant";
import { ACTIVITY_SUBTYPE } from "../activityTracking/userTrackingSlice";
import transBurnAPI, { TTransBurnRequest } from "./transBurnAPI";
import { IFromOrToUser } from "../user/userAPI";

export interface ITransBurn {
  userId: number;
  createdAt: string;
  user: IFromOrToUser;
  subType: ACTIVITY_SUBTYPE;
  // state: string;
  burnSGT: number | string;
  burnSRT: number | string;
  asset: number | string;
  totalSGT?: number | string;
  totalSRT?: number | string;
  describe?: {
    comics: string;
    episode: number;
    episodeCode?: string;
    episodeString?: string;
    toonCode?: string;
    id: number;
    readingTime: number;
    webtoonEpisodesId?: number;
  };
  activity?: {
    note?: string;
  };
  note?: string;
}

export interface IFiltersTransBurn {
  total: number;
  totalPage: number;
  page: number;
  limit: number;
  fromTime?: string;
  toTime?: string;
  totalBurnSGT?: string;
  totalBurnSRT?: string;
}

type TTransBurnState = {
  transBurnList: ITransBurn[];
  filters: IFiltersTransBurn;
};

const initialState: TTransBurnState = {
  transBurnList: [],
  filters: {
    total: 0,
    totalPage: 1,
    page: 1,
    limit: DEFAULT_PAGE_LIMIT,
    fromTime: "",
    toTime: "",
    totalBurnSGT: "",
    totalBurnSRT: "",
  },
};

const fetchTransBurnList = createAsyncThunk(
  "fetch/TransBurnList",
  async (options: TTransBurnRequest, { rejectWithValue }) => {
    const res = await transBurnAPI
      .getTransBurn({ ...options })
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

const _setFilter: CaseReducer<TTransBurnState, PayloadAction<IFiltersTransBurn>> = (
  state,
  action
) => {
  state.filters = action.payload;
};

const _resetState: CaseReducer<TTransBurnState> = (state) => {
  state.transBurnList = initialState.transBurnList;
  state.filters = initialState.filters;
};

const transBurnSlice = createSlice({
  name: "transBurnSlice",
  initialState,
  reducers: {
    setFilter: _setFilter,
    resetState: _resetState,
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTransBurnList.fulfilled, (state, action) => {
        state.filters.total = action.payload.total;
        state.filters.totalBurnSGT = action.payload?.totalBurning?.totalBurnSGT;
        state.filters.totalBurnSRT = action.payload?.totalBurning?.totalBurnSRT;
        state.filters.totalPage = action.payload.totalPage;
        state.filters.page = action.payload.page;
        state.filters.limit = action.payload.size;

        const list = action.payload.data.map((item) => {
          return {
            ...item,
            userId: item.activity?.userId,
            user: item.activity?.user,
            subType: item.activity?.subType,
            burnSGT: item.burn_SGT,
            burnSRT: item.burn_SRT,
            asset: item.activity?.asset,
          };
        });
        // state.transBurnList = list;
      })
      .addCase(fetchTransBurnList.rejected, (state) => {
        state.transBurnList = initialState.transBurnList;
      });
  },
});

export const transBurnActions = transBurnSlice.actions;
export const transBurnAsyncActions = { fetchTransBurnList };

export default transBurnSlice.reducer;
