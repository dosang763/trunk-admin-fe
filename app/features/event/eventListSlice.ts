import { CaseReducer, createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import { TError } from "../../classes/API";
import eventAPI, { TEventListRequest } from "./eventAPI";

export enum EEventPartnerSite {
  TOOTHREE = "toothree",
  TOOMICS = "toomics",
}

export interface IFiltersEventList {
  total?: number;
  totalPage?: number;
  page: number;
  limit: number;
  name?: string;
  type?: "all" | "content";
  status?: "all" | "upcoming" | "ongoing" | "ended";
  paymentMethod?: "all" | "automatic_join" | "automatic_end" | "manual";
}

export interface IEventData {
  id?: number;
  name: string;
  type: string;
  status: string;
  startDate: string;
  endDate: string;
  paymentMethod: string;
  token: string;
  amount: string;
  limitType: string;
  limitAmount: string;
  partnerSite: string;
  contentsCode: string;
  missionEpisode: number;
  link: string;
  eventDetail: string;
  imageUrl: string;
  thumbnailUrl: string;
  createdAt: string;
  updatedAt: string;
}

type TEventListState = {
  eventList: IEventData[];
  filters: IFiltersEventList;
};

const initialState: TEventListState = {
  eventList: [],
  filters: {
    page: 1,
    limit: 10,
  },
};

const fetchEventList = createAsyncThunk(
  "fetch/EventList",
  async (options: TEventListRequest, { rejectWithValue }) => {
    const res = await eventAPI
      .getEventList({ ...options })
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

const _setFilter: CaseReducer<TEventListState, PayloadAction<IFiltersEventList>> = (
  state,
  action
) => {
  state.filters = action.payload;
};

const _resetState: CaseReducer<TEventListState> = (state) => {
  state.eventList = initialState.eventList;
  state.filters = initialState.filters;
};

const eventListSlice = createSlice({
  name: "eventListSlice",
  initialState,
  reducers: {
    setFilter: _setFilter,
    resetState: _resetState,
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchEventList.fulfilled, (state, action) => {
        state.filters.total = action.payload.total;
        state.filters.totalPage = action.payload.totalPage;
        state.filters.page = action.payload.page;
        state.filters.limit = action.payload.size;
        state.eventList = action.payload.data;
      })
      .addCase(fetchEventList.rejected, (state) => {
        state.eventList = initialState.eventList;
      });
  },
});

export const eventListActions = eventListSlice.actions;
export const eventListAsyncActions = {
  fetchEventList,
};

export default eventListSlice.reducer;
