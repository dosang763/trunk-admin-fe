import { CaseReducer, createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import { TActionStage } from "../../classes/API";
import adminAPI, {
  TCategoryAdminReq,
  TResponseApiSetting,
  TResponseApiSettingParams,
  TTypeOfPaymentAdminReq,
} from "./adminAPI";

type SettingAction = {
  value: TResponseApiSetting;
  index: number;
};

type TAdminRequestStats = {
  category: TCategoryAdminReq;
  payment: TTypeOfPaymentAdminReq;
  number: number | string;
  memo?: string;
};

type TAdminState = {
  setting: TResponseApiSetting[];
  requestStats: TAdminRequestStats;
  bUpdating?: TActionStage;
};

const initialState: TAdminState = {
  setting: [],
  requestStats: {
    category: "payment",
    payment: "sgt",
    number: "",
    memo: "",
  },
};

const fetchResponseApiSetting = createAsyncThunk("admin/get-response-api-setting", async () => {
  const res = await adminAPI.getResponseApiSetting({});
  return res.data;
});

const updateResponseApiSetting = createAsyncThunk(
  "update/get-response-api-setting",
  async (options: TResponseApiSettingParams) => {
    const res = await adminAPI.updateResponseApiSetting(options);
    return res.data;
  },
);

const _setSetting: CaseReducer<TAdminState, PayloadAction<SettingAction>> = (state, action) => {
  state.setting[action.payload.index] = action.payload.value;
};

const _resetUpdating: CaseReducer<TAdminState> = (state) => {
  state.bUpdating = undefined;
};

const _setAdminRequestStats: CaseReducer<TAdminState, PayloadAction<TAdminRequestStats>> = (
  state,
  action,
) => {
  state.requestStats = action.payload;
};

const _resetAdminRequestStats: CaseReducer<TAdminState> = (state) => {
  state.requestStats = initialState.requestStats;
};

const adminSlice = createSlice({
  name: "adminSlice",
  initialState,
  reducers: {
    setSetting: _setSetting,
    resetUpdating: _resetUpdating,
    setAdminRequestStats: _setAdminRequestStats,
    resetAdminRequestStats: _resetAdminRequestStats,
  },
  extraReducers: (builder) => {
    builder.addCase(fetchResponseApiSetting.fulfilled, (state, action) => {
      state.setting = action.payload;
    });
    builder.addCase(updateResponseApiSetting.fulfilled, (state) => {
      state.bUpdating = "fulfilled";
    });
    builder.addCase(updateResponseApiSetting.rejected, (state) => {
      state.bUpdating = "rejected";
    });
  },
});

export const adminActions = adminSlice.actions;
export const adminAsyncActions = {
  fetchResponseApiSetting,
  updateResponseApiSetting,
};

export default adminSlice.reducer;
