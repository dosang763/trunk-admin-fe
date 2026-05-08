import { CaseReducer, createSlice, PayloadAction } from "@reduxjs/toolkit";

export const SYSTEM_CONFIG_TABS = [
  "tab/character",
  "tab/reward",
  "tab/swap",
  "tab/api-setup",
  "tab/access-setting",
  "tab/managing-categories",
  "tab/managing-refLinks",
];

export type TSystemConfigurationTab = (typeof SYSTEM_CONFIG_TABS)[number];
export type TSystemConfigurationState = {
  tab: TSystemConfigurationTab;
};

const initialState: TSystemConfigurationState = {
  tab: "tab/character",
};

const _setSystemConfigurationTab: CaseReducer<
  TSystemConfigurationState,
  PayloadAction<TSystemConfigurationTab>
> = (state, action) => {
  state.tab = action.payload;
};

const systemConfigurationSlice = createSlice({
  name: "systemSlice",
  initialState,
  reducers: {
    setSystemConfigurationTab: _setSystemConfigurationTab,
  },
});

export const systemConfigurationActions = systemConfigurationSlice.actions;

export default systemConfigurationSlice.reducer;
