import { CaseReducer, PayloadAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { TOAST_MESSAGE, TToken } from "../../constants/constant";
import { TStatusLinktree } from "./linktreeManagingCategoriesAPI";
import referralManagingAPI, { TUpdateRewardPaymentsConfigRequest } from "./referralManagingAPI";
import { TError } from "../../classes/API";
import { toastMessageActions } from "../toastMessage/toastMessageSlice";
import { otherStatAsyncActions } from "./otherStatSlice";

export type TMisstionReferral = "signup_for_toothree" | "signup_for_toomics" | "first_earning";

export interface IRewardPayments {
  index?: number | null;
  id?: number | null;
  mission?: TMisstionReferral;
  token?: TToken;
  reward?: string;
  status?: TStatusLinktree;
}

export type TReferralManagingState = {
  refLinkLimit: number | string;
  originRefLinkLimit: number | string;
  rewardPayments: IRewardPayments[];
  originRewardPayments: IRewardPayments[];
};

const initialState: TReferralManagingState = {
  refLinkLimit: 0,
  originRefLinkLimit: 0,
  rewardPayments: [
    {
      index: null,
      id: null,
      mission: "signup_for_toothree",
      token: "0",
      reward: "",
      status: "inactive",
    },
  ],
  originRewardPayments: [
    {
      index: null,
      id: null,
      mission: "signup_for_toothree",
      token: "0",
      reward: "",
      status: "inactive",
    },
  ],
};

const fetchRewardPaymentsConfig = createAsyncThunk(
  "fetch/rewardPaymentsConfig",
  async (_options: unknown, { rejectWithValue }) => {
    const res = await referralManagingAPI
      .fetchRewardPaymentsConfig({})
      .then((res) => res.data)
      .catch((err) => {
        const error: TError = {
          status: err.response?.status,
        };
        return rejectWithValue({ error });
      });
    return res;
  }
);

const updateRewardPaymentsConfig = createAsyncThunk(
  "update/rewardPaymentsConfig",
  async (options: TUpdateRewardPaymentsConfigRequest[], thunkAPI) => {
    const params: TUpdateRewardPaymentsConfigRequest[] = options.map((item) => ({
      ...item,
      reward: Number(item.reward),
    }));
    const res = await referralManagingAPI.updateRewardPaymentsConfig(params);
    thunkAPI.dispatch(toastMessageActions.addToastMessage(TOAST_MESSAGE.SUCCESS));
    await thunkAPI.dispatch(referralManagingAsyncActions.fetchRewardPaymentsConfig(undefined));
    return res.status;
  }
);

const _setRefLinkLimit: CaseReducer<TReferralManagingState, PayloadAction<number | string>> = (
  state,
  action
) => {
  state.refLinkLimit = action.payload;
};

const _setRewardPayments: CaseReducer<TReferralManagingState, PayloadAction<IRewardPayments>> = (
  state,
  action
) => {
  if (action.payload.index === null || action.payload.index === undefined) return;
  state.rewardPayments[action.payload.index] = action.payload;
};

const referralManagingSlice = createSlice({
  name: "referralManaging",
  initialState,
  reducers: {
    setRewardPayments: _setRewardPayments,
    setRefLinkLimit: _setRefLinkLimit,
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchRewardPaymentsConfig.fulfilled, (state, action) => {
        state.rewardPayments = action.payload;
        state.originRewardPayments = action.payload;
      })
      .addCase(fetchRewardPaymentsConfig.rejected, (state) => {
        state.rewardPayments = initialState.rewardPayments;
        state.originRewardPayments = initialState.originRewardPayments;
      });
    builder
      .addCase(otherStatAsyncActions.fetchOtherStat.fulfilled, (state, action) => {
        // state.refLinkLimit = action.payload.referralLinkLimit || 0;
        // state.originRefLinkLimit = action.payload.referralLinkLimit || 0;
      })
      .addCase(otherStatAsyncActions.fetchOtherStat.rejected, (state) => {
        state.refLinkLimit = initialState.refLinkLimit;
        state.originRefLinkLimit = initialState.originRefLinkLimit;
      });
  },
});

export const referalManagingActions = referralManagingSlice.actions;
export const referralManagingAsyncActions = {
  fetchRewardPaymentsConfig,
  updateRewardPaymentsConfig,
};

export default referralManagingSlice.reducer;
