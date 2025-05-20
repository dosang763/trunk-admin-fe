import axios from "axios";
import { attachAbortController } from "../../classes/AbortSignal";
import { requestCreator, TRequest } from "../../classes/API";
import { TMarketConfigStats } from "./marketFeeSlice";

export type TMarketConfigRequest = {
  creatorFee?: number | string;
  marketFee?: number | string;
};

type TMarketFeeReturn = {
  data: TMarketConfigStats;
};

export type TUpdateMarketFeeReturn = {
  status: number;
};

const _fetchMarketFee: TRequest<TMarketFeeReturn> = requestCreator<TMarketFeeReturn, unknown>(
  () => {
    return new Promise((resolve) => {
      resolve(axios.get(`${process.env.NEXT_PUBLIC_API_URL}/system-config/market-fee`));
    });
  },
);

const _updateMarketFee: TRequest<TUpdateMarketFeeReturn, TMarketConfigRequest> = requestCreator<
  TUpdateMarketFeeReturn,
  TMarketConfigRequest
>((options) => {
  return new Promise((resolve) => {
    resolve(axios.put(`${process.env.NEXT_PUBLIC_API_URL}/system-config/market-fee`, options));
  });
});

const fetchMarketFee = attachAbortController<TMarketFeeReturn>(_fetchMarketFee);
const updateMarketFee = attachAbortController<TUpdateMarketFeeReturn, TMarketConfigRequest>(
  _updateMarketFee,
);

const marketFeeAPI = { fetchMarketFee, updateMarketFee };

export default marketFeeAPI;
