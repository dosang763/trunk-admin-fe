import { CaseReducer, createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import { TError } from "../../classes/API";
import { DEFAULT_PAGE_LIMIT } from "../../constants/constant";
import { convertRarity } from "../../utils/utils";
import eventAPI, { TEventDetailListRequest } from "./eventAPI";

export interface IFiltersEventDetailList {
  total?: number;
  totalPage?: number;
  id?: number;
  page: number;
  take: number;
  email?: string;
  fromTime?: string;
  toTime?: string;
}

type TEventDetailListState = {
  eventDetailList: any[];
  filters: IFiltersEventDetailList;
};

const initialState: TEventDetailListState = {
  eventDetailList: [],
  filters: {
    page: 1,
    take: 20,
  },
};

const fetchEventDetailList = createAsyncThunk(
  "fetch/EventDetailList",
  async (options: IFiltersEventDetailList, { rejectWithValue }) => {
    const res = await eventAPI
      .getEventDetailList({ ...options })
      .then((res: any) => {
        return res.data;
      })
      .catch((err) => {
        const error: TError = {
          status: err.response?.status,
        };
        return rejectWithValue({ error });
      });
    return res;
  },
);

const _setFilter: CaseReducer<TEventDetailListState, PayloadAction<IFiltersEventDetailList>> = (
  state,
  action,
) => {
  state.filters = action.payload;
};

const _resetState: CaseReducer<TEventDetailListState> = (state) => {
  state.eventDetailList = initialState.eventDetailList;
  state.filters = initialState.filters;
};

const eventDetailListSlice = createSlice({
  name: "eventDetailListSlice",
  initialState,
  reducers: {
    setFilter: _setFilter,
    resetState: _resetState,
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchEventDetailList.fulfilled, (state, action) => {
        state.filters.total = action.payload.total;
        state.filters.totalPage = action.payload.totalPage;
        state.filters.page = action.payload.page;
        state.filters.take = action.payload.size;
        state.eventDetailList = action.payload.data;
      })
      .addCase(fetchEventDetailList.rejected, (state) => {
        state.eventDetailList = initialState.eventDetailList;
      });
  },
});

export const eventDetailListActions = eventDetailListSlice.actions;
export const eventDetailListAsyncActions = {
  fetchEventDetailList,
};

export default eventDetailListSlice.reducer;
