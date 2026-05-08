import { CaseReducer, createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import questionAndAnswerAPI, {
  TQuestionAndAnswerDetailByUserParams,
  TQuestionAndAnswerDetailsParams,
  TQuestionAndAnswerOptionsDetails,
  TQuestionAndAnswerParams,
} from "./questionAndAnswerAPI";
import { IFromOrToUser } from "../../user/userAPI";
import { TFilePitch } from "@/app/features/customerService/question-answer/components/QuestionAndAnswerDetail";
import { TActionStage } from "@/app/classes/API";
import { TErrorResponse } from "@/app/shared/types/type";
import { AxiosError } from "axios";
import { SettingGroup } from "@/app/utils/enum";
import adminSettingAPI from "../../configuration/adminSettingAPI";

export type TStatusQA =
  | "pending"
  | "processing"
  | "complete"
  | "complete_add"
  | "automatedReply"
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
  limit: number;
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
  subject: string;
  description: string;
  files: string[] | null;
  createdAt: string;
  updatedAt: string;
  user: IFromOrToUser;
  responses: TResQuestion[];
  responseCheckTime: string | null;
  isRead: string;
  AdminResponseTime: string | null;
  responseTimeUserRead: string | null;
  assignedAdmin: AssignedAdmin | null;
  attachments: string[] | null;
};
export type AssignedAdmin = {
  id: number;
  username: string;
  email: string;
};

export type TListQuestion = {
  data: TDataListQuestion[];
  page: number;
  limit: number;
  total: number;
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
  bUpdatingMessage?: TErrorResponse | null;
  loading: boolean;
  statisticsQA: TStatisticsQA;
  currentPage?: number;
  currentSize?: number;

  isReplyAuto: boolean;
  contentReplyAuto: string;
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
    limit: 20,
    total: 0,
    isRead: "all",
  },
  listQuestion: [],
  listDelete: [],
  questionAndAnswerDetail: {
    id: -1,
    userId: -1,
    subject: "",
    description: "",
    files: [],
    createdAt: "",
    updatedAt: "",
    user: {
      id: -1,
      email: "",
      socialId: "",
      signUpMethod: "",
    },
    responses: [],
    responseCheckTime: null,
    isRead: "",
    AdminResponseTime: null,
    responseTimeUserRead: null,
    assignedAdmin: null,
    attachments: [],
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
  bUpdatingMessage: null,
  isReplyAuto: false,
  contentReplyAuto: "",
};

const fetchQuestionAndAnswer = createAsyncThunk(
  "fetch/questionAndAnswer",
  async (params: Partial<TQuestionAndAnswerParams>) => {
    const res = await questionAndAnswerAPI.fetchQuestionAndAnswer(params);
    return res.data;
  }
);

const fetchQuestionAndAnswerDetail = createAsyncThunk(
  "fetch/questionAndAnswerDetail",
  async (params: TQuestionAndAnswerDetailsParams) => {
    const res = await questionAndAnswerAPI.fetchQuestionAndAnswerDetails(params);
    return res.data;
  }
);

const fetchQuestionAndAnswerDetailById = createAsyncThunk(
  "fetch/questionAndAnswerDetailById",
  async (params: TQuestionAndAnswerDetailByUserParams) => {
    const res = await questionAndAnswerAPI.fetchQuestionAndAnswerDetailById(params);
    return res.data;
  }
);

const fetchQuestionAndAnswerStatistics = createAsyncThunk(
  "fetch/questionAnswerStatistics",
  async () => {
    const res = await questionAndAnswerAPI.fetchStatisticsAnalyse({});
    return res.data;
  }
);

const updateQuestionAndAnserDetail = createAsyncThunk(
  "update/questionAndAnserDetail",
  async (params: TQuestionAndAnswerOptionsDetails, { rejectWithValue }) => {
    try {
      const res = await questionAndAnswerAPI.updateQuestionAndAnswerDetails(params);
      return res.data;
    } catch (err) {
      if (err instanceof AxiosError) {
        return rejectWithValue(err.response?.data);
      }
      return rejectWithValue(err);
    }
  }
);
const addNewReponse = createAsyncThunk(
  "add/newResponse",
  async (params: TQuestionAndAnswerOptionsDetails) => {
    const res = await questionAndAnswerAPI.addNewResponse(params);
    return res.data;
  }
);
const fetchAutoReply = createAsyncThunk("questionAndAnswer/fetchAutoReply", async () => {
  const res = await adminSettingAPI.fetchSettingByGroup({
    group: SettingGroup.SUPPORT_AUTO_REPLY,
  });
  return res.data.data;
});

