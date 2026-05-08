import { CaseReducer, PayloadAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { AuthorEditLogs, AuthorInfo, AuthorParams, AuthorRegistrationRequest } from "./authorType";
import authorApi from "./authorApi";
import { TError } from "../../../classes/API";
import { EWebtoonComicsPaymentFormatFilter } from "../comic/comicSlice";

export enum SearchBy {
  AUTHOR = "author",
  TOOTHREE_LINKED_ID = "toothree_linked_id",
}

export enum SearchPaymentStatus {
  ALL = "all",
  PAYMENT_REQUEST = "payment_request",
  PAYMENT_COMPELETED = "payment_completed",
}

export type AuthorFilter = {
  page: number;
  limit: number;
  paymentStatus?: SearchPaymentStatus;
  paymentFormat?: EWebtoonComicsPaymentFormatFilter;
  fromTime?: string;
  toTime?: string;
  searchBy?: SearchBy;
  search?: string;
  isSearchAbsolute: boolean;
  dateFilter?: string;
};

type AuthorState = {
  searchFilter: AuthorFilter;
  authors: AuthorInfo[];
  authorEditLogs: AuthorEditLogs[];
  author: AuthorInfo | null;
  authorTotal: number;
};

export const initialStateAuthor: AuthorState = {
  searchFilter: {
    page: 1,
    limit: 10,
    paymentStatus: SearchPaymentStatus.ALL,
    paymentFormat: EWebtoonComicsPaymentFormatFilter.ALL,
    fromTime: "",
    toTime: "",
    searchBy: SearchBy.AUTHOR,
    search: "",
    isSearchAbsolute: false,
    dateFilter: "",
  },
  authors: [],
  authorEditLogs: [],
  author: null,
  authorTotal: 0,
};

const _setSearchFilter: CaseReducer<AuthorState, PayloadAction<AuthorFilter>> = (state, action) => {
  state.searchFilter = action.payload;
};

const _clearAuthor: CaseReducer<AuthorState> = (state) => {
  state.author = null;
};

const _resetState: CaseReducer<AuthorState> = (state) => {
  state.searchFilter = initialStateAuthor.searchFilter;
  state.authors = initialStateAuthor.authors;
  state.author = initialStateAuthor.author;
  state.authorTotal = initialStateAuthor.authorTotal;
  state.authorEditLogs = initialStateAuthor.authorEditLogs;
};

export const getAllAuthors = createAsyncThunk("content/getAllAuthors", (_, { rejectWithValue }) => {
  const res = authorApi
    .getAllAuthors({})
    .then((response) => {
      return response.data.data;
    })
    .catch((err) => {
      const error: TError = {
        status: err.response?.status,
      };
      return rejectWithValue({ error });
    });
  return res;
});

export const getAuthors = createAsyncThunk(
  "content/getAuthors",
  (params: AuthorParams, { rejectWithValue }) => {
    const res = authorApi
      .getAuthors(params)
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

export const getAuthorEditLogs = createAsyncThunk(
  "content/getAuthorEditLogs",
  (authorId: number, { rejectWithValue }) => {
    const res = authorApi
      .getAuthorEditLogs(authorId)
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

export const getAuthorDetail = createAsyncThunk(
  "content/getAuthorDetail",
  (authorId: number, { rejectWithValue }) => {
    const res = authorApi
      .getAuthorDetail(authorId)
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

export const createAuthor = createAsyncThunk(
  "content/createAuthor",
  async (params: AuthorRegistrationRequest) => {
    const res = await authorApi.createAuthor(params);
    return res;
  }
);

const authorSlice = createSlice({
  name: "author",
  initialState: initialStateAuthor,
  reducers: {
    setSearchFilter: _setSearchFilter,
    clearAuthor: _clearAuthor,
    resetState: _resetState,
  },
  extraReducers: (builder) => {
    builder
      .addCase(getAuthors.fulfilled, (state, action) => {
        state.authors = action.payload.data.authors;
        state.authorTotal = action.payload.data.total;
      })
      .addCase(getAuthors.rejected, (state) => {
        state.authors = [];
        state.authorTotal = 0;
      })
      .addCase(getAllAuthors.fulfilled, (state, action) => {
        state.authors = action.payload;
      })
      .addCase(getAllAuthors.rejected, (state) => {
        state.authors = [];
        state.authorTotal = 0;
      })
      .addCase(getAuthorEditLogs.fulfilled, (state, action) => {
        state.authorEditLogs = action.payload;
      })
      .addCase(getAuthorDetail.fulfilled, (state, action) => {
        state.author = action.payload.data;
      })
      .addCase(getAuthorDetail.rejected, (state) => {
        state.author = null;
      });
  },
});

export const authorActions = authorSlice.actions;
export const authorAsyncActions = {
  getAllAuthors,
  getAuthors,
  createAuthor,
  getAuthorDetail,
  getAuthorEditLogs,
};

export default authorSlice.reducer;
