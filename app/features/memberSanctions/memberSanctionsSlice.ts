import { CaseReducer, PayloadAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import moment from "moment";
import memberSanctionAPI, {
  IMemberSanctionsItem,
  TGetMemberSanctionsInfoRequest,
  TGetSanctionedUsersParams,
  TMemberSanctionsOptions,
  TSancionsStatus,
  TTypeSanctions,
} from "./memberSanctionsAPI";
import { TActionStage, TError } from "../../classes/API";
import { getBasicInfoMemberDetail } from "../user/userSlice";
import { DEFAULT_PAGE_LIMIT } from "../../constants/constant";

export type TParamsMemberSanctions = {
  type: TTypeSanctions;
  status: TSancionsStatus;
  reasons?: string;
  notes?: string;
  startTheBanTime?: string;
  endTheBanTime?: string;
};

export type TMemberSanctionsInfo = {
  id: number;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  type: TTypeSanctions;
  reason: string;
  adminNote: string;
  startDate: string;
  endDate: string;
  admin: TAdminInfo;
};

type TAdminInfo = {
  createdAt: string;
  deletedAt: string | null;
  forgotPasswordToken: string | null;
  forgotPasswordTokenExpiresAt: string | null;
  email: string;
  id: number;
  role: string;
  status: string;
  updatedAt: string;
  username: string;
};

type TFiltersMemberSanctionInfo = {
  total: number;
  page: number;
  size: number;
  totalPage: number;
};

type TMemberSanctionsState = {
  params: TParamsMemberSanctions;
  originParams: TParamsMemberSanctions;
  memberSanctionsInfo: TMemberSanctionsInfo[];
  filters: TFiltersMemberSanctionInfo;
  bSuccess?: TActionStage;
  bGetInfo?: boolean;
  loading: boolean;
  memberSanctions: IMemberSanctionsItem[];
};

const initialState: TMemberSanctionsState = {
  params: {
    type: "none",
    status: "unbanned",
    reasons: "",
    notes: "",
    startTheBanTime: moment().format("YYYY-MM-DD"),
    endTheBanTime: moment().format("YYYY-MM-DD"),
  },
  originParams: {
    type: "none",
    status: "unbanned",
    reasons: "",
    notes: "",
    startTheBanTime: moment().format("YYYY-MM-DD"),
    endTheBanTime: moment().format("YYYY-MM-DD"),
  },
  memberSanctionsInfo: [
    {
      adminNote: "",
      endDate: "",
      id: 0,
      reason: "",
      startDate: "",
      type: "none",
      updatedAt: "",
      deletedAt: null,
      createdAt: "",
      admin: {
        id: 0,
        username: "",
        email: "",
        createdAt: "",
        updatedAt: "",
        deletedAt: null,
        role: "",
        status: "",
        forgotPasswordToken: null,
        forgotPasswordTokenExpiresAt: null,
      },
    },
  ],
  filters: {
    total: 0,
    page: 1,
    size: DEFAULT_PAGE_LIMIT,
    totalPage: 0,
  },
  memberSanctions: [],
  loading: false,
};

const sanctionsMember = createAsyncThunk(
  "memberSanctions",
  async (options: TMemberSanctionsOptions, { rejectWithValue }) => {
    const res = await memberSanctionAPI
      .memberSanction(options)
      .then((res) => {
        return res;
      })
      .catch((err) => {
        const error: TError = {
          status: err.response?.status,
          message: err.response.data.message,
        };
        return rejectWithValue({ error });
      });
    return res;
  }
);

const getMemberSanctionsInfo = createAsyncThunk(
  "memberSanctionsInfo",
  async (options: TGetMemberSanctionsInfoRequest, { rejectWithValue }) => {
    const res = await memberSanctionAPI
      .getMemberSanctionsInfo(options)
      .then((res) => res.data)
      .catch((err) => {
        const error: TError = {
          status: err.response?.status,
          message: err.response.data.message,
        };
        return rejectWithValue({ error });
      });
    return res;
  }
);

const getSanctionedUsers = createAsyncThunk(
  "fetch/getSanctionedUsers",
  async (params: TGetSanctionedUsersParams) => {
    const res = await memberSanctionAPI.getSanctionedUsers(params);
    return res.data;
  }
);

const _setMemberSanctionsParams: CaseReducer<
  TMemberSanctionsState,
  PayloadAction<TParamsMemberSanctions>
> = (state, action) => {
  state.params = action.payload;
};

const _resetMemberSanctionsParams: CaseReducer<TMemberSanctionsState> = (state) => {
  state.params = initialState.params;
};

const _setBGetInfo: CaseReducer<TMemberSanctionsState, PayloadAction<boolean>> = (
  state,
  action
) => {
  state.bGetInfo = action.payload;
};
const _handleSetLoading: CaseReducer<TMemberSanctionsState, PayloadAction<boolean>> = (
  state,
  action
) => {
  state.loading = action.payload;
};
const _setFilters: CaseReducer<TMemberSanctionsState, PayloadAction<TFiltersMemberSanctionInfo>> = (
  state,
  action
) => {
  state.filters = action.payload;
};

const _resetFilters: CaseReducer<TMemberSanctionsState> = (state) => {
  state.filters = initialState.filters;
};

const memberSanctionsSlice = createSlice({
  name: "memberSanctionsSlice",
  initialState,
  reducers: {
    setMemberSanctionsParams: _setMemberSanctionsParams,
    resetMemberSanctionsParams: _resetMemberSanctionsParams,
    setBGetInfo: _setBGetInfo,
    setFilters: _setFilters,
    resetFilters: _resetFilters,
    handleSetLoading: _handleSetLoading,
  },
  extraReducers: (builder) => {
    builder.addCase(sanctionsMember.fulfilled, (state) => {
      state.bSuccess = "fulfilled";
    });
    builder.addCase(sanctionsMember.rejected, (state) => {
      state.bSuccess = "rejected";
    });
    builder.addCase(getMemberSanctionsInfo.fulfilled, (state, action) => {
      state.filters.total = action.payload.total;
      state.filters.page = action.payload.page;
      state.filters.size = action.payload.size;
      state.filters.totalPage = action.payload.totalPage;
      const data = action.payload.data;
      const memberSanctionInfo = data.map((item) => {
        let actions = "";
        let sanctionsPeriod = "";
        switch (item.type) {
          case "none":
            actions = "Unbanned";
            sanctionsPeriod = "";
            break;
          case "permanent":
            actions = "Banned";
            sanctionsPeriod = "Permanent";
            break;
          case "period":
            actions = "Banned";
            sanctionsPeriod = `${item.startTheBanTime?.split("T")[0]} ~ ${
              item.endTheBanTime?.split("T")[0]
            }`;
            break;
          default:
            break;
        }
        return {
          ...item,
          actions,
          createdAt: item.createdAt.split("T")[0],
          sanctionsPeriod,
          createdBy: item.admin?.username,
        };
      });
      // state.memberSanctionsInfo = memberSanctionInfo;
    });
    builder.addCase(getSanctionedUsers.fulfilled, (state, action) => {
      state.filters.total = action.payload.data.total;
      state.filters.page = action.payload.data.page;
      state.filters.size = action.payload.data.limit;
      state.filters.totalPage = action.payload.data.totalPage;
      state.loading = false;
      // console.log(action.payload.data);
      state.memberSanctions = action.payload.data.data;
    });
    builder.addCase(getBasicInfoMemberDetail.fulfilled, (state, action) => {
      // const userSanctions = action.payload.userSanctions;
      // if (userSanctions) {
      //   if (
      //     userSanctions.endTheBanTime &&
      //     new Date().setHours(0, 0, 0, 0) >
      //       new Date(userSanctions.endTheBanTime?.replace("Z", "")).setHours(0, 0, 0, 0)
      //   ) {
      //     state.params = initialState.params;
      //     state.originParams = initialState.originParams;
      //   } else {
      //     state.params = {
      //       ...userSanctions,
      //       startTheBanTime:
      //         userSanctions.type !== "period"
      //           ? initialState.params.startTheBanTime
      //           : moment(userSanctions.startTheBanTime?.replace("Z", "")).format("YYYY-MM-DD"),
      //       endTheBanTime:
      //         userSanctions.type !== "period"
      //           ? initialState.params.endTheBanTime
      //           : moment(userSanctions.endTheBanTime?.replace("Z", "")).format("YYYY-MM-DD"),
      //     };
      //     state.originParams = {
      //       ...userSanctions,
      //       startTheBanTime:
      //         userSanctions.type !== "period"
      //           ? initialState.params.startTheBanTime
      //           : moment(userSanctions.startTheBanTime?.replace("Z", "")).format("YYYY-MM-DD"),
      //       endTheBanTime:
      //         userSanctions.type !== "period"
      //           ? initialState.params.endTheBanTime
      //           : moment(userSanctions.endTheBanTime?.replace("Z", "")).format("YYYY-MM-DD"),
      //     };
      //   }
      // }
    });
  },
});

export const memberSanctionsActions = memberSanctionsSlice.actions;
export const memberSanctionsAsyncActions = {
  sanctionsMember,
  getMemberSanctionsInfo,
  getSanctionedUsers,
};

export default memberSanctionsSlice.reducer;
