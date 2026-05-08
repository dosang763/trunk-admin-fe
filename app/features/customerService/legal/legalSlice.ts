import { CaseReducer, createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import { TActionStage } from "../../../classes/API";
import { AxiosError } from "axios";
import {
  ILegal,
  TLegalDetailRequestById,
  TLegalRequest,
  TTermOfUseFilter,
  TTermOfUsePage,
  TTermOfUseRegistrationByIdBody,
} from "./type";
import legalAPI from "./legalAPI";
import { LEGAL_TYPE } from "@/app/utils/enum";

export interface IFiltersTermOfUse {
  type: "faq" | "term" | "policy";
}

type TLegalState = {
  legalList: ILegal[];
  legalFilter: TTermOfUseFilter;
  legalFilterPage: TTermOfUsePage;
  legalDetail?: ILegal;

  registrationData: TTermOfUseRegistrationByIdBody;
  bUpdating?: TActionStage;
  bAdding?: TActionStage;
  bDeleting?: TActionStage;
  loading: boolean;
};

const initialState: TLegalState = {
  legalList: [],
  legalFilter: {
    page: 1,
    limit: 20,
    status: undefined,
    type: LEGAL_TYPE.TERM_OF_USE,
    search: "",
  },
  legalFilterPage: {
    total: 0,
    totalPages: 0,
  },
  legalDetail: undefined,

  registrationData: {
    id: -1,
    name: "",
    title: "",
    uniqueIdentifierName: "",
    content: "",
    status: "active",
    type: "term",
  },
  loading: true,
};

const fetchLegalList = createAsyncThunk(
  "fetch/getListLegal",
  async (params: TLegalRequest, { rejectWithValue }) => {
    try {
      const res = await legalAPI.getListLegal(params);
      return res.data.data;
    } catch (err) {
      if (err instanceof AxiosError) {
        return rejectWithValue(err.response?.data);
      }
      return rejectWithValue(err);
    }
  }
);
const fetchLegalDetailById = createAsyncThunk(
  "fetch/fetchLegalDetailById",
  async (params: TLegalDetailRequestById, { rejectWithValue }) => {
    try {
      const res = await legalAPI.getLegalDetailById(params);
      return res.data.data;
    } catch (err) {
      if (err instanceof AxiosError) {
        return rejectWithValue(err.response?.data);
      }
      return rejectWithValue(err);
    }
  }
);
const _setLegalFilter: CaseReducer<TLegalState, PayloadAction<TLegalRequest>> = (state, action) => {
  state.legalFilter = action.payload;
};
const _resetState: CaseReducer<TLegalState> = (state) => {
  state.legalList = initialState.legalList;
  state.legalDetail = initialState.legalDetail;
  state.bAdding = undefined;
  state.bUpdating = undefined;
  state.bDeleting = undefined;
  state.loading = false;
};

const _resetMessageState: CaseReducer<TLegalState> = (state) => {
  state.bAdding = undefined;
  state.bUpdating = undefined;
  state.bDeleting = undefined;
};

const _setLoading: CaseReducer<TLegalState, PayloadAction<boolean>> = (state, action) => {
  state.loading = action.payload;
};

const legalSlice = createSlice({
  name: "legalSlice",
  initialState,
  reducers: {
    resetState: _resetState,
    setLoading: _setLoading,
    resetMessageState: _resetMessageState,
    setLegalFilter: _setLegalFilter,
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchLegalList.fulfilled, (state, action) => {
        const { total, totalPages } = action.payload;
        state.legalList = action.payload.data;
        state.legalFilterPage.total = total;
        state.legalFilterPage.totalPages = totalPages;
        state.loading = false;
      })
      .addCase(fetchLegalList.rejected, (state) => {
        state.legalList = initialState.legalList;
        state.loading = false;
      });
    builder
      .addCase(fetchLegalDetailById.fulfilled, (state, action) => {
        state.legalDetail = action.payload.data;
        state.loading = false;
      })
      .addCase(fetchLegalDetailById.rejected, (state) => {
        state.legalDetail = initialState.legalDetail;
        state.loading = false;
      });
  },
});

export const legalActions = legalSlice.actions;
export const legalAsyncActions = {
  fetchLegalList,
  fetchLegalDetailById,
};

export default legalSlice.reducer;
