import { CaseReducer, createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import { TError } from "../../classes/API";
import { RARITY, RARITY_NAME } from "../../classes/Character";
import { DEFAULT_PAGE_LIMIT } from "../../constants/constant";
import { capitalizeFirstLetter } from "../../utils/utils";
import transMintAPI, { TTransMintRequest } from "./transMintAPI";
import { IFromOrToUser } from "../user/userAPI";

interface IAction {
  rarity: string;
  nftId: string;
}

export interface ITransMint {
  userId: number;
  createdAt: string;
  from: string;
  action1: IAction;
  action2: IAction;
  asset: IAction;
  fromUser: IFromOrToUser;
  toUser: IFromOrToUser;
}

export interface IFiltersTransMint {
  total: number;
  totalPage: number;
  page: number;
  limit: number;
  fromTime: string;
  toTime: string;
  searchBy: "user_id";
  search?: string;
}

type TTransMintState = {
  transMintList: ITransMint[];
  filters: IFiltersTransMint;
};

const initialState: TTransMintState = {
  transMintList: [],
  filters: {
    total: 0,
    totalPage: 1,
    page: 1,
    limit: DEFAULT_PAGE_LIMIT,
    fromTime: "",
    toTime: "",
    searchBy: "user_id",
    search: "",
  },
};

const fetchTransMintList = createAsyncThunk(
  "fetch/TransMintList",
  async (options: TTransMintRequest, { rejectWithValue }) => {
    const res = await transMintAPI
      .getTransMint({ ...options })
      .then((res) => {
        return res.data;
      })
      .catch((err) => {
        const error: TError = {
          status: err.response?.status,
        };
        return rejectWithValue({ error });
      });
    return res;
  }
);

const _setFilter: CaseReducer<TTransMintState, PayloadAction<IFiltersTransMint>> = (
  state,
  action
) => {
  state.filters = action.payload;
};

const _resetState: CaseReducer<TTransMintState> = (state) => {
  state.transMintList = initialState.transMintList;
  state.filters = initialState.filters;
};

const transMintSlice = createSlice({
  name: "transMintSlice",
  initialState,
  reducers: {
    setFilter: _setFilter,
    resetState: _resetState,
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTransMintList.fulfilled, (state, action) => {
        state.filters.total = action.payload.total;
        state.filters.totalPage = action.payload.totalPage;
        state.filters.page = action.payload.page;
        state.filters.limit = action.payload.size;
        const list = action.payload.data.map((item) => {
          let rarityAction1 = "";
          let rarityAction2 = "";
          let rarityAsset = "";

          if (item.nft && item.nft.character) {
            switch (item.nft.character.rarity) {
              case RARITY.COMMON:
                rarityAsset = RARITY_NAME.COMMON;
                break;
              case RARITY.RARE:
                rarityAsset = RARITY_NAME.RARE;
                break;
              case RARITY.UNIQUE:
                rarityAsset = RARITY_NAME.UNIQUE;
                break;
              case RARITY.HEROIC:
                rarityAsset = RARITY_NAME.HEROIC;
                break;
              case RARITY.LEGENDARY:
                rarityAsset = RARITY_NAME.LEGENDARY;
                break;
              default:
                rarityAsset = "-";
                break;
            }
          }

          if (item.nftMintingFirst && item.nftMintingFirst.character) {
            switch (item.nftMintingFirst.character.rarity) {
              case RARITY.COMMON:
                rarityAction1 = RARITY_NAME.COMMON;
                break;
              case RARITY.RARE:
                rarityAction1 = RARITY_NAME.RARE;
                break;
              case RARITY.UNIQUE:
                rarityAction1 = RARITY_NAME.UNIQUE;
                break;
              case RARITY.HEROIC:
                rarityAction1 = RARITY_NAME.HEROIC;
                break;
              case RARITY.LEGENDARY:
                rarityAction1 = RARITY_NAME.LEGENDARY;
                break;
              default:
                rarityAction1 = "-";
                break;
            }
          }

          if (item.nftMintingSecond && item.nftMintingSecond.character) {
            switch (item.nftMintingSecond.character.rarity) {
              case RARITY.COMMON:
                rarityAction2 = RARITY_NAME.COMMON;
                break;
              case RARITY.RARE:
                rarityAction2 = RARITY_NAME.RARE;
                break;
              case RARITY.UNIQUE:
                rarityAction2 = RARITY_NAME.UNIQUE;
                break;
              case RARITY.HEROIC:
                rarityAction2 = RARITY_NAME.HEROIC;
                break;
              case RARITY.LEGENDARY:
                rarityAction2 = RARITY_NAME.LEGENDARY;
                break;
              default:
                rarityAction2 = "-";
                break;
            }
          }

          return {
            ...item,
            userId:
              (item.nft && item.nft.userId) ||
              (item.nftMintingFirst && item.nftMintingFirst.userId) ||
              (item.nftMintingSecond && item.nftMintingSecond.userId),
            action1: {
              rarity: rarityAction1,
              nftId: `${capitalizeFirstLetter(item.nftMintingFirst?.type)} #${
                item.nftMintingFirst?.id
              }`,
            },
            action2: {
              rarity: rarityAction2,
              nftId: `${capitalizeFirstLetter(item.nftMintingSecond?.type)} #${
                item.nftMintingSecond?.id
              }`,
            },
            asset: {
              rarity: rarityAsset,
              nftId: `${capitalizeFirstLetter(item.nft?.type)} #${item.nft?.id}`,
            },
            from: item.fromUser?.email || item.fromUser?.socialId || "",
            to: item.toUser?.email || item.toUser?.socialId || "",
          };
        });
        state.transMintList = list;
      })
      .addCase(fetchTransMintList.rejected, (state) => {
        state.transMintList = initialState.transMintList;
      });
  },
});

export const transMintActions = transMintSlice.actions;
export const transMintAsyncActions = { fetchTransMintList };

export default transMintSlice.reducer;
