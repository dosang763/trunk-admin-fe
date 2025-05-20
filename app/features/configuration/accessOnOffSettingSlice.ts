import { CaseReducer, createSlice, PayloadAction } from "@reduxjs/toolkit";
import { otherStatAsyncActions } from "./otherStatSlice";

export type TAccessOnOffSettingConfiguration = {
  accessPage?: number;
  imageAccessPageOff?: string | null;
};

export type AccessOnOffSettingState = {
  accessOnOffSetting: TAccessOnOffSettingConfiguration;
  fileImageLocal: File | null;
};

const initialState: AccessOnOffSettingState = {
  accessOnOffSetting: {
    accessPage: 1,
    imageAccessPageOff: null,
  },
  fileImageLocal: null,
};

const _setAccessOnOfSetting: CaseReducer<
  AccessOnOffSettingState,
  PayloadAction<TAccessOnOffSettingConfiguration>
> = (state, action) => {
  state.accessOnOffSetting = action.payload;
};

const _setFileImageLocal: CaseReducer<AccessOnOffSettingState, PayloadAction<File | null>> = (
  state,
  action,
) => {
  state.fileImageLocal = action.payload;
};

const AccessOnOffSettingSlice = createSlice({
  name: "accessOnOffSetting",
  initialState,
  reducers: {
    setAccessOnOfSetting: _setAccessOnOfSetting,
    setFileImageLocal: _setFileImageLocal,
  },
  extraReducers: (builder) => {
    builder
      .addCase(otherStatAsyncActions.fetchOtherStat.fulfilled, (state, action) => {
        state.accessOnOffSetting = action.payload;
      })
      .addCase(otherStatAsyncActions.fetchOtherStat.rejected, (state) => {
        state.accessOnOffSetting = initialState.accessOnOffSetting;
      });
  },
});

export const accessOnOffSettingActions = AccessOnOffSettingSlice.actions;
export const accessOnOffSettingAsyncActions = {};
export default AccessOnOffSettingSlice.reducer;
