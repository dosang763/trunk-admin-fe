import { TError } from "@/app/classes/API";
import { CaseReducer, PayloadAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import detailBasicInfoAPI, { THistoryRequest } from "./detailBasicInfoAPI";
import { ILoginHistory } from "./loginHistory.type";

type CategoryState = {
  loginHistoryList: ILoginHistory[];
};

const initialState: CategoryState = {
  loginHistoryList: [],
};

const _setLoginHistoryList: CaseReducer<CategoryState, PayloadAction<ILoginHistory[]>> = (
  state,
  action
) => {
  state.loginHistoryList = action.payload;
};

const fetchLoginHistoryList = createAsyncThunk(
  "fetch/LoginHistoryList",
  async (options: THistoryRequest, { rejectWithValue }) => {
    const res = await detailBasicInfoAPI
      .getLoginHistoryByUserId({ ...options })
      .then((res) => res.data)
      .catch((err) => {
        const error: TError = {
          status: err.response?.status,
        };
        return rejectWithValue({ error });
      });
    return res;
  }
);

const loginHistorySlice = createSlice({
  name: "loginHistory",
  initialState,
  reducers: {
    setLoginHistoryList: _setLoginHistoryList,
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchLoginHistoryList.fulfilled, (state, action) => {
        state.loginHistoryList = action.payload.data.data;
      })
      .addCase(fetchLoginHistoryList.rejected, (state) => {
        state.loginHistoryList = [];
      });
  },
});

export const loginHistoryActions = loginHistorySlice.actions;
export const loginHistoryAsyncActions = {
  fetchLoginHistoryList,
};

export default loginHistorySlice.reducer;
