import { attachAbortController } from "../../classes/AbortSignal";
import { requestCreator, TRequest } from "../../classes/API";
import { TToken } from "../../constants/constant";
import axiosInstance from "./AxiosSetup";
import { TStaminaEffect, TXVariable } from "./earningSlice";

export type TEarningReturn = {
  data: Array<{
    tokenType: TToken;
    xVariable: TXVariable;
    staminaEffects: Array<TStaminaEffect>;
    error?: string;
  }>;
};

// HAVE TO: declare TDeleteEarningStaminaEffectReturn
export type TDeleteEarningStaminaEffectReturn = {
  data: Array<{
    id: string | number;
    staminaEffects: Array<TStaminaEffect>;
    error?: string;
  }>;
};

export type TUpdateEarningConfigurationOption = {
  earningConfigs: Array<{
    tokenType: TToken;
    xVariable: TXVariable;
    staminaEffects: Array<TStaminaEffect>;
  }>;
};

// HAVE TO: declare TDeleteEarningStaminaEffectOption
export type TDeleteEarningStaminaEffectOption = {
  id: number;
  index: number;
};

const _fetchEarning: TRequest<TEarningReturn> = requestCreator<TEarningReturn, unknown>(() => {
  return new Promise((resolve) => {
    resolve(axiosInstance.get(`${process.env.NEXT_PUBLIC_API_URL}/system-config/earning`));
  });
});

const _updateEarning: TRequest<TEarningReturn, TUpdateEarningConfigurationOption> = requestCreator<
  TEarningReturn,
  TUpdateEarningConfigurationOption
>((options) => {
  return new Promise((resolve) => {
    resolve(axiosInstance.put(`${process.env.NEXT_PUBLIC_API_URL}/system-config/earning`, options));
  });
});

// HAVE TO: define _deleteEarningStaminaEffect request
const _deleteEarningStaminaEffect: TRequest<
  TDeleteEarningStaminaEffectReturn,
  TDeleteEarningStaminaEffectOption
> = requestCreator<TDeleteEarningStaminaEffectReturn, TDeleteEarningStaminaEffectOption>(
  (options) => {
    return new Promise((resolve) => {
      // HAVE TO: delete
      resolve(
        axiosInstance.delete(
          `${process.env.NEXT_PUBLIC_API_URL}/system-config/earning/${options.id}`
        )
      );
    });
  }
);

const fetchEarning = attachAbortController<TEarningReturn>(_fetchEarning);
const updateEarning = attachAbortController<TEarningReturn, TUpdateEarningConfigurationOption>(
  _updateEarning
);
const deleteEarningStaminaEffect = attachAbortController<
  TDeleteEarningStaminaEffectReturn,
  TDeleteEarningStaminaEffectOption
>(_deleteEarningStaminaEffect);

const earningAPI = { fetchEarning, updateEarning, deleteEarningStaminaEffect };

export default earningAPI;
