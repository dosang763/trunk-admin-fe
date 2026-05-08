import { CaseReducer, createSlice, PayloadAction } from "@reduxjs/toolkit";
import { Cut } from "../../../API/AIChapterService3.type";

export type TPreviewState = {
  listCut: Cut[];
  cut?: Cut;
};

const initialState: TPreviewState = {
  listCut: [],
  cut: undefined,
};

const _setListCut: CaseReducer<TPreviewState, PayloadAction<Cut[]>> = (state, action) => {
  state.listCut = action.payload ?? [];
};

const _setCut: CaseReducer<TPreviewState, PayloadAction<Cut>> = (state, action) => {
  state.cut = action.payload ?? undefined;
};

const preview3Slice = createSlice({
  name: "preview3",
  initialState,
  reducers: {
    setListCut: _setListCut,
    setCut: _setCut,
  },
});

export const preview3Actions = preview3Slice.actions;

export default preview3Slice.reducer;
