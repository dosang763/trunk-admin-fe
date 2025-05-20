import { CaseReducer, createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import moment from "moment";
import { TActionStage } from "../../classes/API";
import { IUserSanctions } from "../memberSanctions/memberSanctionsAPI";
import { TUserListOption } from "../user/userAPI";
import notificationsAPI, {
  TBodyDeleteUserIdIndividual,
  TDeleteNotificationBody,
  TNotificationsBody,
  TNotificationsDetailsParams,
  TNotificationsOptionsDetail,
  TNotificationsParams,
} from "./notificationsAPI";

export interface TNotificationsFilter {
  page: number;
  take: number;
  status: string;
  type: "all_user" | "individual" | string;
  total?: number;
}

type TFilterAction = {
  page?: number;
  take?: number;
  status?: string;
  total?: number;
  type?: "all_user" | "individual" | string;
};

export type TUserIndividual = {
  id: number;
  email: string;
  social: {
    id: number;
    userId: number;
    socialId: string;
    socialName: string;
    type: string;
    createdAt: string;
    updatedAt: string;
  };
  userSanctions?: IUserSanctions | null;
};

export type TDataListNotifications = {
  id: number;
  adminId: number;
  title: string;
  name: string;
  description: string;
  views: number;
  status: string;
  createdAt: string;
  updatedAt: string | null;
  deletedAt: string | null;
  admin: {
    username: string;
  };
  publishDate: string;
  userIds: string;
  endTheActiveTime: string;
  startTheActiveTime: string;
  users: TUserIndividual[];
};

export type TNotifications = {
  data: TDataListNotifications[];
  page: number;
  size: number;
  totalPage: number;
  totalRow: number;
};

export type TOptionsDetails = {
  response?: string;
  status?: string;
  from?: string;
  to?: string;
  userIds?: string[];
};

type TNotificationsState = {
  filters: TNotificationsFilter;
  listDelete: boolean[];
  listNotifications: TDataListNotifications[];
  notificationsDetail: TDataListNotifications;
  bodyDetail: TNotificationsOptionsDetail;
  bUpdating?: TActionStage;
  bAdding?: TActionStage;
  bDeleting?: TActionStage;
  loading: boolean;
  userListId: number[];
  currentType: "all_user" | "individual" | string;
  listUserIdIndividual: TUserIndividual[];
  bDeletingUserId?: TActionStage;
  listUserIdRegistrationIndividual: TUserIndividual[];
};

const initialState: TNotificationsState = {
  loading: false,
  filters: {
    page: 1,
    take: 20,
    status: "all",
    total: -1,
    type: "all_user",
  },
  listNotifications: [],
  listDelete: [],
  notificationsDetail: {
    id: -1,
    adminId: -1,
    title: "",
    name: "",
    description: "",
    views: -1,
    status: "",
    createdAt: "",
    updatedAt: "",
    deletedAt: "",
    admin: {
      username: "",
    },
    publishDate: "",
    userIds: "",
    startTheActiveTime: "",
    endTheActiveTime: "",
    users: [],
  },
  bodyDetail: {
    name: "",
    description: "",
    title: "",
    status: "",
    id: -1,
  },
  userListId: [],
  currentType: "all_user",
  listUserIdIndividual: [],
  listUserIdRegistrationIndividual: [],
};

const fetchNotifications = createAsyncThunk(
  "fetch/questionAndAnswer",
  async (params: TNotificationsParams) => {
    const res = await notificationsAPI.fetchNotifications(params);
    return res.data;
  },
);

const fetchListUserId = createAsyncThunk("fetch/listUserId", async (params: TUserListOption) => {
  const res = await notificationsAPI.fetchUserListId(params);
  return res.data;
});

const fetchNotificationsDetail = createAsyncThunk(
  "fetch/notificationsDetail",
  async (params: TNotificationsDetailsParams) => {
    const res = await notificationsAPI.fetchNotificationsDetail(params);
    return res.data;
  },
);

const updateNotificationsDetail = createAsyncThunk(
  "update/notificationsDetail",
  async (params: TNotificationsOptionsDetail) => {
    const res = await notificationsAPI.updateNotificationsDetail(params);
    return res;
  },
);

const addNotifications = createAsyncThunk(
  "add/notifications",
  async (params: TNotificationsBody) => {
    const res = await notificationsAPI.addNotification(params);
    return res;
  },
);

const deleteNotification = createAsyncThunk(
  "delete/notification",
  async (params: TDeleteNotificationBody) => {
    const res = await notificationsAPI.deleteNotification(params);
    return res;
  },
);

const deleteUserIdIndividual = createAsyncThunk(
  "delete/userIdIndividual",
  async (params: TBodyDeleteUserIdIndividual) => {
    const res = await notificationsAPI.deleteUserIdNotification(params);
    return res;
  },
);

const _changeStatusDelete: CaseReducer<TNotificationsState, PayloadAction<number>> = (
  state,
  action,
) => {
  state.listDelete[action.payload] = !state.listDelete[action.payload];
};

const _handleChangeFilter: CaseReducer<TNotificationsState, PayloadAction<TFilterAction>> = (
  state,
  action,
) => {
  state.filters = {
    ...state.filters,
    ...action.payload,
  };
};

const _handleChangeOptionsDetail: CaseReducer<
  TNotificationsState,
  PayloadAction<TOptionsDetails>
> = (state, action) => {
  state.bodyDetail = {
    ...state.bodyDetail,
    ...action.payload,
  };
};

const _resetBodyDetail: CaseReducer<TNotificationsState> = (state) => {
  state.bodyDetail = {
    name: "",
    description: "",
    title: "",
    status: "",
    id: -1,
  };
};

const _resetUpdating: CaseReducer<TNotificationsState> = (state) => {
  state.bUpdating = undefined;
};

const _resetDeleting: CaseReducer<TNotificationsState> = (state) => {
  state.bDeleting = undefined;
};
const _resetAdding: CaseReducer<TNotificationsState> = (state) => {
  state.bAdding = undefined;
};
const _resetDeletingUserId: CaseReducer<TNotificationsState> = (state) => {
  state.bDeletingUserId = undefined;
};

const _resetState: CaseReducer<
  TNotificationsState,
  PayloadAction<"all_user" | "individual" | string | undefined>
> = (state, action) => {
  state.filters = { ...initialState.filters };
  if (action.payload) {
    state.filters = {
      ...state.filters,
      type: action.payload,
    };
  }
  state.currentType = "all_user";
  state.listNotifications = [];
  state.listDelete = [];
  state.notificationsDetail = { ...initialState.notificationsDetail };
  state.bodyDetail = { ...initialState.bodyDetail };
};

const _handleSetLoading: CaseReducer<TNotificationsState, PayloadAction<boolean>> = (
  state,
  action,
) => {
  state.loading = action.payload;
};

const _setCurrentType: CaseReducer<TNotificationsState, PayloadAction<string>> = (
  state,
  action,
) => {
  state.currentType = action.payload;
};

const _handleChangeUserIds: CaseReducer<TNotificationsState, PayloadAction<number[]>> = (
  state,
  action,
) => {
  state.userListId = action.payload;
};

const _handleChangeListUserIdRegistrationIndividual: CaseReducer<
  TNotificationsState,
  PayloadAction<TUserIndividual[]>
> = (state, action) => {
  state.listUserIdRegistrationIndividual = action.payload;
};

const _resetFilter: CaseReducer<TNotificationsState> = (state) => {
  state.filters = {
    ...initialState.filters,
  };
};

const adminNotificationsSlice = createSlice({
  name: "adminNotificationsSlice",
  initialState,
  reducers: {
    changeStatusDelete: _changeStatusDelete,
    handleChangeFilter: _handleChangeFilter,
    handleChangeOptionsDetail: _handleChangeOptionsDetail,
    resetUpdating: _resetUpdating,
    resetDeleting: _resetDeleting,
    resetAdding: _resetAdding,
    resetBodyDetail: _resetBodyDetail,
    resetState: _resetState,
    handleSetLoading: _handleSetLoading,
    setCurrentType: _setCurrentType,
    resetDeletingUserId: _resetDeletingUserId,
    handleChangeUserIds: _handleChangeUserIds,
    handleChangeListUserIdRegistrationIndividual: _handleChangeListUserIdRegistrationIndividual,
    resetFilter: _resetFilter,
  },
  extraReducers: (builder) => {
    builder.addCase(fetchNotifications.fulfilled, (state, action) => {
      const { data, totalRow } = action.payload;
      state.listNotifications = data;
      state.filters.total = totalRow;
      state.loading = false;
    });
    builder.addCase(fetchNotificationsDetail.fulfilled, (state, action) => {
      const {
        id,
        name,
        status,
        title,
        description,
        startTheActiveTime,
        endTheActiveTime,
        userIds,
        users,
      } = action.payload;
      state.notificationsDetail = action.payload;
      const body = {
        id,
        name,
        status,
        title,
        description,
        from: moment(startTheActiveTime).utc().format("YYYY-MM-DD"),
        to: moment(endTheActiveTime).utc().format("YYYY-MM-DD"),
        userIds: JSON.parse(userIds),
      };
      state.bodyDetail = { ...state.bodyDetail, ...body };
      state.userListId = JSON.parse(userIds);
      state.listUserIdIndividual = users ? [...users] : [];
    });
    builder.addCase(updateNotificationsDetail.fulfilled, (state) => {
      state.bUpdating = "fulfilled";
    });
    builder.addCase(updateNotificationsDetail.rejected, (state) => {
      state.bUpdating = "rejected";
    });
    builder.addCase(deleteNotification.fulfilled, (state) => {
      state.bDeleting = "fulfilled";
    });
    builder.addCase(deleteNotification.rejected, (state) => {
      state.bDeleting = "rejected";
    });
    builder.addCase(addNotifications.fulfilled, (state) => {
      state.bAdding = "fulfilled";
    });
    builder.addCase(addNotifications.rejected, (state) => {
      state.bAdding = "rejected";
    });
    builder.addCase(fetchListUserId.fulfilled, (state, action) => {
      state.listUserIdRegistrationIndividual = action.payload;
      state.userListId = action.payload.map((ele) => ele.id);
    });
    builder.addCase(deleteUserIdIndividual.fulfilled, (state) => {
      state.bDeletingUserId = "fulfilled";
    });
    builder.addCase(deleteUserIdIndividual.rejected, (state) => {
      state.bDeletingUserId = "rejected";
    });
  },
});

export const adminNotificationsActions = adminNotificationsSlice.actions;
export const adminNotificationsAsyncActions = {
  fetchNotifications,
  fetchNotificationsDetail,
  updateNotificationsDetail,
  deleteNotification,
  addNotifications,
  fetchListUserId,
  deleteUserIdIndividual,
};

export default adminNotificationsSlice.reducer;
