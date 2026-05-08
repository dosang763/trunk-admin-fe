import { CaseReducer, createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import userAPI, { TUserListOption } from "../../user/userAPI";
import { DEFAULT_PAGE_LIMIT } from "../../../constants/constant";
import { IPlayer } from "../../user/userSlice";

export interface IDeleteAccountFilterParams {
  fromDate: string;
  toDate: string;
  keyword: string;
  page: number;
  limit: number;
  total?: number;
  totalPage?: number;
  searchBy: string;
  date_type: "Signup" | "Login" | "Deleted";
  filter_type?: "all" | "sgt" | "srt" | "sanctions" | "deleted";
}

type TDeleteAccountState = {
  listDeleteAccount: Array<IPlayer>;
  loading: boolean;
  filters: IDeleteAccountFilterParams;
};

const initialState: TDeleteAccountState = {
  listDeleteAccount: [],
  loading: true,
  filters: {
    page: 1,
    limit: DEFAULT_PAGE_LIMIT,
    total: 0,
    totalPage: 1,
    fromDate: "",
    toDate: "",
    keyword: "",
    searchBy: "id",
    date_type: "Deleted",
    filter_type: "deleted",
  },
};

export const fetchDeleteAccountList = createAsyncThunk(
  "fetch/deleteAccountList",
  async (params: TUserListOption) => {
    const res = await userAPI.getUserList(params);
    return res.data;
  }
);

const _resetState: CaseReducer<TDeleteAccountState> = (state) => {
  state.listDeleteAccount = initialState.listDeleteAccount;
  state.filters = {
    ...initialState.filters,
  };
};

const _handleChangeFilter: CaseReducer<
  TDeleteAccountState,
  PayloadAction<IDeleteAccountFilterParams>
> = (state, action) => {
  state.filters = {
    ...state.filters,
    ...action.payload,
  };
};

const _handleSetLoading: CaseReducer<TDeleteAccountState, PayloadAction<boolean>> = (
  state,
  action
) => {
  state.loading = action.payload;
};

const deleteAccountSlice = createSlice({
  name: "deleteAccountSlice",
  initialState,
  reducers: {
    resetState: _resetState,
    handleChangeFilter: _handleChangeFilter,
    handleSetLoading: _handleSetLoading,
  },
  extraReducers: (builder) => {
    builder.addCase(fetchDeleteAccountList.fulfilled, (state, action) => {
      // const { users, totalPage, totalRow } = action.payload;
      // state.listDeleteAccount = users;
      // state.filters.totalPage = totalPage;
      // state.filters.total = +totalRow;
      state.loading = false;
    });
  },
});

export const deleteAccountActions = deleteAccountSlice.actions;
export const deleteAccountAsyncActions = {
  fetchDeleteAccountList,
};
export default deleteAccountSlice.reducer;
