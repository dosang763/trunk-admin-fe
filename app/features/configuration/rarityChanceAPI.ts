import { AxiosResponse } from "axios";
import { attachAbortController } from "../../classes/AbortSignal";
import { requestCreator, TRequest } from "../../classes/API";
import { TRarityChanceData, TRarityChanceRawData } from "../../classes/RarityChance";
import axiosInstance from "./AxiosSetup";

export type TReturnRarityChanceAPI = AxiosResponse<TRarityChanceRawData[]>;

const _fetchRarityChance: TRequest<TReturnRarityChanceAPI> = requestCreator<
  TReturnRarityChanceAPI,
  unknown
>(() => {
  return new Promise((resolve, reject) => {
    axiosInstance
      .get(`${process.env.NEXT_PUBLIC_API_URL}/rarity-chance/detail`)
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
const _updateRarityChance: TRequest<TReturnRarityChanceAPI, TRarityChanceData[]> = requestCreator<
  TReturnRarityChanceAPI,
  TRarityChanceData[]
>((options) => {
  return new Promise((resolve, reject) => {
    axiosInstance
      .put(`${process.env.NEXT_PUBLIC_API_URL}/rarity-chance/update`, {
        rarityChances: options,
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

const fetchRarityChance = attachAbortController<TReturnRarityChanceAPI>(_fetchRarityChance);

const updateRarityChance = attachAbortController<TReturnRarityChanceAPI, TRarityChanceData[]>(
  _updateRarityChance
);

const rarityChanceAPI = { fetchRarityChance, updateRarityChance };

export default rarityChanceAPI;
