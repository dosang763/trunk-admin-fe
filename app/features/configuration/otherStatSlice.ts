import { createSlice, createAsyncThunk, CaseReducer, PayloadAction } from "@reduxjs/toolkit";
import { TActionStage } from "../../classes/API";
import otherStatAPI, { TOtherStatReturn, TUpdateOtherStatReturn } from "./otherStatAPI";
import { SettingGroup, STATUS } from "@/app/utils/enum";

type TStatusQAAutoReply = "active" | "inactive";

export type TAdminSettingGroup = {
  group: string;
};

export type TOtherStatRequest = {
  defaultReadTime?: number | string;
  reduceTimePerFocus?: number | string;
  refillStaminCost?: number | string;
  increasePerTime?: number | string;
  intervalMinutes?: number | string;
  refillHpCost?: number | string;
  tokenRefillHp?: string;
  fromNumberNft?: number | string;
  rateDecayHp1?: number | string;
  rateDecayHp2?: number | string;
  rateDecayHp3?: number | string;
  enduranceEffect?: number | string;
  defaultLuckRate?: number | string;
  pointOfLuck?: number | string;
  accessPage?: number;
  imageAccessPageOff?: string | null;
  referralLinkLimit?: number;
  qaAutoReplyContent?: string | null;
  qaAutoReplyStatus?: TStatusQAAutoReply;
  isShowToomicsComics?: boolean;
};

export type TOtherStatConfiguration = {
  defaultReadTime: number | string;
  reduceTimePerFocus: number | string;
  refillStaminCost: number | string;
  increasePerTime: number | string;
  intervalMinutes: number | string;
  refillHpCost: number | string;
  tokenRefillHp: string;
  fromNumberNft: number | string;
  rateDecayHp1: number | string;
  rateDecayHp2: number | string;
  rateDecayHp3: number | string;
  enduranceEffect: number | string;
  defaultLuckRate: number | string;
  pointOfLuck: number | string;
  accessPage: number;
  imageAccessPageOff: string | null;
  referralLinkLimit?: number;
  qaAutoReplyContent?: string | null;
  qaAutoReplyStatus?: TStatusQAAutoReply;
  isShowToomicsComics?: boolean;
};

export type TAdminSettingAccessPage = {
  createdAt: string;
  deletedAt: string | null;
  group: string;
  id: number | null;
  key: string;
  metadata: [];
  order: number;
  status: STATUS;
  updatedAt: string;
  value: string;
};

export type OtherStatState = {
  otherStat: TAdminSettingAccessPage;
  originOtherStat: TOtherStatConfiguration;
  bUpdating?: TActionStage;
};

const initialState: OtherStatState = {
  otherStat: {
    createdAt: "",
    deletedAt: null,
    group: SettingGroup.ACCESS_PAGE,
    id: null,
    key: "accessPage",
    metadata: [],
    order: 0,
    status: STATUS.ACTIVE,
    updatedAt: "",
    value: "acive",
  },
  originOtherStat: {
    defaultReadTime: 0,
    reduceTimePerFocus: 0,
    refillStaminCost: 0,
    increasePerTime: 0,
    intervalMinutes: 0,
    refillHpCost: 0,
    tokenRefillHp: "SGT",
    fromNumberNft: 2,
    rateDecayHp1: 0,
    rateDecayHp2: 0,
    rateDecayHp3: 0,
    enduranceEffect: 0,
    defaultLuckRate: 0,
    pointOfLuck: 0,
    accessPage: 1,
    imageAccessPageOff: null,
    qaAutoReplyContent: null,
    qaAutoReplyStatus: "inactive",
    isShowToomicsComics: true,
  },
};

const fetchOtherStat = createAsyncThunk("fetch/otherStats", async () => {
  const res: TOtherStatReturn = await otherStatAPI.fetchSettingByGroup({
    group: SettingGroup.ACCESS_PAGE,
  });
  return res.data;
});

const updateOtherStat = createAsyncThunk(
  "update/otherStats",
  async (options: TOtherStatRequest) => {
    const res: TUpdateOtherStatReturn = await otherStatAPI.updateOtherStat(options);
    return res.status;
  }
);

const _setOtherStat: CaseReducer<OtherStatState, PayloadAction<TAdminSettingAccessPage>> = (
  state,
  action
) => {
  state.otherStat = action.payload;
};

const OtherStatSlice = createSlice({
  name: "otherStatSlice",
  initialState,
  reducers: {
    setOtherStat: _setOtherStat,
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchOtherStat.fulfilled, (state, action) => {
        const otherStat = action.payload;
        state.otherStat = otherStat.data;
        // state.originOtherStat = otherStat;
      })
      .addCase(fetchOtherStat.rejected, (state) => {
        state.otherStat = initialState.otherStat;
        state.originOtherStat = {
          defaultReadTime: 0,
          reduceTimePerFocus: 0,
          refillStaminCost: 0,
          increasePerTime: 0,
          intervalMinutes: 0,
          refillHpCost: 0,
          tokenRefillHp: "SGT",
          fromNumberNft: 2,
          rateDecayHp1: 0,
          rateDecayHp2: 0,
          rateDecayHp3: 0,
          enduranceEffect: 0,
          defaultLuckRate: 0,
          pointOfLuck: 0,
          accessPage: 1,
          imageAccessPageOff: null,
          qaAutoReplyContent: null,
          qaAutoReplyStatus: "inactive",
          isShowToomicsComics: true,
        };
      });
    builder
      .addCase(updateOtherStat.pending, (state) => {
        state.bUpdating = "pending";
      })
      .addCase(updateOtherStat.fulfilled, (state) => {
        state.bUpdating = "fulfilled";
      })
      .addCase(updateOtherStat.rejected, (state) => {
        state.bUpdating = "rejected";
      });
  },
});

export const otherStatActions = OtherStatSlice.actions;
export const otherStatAsyncActions = {
  fetchOtherStat,
  updateOtherStat,
};
export default OtherStatSlice.reducer;
