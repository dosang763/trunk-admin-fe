import { CaseReducer, createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import { TActionStage, TError } from "../../classes/API";
import { RARITY, SLOT } from "../../classes/Character";
import { getCategoryKey } from "../configuration/boxConfigurationSlice";
import distributeNftAPI, {
  TBenefitType,
  TCollection,
  TDifferentiation,
  TDistributeNftOptions,
  TListNftByUserRequest,
} from "./distributeNftAPI";

export interface IListNft {
  imageUrl: string;
  typeOfNft: string;
  id: number;
  level?: number;
  bonus?: number;
}

export interface IDistributeNftStats {
  collection: TCollection;
  differentiation: TDifferentiation;
  rarity: RARITY;
  slot: SLOT;
  benefitType: TBenefitType;
  level: number | string;
  deductList?: number[];
  badgeName?: string;
  bonus?: number | string;
}

type TDistributeNftState = {
  totalNft: number;
  listNft: IListNft[];
  distributeStats: IDistributeNftStats;
  fileImageLocal: File | null;
  bSuccess?: TActionStage;
  totalEquipmentHat?: number;
  totalEquipmentGlass?: number;
  totalEquipmentClothes?: number;
  totalEquipmentRing?: number;
  totalBadgeEpisodes?: number;
  totalBadgeDailyEarning?: number;
};

const initialState: TDistributeNftState = {
  totalNft: 0,
  listNft: [],
  distributeStats: {
    collection: "characters",
    differentiation: "payment",
    rarity: RARITY.COMMON,
    slot: SLOT.HAT,
    benefitType: "r2e_episode",
    level: "",
    deductList: [],
    badgeName: "",
    bonus: "",
  },
  fileImageLocal: null,
};

const fetchNftByUser = createAsyncThunk(
  "fetch/NftByUser",
  async (params: TListNftByUserRequest, { rejectWithValue }) => {
    const res = await distributeNftAPI
      .getNftByUser(params)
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

const distributeNft = createAsyncThunk(
  "distributeNft",
  async (body: TDistributeNftOptions, { rejectWithValue }) => {
    const res = await distributeNftAPI
      .distributeNft(body)
      .then((res) => res)
      .catch((err) => {
        const error: TError = {
          status: err.response?.status,
          message: err.response.data.message,
        };
        return rejectWithValue({ error });
      });
    return res;
  },
);

const _setFilter: CaseReducer<TDistributeNftState, PayloadAction<IDistributeNftStats>> = (
  state,
  action,
) => {
  state.distributeStats = action.payload;
};

const _resetState: CaseReducer<TDistributeNftState> = (state) => {
  state.totalNft = initialState.totalNft;
  state.listNft = initialState.listNft;
  state.distributeStats = initialState.distributeStats;
  state.fileImageLocal = initialState.fileImageLocal;
  state.bSuccess = initialState.bSuccess;
  state.totalEquipmentHat = initialState.totalEquipmentHat;
  state.totalEquipmentGlass = initialState.totalEquipmentGlass;
  state.totalEquipmentClothes = initialState.totalEquipmentClothes;
  state.totalEquipmentRing = initialState.totalEquipmentRing;
  state.totalBadgeEpisodes = initialState.totalBadgeEpisodes;
  state.totalBadgeDailyEarning = initialState.totalBadgeDailyEarning;
};

const _resetStateDistributeStats: CaseReducer<TDistributeNftState> = (state) => {
  state.distributeStats.rarity = initialState.distributeStats.rarity;
  state.distributeStats.level = initialState.distributeStats.level;
  state.distributeStats.slot = initialState.distributeStats.slot;
  state.distributeStats.benefitType = initialState.distributeStats.benefitType;
  state.distributeStats.deductList = initialState.distributeStats.deductList;
  state.distributeStats.badgeName = initialState.distributeStats.badgeName;
  state.distributeStats.bonus = initialState.distributeStats.bonus;
};

const _resetBSuccess: CaseReducer<TDistributeNftState> = (state) => {
  state.bSuccess = undefined;
};

const _setFileImageLocal: CaseReducer<TDistributeNftState, PayloadAction<File | null>> = (
  state,
  action,
) => {
  state.fileImageLocal = action.payload;
};

const distributeNftSlice = createSlice({
  name: "distributeNftSlice",
  initialState,
  reducers: {
    setFilter: _setFilter,
    resetState: _resetState,
    setFileImageLocal: _setFileImageLocal,
    resetBSuccess: _resetBSuccess,
    resetStateDistributeStats: _resetStateDistributeStats,
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchNftByUser.fulfilled, (state, action) => {
        state.totalNft = action.payload.total;
        state.totalEquipmentHat = action.payload.totalEquipmentHat;
        state.totalEquipmentGlass = action.payload.totalEquipmentGlass;
        state.totalEquipmentClothes = action.payload.totalEquipmentClothes;
        state.totalEquipmentRing = action.payload.totalEquipmentRing;
        state.totalBadgeEpisodes = action.payload.totalBadgeEpisodes;
        state.totalBadgeDailyEarning = action.payload.totalBadgeDailyEarning;
        const data = action.payload.items;
        const list = data.map((item) => {
          if (item.character) {
            return {
              imageUrl: item.imageUrl,
              typeOfNft: "Character",
              id: item.id,
              level: item.character.level,
            };
          } else if (item.equipment) {
            return {
              imageUrl: item.imageUrl,
              typeOfNft: getCategoryKey(String(item.equipment.itemType)),
              id: item.id,
              level: item.equipment.level,
            };
          } else if (item.badge) {
            return {
              imageUrl: item.imageUrl,
              typeOfNft:
                item.badge?.benefitType === "r2e_episode" ? "Episodes Limit" : "Daily Earning",
              id: item.id,
              bonus: item.badge.benefitAmount,
            };
          } else {
            return {
              imageUrl: item.imageUrl,
              typeOfNft: "",
              id: item.id,
            };
          }
        });
        state.listNft = list;
      })
      .addCase(fetchNftByUser.rejected, (state) => {
        state.listNft = initialState.listNft;
      });
    builder
      .addCase(distributeNft.fulfilled, (state) => {
        state.bSuccess = "fulfilled";
      })
      .addCase(distributeNft.rejected, (state) => {
        state.bSuccess = "rejected";
      });
  },
});

export const distributeNftActions = distributeNftSlice.actions;
export const distributeNftAsyncActions = { fetchNftByUser, distributeNft };

export default distributeNftSlice.reducer;
