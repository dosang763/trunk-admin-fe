import { attachAbortController } from "../../classes/AbortSignal";
import { requestCreator, TRequest } from "../../classes/API";
import axiosInstance from "./AxiosSetup";

type TRegistrationReward = {
  rarity: number;
  level: number;
  id: number;
};

type TRegistrationRewardReturn = {
  data: TRegistrationReward;
};

export type TUpdateRegistrationRewardBody = {
  rarity: string;
  level: number;
};

type TUpdateRegistrationReturn = {
  data: TRegistrationReward;
};

const _fetchRegistrationReward: TRequest<TRegistrationRewardReturn> = requestCreator<
  TRegistrationRewardReturn,
  unknown
>(() => {
  return new Promise((resolve) => {
    resolve(axiosInstance.get(`${process.env.NEXT_PUBLIC_API_URL}/registration-reward-config/get`));
  });
});

const _updateRegistrationReward: TRequest<
  TUpdateRegistrationReturn,
  TUpdateRegistrationRewardBody
> = requestCreator<TUpdateRegistrationReturn, TUpdateRegistrationRewardBody>(
  (options: TUpdateRegistrationRewardBody) => {
    return new Promise((resolve) => {
      resolve(
        axiosInstance.put(
          `${process.env.NEXT_PUBLIC_API_URL}/registration-reward-config/set`,
          options
        )
      );
    });
  }
);

const fetchRegistrationReward =
  attachAbortController<TRegistrationRewardReturn>(_fetchRegistrationReward);

const updateRegistrationReward = attachAbortController<
  TUpdateRegistrationReturn,
  TUpdateRegistrationRewardBody
>(_updateRegistrationReward);

const registrationRewardAPI = { fetchRegistrationReward, updateRegistrationReward };

export default registrationRewardAPI;
