import { TRequest, requestCreator } from "../../classes/API";
import { attachAbortController } from "../../classes/AbortSignal";
import axiosInstance from "../configuration/AxiosSetup";
import {
  IUsageStatsDataRequest,
  IUsageStatsDataResponse,
  IUserStatsDailyDataRequest,
  IUserStatsDailyDataResponse,
  IUserStatsHourlyDataRequest,
  IUserStatsHourlyDataResponse,
  IUserStatsMonthlyDataRequest,
  IUserStatsMonthlyDataResponse,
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
const _fetchUserStatsHourly: TRequest<IUserStatsHourlyDataResponse, IUserStatsHourlyDataRequest> =
  requestCreator<IUserStatsHourlyDataResponse, IUserStatsHourlyDataRequest>((params) => {
    return new Promise((resolve) => {
      resolve(
        axiosInstance.get(`${process.env.NEXT_PUBLIC_API_URL}/admin/user-analytics/hourly`, {
          params,
        })
      );
    });
  });
const _fetchUserStatsMonthly: TRequest<
  IUserStatsMonthlyDataResponse,
  IUserStatsMonthlyDataRequest
> = requestCreator<IUserStatsMonthlyDataResponse, IUserStatsMonthlyDataRequest>((params) => {
  return new Promise((resolve) => {
    resolve(
      axiosInstance.get(`${process.env.NEXT_PUBLIC_API_URL}/admin/user-analytics/monthly`, {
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
const fetchUserStatsHourly = attachAbortController<
  IUserStatsHourlyDataResponse,
  IUserStatsHourlyDataRequest
>(_fetchUserStatsHourly);
const fetchUserStatsMonthly = attachAbortController<
  IUserStatsMonthlyDataResponse,
  IUserStatsMonthlyDataRequest
>(_fetchUserStatsMonthly);

const statisticsAPI = {
  fetchUsageStats,
  fetchUserStatsDaily,
  fetchUserStatsHourly,
  fetchUserStatsMonthly,
};

export default statisticsAPI;
