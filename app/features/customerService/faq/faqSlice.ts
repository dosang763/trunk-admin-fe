import { CaseReducer, PayloadAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import faqAPI, {
  IFiltersFAQ,
  TDeleteOption,
  TFaqDetailRequest,
  TFaqOptionDetailParams,
  TFaqRequestOption,
  TFaqUpdateDetailParams,
} from "./faqAPI";
import { TActionStage, TError } from "../../../classes/API";
import { DEFAULT_PAGE_LIMIT } from "../../../constants/constant";
import { IFaq, IFaqDetail } from "./faq.type";

type TFaqState = {
  listFaq: IFaq[];
  faqDetail: IFaqDetail | null;
  bAdding?: TActionStage;
  bUpdating?: TActionStage;
  bDeleting?: TActionStage;
  loading: boolean;
  filters: IFiltersFAQ;
};

const initialState: TFaqState = {
  listFaq: [],
  faqDetail: null,
  loading: true,
  filters: {
    total: 0,
    page: 1,
    limit: DEFAULT_PAGE_LIMIT,
    totalPage: 1,
    fromTime: "",
    toTime: "",
    categoryId: -1,
    search: "",
    status: undefined,
  },
};

export const fetchPostList = createAsyncThunk(
  "fetch/postList",
  async (params: TFaqRequestOption) => {
    const res = await faqAPI.getPostList(params);
    return res.data.data;
  }
);

const createNewFaq = createAsyncThunk(
  "create/NewFaq",
  async (body: TFaqOptionDetailParams, { rejectWithValue }) => {
    const res = await faqAPI
      .createNewPost(body)
      .then((res) => res)
      .catch((err) => {
        const error: TError = {
          status: err.response?.status,
        };
        return rejectWithValue({ error });
      });
    return res;
  }
);

const deleteFaq = createAsyncThunk(
  "delete/Faq",
  async (options: TDeleteOption, { rejectWithValue }) => {
    const res = await faqAPI
      .deletePost({ ...options })
      .then((res) => res)
      .catch((err) => {
        const error: TError = {
          status: err.response?.status,
        };
        return rejectWithValue({ error });
      });
    return res;
  }
);

const fetchFaqDetail = createAsyncThunk("fetch/FaqDetail", async (params: TFaqDetailRequest) => {
  const res = await faqAPI.fetchFaqDetail(params);
  return res.data.data;
});

const updateFaqDetail = createAsyncThunk(
  "update/FaqDetail",
  async (params: TFaqUpdateDetailParams) => {
    const res = await faqAPI.updateFaqDetail(params);
    return res;
  }
);

const _resetState: CaseReducer<TFaqState> = (state) => {
  const currentLimit = state.filters.limit;
  state.listFaq = initialState.listFaq;
  state.loading = true;
  state.filters = {
    ...initialState.filters,
    limit: currentLimit,
  };
};

const _resetAdding: CaseReducer<TFaqState> = (state) => {
  state.bAdding = undefined;
};

const _resetUpdating: CaseReducer<TFaqState> = (state) => {
  state.bUpdating = undefined;
};

const _resetDeleting: CaseReducer<TFaqState> = (state) => {
  state.bDeleting = undefined;
};

const _resetFaqDetail: CaseReducer<TFaqState> = (state) => {
  state.faqDetail = null;
};

const _setLoading: CaseReducer<TFaqState, PayloadAction<boolean>> = (state, action) => {
  state.loading = action.payload;
};

const _setFilter: CaseReducer<TFaqState, PayloadAction<IFiltersFAQ>> = (state, action) => {
  state.filters = action.payload;
};

const faqSlice = createSlice({
  name: "faqSlice",
  initialState,
  reducers: {
    resetState: _resetState,
    resetFaqDetail: _resetFaqDetail,
    resetAdding: _resetAdding,
    resetUpdating: _resetUpdating,
    resetDeleting: _resetDeleting,
    setLoading: _setLoading,
    setFilter: _setFilter,
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchPostList.fulfilled, (state, action) => {
        state.listFaq = action.payload.data;
        state.filters.total = action.payload.total;
        state.filters.totalPage = action.payload.totalPages;
        state.loading = false;
      })
      .addCase(fetchPostList.rejected, (state) => {
        state.listFaq = initialState.listFaq;
        state.loading = initialState.loading;
      });
    builder
      .addCase(createNewFaq.fulfilled, (state) => {
        state.bAdding = "fulfilled";
      })
      .addCase(createNewFaq.rejected, (state) => {
        state.bAdding = "rejected";
      });
    builder
      .addCase(updateFaqDetail.fulfilled, (state) => {
        state.bUpdating = "fulfilled";
      })
      .addCase(updateFaqDetail.rejected, (state) => {
        state.bUpdating = "rejected";
      });
    builder
      .addCase(deleteFaq.fulfilled, (state) => {
        state.bDeleting = "fulfilled";
      })
      .addCase(deleteFaq.rejected, (state) => {
        state.bDeleting = "rejected";
      });
    builder.addCase(fetchFaqDetail.fulfilled, (state, action) => {
      state.faqDetail = action.payload;
    });
  },
});

export const faqActions = faqSlice.actions;
export const faqAsyncActions = {
  fetchPostList,
  createNewFaq,
  deleteFaq,
  fetchFaqDetail,
  updateFaqDetail,
};
export default faqSlice.reducer;
