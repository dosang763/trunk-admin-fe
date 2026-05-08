import { TActionStage } from "@/app/classes/API";
import { TErrorResponse } from "@/app/shared/types/type";
import { CaseReducer, createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import { AxiosError } from "axios";
import contentHistoryAPI from "./contentHistoryAPI";
import { IContentHistory, TContentHistoryListRequest } from "./type";

export enum EAccessType {
  PC = "pc",
  MOBILE = "mobile",
}

export enum EContentType {
  ADULT = "adult",
  NON_ADULT = "non_adult",
}

export enum EPaidFree {
  PAID = "paid",
  FREE = "free",
}
export enum ESearchBy {
  TITLE = "title",
  STORY_AUTHOR = "story_author",
}
export type TStatusQAFilter = "all" | EAccessType | EContentType | EPaidFree | ESearchBy;

export interface TContentHistoryFilters {
  page: number;
  limit: number;
  userId: number;
  startDate: string;
  endDate: string;
  accessType: string;
  contentType: string;
  language: string;
  paidFree: string;
  search: string;
  searchBy: string;
}

type TContentHistoryState = {
  filters: TContentHistoryFilters;
  listContentHistory: IContentHistory;
  bUpdating?: TActionStage;
  bUpdatingMessage?: TErrorResponse | null;
  loading: boolean;
  currentPage?: number;
  currentSize?: number;
};

const initialState: TContentHistoryState = {
  listContentHistory: {
    data: [],
    total: 0,
    page: 0,
    limit: 0,
    totalPages: 0,
  },
  filters: {
    startDate: "",
    endDate: "",
    accessType: "all",
    contentType: "all",
    language: "all",
    paidFree: "all",
    search: "",
    searchBy: ESearchBy.TITLE,
    page: 1,
    limit: 10,
    userId: 0,
  },
  loading: false,
};

const fetchContentHistory = createAsyncThunk(
  "content/fetchContentHistory",
  async (params: TContentHistoryListRequest, { rejectWithValue }) => {
    try {
      const response = await contentHistoryAPI.fetchContentHistory(params);
      return response.data;
    } catch (err) {
      if (err instanceof AxiosError) {
        return rejectWithValue(err.response?.data);
      }
      return rejectWithValue(err);
    }
  }
);
const _setContentHistoryFilter: CaseReducer<
  TContentHistoryState,
  PayloadAction<TContentHistoryFilters>
> = (state, action) => {
  state.filters = action.payload;
};

const contentHistorySlice = createSlice({
  name: "contentHistorySlice",
  initialState,
  reducers: {
    resetState: () => initialState,
    setContentHistoryFilter: _setContentHistoryFilter,
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchContentHistory.fulfilled, (state, action) => {
        state.listContentHistory = action.payload.data;
        state.loading = false;
      })
      .addCase(fetchContentHistory.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchContentHistory.rejected, (state) => {
        state.loading = false;
      });
  },
});

export const contentHistoryActions = contentHistorySlice.actions;
export const contentHistoryAsyncActions = {
  fetchContentHistory,
};

export default contentHistorySlice.reducer;
