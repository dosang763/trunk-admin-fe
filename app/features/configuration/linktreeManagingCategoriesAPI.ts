import { TRequest, requestCreator } from "../../classes/API";
import { attachAbortController } from "../../classes/AbortSignal";
import axiosInstance from "./AxiosSetup";
import { TLinktreeConfig } from "./linktreeManagingCategoriesSlice";

export type TStatusLinktree = "active" | "inactive";

export type TLinktreeConfigReturn = {
  data: TLinktreeConfig[];
};

export type TUpdateLinktreeConfigReturn = {
  status: number;
};

export type TUpdateLinktreeConfigOptions = {
  id: number;
  categories1: string;
  categories2: string;
  url: string;
  status: TStatusLinktree;
};

const _fetchLinktreeConfig: TRequest<TLinktreeConfigReturn> = requestCreator<
  TLinktreeConfigReturn,
  unknown
>(() => {
  return new Promise((resolve) => {
    resolve(axiosInstance.get(`${process.env.NEXT_PUBLIC_API_URL}/link-tree`));
  });
});

const _updateLinktreeConfig: TRequest<TUpdateLinktreeConfigReturn, TUpdateLinktreeConfigOptions[]> =
  requestCreator<TUpdateLinktreeConfigReturn, TUpdateLinktreeConfigOptions[]>((options) => {
    return new Promise((resolve) => {
      resolve(
        axiosInstance.post(`${process.env.NEXT_PUBLIC_API_URL}/link-tree`, { data: options })
      );
    });
  });

const fetchLinktreeConfig = attachAbortController<TLinktreeConfigReturn>(_fetchLinktreeConfig);
const updateLinktreeConfig = attachAbortController<
  TUpdateLinktreeConfigReturn,
  TUpdateLinktreeConfigOptions[]
>(_updateLinktreeConfig);

const linktreeConfigAPI = { fetchLinktreeConfig, updateLinktreeConfig };

export default linktreeConfigAPI;
