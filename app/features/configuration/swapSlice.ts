import { CaseReducer, createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import moment from "moment";
import { TActionStage } from "../../classes/API";
import scheduleAPI, { TDeleteScheduleBody, TUpdateScheduleBody } from "./scheduleAPI";
import swapConfigAPI, { TUpdateSwapOption } from "./swapAPI";

export type TSwapConfig = {
  id: number | string;
  swapRate: number | string;
  exchangeRate: number | string;
};

export type TSchedule = {
  createdAt: string;
  deletedAt: string | undefined;
  exchangeRate: number;
  id: number;
  oldExchangeRate: number;
  oldSwapRate: number;
  oldValueOfInjection: string;
  status: string;
  swapRate: number;
  time: string;
  updatedAt: string;
  valueOfInjection: string;
  admin: TAdminSchedule;
};

type TAdminSchedule = {
  id: number;
  username: string;
  email: string;
  password: string;
  role: string;
  activated: boolean;
  createdAt: string;
  updatedAt: string;
};

export type TSwapState = {
  swapRate: number | string;
  exchangeRate: number | string;
  swapRateNextSetting: number | string;
  exchangeRateNextSetting: number | string;
  initialPool: number | string;
  nextApplyingDate: string;
  minDate: string;
  listSchedule: TSchedule | undefined;
  currentPool: number | string;
  valueOfInjection: number | string;
  bUpdating?: TActionStage;
  bDeleting?: TActionStage;
  minutesLaunched: number;
  valueOfInjected: number | string;
  totalNumberForSwapFunction: string | number;
};

const initialState: TSwapState = {
  exchangeRate: 0,
  swapRate: 0,
  swapRateNextSetting: 0,
  exchangeRateNextSetting: 0,
  initialPool: 0,
  currentPool: 0,
  valueOfInjection: 0,
  nextApplyingDate: moment(`${moment().format("YYYY-MM-DD")}T23:59`).format("YYYY-MM-DDTHH:mm"),
  minDate: moment().format("YYYY-MM-DDTHH:mm"),
  listSchedule: undefined,
  minutesLaunched: 0,
  valueOfInjected: 0,
  totalNumberForSwapFunction: 300000000,
};

const _setExchangeRate: CaseReducer<TSwapState, PayloadAction<string | number>> = (
  state,
  action,
) => {
  state.exchangeRate = action.payload;
};

const _setSwapRate: CaseReducer<TSwapState, PayloadAction<string | number>> = (state, action) => {
  state.swapRate = action.payload;
};

const _setSwapRateNextSetting: CaseReducer<TSwapState, PayloadAction<string | number>> = (
  state,
  action,
) => {
  state.swapRateNextSetting = action.payload;
};

const _setExchangeRateNextSetting: CaseReducer<TSwapState, PayloadAction<string | number>> = (
  state,
  action,
) => {
  state.exchangeRateNextSetting = action.payload;
};

const _setInitialPoolNextSetting: CaseReducer<TSwapState, PayloadAction<string | number>> = (
  state,
  action,
) => {
  state.initialPool = action.payload;
};

const _setNextApplyingDate: CaseReducer<TSwapState, PayloadAction<string>> = (state, action) => {
  state.nextApplyingDate = action.payload;
};

const _setMinDate: CaseReducer<TSwapState, PayloadAction<string>> = (state, action) => {
  state.minDate = action.payload;
};

const _resetUpdating: CaseReducer<TSwapState> = (state) => {
  state.bUpdating = undefined;
};

const _resetDeleting: CaseReducer<TSwapState> = (state) => {
  state.bDeleting = undefined;
};

const fetchSwapConfig = createAsyncThunk("fetch/swapConfigRate", async () => {
  const res = await swapConfigAPI.fetchSwapConfigRate({});
  return res.data;
});

const fetchSwapConfigPool = createAsyncThunk("fetch/swapConfigPool", async () => {
  const res = await swapConfigAPI.fetchSwapConfigPool({});
  return res.data;
});

const updateSwapConfig = createAsyncThunk(
  "update/swapConfigRate",
  async (options: TUpdateSwapOption) => {
    const res = await swapConfigAPI.updateSwapConfigRate(options as TUpdateSwapOption);
    return res.data;
  },
);

const fetchScheduleUpdate = createAsyncThunk("fetch/scheduleUpdate", async () => {
  const res = await scheduleAPI.fetchScheduleUpdate({});
  return res.data;
});

const addScheduleSwap = createAsyncThunk(
  "add/scheduleSwap",
  async (options: TUpdateScheduleBody) => {
    const res = await scheduleAPI.addScheduleUpdate(options as TUpdateScheduleBody);
    return res.data;
  },
);

const deleteScheduleSwap = createAsyncThunk(
  "delete/scheduleSwap",
  async (options: TDeleteScheduleBody) => {
    const res = await scheduleAPI.deleteScheduleUpdate(options as TDeleteScheduleBody);
    return res.data;
  },
);

const swapSlice = createSlice({
  name: "swapConfig",
  initialState,
  reducers: {
    setExchangeRate: _setExchangeRate,
    setSwapRate: _setSwapRate,
    resetUpdating: _resetUpdating,
    resetDeleting: _resetDeleting,
    setNextApplyingDate: _setNextApplyingDate,
    setMinDate: _setMinDate,
    setSwapRateNextSetting: _setSwapRateNextSetting,
    setExchangeRateNextSetting: _setExchangeRateNextSetting,
    setInitialPoolNextSetting: _setInitialPoolNextSetting,
  },
  extraReducers: (builder) => {
    // builder.addCase(fetchSwapConfig.fulfilled, (state, action) => {
    //     const { swapRate, exchangeRate } = action.payload;
    //     state.swapRate = swapRate;
    //     state.exchangeRate = exchangeRate;
    // });
    builder.addCase(fetchSwapConfigPool.fulfilled, (state, action) => {
      const {
        swapRate,
        exchangeRate,
        currentPool,
        valueOfInjection,
        valueOfInjected,
        minutesLaunched,
        totalNumberForSwapFunction,
      } = action.payload;
      state.swapRate = swapRate;
      state.exchangeRate = exchangeRate;
      state.currentPool = currentPool;
      state.valueOfInjection = valueOfInjection;
      state.valueOfInjected = valueOfInjected;
      state.totalNumberForSwapFunction = totalNumberForSwapFunction;
      state.minutesLaunched = minutesLaunched;
    });
    builder.addCase(fetchSwapConfig.rejected, (state) => {
      state.swapRate = 0;
      state.exchangeRate = 0;
    });
    builder.addCase(fetchScheduleUpdate.fulfilled, (state, action) => {
      const data = action.payload;
      state.listSchedule = data;
      state.swapRateNextSetting = data ? data.swapRate : state.swapRate;
      state.exchangeRateNextSetting = data ? data.exchangeRate : state.exchangeRate;
      state.initialPool = data ? +data.valueOfInjection : +state.valueOfInjection;
    });
    builder.addCase(fetchScheduleUpdate.rejected, (state) => {
      state.listSchedule = undefined;
    });
    builder.addCase(addScheduleSwap.fulfilled, (state) => {
      state.bUpdating = "fulfilled";
    });
    builder.addCase(addScheduleSwap.rejected, (state) => {
      state.bUpdating = "rejected";
    });
    builder.addCase(deleteScheduleSwap.fulfilled, (state) => {
      state.bDeleting = "fulfilled";
    });
    builder.addCase(deleteScheduleSwap.rejected, (state) => {
      state.bDeleting = "rejected";
    });
  },
});

export const swapConfigActions = swapSlice.actions;

export const swapConfigAsyncActions = {
  fetchSwapConfig,
  updateSwapConfig,
  fetchScheduleUpdate,
  addScheduleSwap,
  deleteScheduleSwap,
  fetchSwapConfigPool,
};

export default swapSlice.reducer;
