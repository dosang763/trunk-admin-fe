import { attachAbortController } from "../../classes/AbortSignal";
import { requestCreator, TRequest } from "../../classes/API";
import axiosInstance from "./AxiosSetup";
import { TWithdrawConfig } from "./withdrawConfigurationSlice";

type TWithdrawConfigItem = {
  id: number;
  delayTime: number;
  rate: number;
};

type TWithdrawConfigReturn = {
  data: Array<TWithdrawConfigItem>;
};

export type TUpdateWithdrawConfigReturn = {
  status: number;
};

const _fetchWithdrawConfig: TRequest<TWithdrawConfigReturn> = requestCreator<
  TWithdrawConfigReturn,
  unknown
>(() => {
  return new Promise((resolve) => {
    resolve(axiosInstance.get(`${process.env.NEXT_PUBLIC_API_URL}/withdraw/config`));
  });
});

const _updateWithdrawConfig: TRequest<TUpdateWithdrawConfigReturn, TWithdrawConfig> =
  requestCreator<TUpdateWithdrawConfigReturn, TWithdrawConfig>((options) => {
    return new Promise((resolve) => {
      resolve(axiosInstance.put(`${process.env.NEXT_PUBLIC_API_URL}/withdraw/config`, options));
    });
  });

const fetchWithdrawConfig = attachAbortController<TWithdrawConfigReturn>(_fetchWithdrawConfig);
const updateWithdrawConfig = attachAbortController<TUpdateWithdrawConfigReturn, TWithdrawConfig>(
  _updateWithdrawConfig
);

const withdrawConfigurationAPI = { fetchWithdrawConfig, updateWithdrawConfig };

export default withdrawConfigurationAPI;
