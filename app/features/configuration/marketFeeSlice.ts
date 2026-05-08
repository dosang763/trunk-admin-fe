import { createSlice, CaseReducer, PayloadAction, createAsyncThunk } from "@reduxjs/toolkit";
import marketFeeAPI, { TMarketConfigRequest } from "./marketFeeAPI";

export type TMarketConfigStats = {
  creatorFee: number | string;
  marketFee: number | string;
};

export type TMarketFeeState = {
  marketConfigStats: TMarketConfigStats;
  originMarketConfigStats: TMarketConfigStats;
};

const initialState: TMarketFeeState = {
  marketConfigStats: {
    creatorFee: 0,
    marketFee: 0,
  },
  originMarketConfigStats: {
    creatorFee: 0,
    marketFee: 0,
  },
};

const _setMarketConfigStats: CaseReducer<TMarketFeeState, PayloadAction<TMarketConfigStats>> = (
  state,
  action,
) => {
  state.marketConfigStats = action.payload;
};

const fetchMarketFee = createAsyncThunk("fetch/marketFee", async () => {
  const res = await marketFeeAPI.fetchMarketFee({});
  return res.data;
});

const updateMarketFee = createAsyncThunk(
  "update/marketFee",
  async (options: TMarketConfigRequest) => {
    const res = await marketFeeAPI.updateMarketFee(options);
    return res.status;
  },
);

const marketFeeSlice = createSlice({
  name: "marketFee",
  initialState,
  reducers: {
    setMarketConfigStats: _setMarketConfigStats,
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMarketFee.fulfilled, (state, action) => {
        state.marketConfigStats = action.payload;
        state.originMarketConfigStats = action.payload;
      })
      .addCase(fetchMarketFee.rejected, (state) => {
        state.marketConfigStats = initialState.marketConfigStats;
        state.originMarketConfigStats = initialState.originMarketConfigStats;
      });
  },
});

export const marketFeeActions = marketFeeSlice.actions;

export const marketFeeAsyncActions = {
  fetchMarketFee,
  updateMarketFee,
};

export default marketFeeSlice.reducer;
