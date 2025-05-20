import axios from "axios";
import { attachAbortController } from "../../classes/AbortSignal";
import { requestCreator, TRequest } from "../../classes/API";
import { TUser } from "../auth/authSlice";
import { TSwapCoin } from "./swapSlice";

export type TSwapHistoryData = {
  id: number;
  userId: number;
  fromCoin: TSwapCoin;
  toCoin: TSwapCoin;
  fromAmount: string;
  toAmount: string;
  swapRate: number;
  exchangeRate: number;
  currentPool: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  user?: TUser;
};

export type TSwapHistoryReturn = {
  data: {
    page: number;
    size: number;
    total: number;
    totalPage: number;
    data: TSwapHistoryData[];
  };
};

export type TSwapRequestOptions = {
  page: number;
  take: number;
  email?: string;
  filter?: "all" | "sgt" | "srt";
  searchBy?: "id";
  fromTime?: string;
  toTime?: string;
  userId?: number;
};

const _fetchSwapRequestLists: TRequest<TSwapHistoryReturn, TSwapRequestOptions> = requestCreator<
  TSwapHistoryReturn,
  TSwapRequestOptions
>((options) => {
  return new Promise((resolve) => {
    resolve(
      axios.get(`${process.env.NEXT_PUBLIC_API_URL}/swap-history`, {
        params: { ...options },
      }),
    );
  });
});

const fetchSwapRequestLists = attachAbortController<TSwapHistoryReturn, TSwapRequestOptions>(
  _fetchSwapRequestLists,
);

const swapRequestAPI = { fetchSwapRequestLists };

export default swapRequestAPI;
