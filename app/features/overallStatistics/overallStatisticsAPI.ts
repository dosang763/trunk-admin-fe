import { attachAbortController } from "../../classes/AbortSignal";
import { requestCreator, TRequest } from "../../classes/API";
import axiosInstance from "../configuration/AxiosSetup";

export type TParamsSchedule = {
  page: number;
  limit: number;
  from: string;
  to: string;
};

export type TParamsOverallStatistics = {
  page?: number;
  limit?: number;
  from?: string;
  to?: string;
};

export type TOverallStatistics = {
  views: string;
  DAU: string;
  MAU: string;
  login: string;
  walletCreation: string;
  signUpCount: string;
  spendingSGTCount: string;
  spendingSGTCoin: string;
  spendingSRTCount: string;
  spendingSRTCoin: string;
  earningSGTCount: string;
  earningSGTCoin: string;
  earningSRTCount: string;
  earningSRTCoin: string;
  sWalletSGTCount: string;
  sWalletSGTCoin: string;
  sWalletNftCount: string;
  sWalletNftCoin: string;
  walletSSGTCount: string;
  walletSSGTCoin: string;
  walletSNftCount: string;
  walletSNftCoin: string;
  swapSGT: string;
  swapSRT: string;
  burnSGT: string;
  burnSRT: string;
  feeSGT: string;
  feeSRT: string;
  listing: string;
  cancel: string;
  sold: string;
  volume: string;
  Date: string;
  createdAt: string;
  deleteAccountCount: string;
  // [key: string]: string;
};

type TOverallStatisticsReturn = {
  data: TOverallStatistics[];
};

export type OverallStatisticsBody = {
  startDate: string;
  endDate: string;
  type: string;
};

const _fetchOverallStatistics: TRequest<TOverallStatisticsReturn, OverallStatisticsBody> =
  requestCreator<TOverallStatisticsReturn, OverallStatisticsBody>(
    ({ startDate, endDate, type }: OverallStatisticsBody) => {
      return new Promise((resolve) => {
        resolve(
          axiosInstance.get(
            `${process.env.NEXT_PUBLIC_API_URL}/admin/get-stats?startDate=${startDate}&endDate=${endDate}&type=${type}`
          )
        );
      });
    }
  );

const fetchOverallStatistics = attachAbortController<
  TOverallStatisticsReturn,
  OverallStatisticsBody
>(_fetchOverallStatistics);

const overallStatisticsAPI = {
  fetchOverallStatistics,
};

export default overallStatisticsAPI;
