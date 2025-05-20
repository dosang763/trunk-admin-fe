import { CaseReducer, createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import { TActionStage } from "../../classes/API";
import { TFilePitch } from "../../components/QuestionAndAnswerDetail";
import { ISocial } from "../user/userSlice";
import questionAndAnswerAPI, {
  TQuestionAndAnswerDetailsParams,
  TQuestionAndAnswerOptionsDetails,
  TQuestionAndAnswerParams,
} from "./questionAndAnswerAPI";
import { IFromOrToUser } from "../user/userAPI";

export type TStatusQA =
  | "pending"
  | "processing"
  | "complete"
  | "complete_add"
  | "automated_reply"
  | "unanswered";

export type TStatusQAFilter = "all" | TStatusQA;

export interface TQuestionAndAnswerFilters {
  dateType: string;
  fromTime: string;
  toTime: string;
  status: TStatusQAFilter;
  searchType: string;
  keyword: string;
  page: number;
  take: number;
  isRead: string;
  total?: number;
}

type TFilterAction = {
  dateType?: string;
  fromTime?: string;
  toTime?: string;
  status?: TStatusQAFilter;
  searchType?: string;
  keyword?: string;
};

export type TResQuestion = {
  id: number;
  adminId: number;
  questionId: number;
  response: string;
  completedDate: string | null;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  admin: {
    username: string;
  };
  status: TStatusQA;
  responseCompletedTime: string | null;
  files: string[];
};

export type TDataListQuestion = {
  id: number;
  userId: number;
  title: string;
  description: string;
  files: string[] | null;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  user: IFromOrToUser;
  res: TResQuestion[];
  responseCheckTime: string | null;
  responseCompletedTime: string | null;
  isRead: string;
};

export type TListQuestion = {
  data: TDataListQuestion[];
  page: number;
  size: number;
  totalPage: number;
  totalRow: number;
};

export type TOptionsDetails = {
  id: number | null;
  status: TStatusQA;
  response: string;
  admin?: {
    username: string;
  };
  createdAt?: string;
  updatedAt?: string;
  responseCompletedTime?: string | null;
  files?: TFilePitch[];
  isLoading?: boolean;
  defaultReplyFiles?: string[];
};

interface IChangeOptionsDetails {
  index: number;
  id?: number;
  status?: TStatusQA;
  response?: string;
  admin?: {
    username: string;
  };
  createdAt?: string;
  updatedAt?: string;
  responseCompletedTime?: string | null;
  files?: TFilePitch[];
  isLoading?: boolean;
  defaultReplyFiles?: string[];
}

export type TStatisticsQA = {
  countIsRead: string;
  countStatusPending: string;
};

type TQuestionAndAnswerState = {
  filters: TQuestionAndAnswerFilters;
  listDelete: boolean[];
  listQuestion: TDataListQuestion[];
  questionAndAnswerDetail: TDataListQuestion;
  bodyDetail: TOptionsDetails[];
  bUpdating?: TActionStage;
  loading: boolean;
  statisticsQA: TStatisticsQA;
  currentPage?: number;
  currentSize?: number;
};

const initialState: TQuestionAndAnswerState = {
  filters: {
    dateType: "submit_date",
    fromTime: "",
    toTime: "",
    status: "all",
    searchType: "title",
    keyword: "",
    page: 1,
    take: 20,
    total: 0,
    isRead: "all",
  },
  listQuestion: [],
  listDelete: [],
  questionAndAnswerDetail: {
    id: -1,
    userId: -1,
    title: "",
    description: "",
    files: [],
    createdAt: "",
    updatedAt: "",
    deletedAt: "",
    user: {
      id: -1,
      email: "",
      social: null,
    },
    res: [],
    responseCheckTime: null,
    responseCompletedTime: null,
    isRead: "",
  },
  bodyDetail: [
    {
      id: null,
      status: "unanswered",
      response: "",
      files: [],
      isLoading: false,
    },
  ],
  loading: false,
  statisticsQA: {
    countIsRead: "",
    countStatusPending: "",
  },
  currentPage: 1,
  currentSize: 20,
};

const fetchQuestionAndAnswer = createAsyncThunk(
  "fetch/questionAndAnswer",
  async (params: TQuestionAndAnswerParams) => {
    const res = await questionAndAnswerAPI.fetchQuestionAndAnswer(params);
    return res.data;
  },
);

const fetchQuestionAndAnswerDetail = createAsyncThunk(
  "fetch/questionAndAnswerDetail",
  async (params: TQuestionAndAnswerDetailsParams) => {
    const res = await questionAndAnswerAPI.fetchQuestionAndAnswerDetails(params);
    return res.data;
  },
);

const fetchQuestionAndAnswerStatistics = createAsyncThunk(
  "fetch/questionAnswerStatistics",
  async () => {
    const res = await questionAndAnswerAPI.fetchStatisticsAnalyse({});
    return res.data;
  },
);

const updateQuestionAndAnserDetail = createAsyncThunk(
  "update/questionAndAnserDetail",
  async (params: TQuestionAndAnswerOptionsDetails) => {
    const res = await questionAndAnswerAPI.updateQuestionAndAnswerDetails(params);
    return res.data;
  },
);

const addNewReponse = createAsyncThunk(
  "add/newResponse",
  async (params: TQuestionAndAnswerOptionsDetails) => {
    const res = await questionAndAnswerAPI.addNewResponse(params);
    return res.data;
  },
);

const _changeStatusDelete: CaseReducer<TQuestionAndAnswerState, PayloadAction<number>> = (
  state,
  action,
) => {
  state.listDelete[action.payload] = !state.listDelete[action.payload];
};

const _handleChangeFilter: CaseReducer<TQuestionAndAnswerState, PayloadAction<TFilterAction>> = (
  state,
  action,
) => {
  state.filters = {
    ...state.filters,
    ...action.payload,
  };
};

const _handleChangeOptionsDetail: CaseReducer<
  TQuestionAndAnswerState,
  PayloadAction<IChangeOptionsDetails>
> = (state, action) => {
  state.bodyDetail[action.payload.index] = {
    ...state.bodyDetail[action.payload.index],
    ...action.payload,
  };
};

const _addNewFormReply: CaseReducer<TQuestionAndAnswerState, PayloadAction<TOptionsDetails>> = (
  state,
  action,
) => {
  state.bodyDetail.push(action.payload);
};

const _resetUpdating: CaseReducer<TQuestionAndAnswerState> = (state) => {
  state.bUpdating = undefined;
};

const _resetBodyDetail: CaseReducer<TQuestionAndAnswerState> = (state) => {
  state.bodyDetail = initialState.bodyDetail;
};

const _resetQuestionAnswerDetail: CaseReducer<TQuestionAndAnswerState> = (state) => {
  state.questionAndAnswerDetail = {
    id: -1,
    userId: -1,
    title: "",
    description: "",
    files: [],
    createdAt: "",
    updatedAt: "",
    deletedAt: "",
    user: {
      id: -1,
      email: "",
      social: null,
    },
    res: [],
    responseCheckTime: null,
    responseCompletedTime: null,
    isRead: "",
  };
};

const _resetState: CaseReducer<
  TQuestionAndAnswerState,
  PayloadAction<{ currentPage: number; currentSize: number }>
> = (state, action) => {
  state.questionAndAnswerDetail = {
    ...initialState.questionAndAnswerDetail,
  };
  state.bodyDetail = initialState.bodyDetail;
  state.filters = {
    ...initialState.filters,
  };
  if (action.payload) {
    state.filters.page = action.payload.currentPage;
    state.filters.take = action.payload.currentSize;
  }
  state.listQuestion = [];
  state.listDelete = [];
  state.loading = false;
};

const _handleSetLoading: CaseReducer<TQuestionAndAnswerState, PayloadAction<boolean>> = (
  state,
  action,
) => {
  state.loading = action.payload;
};

const _setCurrentPage: CaseReducer<TQuestionAndAnswerState, PayloadAction<number>> = (
  state,
  action,
) => {
  state.currentPage = action.payload;
};

const _setCurrentSize: CaseReducer<TQuestionAndAnswerState, PayloadAction<number>> = (
  state,
  action,
) => {
  state.currentSize = action.payload;
};

const adminQuestionAndAnswerSlice = createSlice({
  name: "adminQuestionAndAnswerSlice",
  initialState,
  reducers: {
    changeStatusDelete: _changeStatusDelete,
    handleChangeFilter: _handleChangeFilter,
    handleChangeOptionsDetail: _handleChangeOptionsDetail,
    resetUpdating: _resetUpdating,
    handleSetLoading: _handleSetLoading,
    resetBodyDetail: _resetBodyDetail,
    resetQuestionAnswerDetail: _resetQuestionAnswerDetail,
    resetState: _resetState,
    addNewFormReply: _addNewFormReply,
    setCurrentPage: _setCurrentPage,
    setCurrentSize: _setCurrentSize,
  },
  extraReducers: (builder) => {
    builder.addCase(fetchQuestionAndAnswer.fulfilled, (state, action) => {
      const { data, totalRow } = action.payload;
      state.listQuestion = data;
      state.filters.total = totalRow;
      state.loading = false;
    });
    builder.addCase(fetchQuestionAndAnswerDetail.fulfilled, (state, action) => {
      const { res } = action.payload;
      state.questionAndAnswerDetail = action.payload;
      if (res.length) {
        const dataBodyDetail = res.map((item) => {
          return {
            id: item.id,
            status: item.status,
            response: item.response,
            createdAt: item.createdAt,
            updatedAt: item.updatedAt,
            responseCompletedTime: item.responseCompletedTime,
            admin: item.admin,
            defaultReplyFiles: item.files,
          };
        });
        state.bodyDetail = dataBodyDetail;
      } else {
        state.bodyDetail = initialState.bodyDetail;
      }
    });
    builder
      .addCase(addNewReponse.fulfilled, (state) => {
        state.bUpdating = "fulfilled";
      })
      .addCase(addNewReponse.rejected, (state) => {
        state.bUpdating = "rejected";
      });
    builder.addCase(fetchQuestionAndAnswerStatistics.fulfilled, (state, action) => {
      state.statisticsQA = action.payload;
    });
    builder
      .addCase(updateQuestionAndAnserDetail.fulfilled, (state) => {
        state.bUpdating = "fulfilled";
      })
      .addCase(updateQuestionAndAnserDetail.rejected, (state) => {
        state.bUpdating = "rejected";
      });
  },
});

export const adminQuestionAndAnswerActions = adminQuestionAndAnswerSlice.actions;
export const adminQuestionAndAnswerAsyncActions = {
  fetchQuestionAndAnswer,
  fetchQuestionAndAnswerDetail,
  fetchQuestionAndAnswerStatistics,
  updateQuestionAndAnserDetail,
  addNewReponse,
};

export default adminQuestionAndAnswerSlice.reducer;
