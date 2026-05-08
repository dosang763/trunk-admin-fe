import { createSlice, createAsyncThunk, CaseReducer, PayloadAction } from "@reduxjs/toolkit";
import { TActionStage } from "../../classes/API";
import { TToken } from "../../constants/constant";
import earningAPI, {
  TDeleteEarningStaminaEffectOption,
  TEarningReturn,
  TUpdateEarningConfigurationOption,
} from "./earningAPI";

export type TXVariable = {
  minimumX: number;
  maximumX: number;
  tokenType?: TToken;
};
export type TStaminaEffect = {
  id?: number;
  from?: number;
  yValue: number | string;
  tokenType?: TToken;
  index?: number;
};

export type TEarningConfiguration = {
  [key in TToken]: {
    xVariable: TXVariable;
    staminaEffects: TStaminaEffect[];
  };
};

export type TEarningState = {
  token: TToken;
  earningConfig: TEarningConfiguration;
  bUpdating?: TActionStage;
  bDeleteStaminaEffect?: TActionStage;
  updateError?: string;
  originalEarningConfig: TEarningConfiguration;
  deletingStaminaEffectIndex?: number;
};

const initialState: TEarningState = {
  token: "0",
  earningConfig: {
    "0": {
      xVariable: {
        minimumX: 0,
        maximumX: 0,
      },
      staminaEffects: [
        {
          from: 0,
          yValue: 1,
        },
      ],
    },
    "1": {
      xVariable: {
        minimumX: 0,
        maximumX: 0,
      },
      staminaEffects: [
        {
          from: 0,
          yValue: 1,
        },
      ],
    },
  },
  originalEarningConfig: {
    "0": {
      xVariable: {
        minimumX: 0,
        maximumX: 0,
      },
      staminaEffects: [
        {
          from: 0,
          yValue: 1,
        },
      ],
    },
    "1": {
      xVariable: {
        minimumX: 0,
        maximumX: 0,
      },
      staminaEffects: [
        {
          from: 0,
          yValue: 1,
        },
      ],
    },
  },
};

const fetchEarning = createAsyncThunk("fetch/earning", async () => {
  const res: TEarningReturn = await earningAPI
    .fetchEarning({})
    .then((response) => {
      return response;
    })
    .catch((error) => {
      return error;
    });
  return res.data;
});

const updateEarning = createAsyncThunk(
  "update/earning",
  async (options: TUpdateEarningConfigurationOption) => {
    const res: TEarningReturn = await earningAPI.updateEarning(options);
    return res.data;
  },
);

const deleteEarningStaminaEffect = createAsyncThunk(
  "delete/earning",
  async (options: TDeleteEarningStaminaEffectOption) => {
    await earningAPI.deleteEarningStaminaEffect(options);
  },
);

const _setToken: CaseReducer<TEarningState, PayloadAction<TToken>> = (state, action) => {
  state.token = action.payload;
};

const _addStaminaRange: CaseReducer<TEarningState, PayloadAction<TStaminaEffect>> = (
  state,
  action,
) => {
  const staminaEffect = action.payload;
  if (typeof staminaEffect.index === "undefined") return;
  state.earningConfig[state.token].staminaEffects[staminaEffect.index] = staminaEffect;
};

const _updateStaminaEffect: CaseReducer<TEarningState, PayloadAction<TStaminaEffect>> = (
  state,
  action,
) => {
  const staminaEffect = action.payload;
  if (typeof staminaEffect.index === "undefined") return;

  state.earningConfig[state.token].staminaEffects[staminaEffect.index] = staminaEffect;
};

const _setMinimumX: CaseReducer<TEarningState, PayloadAction<number>> = (state, action) => {
  const xMinimumVar = action.payload;
  state.earningConfig[state.token].xVariable.minimumX = xMinimumVar;
};

const _setMaximumX: CaseReducer<TEarningState, PayloadAction<number>> = (state, action) => {
  const xMaximumVar = action.payload;
  state.earningConfig[state.token].xVariable.maximumX = xMaximumVar;
};

