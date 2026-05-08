import { CaseReducer, PayloadAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import linktreeConfigAPI, {
  TStatusLinktree,
  TUpdateLinktreeConfigOptions,
} from "./linktreeManagingCategoriesAPI";
import { TError } from "../../classes/API";
import { isValueInObjectEmpty } from "../../utils/validate";
import { TErrorBadge } from "./badgeConfigurationSlice";
import { toastMessageActions } from "../toastMessage/toastMessageSlice";
import { TOAST_MESSAGE } from "../../constants/constant";

type TSettingUrl = {
  value: TLinktreeConfig;
  index: number;
};

export type TLinktreeConfig = {
  id: number;
  categories1: string;
  categories2: string;
  url: string;
  status: TStatusLinktree;
  view: number;
  [key: string]: string | number | TStatusLinktree;
};

export type TLinktreeConfigState = {
  linktreeStat: TLinktreeConfig[];
  error: TErrorBadge;
};

const initialState: TLinktreeConfigState = {
  linktreeStat: [],
  error: {
    id: undefined,
    field: "",
    message: "",
  },
};

const fetchLinktreeConfiguration = createAsyncThunk(
  "fetch/linktreeConfig",
  async (_options: unknown, { rejectWithValue, dispatch }) => {
    dispatch(linktreeConfigActions.resetErrorLinktree());
    const res = await linktreeConfigAPI
      .fetchLinktreeConfig({})
      .then((res) => res.data)
      .catch((err) => {
        const error: TError = {
          status: err.response?.status,
        };
        return rejectWithValue({ error });
      });
    return res;
  },
);

const updateLinktreeConfiguration = createAsyncThunk(
  "update/linktreeConfig",
  async (options: TUpdateLinktreeConfigOptions[], thunkAPI) => {
    // Check empty
    const result = isValueInObjectEmpty(options, [
      { key: "url", validateType: ["isEmpty", "isUrl"] },
    ]);

    if (result.message) {
      thunkAPI.dispatch(linktreeConfigActions.setErrorLinktree(result));
      return false;
    }

    const res = await linktreeConfigAPI.updateLinktreeConfig(options);
    thunkAPI.dispatch(toastMessageActions.addToastMessage(TOAST_MESSAGE.SUCCESS));
    await thunkAPI.dispatch(linktreeConfigAsyncActions.fetchLinktreeConfiguration(undefined));
    return res.status;
  },
);

const _setLinktreeConfig: CaseReducer<TLinktreeConfigState, PayloadAction<TSettingUrl>> = (
  state,
  action,
) => {
  state.linktreeStat[action.payload.index] = action.payload.value;
};

const _setErrorLinktree: CaseReducer<TLinktreeConfigState, PayloadAction<TErrorBadge>> = (
  state,
  action,
) => {
  state.error = action.payload;
};

const _resetErrorLinktree: CaseReducer<TLinktreeConfigState, PayloadAction> = (state) => {
  state.error = initialState.error;
};

const linktreeManagingCategoriesSlice = createSlice({
  name: "linktreeManagingCategoriesSlice",
  initialState,
  reducers: {
    setLinktreeConfig: _setLinktreeConfig,
    setErrorLinktree: _setErrorLinktree,
    resetErrorLinktree: _resetErrorLinktree,
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchLinktreeConfiguration.fulfilled, (state, action) => {
        state.linktreeStat = action.payload;
      })
      .addCase(fetchLinktreeConfiguration.rejected, (state) => {
        state.linktreeStat = initialState.linktreeStat;
      });
    builder.addCase(updateLinktreeConfiguration.fulfilled, () => {
      return;
    });
  },
});

export const linktreeConfigActions = linktreeManagingCategoriesSlice.actions;
export const linktreeConfigAsyncActions = {
  fetchLinktreeConfiguration,
  updateLinktreeConfiguration,
};

export default linktreeManagingCategoriesSlice.reducer;
