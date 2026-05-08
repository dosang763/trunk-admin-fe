import { TRequest, requestCreator } from "../../classes/API";
import { attachAbortController } from "../../classes/AbortSignal";
import axiosInstance from "../configuration/AxiosSetup";
import {
  IContentStatsRankingDataRequest,
  IContentStatsRankingDataResponse,
  IUsageStatsDataRequest,
  IUsageStatsDataResponse,
  IUserStatsDailyDataRequest,
  IUserStatsDailyDataResponse,
  IUserStatsHourlyDataRequest,
  IUserStatsHourlyDataResponse,
  IUserStatsMonthlyDataRequest,
  IUserStatsMonthlyDataResponse,
  IEpisodeDetailAnalyticsRequest,
  IEpisodeDetailAnalyticsResponse,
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

// Episode detail analytics
const _fetchEpisodeDetailAnalytics: TRequest<
  IEpisodeDetailAnalyticsResponse,
  IEpisodeDetailAnalyticsRequest
> = requestCreator<IEpisodeDetailAnalyticsResponse, IEpisodeDetailAnalyticsRequest>((params) => {
  return new Promise((resolve) => {
    resolve(
      axiosInstance.get(`${process.env.NEXT_PUBLIC_API_URL}/admin/content-ranking/episode-detail`, {
        params,
      })
    );
  });
});
const _fetchContentRankingStats: TRequest<
  IContentStatsRankingDataResponse,
  Partial<IContentStatsRankingDataRequest>
> = requestCreator<IContentStatsRankingDataResponse, Partial<IContentStatsRankingDataRequest>>(
  (params) => {
    return new Promise((resolve) => {
      resolve(
        axiosInstance.get(`${process.env.NEXT_PUBLIC_API_URL}/admin/content-ranking/statistics`, {
          params,
        })
      );
    });
  }
);
const _fetchUserStatsDaily: TRequest<IUserStatsDailyDataResponse, IUserStatsDailyDataRequest> =
  requestCreator<IUserStatsDailyDataResponse, IUserStatsDailyDataRequest>((params) => {
    return new Promise((resolve) => {
      resolve(
        axiosInstance.get(`${process.env.NEXT_PUBLIC_API_URL}/admin/user-analytics/daily-v2`, {
          params,
        })
      );
    });
  });
const _fetchUserStatsHourly: TRequest<IUserStatsHourlyDataResponse, IUserStatsHourlyDataRequest> =
  requestCreator<IUserStatsHourlyDataResponse, IUserStatsHourlyDataRequest>((params) => {
    return new Promise((resolve) => {
      resolve(
        axiosInstance.get(`${process.env.NEXT_PUBLIC_API_URL}/admin/user-analytics/hourly-v2`, {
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
      axiosInstance.get(`${process.env.NEXT_PUBLIC_API_URL}/admin/user-analytics/monthly-v2`, {
        params,
      })
    );
  });
});

const fetchUsageStats = attachAbortController<IUsageStatsDataResponse, IUsageStatsDataRequest>(
  _fetchUsageStats
);
const fetchContentRankingStats = attachAbortController<
  IContentStatsRankingDataResponse,
  Partial<IContentStatsRankingDataRequest>
>(_fetchContentRankingStats);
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

const fetchEpisodeDetailAnalytics = attachAbortController<
  IEpisodeDetailAnalyticsResponse,
  IEpisodeDetailAnalyticsRequest
>(_fetchEpisodeDetailAnalytics);

const statisticsAPI = {
  fetchUsageStats,
  fetchContentRankingStats,
  fetchUserStatsDaily,
  fetchUserStatsHourly,
  fetchUserStatsMonthly,
  fetchEpisodeDetailAnalytics,
};

export default statisticsAPI;
