import { CaseReducer, createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import { TActionStage } from "../../classes/API";
import configPoolAPI, { TUpdateConfigPoolOption, TUpdateSwapPoolLogsOption } from "./configPoolAPI";

export type TConfigPool = {
  valueOfInjection: string | number;
  minimumValueOfCurrentPool: string | number;
  minutesOfRoutineInjection: string | number;
};

export type TSwapPoolLogs = {
  createdAt: string;
  currentValue: string;
  id: number;
  initialValue: string;
  remaningSGT: string;
  setupSwapPool: string;
  swapPutOutSGT: string;
  swappedSGT: string;
  updatedAt: string;
};

export type TConfigPoolState = {
  valueOfInjection: string | number;
  minimumValueOfCurrentPool: string | number;
  minutesOfRoutineInjection: string | number;
  currentValue: string | number;
  initialValue: string | number;
  bUpdating?: TActionStage;
  poolUpdating?: TActionStage;
  listHistory: TSwapPoolLogs[];
};

const initialState: TConfigPoolState = {
  valueOfInjection: 0,
  minimumValueOfCurrentPool: 0,
  minutesOfRoutineInjection: 0,
  currentValue: 0,
  initialValue: 0,
  listHistory: [],
};

const _setValueOfInjection: CaseReducer<TConfigPoolState, PayloadAction<string | number>> = (
  state,
  action,
) => {
  state.valueOfInjection = action.payload;
};

const _setMinutesOfRoutineInjection: CaseReducer<
  TConfigPoolState,
  PayloadAction<string | number>
> = (state, action) => {
  state.minutesOfRoutineInjection = action.payload;
};

const _setMinimumValueOfCurrentPool: CaseReducer<
  TConfigPoolState,
  PayloadAction<string | number>
> = (state, action) => {
  state.minimumValueOfCurrentPool = action.payload;
};

const _setInitPool: CaseReducer<TConfigPoolState, PayloadAction<string | number>> = (
  state,
  action,
) => {
  state.initialValue = action.payload;
};

const _resetUpdating: CaseReducer<TConfigPoolState> = (state) => {
  state.bUpdating = undefined;
};

const fetchConfigPool = createAsyncThunk("fetch/configPool", async () => {
  const res = await configPoolAPI.fetchConfigPool({});
  return res.data;
});

const fetchSwapPoolLog = createAsyncThunk("fetch/swapPoolLogs", async () => {
  const res = await configPoolAPI.fetchSwapPoolLog({});
  return res.data;
});

const updateConfigPool = createAsyncThunk(
  "update/configPool",
  async (options: TUpdateConfigPoolOption) => {
    const res = await configPoolAPI.updateConfigPool(options as TUpdateConfigPoolOption);
    return res.data;
  },
);

const updateInitPool = createAsyncThunk(
  "update/initPool",
  async (options: TUpdateSwapPoolLogsOption) => {
    const res = await configPoolAPI.updateInitPool(options as TUpdateSwapPoolLogsOption);
    return res.data;
  },
);

const configPoolSlice = createSlice({
  name: "configPool",
  initialState,
  reducers: {
    setValueOfInjection: _setValueOfInjection,
    setMinutesOfRoutineInjection: _setMinutesOfRoutineInjection,
    setMinimumValueOfCurrentPool: _setMinimumValueOfCurrentPool,
    resetUpdating: _resetUpdating,
    setInitPool: _setInitPool,
  },
  extraReducers: (builder) => {
    builder.addCase(fetchConfigPool.fulfilled, (state, action) => {
      const { valueOfInjection, minimumValueOfCurrentPool, minutesOfRoutineInjection } =
        action.payload;
      state.valueOfInjection = valueOfInjection;
      state.minimumValueOfCurrentPool = minimumValueOfCurrentPool;
      state.minutesOfRoutineInjection = minutesOfRoutineInjection;
    });
    builder.addCase(fetchConfigPool.rejected, (state) => {
      state.valueOfInjection = 0;
      state.minimumValueOfCurrentPool = 0;
      state.minutesOfRoutineInjection = 0;
    });
    builder.addCase(fetchSwapPoolLog.fulfilled, (state, action) => {
      state.listHistory = action.payload.data;
    });
    builder.addCase(updateConfigPool.fulfilled, (state) => {
      state.bUpdating = "fulfilled";
    });
    builder.addCase(updateConfigPool.rejected, (state) => {
      state.bUpdating = "rejected";
    });
    builder.addCase(updateInitPool.fulfilled, (state) => {
      state.poolUpdating = "fulfilled";
    });
    builder.addCase(updateInitPool.rejected, (state) => {
      state.poolUpdating = "rejected";
    });
  },
});

export const configPoolActions = configPoolSlice.actions;

export const configPoolAsyncActions = {
  fetchConfigPool,
  fetchSwapPoolLog,
  updateConfigPool,
  updateInitPool,
};

export default configPoolSlice.reducer;
