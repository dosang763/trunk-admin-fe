import { TRequest, requestCreator } from "../../classes/API";
import { attachAbortController } from "../../classes/AbortSignal";
import axiosInstance from "../configuration/AxiosSetup";
import { TContentHistoryListRequest, TContentHistoryListReturn } from "./type";

const _fetchContentHistory: TRequest<TContentHistoryListReturn, TContentHistoryListRequest> =
  requestCreator<TContentHistoryListReturn, TContentHistoryListRequest>((params) => {
    return new Promise((resolve) => {
      resolve(
        axiosInstance.get(`${process.env.NEXT_PUBLIC_API_URL}/user-management/content-history`, {
          params,
        })
      );
    });
  });

const fetchContentHistory = attachAbortController<
  TContentHistoryListReturn,
  TContentHistoryListRequest
>(_fetchContentHistory);

const contentHistoryAPI = {
  fetchContentHistory,
};

export default contentHistoryAPI;
