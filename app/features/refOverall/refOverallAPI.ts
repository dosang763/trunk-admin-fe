import { IResponseData } from "@/app/shared/types/type";
import { TRequest, requestCreator } from "../../classes/API";
import { attachAbortController } from "../../classes/AbortSignal";
import axiosInstance from "../configuration/AxiosSetup";
import { IRefOverallDataRequest, IRefOverallDataResponse } from "./type";

export type TDataRefOverallReturn = {
  ref: string;
  hour: number;
  activeUsers: string;
  newRegistrations: string;
  deletedAccounts: string;
  adultVerifiedCount: string;
  firstPurchaseCount: string;
  firstPurchaseAttemptCount: string;
  firstPurchaseAmount: string;
  rePurchaseCount: string;
  rePurchaseAttemptCount: string;
  rePurchaseAmount: string;
  viewCount: string;
  loginCount: string;
  totalPurchase: string;
  totalPurchaseAmount: string;
  date: string;
  month: string;
  [key: string]: string | number;
  monthlyActiveUsers: string;
};

export type TRefOverall = {
  views: string;
  DAU: string;
  login: string;
  walletCreation: string;
  signUpCount: string;
  mission1: string;
  mission2: string;
  mission3: string;
  ref: string;
  ownerEmail: string;
  ownerId: string;
  [key: string]: string;
};

export type TRefOverallRequest = {
  startDate: string;
  endDate: string;
  search?: string;
  languageCode?: string;
};

export type TRefOverallDetailRequest = {
  startDate: string;
  endDate: string;
  search?: string;
  type: "Monthly" | "Daily" | "Hourly";
  languageCode?: string;
  absoluteSearch?: string;
};

type TRefOverallReturn = {
  data: TDataRefOverallReturn[];
};
export type IRefOverallReturnDataResponse = IResponseData<TDataRefOverallReturn[]>;

const _fetchRefOverall: TRequest<IRefOverallDataResponse, IRefOverallDataRequest> = requestCreator<
  IRefOverallDataResponse,
  IRefOverallDataRequest
>((options) => {
  return new Promise((resolve) => {
    resolve(
      axiosInstance.get(`${process.env.NEXT_PUBLIC_API_URL}/admin/user-analytics/referral-stats`, {
        params: {
          ...options,
        },
      })
    );
  });
});

const _fetchRefOverallDetail: TRequest<IRefOverallReturnDataResponse, TRefOverallDetailRequest> =
  requestCreator<IRefOverallReturnDataResponse, TRefOverallDetailRequest>((options) => {
    return new Promise((resolve) => {
      resolve(
        axiosInstance.get(
          `${process.env.NEXT_PUBLIC_API_URL}/admin/user-analytics/referral-stats`,
          {
            params: {
              ...options,
            },
          }
        )
      );
    });
  });

const fetRefOverall = attachAbortController<IRefOverallDataResponse, IRefOverallDataRequest>(
  _fetchRefOverall
);

const fetchRefOverallDetail = attachAbortController<
  IRefOverallReturnDataResponse,
  TRefOverallDetailRequest
>(_fetchRefOverallDetail);

const refOverallAPI = {
  fetRefOverall,
  fetchRefOverallDetail,
};

export default refOverallAPI;
