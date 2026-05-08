import { CaseReducer, createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import { mapRarityChanceData, TRarityChanceData } from "../../classes/RarityChance";
import { TOAST_MESSAGE } from "../../constants/constant";
import { toastMessageActions } from "../toastMessage/toastMessageSlice";
import rarityChanceAPI, { TReturnRarityChanceAPI } from "./rarityChanceAPI";

type InitState = {
  loading: boolean;
  list: TRarityChanceData[];
};
const initialState: InitState = {
  loading: false,
  list: [],
};
const fetchRarityChance = createAsyncThunk("rarityChanceConfiguration/fetch", async () => {
  const res: TReturnRarityChanceAPI = await rarityChanceAPI.fetchRarityChance({});
  return res.data;
});
const updateRarityChance = createAsyncThunk(
  "rarityChanceConfiguration/update",
  async (options: TRarityChanceData[], thunkAPI) => {
    const res: TReturnRarityChanceAPI = await rarityChanceAPI.updateRarityChance(options);
    if (res.status === 200) {
      thunkAPI.dispatch(toastMessageActions.addToastMessage(TOAST_MESSAGE.SUCCESS));
    }
    return res.data;
  }
);
const _setRarityChance: CaseReducer<InitState, PayloadAction<TRarityChanceData[]>> = (
  state,
  action
) => {
  //automatically update legendary rate
  state.list = action.payload.map((item) => {
    const legendaryRate = 100 - item.commonRate - item.rareRate - item.epicRate - item.heroicRate;
    item.legendaryRate = legendaryRate < 0 ? 0 : legendaryRate;
    return item;
  });
};

const rarityChanceConfigurationSlice = createSlice({
  name: "rarityChanceConfiguration",
  initialState,
  reducers: {
    setRarityChance: _setRarityChance,
  },
  extraReducers: (builder) => {
    builder.addCase(fetchRarityChance.fulfilled, (state, action) => {
      state.list = action.payload.map((value) => mapRarityChanceData(value));
    });
    builder.addCase(updateRarityChance.fulfilled, (_state, _action) => {
      return;
    });
  },
});

export const rarityChanceConfigurationActions = rarityChanceConfigurationSlice.actions;
export const rarityChanceConfigurationAsyncActions = {
  fetchRarityChance,
  updateRarityChance,
};

export default rarityChanceConfigurationSlice.reducer;
