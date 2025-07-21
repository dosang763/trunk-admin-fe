import { TRequest, requestCreator } from "../../classes/API";
import { attachAbortController } from "../../classes/AbortSignal";
import axiosInstance from "../configuration/AxiosSetup";
import {
  IUsageStatsDataRequest,
  IUsageStatsDataResponse,
  IUserStatsDailyDataRequest,
  IUserStatsDailyDataResponse,
} from "./types";

const _fetchUsageStats: TRequest<IUsageStatsDataResponse, IUsageStatsDataRequest> = requestCreator<
  IUsageStatsDataResponse,
  IUsageStatsDataRequest
>((params) => {
  return new Promise((resolve) => {
    resolve(
      axiosInstance.get(`${process.env.NEXT_PUBLIC_API_URL}/admin/content-stats`, {
        params,
      })
    );
  });
});
const _fetchRankingStats: TRequest<IUsageStatsDataResponse, IUsageStatsDataRequest> =
  requestCreator<IUsageStatsDataResponse, IUsageStatsDataRequest>((params) => {
    return new Promise((resolve) => {
      resolve(
        axiosInstance.get(`${process.env.NEXT_PUBLIC_API_URL}/admin/content-ranking/statistics`, {
          params,
        })
      );
    });
  });

const _fetchUserStatsDaily: TRequest<IUserStatsDailyDataResponse, IUserStatsDailyDataRequest> =
  requestCreator<IUserStatsDailyDataResponse, IUserStatsDailyDataRequest>((params) => {
    return new Promise((resolve) => {
      resolve(
        axiosInstance.get(`${process.env.NEXT_PUBLIC_API_URL}/admin/user-analytics/daily`, {
          params,
        })
      );
    });
  });

const fetchUsageStats = attachAbortController<IUsageStatsDataResponse, IUsageStatsDataRequest>(
  _fetchUsageStats
);
const fetchUserStatsDaily = attachAbortController<
  IUserStatsDailyDataResponse,
  IUserStatsDailyDataRequest
>(_fetchUserStatsDaily);

const statisticsAPI = {
  fetchUsageStats,
  fetchUserStatsDaily,
};

export default statisticsAPI;
