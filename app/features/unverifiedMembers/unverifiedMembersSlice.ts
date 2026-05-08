import { CaseReducer, PayloadAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { DEFAULT_PAGE_LIMIT } from "../../constants/constant";
import userAPI, { TUserListOption } from "../user/userAPI";
import { TError } from "../../classes/API";

export interface IListUnverifiedMembers {
  id: string | number;
  publisherId: string;
  email: string;
  createdAt: string;
  ipSignup: string | null;
}

export interface IUnverifiedMembersFilter {
  date_type: "Signup" | "Login";
  fromDate: string;
  toDate: string;
  searchBy: "id" | "pid" | "ip";
  search: string;
  page: number;
  size: number;
  total: number;
  totalPage: number;
}

type UnverifiedMembersState = {
  listUnverifiedMembers: IListUnverifiedMembers[];
  filters: IUnverifiedMembersFilter;
};

const initialState: UnverifiedMembersState = {
  listUnverifiedMembers: [],
  filters: {
    date_type: "Signup",
    fromDate: "",
    toDate: "",
    searchBy: "id",
    search: "",
    page: 1,
    size: DEFAULT_PAGE_LIMIT,
    total: 0,
    totalPage: 1,
  },
};

const _setFilters: CaseReducer<UnverifiedMembersState, PayloadAction<IUnverifiedMembersFilter>> = (
  state,
  action
) => {
  state.filters = action.payload;
};

const _resetFilters: CaseReducer<UnverifiedMembersState> = (state) => {
  state.filters = initialState.filters;
};

export const getUnverifiedMembers = createAsyncThunk(
  "user/getUnverifiedMemebers",
  async (params: TUserListOption, { rejectWithValue }) => {
    // const res = await userAPI
    //   .getUserList({ ...params, is_verify: "no" })
    //   .then((res) => res.data)
    //   .catch((err) => {
    //     const error: TError = {
    //       status: err.response?.status,
    //     };
    //     return rejectWithValue({ error });
    //   });
    // return res;
  }
);

const unverifiedMembersSlice = createSlice({
  name: "unverifiedMembers",
  initialState,
  reducers: {
    setFilters: _setFilters,
    resetFilters: _resetFilters,
  },
  extraReducers: (builder) => {
    builder.addCase(getUnverifiedMembers.fulfilled, (state, action) => {
      // state.filters.page = action.payload.page;
      // state.filters.size = action.payload.size;
      // state.filters.total = Number(action.payload.totalRow);
      // state.filters.totalPage = action.payload.totalPage;
      // const data = action.payload.users;
      // const unverifiedMembers = data.map((item) => {
      //   return {
      //     id: item.id,
      //     publisherId: item.publisherId,
      //     email: item.email,
      //     createdAt: item.createdAt,
      //     ipSignup: item.ipSignup,
      //   };
      // });
      // state.listUnverifiedMembers = unverifiedMembers;
    });
  },
});

export const unverifiedMembersActions = unverifiedMembersSlice.actions;
export const unverifiedMembersAsyncActions = {
  getUnverifiedMembers,
};

export default unverifiedMembersSlice.reducer;
