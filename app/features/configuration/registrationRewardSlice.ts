import { CaseReducer, createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import { TActionStage } from "../../classes/API";
import registrationRewardAPI, { TUpdateRegistrationRewardBody } from "./registrationRewardAPI";

export type TRegistrationState = {
  rarity: string;
  level: number;
  bUpdating?: TActionStage;
};

const initialState: TRegistrationState = {
  rarity: "0",
  level: 1,
};

const fetchRegistrationReward = createAsyncThunk("registrationReward/fetch", async () => {
  const res = await registrationRewardAPI.fetchRegistrationReward({});

  return res.data;
});

const updateRegistrationReward = createAsyncThunk(
  "update/registrationReward",
  async (options: TUpdateRegistrationRewardBody) => {
    const res = await registrationRewardAPI.updateRegistrationReward(
      options as TUpdateRegistrationRewardBody,
    );
    return res.data;
  },
);

const _setRarity: CaseReducer<TRegistrationState, PayloadAction<string>> = (state, action) => {
  state.rarity = action.payload;
};

const _setLevel: CaseReducer<TRegistrationState, PayloadAction<number>> = (state, action) => {
  state.level = action.payload;
};

const _resetUpdating: CaseReducer<TRegistrationState> = (state) => {
  state.bUpdating = undefined;
};

const registrationRewardSlice = createSlice({
  name: "registrationReward",
  initialState,
  reducers: {
    setRarity: _setRarity,
    setLevel: _setLevel,
    resetUpdating: _resetUpdating,
  },
  extraReducers: (builder) => {
    builder.addCase(fetchRegistrationReward.fulfilled, (state, action) => {
      if (action.payload) {
        const { level, rarity } = action.payload;
        state.rarity = rarity.toString();
        state.level = level;
      }
    });
    builder.addCase(fetchRegistrationReward.rejected, (state) => {
      state.rarity = "0";
      state.level = 0;
    });
    builder.addCase(updateRegistrationReward.fulfilled, (state) => {
      state.bUpdating = "fulfilled";
    });
    builder.addCase(updateRegistrationReward.rejected, (state) => {
      state.bUpdating = "rejected";
    });
  },
});

export const registrationRewardActions = registrationRewardSlice.actions;

export const registrationRewardAsyncActions = {
  fetchRegistrationReward,
  updateRegistrationReward,
};

export default registrationRewardSlice.reducer;
