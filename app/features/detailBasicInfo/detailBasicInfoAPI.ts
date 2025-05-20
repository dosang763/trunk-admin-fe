import axios from "axios";
import { attachAbortController } from "../../classes/AbortSignal";
import { requestCreator, TRequest } from "../../classes/API";

export type TLoginHistoryData = {
  ip: string;
  device: string;
  createdAt: string;
};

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

export type TLoginHistoryReturn = {
  data: {
    page: number;
    size: number;
    totalRow: number;
    totalPage: number;
    data: TLoginHistoryData[];
  };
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
  take: number;
  userId: number;
};

const _getLoginHistoryByUserId: TRequest<TLoginHistoryReturn, THistoryRequest> = requestCreator<
  TLoginHistoryReturn,
  THistoryRequest
>((options) => {
  return new Promise((resolve) => {
    resolve(
      axios.get(`${process.env.NEXT_PUBLIC_API_URL}/admin/get-login-history`, {
        params: { ...options },
      }),
    );
  });
});

const _getWalletHistoryByUserId: TRequest<TWalletHistoryReturn, THistoryRequest> = requestCreator<
  TWalletHistoryReturn,
  THistoryRequest
>((options) => {
  return new Promise((resolve) => {
    resolve(
      axios.get(`${process.env.NEXT_PUBLIC_API_URL}/admin/get-wallet-history`, {
        params: { ...options },
      }),
    );
  });
});

const _getUserPartnerHistory: TRequest<TUserPartnerHistoryReturn, THistoryRequest> = requestCreator<
  TUserPartnerHistoryReturn,
  THistoryRequest
>((options) => {
  return new Promise((resolve) => {
    resolve(
      axios.get(`${process.env.NEXT_PUBLIC_API_URL}/user/user-toomics-histories`, {
        params: { ...options },
      }),
    );
  });
});

const getLoginHistoryByUserId = attachAbortController<TLoginHistoryReturn, THistoryRequest>(
  _getLoginHistoryByUserId,
);
const getWalletHistoryByUserId = attachAbortController<TWalletHistoryReturn, THistoryRequest>(
  _getWalletHistoryByUserId,
);
const getUserPartnerHistory = attachAbortController<TUserPartnerHistoryReturn, THistoryRequest>(
  _getUserPartnerHistory,
);

const detailBasicInfoAPI = {
  getLoginHistoryByUserId,
  getWalletHistoryByUserId,
  getUserPartnerHistory,
};

export default detailBasicInfoAPI;