const _changeStatusDelete: CaseReducer<TQuestionAndAnswerState, PayloadAction<number>> = (
  state,
  action
) => {
  state.listDelete[action.payload] = !state.listDelete[action.payload];
};

const _handleChangeFilter: CaseReducer<
  TQuestionAndAnswerState,
  PayloadAction<TQuestionAndAnswerFilters>
> = (state, action) => {
  state.filters = action.payload;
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
  action
) => {
  state.bodyDetail.push(action.payload);
};

const _resetUpdating: CaseReducer<TQuestionAndAnswerState> = (state) => {
  state.bUpdating = undefined;
  state.bUpdatingMessage = null;
};

const _resetBodyDetail: CaseReducer<TQuestionAndAnswerState> = (state) => {
  state.bodyDetail = initialState.bodyDetail;
};

const _resetQuestionAnswerDetail: CaseReducer<TQuestionAndAnswerState> = (state) => {
  state.questionAndAnswerDetail = {
    id: -1,
    userId: -1,
    subject: "",
    description: "",
    files: [],
    createdAt: "",
    updatedAt: "",
    user: {
      id: -1,
      email: "",
      socialId: "",
      signUpMethod: "",
    },
    responses: [],
    responseCheckTime: null,
    isRead: "",
    AdminResponseTime: null,
    responseTimeUserRead: null,
    assignedAdmin: null,
    attachments: [],
  };
};

const _resetState: CaseReducer<
  TQuestionAndAnswerState,
  PayloadAction<{ currentPage: number; currentSize: number }>
> = () => {
  return initialState;
};

const _handleSetLoading: CaseReducer<TQuestionAndAnswerState, PayloadAction<boolean>> = (
  state,
  action
) => {
  state.loading = action.payload;
};

const _setCurrentPage: CaseReducer<TQuestionAndAnswerState, PayloadAction<number>> = (
  state,
  action
) => {
  state.currentPage = action.payload;
};

const _setCurrentSize: CaseReducer<TQuestionAndAnswerState, PayloadAction<number>> = (
  state,
  action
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
      const { data, total } = action.payload.data;
      state.listQuestion = data;
      state.filters.total = total;
      state.loading = false;
    });
    builder.addCase(fetchQuestionAndAnswerDetail.fulfilled, (state, action) => {
      const { responses } = action.payload.data;
      const mainUpdatedAt = action.payload.data.updatedAt;

      state.questionAndAnswerDetail = action.payload.data;
      if (responses?.length) {
        const dataBodyDetail = responses.map((item) => {
          return {
            id: item.id,
            status: item.status,
            response: item.response,
            createdAt: item.createdAt,
            updatedAt: mainUpdatedAt,
            responseCompletedTime: item.responseCompletedTime,
            admin: item.admin,
            files: item.files.map((file) => ({
              url: file,
            })),
          };
        });
        state.bodyDetail = dataBodyDetail;
      } else {
        state.bodyDetail = initialState.bodyDetail;
      }
    });
    builder.addCase(fetchQuestionAndAnswerDetailById.fulfilled, (state, action) => {
      const { data, total } = action.payload.data;
      state.listQuestion = data;
      state.filters.total = total;
      state.loading = false;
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
      .addCase(updateQuestionAndAnserDetail.rejected, (state, action) => {
        state.bUpdating = "rejected";
        state.bUpdatingMessage = action.payload as TErrorResponse;
      });
    builder.addCase(fetchAutoReply.fulfilled, (state, action) => {
      const metaData = Object.values(action.payload.metadata);
      const foundAutoReply = metaData.find((ele) => ele.key === "enabled");
      const foundAutoReplyContent = metaData.find((ele) => ele.key === "content");
      if (foundAutoReply && foundAutoReplyContent) {
        state.isReplyAuto = foundAutoReply.value === "true";
        state.contentReplyAuto = foundAutoReplyContent.value;
      }
    });
  },
});

export const adminQuestionAndAnswerActions = adminQuestionAndAnswerSlice.actions;
export const adminQuestionAndAnswerAsyncActions = {
  fetchQuestionAndAnswer,
  fetchQuestionAndAnswerDetail,
  fetchQuestionAndAnswerDetailById,
  fetchQuestionAndAnswerStatistics,
  updateQuestionAndAnserDetail,
  addNewReponse,
  fetchAutoReply,
};

export default adminQuestionAndAnswerSlice.reducer;
