import axios from "axios";
import { TRequest, requestCreator } from "../../classes/API";
import { attachAbortController } from "../../classes/AbortSignal";
import { IRefOverallDataResponse } from "./type";
import { IRefOverallDataRequest } from "./type";

export type TDataRefOverallReturn = {
  ref: string;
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
  [key: string]: string;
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
  ref: string;
  type: "Monthly" | "Daily" | "Hourly";
};

type TRefOverallReturn = {
  data: TDataRefOverallReturn[];
};

const _fetchRefOverall: TRequest<IRefOverallDataResponse, IRefOverallDataRequest> = requestCreator<
  IRefOverallDataResponse,
  IRefOverallDataRequest
>((options) => {
  return new Promise((resolve) => {
    resolve(
      axios.get(`${process.env.NEXT_PUBLIC_API_URL}/admin/user-analytics/referral-stats`, {
        params: {
          ...options,
        },
      })
    );
  });
});

const _fetchRefOverallDetail: TRequest<TRefOverallReturn, TRefOverallDetailRequest> =
  requestCreator<TRefOverallReturn, TRefOverallDetailRequest>((options) => {
    return new Promise((resolve) => {
      resolve(
        axios.get(`${process.env.NEXT_PUBLIC_API_URL}/admin/get-stats-ref-by-ref`, {
          params: {
            ...options,
          },
        })
      );
    });
  });

const fetRefOverall = attachAbortController<IRefOverallDataResponse, IRefOverallDataRequest>(
  _fetchRefOverall
);

const fetchRefOverallDetail = attachAbortController<TRefOverallReturn, TRefOverallDetailRequest>(
  _fetchRefOverallDetail
);

const refOverallAPI = {
  fetRefOverall,
  fetchRefOverallDetail,
};

export default refOverallAPI;
