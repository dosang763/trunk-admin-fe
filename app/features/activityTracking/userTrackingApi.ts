import { attachAbortController } from "../../classes/AbortSignal";
import { requestCreator, TRequest } from "../../classes/API";
import axiosInstance from "../configuration/AxiosSetup";
import { TUserActivityTrackingData, TUserWalletActivity } from "./userTrackingSlice";

export const REQUEST_STATUS = {
  CREATE_SUCCESS: 201,
  BAD_REQUEST: 400,
  REQUEST_SUCCESS: 200,
};

export type TTypeActivity = "earning" | "spending" | "wallet";

export type TWalletTotalAmount = {
  totalNfts: number | string;
  totalAmountSGT: number | string;
};

export type TSpendingAndEarningTotalAmount = {
  RTEarning: number | string;
  GTEarning: number | string;
  RTSpending: number | string;
  GTSpending: number | string;
};

export type TRegisterReturn = {
  data: {
    message?: string;
  };
  status: number;
};

export type TUserActivityTrackingReturn = {
  data: {
    data: TUserActivityTrackingData[] & TUserWalletActivity[];
    totalRow: number;
    totalPage: number;
    page: number;
    size: number;
  };
  status: number;
};

export type TUserActivityTrackingSuggestReturn = {
  data: string[];
};

export type TUserActivityTrackingTotalAmountReturn = {
  data: {
    wallet: TWalletTotalAmount;
    spendingAndEarning: TSpendingAndEarningTotalAmount;
  };
};

export type TRequestOption = {
  page?: number;
  limit?: number;
  email?: string;
  from?: string;
  to?: string;
  type?: TTypeActivity;
  userId?: number;
};
export type TSuggestOption = {
  email?: string;
};

const _getUserActivityTracking: TRequest<TUserActivityTrackingReturn, TRequestOption> =
  requestCreator<TUserActivityTrackingReturn, TRequestOption>((options) => {
    return new Promise((resolve) => {
      resolve(
        axiosInstance.get(`${process.env.NEXT_PUBLIC_API_URL}/activities`, {
          params: {
            ...options,
          },
        })
      );
    });
  });

const _getUserActivityTrackingSuggest: TRequest<
  TUserActivityTrackingSuggestReturn,
  TSuggestOption
> = requestCreator<TUserActivityTrackingSuggestReturn, TSuggestOption>((options) => {
  return new Promise((resolve) => {
    resolve(
      axiosInstance.get(`${process.env.NEXT_PUBLIC_API_URL}/activities/suggest`, {
        params: {
          ...options,
        },
      })
    );
  });
});

const _getUserActivityTrackingTotalAmount: TRequest<
  TUserActivityTrackingTotalAmountReturn,
  number
> = requestCreator<TUserActivityTrackingTotalAmountReturn, number>((options) => {
  return new Promise((resolve) => {
    resolve(
      axiosInstance.get(
        `${process.env.NEXT_PUBLIC_API_URL}/activities/total-amount-by-user/${options}`
      )
    );
  });
});

const getUserActivityTracking = attachAbortController<TUserActivityTrackingReturn, TRequestOption>(
  _getUserActivityTracking
);

const getUserActivityTrackingSuggest = attachAbortController<
  TUserActivityTrackingSuggestReturn,
  TSuggestOption
>(_getUserActivityTrackingSuggest);

const getUserActivityTrackingTotalAmount = attachAbortController<
  TUserActivityTrackingTotalAmountReturn,
  number
>(_getUserActivityTrackingTotalAmount);

const userActivityTrackingApi = {
  getUserActivityTracking,
  getUserActivityTrackingSuggest,
  getUserActivityTrackingTotalAmount,
};

export default userActivityTrackingApi;
