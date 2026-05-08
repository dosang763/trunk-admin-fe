import { AxiosResponse } from "axios";
import { attachAbortController } from "../../classes/AbortSignal";
import { requestCreator, TRequest } from "../../classes/API";
import { ICharacterData, TCharacterRawData } from "../../classes/Character";
import axiosInstance from "./AxiosSetup";

export type TReturnCharacterAPI = AxiosResponse<TCharacterRawData[]>;

const _fetchCharacterAttribute: TRequest<TReturnCharacterAPI> = requestCreator<
  TReturnCharacterAPI,
  unknown
>(() => {
  return new Promise((resolve, reject) => {
    axiosInstance
      .get(`${process.env.NEXT_PUBLIC_API_URL}/character-attribute/detail`)
      .then((data) => {
        if (data.status !== 200) {
          throw new Error("Error");
        }

        resolve(data);
      })
      .catch((err) => {
        reject(err);
      });
  });
});
const _updateAttribute: TRequest<TReturnCharacterAPI, ICharacterData[]> = requestCreator<
  TReturnCharacterAPI,
  ICharacterData[]
>((options) => {
  return new Promise((resolve, reject) => {
    axiosInstance
      .put(`${process.env.NEXT_PUBLIC_API_URL}/character-attribute/update`, {
        characters: options,
      })
      .then((data) => {
        if (data.status !== 200) {
          throw new Error("Error");
        }

        resolve(data);
      })
      .catch((err) => {
        reject(err);
      });
  });
});

const fetchCharacterAttribute =
  attachAbortController<TReturnCharacterAPI>(_fetchCharacterAttribute);

const updateAttribute = attachAbortController<TReturnCharacterAPI, ICharacterData[]>(
  _updateAttribute
);

const systemConfigurationAPI = { fetchCharacterAttribute, updateAttribute };

export default systemConfigurationAPI;
