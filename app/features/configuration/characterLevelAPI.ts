import { AxiosResponse } from "axios";
import { attachAbortController } from "../../classes/AbortSignal";
import { requestCreator, TRequest } from "../../classes/API";
import {
  TCharacterLevelData,
  TCharacterLevelRawData,
  TCharacterOptionData,
} from "../../classes/Character";
import axiosInstance from "./AxiosSetup";

export type TUpdateCharacterLevelAPI = {
  maxLevel: number;
  data: TCharacterLevelData[];
};

export type TUpdateCharacterLevelOptionAPI = {
  maxLevel: number;
  data: TCharacterOptionData[];
};

type ReturnCharacterLevelAPI = {
  maxLevel: number;
  data: TCharacterLevelRawData[];
};
export type TReturnCharacterLevelAPI = AxiosResponse<ReturnCharacterLevelAPI>;

const _fetchCharacterLevel: TRequest<TReturnCharacterLevelAPI> = requestCreator<
  TReturnCharacterLevelAPI,
  unknown
>(() => {
  return new Promise((resolve, reject) => {
    axiosInstance
      .get(`${process.env.NEXT_PUBLIC_API_URL}/character-level`)
      .then((data) => {
        resolve(data);
      })
      .catch((err) => {
        reject(err);
      });
  });
});
const _updateLevel: TRequest<TReturnCharacterLevelAPI, TUpdateCharacterLevelOptionAPI> =
  requestCreator<TReturnCharacterLevelAPI, TUpdateCharacterLevelOptionAPI>((options) => {
    return new Promise((resolve, reject) => {
      axiosInstance
        .put(`${process.env.NEXT_PUBLIC_API_URL}/character-level`, {
          maxLevel: options.maxLevel,
          levelAttribute: options.data,
        })
        .then((data) => {
          resolve(data);
        })
        .catch((err) => {
          reject(err);
        });
    });
  });

const fetchCharacterLevel = attachAbortController<TReturnCharacterLevelAPI>(_fetchCharacterLevel);

const updateLevel = attachAbortController<TReturnCharacterLevelAPI, TUpdateCharacterLevelOptionAPI>(
  _updateLevel
);

const characterLevelAPI = { fetchCharacterLevel, updateLevel };

export default characterLevelAPI;
