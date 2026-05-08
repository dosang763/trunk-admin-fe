import { IResponseData } from "@/app/shared/types/type";
import { attachAbortController } from "../../classes/AbortSignal";
import { requestCreator, TRequest } from "../../classes/API";
import axiosInstance from "../configuration/AxiosSetup";
import { ILoginHistoryData } from "./loginHistory.type";

export type TLoginHistoryReturn = IResponseData<ILoginHistoryData>;
export type TLoginHistoryData = {
  ip: string;
  device: string;
  createdAt: string;

  id: number;
  uuid: string;
  ipAddress: string;
  userAgent: string;
  platform: string;
  browser: string;
  os: string;
  status: string;
  lastUpdateTimestamp: string;
  updatedAt: string;
  user: User;
  isActive: boolean;
  loginDuration: number;
  lastActiveTime: null;
};
export interface User {
  id: number;
  email: string;
}

export type TWalletHistoryData = {
  walletType: string;
  address: string;
  createdAt: string;
};

export type TUserPartnerHistory = {
  id: number;
  userId: number;
  userToomicsId: number;
  relationUuid: string;
  createdAt: string;
  updatedAt: string;
};

export type TWalletHistoryReturn = {
  data: {
    page: number;
    size: number;
    totalRow: number;
    totalPage: number;
    data: TWalletHistoryData[];
  };
};

export type TUserPartnerHistoryReturn = {
  data: {
    page: number;
    size: number;
    totalRow: number;
    totalPage: number;
    usersToomicsHistories: TUserPartnerHistory[];
    totalUserToomicsHistories: number;
  };
};

export type THistoryRequest = {
  page: number;
  limit: number;
  userId?: number;
  userEmail?: string;
};

const _getLoginHistoryByUserId: TRequest<TLoginHistoryReturn, THistoryRequest> = requestCreator<
  TLoginHistoryReturn,
  THistoryRequest
>((options) => {
  return new Promise((resolve) => {
    resolve(
      axiosInstance.get(`${process.env.NEXT_PUBLIC_API_URL}/user-management/sessions`, {
        params: { ...options },
      })
    );
  });
});

const _getWalletHistoryByUserId: TRequest<TWalletHistoryReturn, THistoryRequest> = requestCreator<
  TWalletHistoryReturn,
  THistoryRequest
>((options) => {
  return new Promise((resolve) => {
    resolve(
      axiosInstance.get(`${process.env.NEXT_PUBLIC_API_URL}/admin/get-wallet-history`, {
        params: { ...options },
      })
    );
  });
});

const _getUserPartnerHistory: TRequest<TUserPartnerHistoryReturn, THistoryRequest> = requestCreator<
  TUserPartnerHistoryReturn,
  THistoryRequest
>((options) => {
  return new Promise((resolve) => {
    resolve(
      axiosInstance.get(`${process.env.NEXT_PUBLIC_API_URL}/user/user-toomics-histories`, {
        params: { ...options },
      })
    );
  });
});

const getLoginHistoryByUserId = attachAbortController<TLoginHistoryReturn, THistoryRequest>(
  _getLoginHistoryByUserId
);
const getWalletHistoryByUserId = attachAbortController<TWalletHistoryReturn, THistoryRequest>(
  _getWalletHistoryByUserId
);
const getUserPartnerHistory = attachAbortController<TUserPartnerHistoryReturn, THistoryRequest>(
  _getUserPartnerHistory
);

const detailBasicInfoAPI = {
  getLoginHistoryByUserId,
  getWalletHistoryByUserId,
  getUserPartnerHistory,
};

export default detailBasicInfoAPI;
