import { createSlice, CaseReducer, PayloadAction, createAsyncThunk } from "@reduxjs/toolkit";
import withdrawConfigurationAPI from "./withdrawConfigurationAPI";

export type TWithdrawTab = "tab/pending" | "tab/history";

export type TWithdrawConfig = {
  firstRate: number;
  secondRate: number;
  thirdRate: number;
};

export type TWithdrawConfigurationState = {
  withdrawConfig: TWithdrawConfig;
  originWithdrawConfig: TWithdrawConfig;
};

const initialState: TWithdrawConfigurationState = {
  withdrawConfig: {
    firstRate: 0,
    secondRate: 0,
    thirdRate: 0,
  },
  originWithdrawConfig: {
    firstRate: 0,
    secondRate: 0,
    thirdRate: 0,
  },
};

const _setWithdrawConfig: CaseReducer<
  TWithdrawConfigurationState,
  PayloadAction<TWithdrawConfig>
> = (state, action) => {
  state.withdrawConfig = action.payload;
};

const fetchWithdrawConfig = createAsyncThunk("fetch/withdrawConfig", async () => {
  const res = await withdrawConfigurationAPI.fetchWithdrawConfig({});
  return res.data;
});

const updateWithdrawConfig = createAsyncThunk(
  "update/withdrawConfig",
  async (options: TWithdrawConfig) => {
    const res = await withdrawConfigurationAPI.updateWithdrawConfig(options);
    return res.status;
  },
);

const withdrawConfigurationSlice = createSlice({
  name: "withdraw",
  initialState,
  reducers: {
    setWithdrawConfig: _setWithdrawConfig,
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchWithdrawConfig.fulfilled, (state, action) => {
        const arr = action.payload;
        state.withdrawConfig = {
          firstRate: arr.find((item) => item.delayTime === 10)?.rate || 0,
          secondRate: arr.find((item) => item.delayTime === 20)?.rate || 0,
          thirdRate: arr.find((item) => item.delayTime === 30)?.rate || 0,
        };
        state.originWithdrawConfig = {
          firstRate: arr.find((item) => item.delayTime === 10)?.rate || 0,
          secondRate: arr.find((item) => item.delayTime === 20)?.rate || 0,
          thirdRate: arr.find((item) => item.delayTime === 30)?.rate || 0,
        };
      })
      .addCase(fetchWithdrawConfig.rejected, (state) => {
        state.withdrawConfig = {
          firstRate: 0,
          secondRate: 0,
          thirdRate: 0,
        };
        state.originWithdrawConfig = {
          firstRate: 0,
          secondRate: 0,
          thirdRate: 0,
        };
      });
  },
});

export const withdrawConfigurationActions = withdrawConfigurationSlice.actions;

export const withdrawConfigurationAsyncActions = {
  fetchWithdrawConfig,
  updateWithdrawConfig,
};

export default withdrawConfigurationSlice.reducer;
