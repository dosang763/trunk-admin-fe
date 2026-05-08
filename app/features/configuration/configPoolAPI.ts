import { attachAbortController } from "../../classes/AbortSignal";
import { requestCreator, TRequest } from "../../classes/API";
import axiosInstance from "./AxiosSetup";
import { TConfigPool, TSwapPoolLogs } from "./configPoolSlice";

type TConfigPoolReturn = {
  data: TConfigPool;
};

type TSwapPoolLogsReturn = {
  data: TSwapPoolLogsDataReturn;
};

type TSwapPoolLogsDataReturn = {
  data: TSwapPoolLogs[];
  page: number;
  size: number;
  total: number;
  totalPage: number;
};

export type TUpdateConfigPoolReturn = {
  data: TConfigPool;
};

export type TUpdateConfigPoolOption = {
  valueOfInjection: number;
  minutesOfRoutineInjection: number;
  minimumValueOfCurrentPool: number;
};

export type TUpdateSwapPoolLogsReturn = {
  data: TSwapPoolLogs;
};

export type TUpdateSwapPoolLogsOption = {
  amount: number;
};

const _fetchConfigPool: TRequest<TConfigPoolReturn> = requestCreator<TConfigPoolReturn, unknown>(
  () => {
    return new Promise((resolve) => {
      resolve(axiosInstance.get(`${process.env.NEXT_PUBLIC_API_URL}/config-pool`));
    });
  }
);

const _updateConfigPool: TRequest<TUpdateConfigPoolReturn, TUpdateConfigPoolOption> =
  requestCreator<TUpdateConfigPoolReturn, TUpdateConfigPoolOption>(
    (options: TUpdateConfigPoolOption) => {
      return new Promise((resolve) => {
        resolve(axiosInstance.put(`${process.env.NEXT_PUBLIC_API_URL}/config-pool`, options));
      });
    }
  );

const _fetchSwapPoolLog: TRequest<TSwapPoolLogsReturn> = requestCreator<
  TSwapPoolLogsReturn,
  unknown
>(() => {
  return new Promise((resolve) => {
    resolve(axiosInstance.get(`${process.env.NEXT_PUBLIC_API_URL}/swap-pool-logs`));
  });
});

const _updateInitPool: TRequest<TUpdateSwapPoolLogsReturn, TUpdateSwapPoolLogsOption> =
  requestCreator<TUpdateSwapPoolLogsReturn, TUpdateSwapPoolLogsOption>(
    (options: TUpdateSwapPoolLogsOption) => {
      return new Promise((resolve) => {
        resolve(
          axiosInstance.put(
            `${process.env.NEXT_PUBLIC_API_URL}/swap-pool-logs/update-init-pool`,
            options
          )
        );
      });
    }
  );

const fetchConfigPool = attachAbortController<TConfigPoolReturn>(_fetchConfigPool);
const updateConfigPool = attachAbortController<TUpdateConfigPoolReturn, TUpdateConfigPoolOption>(
  _updateConfigPool
);
const fetchSwapPoolLog = attachAbortController(_fetchSwapPoolLog);
const updateInitPool = attachAbortController<TUpdateSwapPoolLogsReturn, TUpdateSwapPoolLogsOption>(
  _updateInitPool
);

const configPoolAPI = { fetchConfigPool, updateConfigPool, fetchSwapPoolLog, updateInitPool };

export default configPoolAPI;
