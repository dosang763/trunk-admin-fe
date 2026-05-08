import { CaseReducer, createSlice, PayloadAction } from "@reduxjs/toolkit";
import { TModalData } from "../../classes/Modal";

export type TModalState = {
  queue: Array<TModalData>;
  bAppDownloadModalOn: boolean;
  bAnnoucementModalOn: boolean;
};

const initialState: TModalState = {
  queue: [],
  bAppDownloadModalOn: false,
  bAnnoucementModalOn: false,
};

const _addToQueue: CaseReducer<TModalState, PayloadAction<TModalData>> = (state, action) => {
  if (state.queue.indexOf(action.payload) !== -1) return;
  state.queue.push(action.payload);
};
const _resetQueue: CaseReducer<TModalState> = (state) => {
  state.queue = [];
};
const _addToFirstIndexOfQueue: CaseReducer<TModalState, PayloadAction<TModalData>> = (
  state,
  action,
) => {
  if (state.queue.indexOf(action.payload) !== -1) return;
  state.queue.unshift(action.payload);
};

const _shiftFromQueue: CaseReducer<TModalState> = (state) => {
  state.queue.shift();
};

const _turnOffAllPanel: CaseReducer<TModalState, PayloadAction> = (state) => {
  state.bAppDownloadModalOn = false;
  state.bAnnoucementModalOn = false;
};

const _toggleAppDownloadModal: CaseReducer<TModalState, PayloadAction<boolean | undefined>> = (
  state,
  action,
) => {
  state.bAppDownloadModalOn = action.payload ?? !state.bAppDownloadModalOn;
};

const _toggleAnnoucementModal: CaseReducer<TModalState, PayloadAction<boolean | undefined>> = (
  state,
  action,
) => {
  state.bAnnoucementModalOn = action.payload ?? !state.bAnnoucementModalOn;
};

const _clearAll: CaseReducer<TModalState> = (state) => {
  state.queue = [];
};

const modalSlice = createSlice({
  name: "modalSlice",
  initialState,
  reducers: {
    clearAll: _clearAll,
    addToQueue: _addToQueue,
    resetQueue: _resetQueue,
    addToFirstIndexOfQueue: _addToFirstIndexOfQueue,
    shiftFromQueue: _shiftFromQueue,
    turnOffAllPanel: _turnOffAllPanel,
    toggleAppDownloadModal: _toggleAppDownloadModal,
    toggleAnnoucementModal: _toggleAnnoucementModal,
  },
});

export default modalSlice.reducer;
export const modalSliceActions = modalSlice.actions;
