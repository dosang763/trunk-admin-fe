import { CaseReducer, createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import { TActionStage } from "../../../classes/API";
import { IUserSanctions } from "../../memberSanctions/memberSanctionsAPI";
import { TUserListOption } from "../../user/userAPI";
import notificationsAPI, {
  TBodyDeleteUserIdIndividual,
  TDeleteNotificationBody,
  TNotificationIndividualBody,
  TNotificationsBody,
  TNotificationsDetailsParams,
  TNotificationsOptionsDetail,
} from "../notificationsAPI";
import notificationsAPI1, { TNotificationsParams } from "./notificationsAPI1";
import { NOTIFICATION_TYPE } from "@/app/constants/constant";
import { STATUS, TYPE_NOTIFICATION } from "@/app/utils/enum";

export interface TNotificationsFilter {
  page: number;
  limit: number;
  status: STATUS | "";
  total?: number;
  notificationType: TYPE_NOTIFICATION | "";
}

export type TUserIndividual = {
  id: number;
  email: string;
  social?: {
    id: number;
    userId: number;
    socialId: string;
    socialName: string;
    type: string;
    createdAt: string;
    updatedAt: string;
  } | null;
  userSanctions?: IUserSanctions | null;
};

export interface TNotifications {
  status: string;
  message: string;
  data: TDataListNotifications[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface TDataListNotifications {
  id: number;
  name: string;
  title: string;
  status: string;
  content: string;
  createdAt: string;
  updatedAt: string;
  viewCount: number;
  recipientCount: number;
}
export interface INotificationDetail {
  status: string;
  message: string;
  data: INotificationDetailData;
}
export interface INotificationDetailData {
  id: number;
  name: string;
  title: string;
  status: string;
  content: string;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  notificationType: string;
  viewCount: number;
}

export interface TUserNotifications {
  status: string;
  message: string;
  data: TDataListUserNotifications[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface TDataListUserNotifications {
  id: number;
  name: string;
  title: string;
  startTime: string;
  endTime: string;
  status: string;
  content: string;
  createdAt: Date;
  updatedAt: Date;
  viewCount: number;
  recipientCount: number;
}

export type TOptionsDetails = {
  response?: string;
  status?: string;
  from?: string;
  to?: string;
  userIds?: string[];
};

export type TCurrentType = (typeof NOTIFICATION_TYPE)[keyof typeof NOTIFICATION_TYPE];

type TNotificationsState = {
  systemfilters: TNotificationsFilter;
  userfilters: TNotificationsFilter;
  listDelete: boolean[];
  listNotifications: TDataListNotifications[];
  listUserNotifications: TDataListUserNotifications[];

  bSystemDeleting?: TActionStage;
  bUserDeleting?: TActionStage;
  bSystemUpdating?: TActionStage;
  bUserUpdating?: TActionStage;
  bSystemAdding?: TActionStage;
  bUserAdding?: TActionStage;

  notificationsDetail: INotificationDetailData;
  bodyDetail: TNotificationsOptionsDetail;

  loading: boolean;
  userListId: number[];
  currentType: TCurrentType;
  listUserIdIndividual: TUserIndividual[];
  bDeletingUserId?: TActionStage;
  listUserIdRegistrationIndividual: TUserIndividual[];
};

const initialState: TNotificationsState = {
  loading: false,
  systemfilters: {
    page: 1,
    limit: 20,
    status: "",
    total: -1,
    notificationType: "",
  },
  userfilters: {
    page: 1,
    limit: 20,
    status: "",
    total: -1,
    notificationType: "",
  },
  listNotifications: [],
  listUserNotifications: [],
  listDelete: [],
  notificationsDetail: {
    viewCount: 0,
    content: "",
    createdAt: "",
    deletedAt: null,
    id: -1,
    name: "",
    status: "",
    title: "",
    updatedAt: "",
    notificationType: "",
  },
  bodyDetail: {
    name: "",
    content: "",
    title: "",
    status: "",
    id: -1,
    notificationType: "",
  },
  userListId: [],
  currentType: "all_user",
  listUserIdIndividual: [],
  listUserIdRegistrationIndividual: [],
};

const fetchSystemNotifications = createAsyncThunk(
  "fetch/fetchSystemNotifications",
  async (params: TNotificationsParams) => {
    const res = await notificationsAPI1.fetchSystemNotifications(params);
    return res.data.data;
  }
);
const fetchUserNotifications = createAsyncThunk(
  "fetch/fetchUserNotifications",
  async (params: TNotificationsParams) => {
    const res = await notificationsAPI1.fetchUserNotifications(params);
    return res.data.data;
  }
);

const fetchListUserId = createAsyncThunk("fetch/listUserId", async (params: TUserListOption) => {
  const res = await notificationsAPI1.fetchUserListId(params);
  const result = (res.data as any)?.data?.allUsersEmailId || [];
  return result;
});

const fetchNotificationsDetail = createAsyncThunk(
  "fetch/notificationsDetail",
  async (params: TNotificationsDetailsParams) => {
    const res = await notificationsAPI1.fetchNotificationsDetail(params);
    return res.data.data;
  }
);

const fetchIndividualNotificationsDetail = createAsyncThunk(
  "fetch/individualNotificationsDetail",
  async (params: TNotificationsDetailsParams) => {
    const res = await notificationsAPI1.fetchIndividualNotificationsDetail(params);
    return res.data.data;
  }
);

const updateNotificationsDetail = createAsyncThunk(
  "update/notificationsDetail",
  async (params: TNotificationsOptionsDetail) => {
    const res = await notificationsAPI.updateNotificationsDetail(params);
    return res;
  }
);
const updateNotificationsDetailUser = createAsyncThunk(
  "update/notificationsDetailUser",
  async (params: TNotificationsOptionsDetail) => {
    const res = await notificationsAPI.updateNotificationsDetailUser(params);
    return res;
  }
);

const addSystemNotifications = createAsyncThunk(
  "add/addSystemNotifications",
  async (params: TNotificationsBody) => {
    const res = await notificationsAPI1.addSystemNotifications(params);
    return res;
  }
);
const addUserNotifications = createAsyncThunk(
  "add/addUserNotifications",
  async (params: TNotificationIndividualBody) => {
    const res = await notificationsAPI1.addUserNotifications(params);
    return res;
  }
);

const deleteSystemNotification = createAsyncThunk(
  "delete/system-notification",
  async (params: TDeleteNotificationBody) => {
    const res = await notificationsAPI1.deleteSystemNotification(params);
    return res;
  }
);
const deleteUserNotification = createAsyncThunk(
  "delete/user-notification",
  async (params: TDeleteNotificationBody) => {
    const res = await notificationsAPI1.deleteUserNotification(params);
    return res;
  }
);

const deleteUserIdIndividual = createAsyncThunk(
  "delete/userIdIndividual",
  async (params: TBodyDeleteUserIdIndividual) => {
    const res = await notificationsAPI.deleteUserIdNotification(params);
    return res;
  }
);

const _changeStatusDelete: CaseReducer<TNotificationsState, PayloadAction<number>> = (
  state,
  action
) => {
  state.listDelete[action.payload] = !state.listDelete[action.payload];
};

const _handleChangeFilter: CaseReducer<TNotificationsState, PayloadAction<TNotificationsFilter>> = (
  state,
  action
) => {
  state.systemfilters = action.payload;
};
const _handleChangeUserFilter: CaseReducer<
  TNotificationsState,
  PayloadAction<Partial<TNotificationsFilter>>
> = (state, action) => {
  state.userfilters = {
    ...state.userfilters,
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
    content: "",
    title: "",
    status: "",
    id: -1,
    notificationType: "",
  };
  // Reset user list when resetting body detail
  state.userListId = [];
  state.listUserIdRegistrationIndividual = [];
};
const _resetNotificationsDetail: CaseReducer<TNotificationsState> = (state) => {
  state.notificationsDetail = initialState.notificationsDetail;
};

const _resetUpdating: CaseReducer<TNotificationsState> = (state) => {
  state.bSystemUpdating = undefined;
  state.bUserUpdating = undefined;
};

const _resetDeleting: CaseReducer<TNotificationsState> = (state) => {
  state.bSystemDeleting = undefined;
  state.bUserDeleting = undefined;
};
const _resetAdding: CaseReducer<TNotificationsState> = (state) => {
  state.bSystemAdding = undefined;
  state.bUserAdding = undefined;
};
const _resetDeletingUserId: CaseReducer<TNotificationsState> = (state) => {
  state.bDeletingUserId = undefined;
};

const _resetState: CaseReducer<TNotificationsState> = () => {
  return initialState;
};

const _handleSetLoading: CaseReducer<TNotificationsState, PayloadAction<boolean>> = (
  state,
  action
) => {
  state.loading = action.payload;
};

const _setCurrentType: CaseReducer<TNotificationsState, PayloadAction<TCurrentType>> = (
  state,
  action
) => {
  state.currentType = action.payload;
};

const _handleChangeUserIds: CaseReducer<TNotificationsState, PayloadAction<number[]>> = (
  state,
  action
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
  state.systemfilters = {
    ...initialState.systemfilters,
  };
};
const _resetUserFilter: CaseReducer<TNotificationsState> = (state) => {
  state.userfilters = {
    ...initialState.userfilters,
  };
};

const adminNotificationsSlice = createSlice({
  name: "adminNotificationsSlice",
  initialState,
  reducers: {
    changeStatusDelete: _changeStatusDelete,
    handleChangeFilter: _handleChangeFilter,
    handleChangeUserFilter: _handleChangeUserFilter,
    handleChangeOptionsDetail: _handleChangeOptionsDetail,
    handleSetLoading: _handleSetLoading,
    setCurrentType: _setCurrentType,
    handleChangeUserIds: _handleChangeUserIds,
    handleChangeListUserIdRegistrationIndividual: _handleChangeListUserIdRegistrationIndividual,
    resetFilter: _resetFilter,
    resetUserFilter: _resetUserFilter,
    resetUpdating: _resetUpdating,
    resetDeleting: _resetDeleting,
    resetAdding: _resetAdding,
    resetBodyDetail: _resetBodyDetail,
    resetState: _resetState,
    resetDeletingUserId: _resetDeletingUserId,
    resetNotificationsDetail: _resetNotificationsDetail,
  },
  extraReducers: (builder) => {
    builder.addCase(fetchSystemNotifications.fulfilled, (state, action) => {
      const { data, total } = action.payload;
      state.listNotifications = data;
      state.systemfilters.total = total;
      state.loading = false;
    });
    builder.addCase(fetchUserNotifications.fulfilled, (state, action) => {
      const { data, total } = action.payload;
      state.listUserNotifications = data;
      state.userfilters.total = total;
      state.loading = false;
    });
    builder.addCase(fetchNotificationsDetail.fulfilled, (state, action) => {
      state.notificationsDetail = action.payload.data;
      // const body = {
      //   id,
      //   name,
      //   status,
      //   title,
      //   description,
      //   from: moment(startTheActiveTime).utc().format("YYYY-MM-DD"),
      //   to: moment(endTheActiveTime).utc().format("YYYY-MM-DD"),
      //   userIds: JSON.parse(userIds),
      // };
      // state.bodyDetail = { ...state.bodyDetail, ...body };
      // state.userListId = JSON.parse(userIds);
      // state.listUserIdIndividual = users ? [...users] : [];
    });
    builder.addCase(fetchIndividualNotificationsDetail.fulfilled, (state, action) => {
      state.notificationsDetail = action.payload.data;

      // Process recipients data to populate listUserIdIndividual
      if (action.payload.data && (action.payload.data as any).recipients) {
        const recipients = (action.payload.data as any).recipients;
        state.listUserIdIndividual = recipients.map((recipient: any) => ({
          id: recipient.userId,
          email: recipient.user?.email || recipient.user?.socialId || `User ${recipient.userId}`,
          social: recipient.user?.social || null,
          userSanctions: recipient.user?.userSanctions || null,
        }));
      } else {
        state.listUserIdIndividual = [];
      }
    });
    builder.addCase(updateNotificationsDetail.fulfilled, (state) => {
      state.bSystemUpdating = "fulfilled";
    });
    builder.addCase(updateNotificationsDetail.rejected, (state) => {
      state.bSystemUpdating = "rejected";
    });
    builder.addCase(deleteSystemNotification.fulfilled, (state) => {
      state.bSystemDeleting = "fulfilled";
    });
    builder.addCase(deleteSystemNotification.rejected, (state) => {
      state.bSystemDeleting = "rejected";
    });
    builder.addCase(deleteUserNotification.fulfilled, (state) => {
      state.bUserDeleting = "fulfilled";
    });
    builder.addCase(deleteUserNotification.rejected, (state) => {
      state.bUserDeleting = "rejected";
    });
    builder.addCase(addSystemNotifications.fulfilled, (state) => {
      state.bSystemAdding = "fulfilled";
    });
    builder.addCase(addSystemNotifications.rejected, (state) => {
      state.bSystemAdding = "rejected";
    });
    builder.addCase(addUserNotifications.fulfilled, (state) => {
      state.bUserAdding = "fulfilled";
    });
    builder.addCase(addUserNotifications.rejected, (state) => {
      state.bUserAdding = "rejected";
    });
    builder.addCase(fetchListUserId.fulfilled, (state, action) => {
      state.listUserIdRegistrationIndividual = action.payload.map((user: any) => ({
        id: user.id,
        email: user.email,
        social: null,
        userSanctions: null,
      }));
      state.userListId = action.payload.map((ele: any) => ele.id);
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
  fetchSystemNotifications,
  fetchUserNotifications,

  fetchNotificationsDetail,
  fetchIndividualNotificationsDetail,
  updateNotificationsDetail,
  deleteSystemNotification,
  deleteUserNotification,
  addSystemNotifications,
  addUserNotifications,
  fetchListUserId,
  deleteUserIdIndividual,
  updateNotificationsDetailUser,
};

export default adminNotificationsSlice.reducer;
