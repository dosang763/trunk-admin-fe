import { CaseReducer, PayloadAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import faqAPI, {
  IFiltersFAQ,
  TDeleteOption,
  TFaq,
  TFaqDetailRequest,
  TFaqOptionDetail,
  TFaqRequestOption,
} from "./faqAPI";
import { TActionStage, TError } from "../../classes/API";
import { DEFAULT_PAGE_LIMIT } from "../../constants/constant";

type TFaqState = {
  listFaq: TFaq[];
  faqDetail: TFaq;
  bodyDetail: TFaqOptionDetail;
  bAdding?: TActionStage;
  bUpdating?: TActionStage;
  bDeleting?: TActionStage;
  loading: boolean;
  filters: IFiltersFAQ;
};

const initialState: TFaqState = {
  listFaq: [],
  faqDetail: {
    id: -1,
    name: "",
    title: "",
    customerServiceCategory: {
      id: -1,
      title: "",
      createdAt: "",
      deletedAt: "",
      status: -1,
    },
    status: "active",
    content: "",
    type: "faq",
    createdAt: "",
    views: "",
    updatedAt: "",
    deletedAt: "",
    customerServiceCategoryId: -1,
  },
  bodyDetail: {
    id: -1,
    name: "",
    title: "",
    customerServiceCategoryId: -1,
    status: "",
    content: "",
    type: "faq",
  },
  loading: true,
  filters: {
    total: 0,
    page: 1,
    take: DEFAULT_PAGE_LIMIT,
    totalPage: 1,
    fromTime: "",
    toTime: "",
    categoryId: -1,
    search: "",
  },
};

export const fetchPostList = createAsyncThunk(
  "fetch/postList",
  async (params: TFaqRequestOption) => {
    const res = await faqAPI.getPostList(params);
    return res.data;
  },
);

const createNewFaq = createAsyncThunk(
  "create/NewFaq",
  async (body: TFaqOptionDetail, { rejectWithValue }) => {
    body.customerServiceCategoryId = +body.customerServiceCategoryId;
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
  },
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
  },
);

const fetchFaqDetail = createAsyncThunk("fetch/FaqDetail", async (params: TFaqDetailRequest) => {
  const res = await faqAPI.fetchFaqDetail(params);
  return res.data;
});

const updateFaqDetail = createAsyncThunk("update/FaqDetail", async (params: TFaqOptionDetail) => {
  params.customerServiceCategoryId = +params.customerServiceCategoryId;
  const res = await faqAPI.updateFaqDetail(params);
  return res;
});

const _resetState: CaseReducer<TFaqState> = (state) => {
  state.listFaq = initialState.listFaq;
  state.bodyDetail = { ...initialState.bodyDetail };
  state.loading = true;
  state.filters = {
    ...initialState.filters,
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
  state.faqDetail = { ...initialState.faqDetail };
};

const _resetBodyDetail: CaseReducer<TFaqState> = (state) => {
  state.bodyDetail = {
    id: -1,
    name: "",
    title: "",
    customerServiceCategoryId: -1,
    status: "",
    content: "",
    type: "faq",
  };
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
    resetBodyDetail: _resetBodyDetail,
    resetAdding: _resetAdding,
    resetUpdating: _resetUpdating,
    resetDeleting: _resetDeleting,
    setLoading: _setLoading,
    setFilter: _setFilter,
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchPostList.fulfilled, (state, action) => {
        state.listFaq = action.payload;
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
      const {
        id,
        name,
        title,
        customerServiceCategory,
        status,
        content,
        customerServiceCategoryId,
      } = action.payload;
      state.faqDetail = action.payload;
      const body = {
        id,
        name,
        title,
        customerServiceCategory,
        status,
        content,
        customerServiceCategoryId,
      };
      state.bodyDetail = { ...state.bodyDetail, ...body };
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
