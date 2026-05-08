import { attachAbortController } from "../../classes/AbortSignal";
import { requestCreator, TRequest } from "../../classes/API";
import axiosInstance from "./AxiosSetup";
import { TSchedule, TSwapConfig } from "./swapSlice";

export type TUpdateSwapConfigReturn = {
  data: TSwapConfig;
};

export type TUpdateScheduleBody = {
  swapRate: number;
  exchangeRate: number;
  valueOfInjection: number;
  utcTime: string;
};

export type TDeleteScheduleBody = {
  id: number;
};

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

type TScheduleUpdateReturn = {
  data: TSchedule;
};

type TScheduleUpdateLogReturn = {
  data: TScheduleUpdateLog;
};

type TScheduleUpdateLog = {
  data: TSchedule[];
  page: number;
  size: number;
  total: number;
  totalPage: number;
};

const _fetchScheduleUpdate: TRequest<TScheduleUpdateReturn> = requestCreator<
  TScheduleUpdateReturn,
  unknown
>(() => {
  return new Promise((resolve) => {
    resolve(axiosInstance.get(`${process.env.NEXT_PUBLIC_API_URL}/schedule-update-swap-rate/one`));
  });
});

const _fetchScheduleUpdateLogs: TRequest<TScheduleUpdateLogReturn, TParamsSchedule> =
  requestCreator<TScheduleUpdateLogReturn, TParamsSchedule>((options: TParamsSchedule) => {
    const { page, limit, from, to } = options;
    return new Promise((resolve) => {
      resolve(
        axiosInstance.get(
          `${process.env.NEXT_PUBLIC_API_URL}/schedule-update-swap-rate/logs?page=${page}&limit=${limit}&fromTime=${from}&toTime=${to}`
        )
      );
    });
  });

const _addScheduleUpdate: TRequest<TUpdateSwapConfigReturn, TUpdateScheduleBody> = requestCreator<
  TUpdateSwapConfigReturn,
  TUpdateScheduleBody
>((options: TUpdateScheduleBody) => {
  return new Promise((resolve) => {
    resolve(
      axiosInstance.post(`${process.env.NEXT_PUBLIC_API_URL}/schedule-update-swap-rate`, options)
    );
  });
});

const _deleteScheduleUpdate: TRequest<TUpdateSwapConfigReturn, TDeleteScheduleBody> =
  requestCreator<TUpdateSwapConfigReturn, TDeleteScheduleBody>((options: TDeleteScheduleBody) => {
    return new Promise((resolve) => {
      resolve(
        axiosInstance.delete(
          `${process.env.NEXT_PUBLIC_API_URL}/schedule-update-swap-rate/${options.id}`
        )
      );
    });
  });

const fetchScheduleUpdate = attachAbortController<TScheduleUpdateReturn>(_fetchScheduleUpdate);
const fetchScheduleUpdateLogs = attachAbortController<TScheduleUpdateLogReturn, TParamsSchedule>(
  _fetchScheduleUpdateLogs
);
const addScheduleUpdate = attachAbortController<TUpdateSwapConfigReturn, TUpdateScheduleBody>(
  _addScheduleUpdate
);
const deleteScheduleUpdate = attachAbortController<TUpdateSwapConfigReturn, TDeleteScheduleBody>(
  _deleteScheduleUpdate
);

const scheduleAPI = {
  fetchScheduleUpdate,
  addScheduleUpdate,
  deleteScheduleUpdate,
  fetchScheduleUpdateLogs,
};

export default scheduleAPI;
