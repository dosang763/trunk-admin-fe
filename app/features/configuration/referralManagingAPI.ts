import { TRequest, requestCreator } from "../../classes/API";
import { attachAbortController } from "../../classes/AbortSignal";
import { TToken } from "../../constants/constant";
import axiosInstance from "./AxiosSetup";
import { TStatusLinktree } from "./linktreeManagingCategoriesAPI";
import { TMisstionReferral } from "./referralManagingSlice";

type TUpdateRewardPaymentsConfigReturn = {
  status: number;
};

export type TUpdateRewardPaymentsConfigRequest = {
  id?: number | null;
  mission?: TMisstionReferral;
  token?: TToken;
  reward?: string | number;
  status?: TStatusLinktree;
};

type TRewardPaymentsConfig = {
  id: number;
  mission: TMisstionReferral;
  token: TToken;
  reward: string;
  status: TStatusLinktree;
  createdAt: string;
  updatedAt: string;
};

type TRewardPaymentsConfigReturn = {
  data: TRewardPaymentsConfig[];
};

const _fetchRewardPaymentsConfig: TRequest<TRewardPaymentsConfigReturn, unknown> = requestCreator<
  TRewardPaymentsConfigReturn,
  unknown
>(() => {
  return new Promise((resolve) => {
    resolve(axiosInstance.get(`${process.env.NEXT_PUBLIC_API_URL}/reward-payments-by-mission`));
  });
});

const _updateRewardPaymentsConfig: TRequest<
  TUpdateRewardPaymentsConfigReturn,
  TUpdateRewardPaymentsConfigRequest[]
> = requestCreator<TUpdateRewardPaymentsConfigReturn, TUpdateRewardPaymentsConfigRequest[]>(
  (options) => {
    return new Promise((resolve) => {
      resolve(
        axiosInstance.put(`${process.env.NEXT_PUBLIC_API_URL}/reward-payments-by-mission`, {
          data: options,
        })
      );
    });
  }
);

const fetchRewardPaymentsConfig = attachAbortController<TRewardPaymentsConfigReturn, unknown>(
  _fetchRewardPaymentsConfig
);

const updateRewardPaymentsConfig = attachAbortController<
  TUpdateRewardPaymentsConfigReturn,
  TUpdateRewardPaymentsConfigRequest[]
>(_updateRewardPaymentsConfig);

const referralManagingAPI = { fetchRewardPaymentsConfig, updateRewardPaymentsConfig };

export default referralManagingAPI;
