import { CaseReducer, createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import { TError } from "../../classes/API";
import { DEFAULT_PAGE_LIMIT } from "../../constants/constant";
import { convertRarity } from "../../utils/utils";
import transDetailAPI, { TTransDetailRequest } from "./transDetailAPI";
import { IFromOrToUser } from "../user/userAPI";

export interface IFiltersTransDetail {
  total: number;
  totalPage: number;
  page: number;
  limit: number;
  fromTime: string;
  toTime: string;
  tokenType: "all" | "sgt" | "srt";
  typeNft: "all" | "badge" | "characters" | "equipment";
  searchBy: "nft" | "rarity" | "level" | "mint-count" | "owner" | "seller";
  search?: string;
}

export interface ITransDetail {
  userId: number;
  from: string;
  to: string;
  fromUser: IFromOrToUser;
  toUser: IFromOrToUser;
  createdAt: string;
  paymentMethod: string;
  cointsSpent: number | string;
  serviceFee: number | string;
  type: string;
  nftId: string;
  rarity: string;
  level: string | null;
  mintCount: string | null;
}

type TTransDetailState = {
  transDetailList: ITransDetail[];
  filters: IFiltersTransDetail;
};

const initialState: TTransDetailState = {
  transDetailList: [],
  filters: {
    total: 0,
    totalPage: 1,
    page: 1,
    limit: DEFAULT_PAGE_LIMIT,
    // fromTime: moment().format("YYYY-MM-DD"),
    fromTime: "",
    // toTime: moment().format("YYYY-MM-DD"),
    toTime: "",
    tokenType: "all",
    typeNft: "all",
    searchBy: "nft",
    search: "",
  },
};

const fetchTransDetailList = createAsyncThunk(
  "fetch/TransDetailList",
  async (options: TTransDetailRequest, { rejectWithValue }) => {
    const res = await transDetailAPI
      .getTransDetail({ ...options })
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

const _setFilter: CaseReducer<TTransDetailState, PayloadAction<IFiltersTransDetail>> = (
  state,
  action
) => {
  state.filters = action.payload;
};

const _resetState: CaseReducer<TTransDetailState> = (state) => {
  state.transDetailList = initialState.transDetailList;
  state.filters = initialState.filters;
};

const transDetailSlice = createSlice({
  name: "transDetailSlice",
  initialState,
  reducers: {
    setFilter: _setFilter,
    resetState: _resetState,
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTransDetailList.fulfilled, (state, action) => {
        state.filters.total = action.payload.total;
        state.filters.totalPage = action.payload.totalPage;
        state.filters.page = action.payload.page;
        state.filters.limit = action.payload.size;
        const list = action.payload.data.map((item) => {
          let paymentMethod = "FLKZ";
          let cointsSpent: number | string = 0;
          let serviceFee: number | string = 0;
          let rarity = "";

          if (Number(item.priceSGT) > 0 && Number(item.priceSRT) === 0) {
            paymentMethod = "FLKZ";
            cointsSpent = item.priceSGT;
            serviceFee = item.feeSGT;
          } else if (Number(item.priceSGT) === 0 && Number(item.priceSRT) > 0) {
            paymentMethod = "EP";
            cointsSpent = item.priceSRT;
            serviceFee = item.feeSRT;
          }

          if (item.nft && item.nft.character) {
            rarity = convertRarity(item.nft.character.rarity);
          }

          return {
            ...item,
            paymentMethod,
            cointsSpent,
            serviceFee,
            type: item.nft && item.nft.type,
            nftId: `#${item.nftId}`,
            rarity,
            userId: item.nft && item.nft.userId,
            from: item.fromUser.email || item.fromUser?.socialId || "",
            to: item.toUser.email || item.toUser?.socialId || "",
          };
        });
        state.transDetailList = list;
      })
      .addCase(fetchTransDetailList.rejected, (state) => {
        state.transDetailList = initialState.transDetailList;
      });
  },
});

export const transDetailActions = transDetailSlice.actions;
export const transDetailAsyncActions = {
  fetchTransDetailList,
};

export default transDetailSlice.reducer;
