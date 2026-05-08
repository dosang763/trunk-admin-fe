import { CaseReducer, createSlice, PayloadAction } from "@reduxjs/toolkit";
import { SceneFrame2 } from "../../../API/AIChapterService2.type";

export type TPreviewState = {
  listFrame: SceneFrame2[];
  frame?: SceneFrame2;
};

const initialState: TPreviewState = {
  listFrame: [],
  frame: undefined,
};

const _setListFrame: CaseReducer<TPreviewState, PayloadAction<SceneFrame2[]>> = (state, action) => {
  state.listFrame = action.payload ?? [];
};

const _setFrame: CaseReducer<TPreviewState, PayloadAction<SceneFrame2>> = (state, action) => {
  state.frame = action.payload ?? [];
};

const previewSlice = createSlice({
  name: "preview",
  initialState,
  reducers: {
    setListFrame: _setListFrame,
    setFrame: _setFrame,
  },
});

export const previewActions = previewSlice.actions;

export default previewSlice.reducer;
