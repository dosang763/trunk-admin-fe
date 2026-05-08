import { AxiosResponse } from "axios";
import { attachAbortController } from "../../classes/AbortSignal";
import { requestCreator, TRequest } from "../../classes/API";
import {
  TDeleteItemConfiguration,
  TItemConfigurationData,
  TItemConfigurationRawData,
} from "../../classes/ItemConfiguration";
import axiosInstance from "./AxiosSetup";

export type TReturnItemConfigurationAPI = AxiosResponse<TItemConfigurationRawData[]>;

const _fetchItemConfiguration: TRequest<TReturnItemConfigurationAPI, string> = requestCreator<
  TReturnItemConfigurationAPI,
  string
>((type) => {
  return new Promise((resolve, reject) => {
    axiosInstance
      .get(`${process.env.NEXT_PUBLIC_API_URL}/item-configuration/detail?itemType=${type}`)
      .then((data) => {
        resolve(data);
      })
      .catch((err) => {
        reject(err);
      });
  });
});
const _updateItemConfiguration: TRequest<TReturnItemConfigurationAPI, TItemConfigurationData[]> =
  requestCreator<TReturnItemConfigurationAPI, TItemConfigurationData[]>((options) => {
    return new Promise((resolve, reject) => {
      axiosInstance
        .post(`${process.env.NEXT_PUBLIC_API_URL}/item-configuration`, {
          itemConfigurations: options,
        })
        .then((data) => {
          resolve(data);
        })
        .catch((err) => {
          reject(err);
        });
    });
  });

const _deleteItemConfiguration: TRequest<TReturnItemConfigurationAPI, TDeleteItemConfiguration> =
  requestCreator<TReturnItemConfigurationAPI, TDeleteItemConfiguration>((options) => {
    return new Promise((resolve, reject) => {
      axiosInstance
        .delete(`${process.env.NEXT_PUBLIC_API_URL}/item-configuration/delete`, {
          data: options,
        })
        .then((data) => {
          resolve(data);
        })
        .catch((err) => {
          reject(err);
        });
    });
  });

const fetchItemConfiguration = attachAbortController<TReturnItemConfigurationAPI, string>(
  _fetchItemConfiguration
);

const updateItemConfiguration = attachAbortController<
  TReturnItemConfigurationAPI,
  TItemConfigurationData[]
>(_updateItemConfiguration);

const deleteItemConfiguration = attachAbortController<
  TReturnItemConfigurationAPI,
  TDeleteItemConfiguration
>(_deleteItemConfiguration);

const ItemConfigurationAPI = {
  fetchItemConfiguration,
  updateItemConfiguration,
  deleteItemConfiguration,
};

export default ItemConfigurationAPI;