const _removeStaminaEffect: CaseReducer<TEarningState, PayloadAction<[TToken, TStaminaEffect]>> = (
  state,
  action,
) => {
  const [token, staminaEffect] = action.payload;
  if (typeof staminaEffect.index === "undefined") return;

  state.earningConfig[token].staminaEffects.splice(staminaEffect.index, 1);
};

const _resetUpdating: CaseReducer<TEarningState> = (state) => {
  state.bUpdating = undefined;
};

const _resetUpdatingStamina: CaseReducer<TEarningState> = (state) => {
  state.bDeleteStaminaEffect = undefined;
};

const earningSlice = createSlice({
  name: "earningSlice",
  initialState,
  reducers: {
    setToken: _setToken,
    addStaminaRange: _addStaminaRange,
    updateStaminaEffect: _updateStaminaEffect,
    removeStaminaEffect: _removeStaminaEffect,
    setMinimumX: _setMinimumX,
    setMaximumX: _setMaximumX,
    resetUpdating: _resetUpdating,
    resetUpdatingStamina: _resetUpdatingStamina,
  },
  extraReducers: (builder) => {
    builder.addCase(fetchEarning.fulfilled, (state, action) => {
      action.payload.forEach(({ tokenType, staminaEffects, xVariable }) => {
        state.earningConfig[tokenType].staminaEffects = staminaEffects.map((se, i) => ({
          ...se,
          index: i,
          yValue: parseFloat(se.yValue.toString()),
        }));
        state.earningConfig[tokenType].xVariable = {
          minimumX: parseFloat(xVariable.minimumX.toString()),
          maximumX: parseFloat(xVariable.maximumX.toString()),
        };

        state.originalEarningConfig[tokenType].staminaEffects = staminaEffects.map((se, i) => ({
          ...se,
          index: i,
        }));
        state.originalEarningConfig[tokenType].xVariable = xVariable;
      });
    });
    builder.addCase(updateEarning.pending, (state) => {
      state.bUpdating = "pending";
    });
    builder.addCase(updateEarning.fulfilled, (state, action) => {
      state.bUpdating = "fulfilled";
      action.payload.forEach(({ tokenType, staminaEffects, xVariable }) => {
        state.earningConfig[tokenType].staminaEffects = staminaEffects.map((se, i) => ({
          ...se,
          index: i,
          yValue: parseFloat(se.yValue.toString()),
        }));
        state.earningConfig[tokenType].xVariable = {
          minimumX: parseFloat(xVariable.minimumX.toString()),
          maximumX: parseFloat(xVariable.maximumX.toString()),
        };

        state.originalEarningConfig[tokenType].staminaEffects = staminaEffects.map((se, i) => ({
          ...se,
          index: i,
        }));
        state.originalEarningConfig[tokenType].xVariable = xVariable;
      });
    });
    builder.addCase(updateEarning.rejected, (state) => {
      state.bUpdating = "rejected";
    });

    builder.addCase(deleteEarningStaminaEffect.pending, (state, action) => {
      state.bDeleteStaminaEffect = "pending";
      state.deletingStaminaEffectIndex = action.meta.arg.index;
    });
    builder.addCase(deleteEarningStaminaEffect.fulfilled, (state) => {
      state.bDeleteStaminaEffect = "fulfilled";
      if (typeof state.deletingStaminaEffectIndex !== "undefined") {
        state.earningConfig[state.token].staminaEffects.splice(state.deletingStaminaEffectIndex, 1);
        state.deletingStaminaEffectIndex = undefined;
      }
    });
    builder.addCase(deleteEarningStaminaEffect.rejected, (state) => {
      state.bDeleteStaminaEffect = "rejected";
    });
  },
});

export const earningActions = earningSlice.actions;
export const earningAsyncActions = {
  fetchEarning,
  updateEarning,
  deleteEarningStaminaEffect,
};
export default earningSlice.reducer;
