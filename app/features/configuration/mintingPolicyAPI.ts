import { AxiosResponse } from "axios";
import { attachAbortController } from "../../classes/AbortSignal";
import { requestCreator, TRequest } from "../../classes/API";
import { TMintingPolicyData, TMintingPolicyRawData } from "../../classes/MintingPolicy";
import axiosInstance from "./AxiosSetup";

export type TUpdateCharacterLevelAPI = TMintingPolicyData;

export type TReturnMintingPolicyAPI = AxiosResponse<TMintingPolicyRawData[]>;
const _fetchMintingPolicy: TRequest<TReturnMintingPolicyAPI> = requestCreator<
  TReturnMintingPolicyAPI,
  unknown
>(() => {
  return new Promise((resolve, reject) => {
    axiosInstance
      .get(`${process.env.NEXT_PUBLIC_API_URL}/minting-cost/detail`)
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
const _updateMintingPolicy: TRequest<TReturnMintingPolicyAPI, TUpdateCharacterLevelAPI> =
  requestCreator<TReturnMintingPolicyAPI, TUpdateCharacterLevelAPI>((options) => {
    return new Promise((resolve, reject) => {
      axiosInstance
        .put(`${process.env.NEXT_PUBLIC_API_URL}/minting-cost/update`, {
          ...options,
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

const fetchMintingPolicy = attachAbortController<TReturnMintingPolicyAPI>(_fetchMintingPolicy);

const updateMintingPolicy = attachAbortController<
  TReturnMintingPolicyAPI,
  TUpdateCharacterLevelAPI
>(_updateMintingPolicy);

const mintingPolicyAPI = { fetchMintingPolicy, updateMintingPolicy };

export default mintingPolicyAPI;
