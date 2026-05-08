import { CaseReducer, createSlice, PayloadAction } from "@reduxjs/toolkit";

export type TAccessibilityState = {
  bSidebarOn: boolean;
  bLanguagePanelOn: boolean;
};

const initialState: TAccessibilityState = {
  bSidebarOn: true,
  bLanguagePanelOn: false,
};

const _toggleSidebar: CaseReducer<TAccessibilityState, PayloadAction<boolean | undefined>> = (
  state,
  action,
) => {
  state.bSidebarOn = action.payload ?? !state.bSidebarOn;
};

const _toggleLanguagePanel: CaseReducer<TAccessibilityState, PayloadAction<boolean | undefined>> = (
  state,
  action,
) => {
  state.bLanguagePanelOn = action.payload ?? !state.bLanguagePanelOn;
};

const _turnOffAllMenu: CaseReducer<TAccessibilityState> = (state) => {
  state.bLanguagePanelOn = false;
  // state.bSidebarOn = false;
};

const accessibilitySlice = createSlice({
  name: "accessibility",
  initialState,
  reducers: {
    toggleSidebar: _toggleSidebar,
    toggleLanguagePanel: _toggleLanguagePanel,
    turnOffAllMenu: _turnOffAllMenu,
  },
});

export const accessibilityActions = accessibilitySlice.actions;

export default accessibilitySlice.reducer;
