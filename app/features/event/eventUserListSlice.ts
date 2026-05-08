import { CaseReducer, createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import { TError } from "../../classes/API";
import eventAPI from "./eventAPI";

export interface IFiltersEventUserList {
  total?: number;
  totalPage?: number;
  id?: number;
  page: number;
  limit: number;
  email?: string;
  fromTime?: string;
  toTime?: string;
}

type TEventUserListState = {
  eventUserList: any[];
  filters: IFiltersEventUserList;
};

const initialState: TEventUserListState = {
  eventUserList: [],
  filters: {
    page: 1,
    limit: 20,
  },
};

const fetchEventUserList = createAsyncThunk(
  "fetch/EventUserList",
  async (options: IFiltersEventUserList, { rejectWithValue }) => {
    const res = await eventAPI
      .getEventUserList({ ...options })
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
  }
);

const _setFilter: CaseReducer<TEventUserListState, PayloadAction<IFiltersEventUserList>> = (
  state,
  action
) => {
  state.filters = action.payload;
};

const _resetState: CaseReducer<TEventUserListState> = (state) => {
  state.eventUserList = initialState.eventUserList;
  state.filters = initialState.filters;
};

const eventUserListSlice = createSlice({
  name: "eventUserListSlice",
  initialState,
  reducers: {
    setFilter: _setFilter,
    resetState: _resetState,
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchEventUserList.fulfilled, (state, action) => {
        state.filters.total = action.payload.total;
        state.filters.totalPage = action.payload.totalPage;
        state.filters.page = action.payload.page;
        state.filters.limit = action.payload.size;
        state.eventUserList = action.payload.data;
      })
      .addCase(fetchEventUserList.rejected, (state) => {
        state.eventUserList = initialState.eventUserList;
      });
  },
});

export const eventUserListActions = eventUserListSlice.actions;
export const eventUserListAsyncActions = {
  fetchEventUserList,
};

export default eventUserListSlice.reducer;
