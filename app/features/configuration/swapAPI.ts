import { attachAbortController } from "../../classes/AbortSignal";
import { requestCreator, TRequest } from "../../classes/API";
import axiosInstance from "./AxiosSetup";
import { TSwapConfig } from "./swapSlice";

type TSwapConfigReturn = {
  data: TSwapConfig;
};

type TSwapConfigPoolReturn = {
  data: TConfigPoolData;
};

export type TConfigPoolData = {
  id: number;
  valueOfInjection: string;
  minutesOfRoutineInjection: number;
  minimumValueOfCurrentPool: string;
  currentPool: string;
  swapRate: number;
  exchangeRate: number;
  minutesLaunched: number;
  valueOfInjected: string;
  totalNumberForSwapFunction: string;
};

export type TUpdateSwapConfigReturn = {
  data: TSwapConfig;
};

export type TUpdateSwapOption = {
  swapRate: number;
  exchangeRate: number;
};

const _fetchSwapConfigRate: TRequest<TSwapConfigReturn> = requestCreator<
  TSwapConfigReturn,
  unknown
>(() => {
  return new Promise((resolve) => {
    resolve(axiosInstance.get(`${process.env.NEXT_PUBLIC_API_URL}/swap-config-rate/get`));
  });
});

const _fetchSwapConfigPool: TRequest<TSwapConfigPoolReturn> = requestCreator<
  TSwapConfigPoolReturn,
  unknown
>(() => {
  return new Promise((resolve) => {
    resolve(axiosInstance.get(`${process.env.NEXT_PUBLIC_API_URL}/config-pool`));
  });
});

const _updateSwapConfigRate: TRequest<TUpdateSwapConfigReturn, TUpdateSwapOption> = requestCreator<
  TUpdateSwapConfigReturn,
  TUpdateSwapOption
>((options: TUpdateSwapOption) => {
  return new Promise((resolve) => {
    resolve(axiosInstance.post(`${process.env.NEXT_PUBLIC_API_URL}/swap-config-rate/set`, options));
  });
});

const fetchSwapConfigRate = attachAbortController<TSwapConfigReturn>(_fetchSwapConfigRate);
const fetchSwapConfigPool = attachAbortController<TSwapConfigPoolReturn>(_fetchSwapConfigPool);
const updateSwapConfigRate = attachAbortController<TUpdateSwapConfigReturn, TUpdateSwapOption>(
  _updateSwapConfigRate
);

const swapConfigAPI = { fetchSwapConfigRate, updateSwapConfigRate, fetchSwapConfigPool };

export default swapConfigAPI;
