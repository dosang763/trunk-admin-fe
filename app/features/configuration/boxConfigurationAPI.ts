import { AxiosResponse } from "axios";
import { attachAbortController } from "../../classes/AbortSignal";
import { requestCreator, TRequest } from "../../classes/API";
import axiosInstance from "./AxiosSetup";
import { IBoxConfiguration } from "./boxConfigurationSlice";

export type TBoxConfigurationReturn = {
  data: Array<IBoxConfiguration>;
};

export type TBoxConfigurationParams = {
  boxConfigurations: Array<IBoxConfiguration>;
};

export type TBoxConfigurationsDelete = {
  idBox: number;
};

export type TReturnBoxConfigurationAPI = AxiosResponse<Array<IBoxConfiguration>>;

const _getBoxConfigurations: TRequest<TBoxConfigurationReturn> = requestCreator<
  TBoxConfigurationReturn,
  unknown
>(() => {
  return new Promise((resolve) => {
    resolve(axiosInstance.get(`${process.env.NEXT_PUBLIC_API_URL}/box-configuration/detail`));
  });
});

const _updateBoxConfigurations: TRequest<TReturnBoxConfigurationAPI, TBoxConfigurationParams> =
  requestCreator<TReturnBoxConfigurationAPI, TBoxConfigurationParams>((params) => {
    return new Promise((resolve) => {
      const { boxConfigurations } = params;
      resolve(
        axiosInstance.post(`${process.env.NEXT_PUBLIC_API_URL}/box-configuration`, {
          boxConfigurations,
        })
      );
    });
  });

const _deleteBoxConfigurations: TRequest<unknown, TBoxConfigurationsDelete> = requestCreator<
  unknown,
  TBoxConfigurationsDelete
>((params) => {
  return new Promise((resolve) => {
    const { idBox } = params;
    resolve(
      axiosInstance.delete(`${process.env.NEXT_PUBLIC_API_URL}/box-configuration/delete`, {
        data: {
          idBox,
        },
      })
    );
  });
});

const getBoxConfigurations = attachAbortController<TBoxConfigurationReturn>(_getBoxConfigurations);
const updateBoxConfigurations = attachAbortController<
  TReturnBoxConfigurationAPI,
  TBoxConfigurationParams
>(_updateBoxConfigurations);
const deleteBoxConfigurations = attachAbortController<unknown, TBoxConfigurationsDelete>(
  _deleteBoxConfigurations
);

const boxConfigurationAPI = {
  getBoxConfigurations,
  updateBoxConfigurations,
  deleteBoxConfigurations,
};

export default boxConfigurationAPI;
