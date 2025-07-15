import { TRequest, requestCreator } from "../../classes/API";
import { attachAbortController } from "../../classes/AbortSignal";
import axiosInstance from "../configuration/AxiosSetup";
import { IUsageStatsDataRequest, IUsageStatsDataResponse } from "./types";

const _fetchUsageStats: TRequest<IUsageStatsDataResponse, IUsageStatsDataRequest> = requestCreator<
  IUsageStatsDataResponse,
  IUsageStatsDataRequest
>((params) => {
  return new Promise((resolve) => {
    resolve(
      axiosInstance.get(`${process.env.NEXT_PUBLIC_API_URL}/content-stats`, {
        params,
      })
    );
  });
});

const fetchUsageStats = attachAbortController<IUsageStatsDataResponse, IUsageStatsDataRequest>(
  _fetchUsageStats
);

const statisticsAPI = {
  fetchUsageStats,
};

export default statisticsAPI;
