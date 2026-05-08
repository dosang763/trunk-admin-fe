import { AxiosRequestConfig } from "axios";
import axiosInstance from "../features/configuration/AxiosSetup";
import { IData } from "../shared/types/type";
import {
  Character,
  IReqTraining,
  IResCharacter,
  IResDetailCharacter,
  IResListStatistics,
  IResponseListCharacter,
  TypeTraining,
} from "./CharacterService.type";

export const CharacterService = {
  addCharacter: (data: IResCharacter, config?: AxiosRequestConfig) => {
    return axiosInstance.post<IData<{ id: number }>>(
      process.env.NEXT_PUBLIC_API_URL + "/ai-webtoon-character",
      data,
      config
    );
  },
  getCharacterById: (id: number, config?: AxiosRequestConfig) => {
    return axiosInstance.get<IData<IResDetailCharacter>>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-character/${id}`,
      {
        ...config,
      }
    );
  },
  getListTraining: (params: IReqTraining, config?: AxiosRequestConfig) => {
    return axiosInstance.get<IResponseListCharacter>(
      process.env.NEXT_PUBLIC_API_URL + "/ai-webtoon-character",
      {
        params: params,
        ...config,
      }
    );
  },

  updateCharacter: (id: number, data: IResCharacter, config?: AxiosRequestConfig) => {
    return axiosInstance.put<boolean>(
      process.env.NEXT_PUBLIC_API_URL + `/ai-webtoon-character/${id}`,
      data,
      config
    );
  },

  getAllCharacter: (type: TypeTraining, config?: AxiosRequestConfig) => {
    return axiosInstance.get<IData<Character[]>>(
      process.env.NEXT_PUBLIC_API_URL + `/ai-webtoon-character/all?type=${type}`,
      {
        ...config,
      }
    );
  },

  getStatistics: (params: IReqTraining, config?: AxiosRequestConfig) => {
    return axiosInstance.get<IData<IResListStatistics>>(
      process.env.NEXT_PUBLIC_API_URL + "/ai-webtoon-character/list-training-session-by-character",
      {
        params: params,
        ...config,
      }
    );
  },
  generatePromptByImages: (data: { images: string[] }, config?: AxiosRequestConfig) => {
    return axiosInstance.post<{ url: string; prompt: string }[]>(
      process.env.NEXT_PUBLIC_API_URL + "/ai-webtoon-character/generate-prompt-by-images",
      data,
      config
    );
  },
  training: (
    data: {
      id: number;
      descriptionPrompt?: string;
      data: {
        url: string;
        prompt?: string;
      }[];
    },
    config?: AxiosRequestConfig
  ) => {
    return axiosInstance.post<IData<boolean>>(
      process.env.NEXT_PUBLIC_API_URL + "/ai-webtoon-character/order-training",
      data,
      config
    );
  },
  generateDescriptionLabelByImages: (
    data: { images: string[]; prompt: string },
    config?: AxiosRequestConfig
  ) => {
    return axiosInstance.post<{ url: string; prompt: string }[]>(
      process.env.NEXT_PUBLIC_API_URL +
        "/ai-webtoon-character/generate-description-label-by-images",
      data,
      config
    );
  },

  cancelTraining: (id: number, config?: AxiosRequestConfig) => {
    return axiosInstance.put<boolean>(
      process.env.NEXT_PUBLIC_API_URL + `/ai-webtoon-character/cancel-order-training/${id}`,
      config
    );
  },

  deleteCharacterTraining: (id: number, config?: AxiosRequestConfig) => {
    return axiosInstance.delete<boolean>(
      process.env.NEXT_PUBLIC_API_URL + `/ai-webtoon-character/${id}`,
      {
        ...config,
      }
    );
  },
  createSamplePromp: (id: number, data: { prompt: string }, config?: AxiosRequestConfig) => {
    return axiosInstance.post<{ prompt: string }>(
      process.env.NEXT_PUBLIC_API_URL + `/ai-webtoon-character/sample-prompts/${id}`,
      data,
      config
    );
  },
  deleteSamplePromp: (id: number, body: { uuid: string }, config?: AxiosRequestConfig) => {
    return axiosInstance.delete<boolean>(
      process.env.NEXT_PUBLIC_API_URL + `/ai-webtoon-character/sample-prompts/${id}`,
      {
        data: body,
        ...config,
      }
    );
  },
};
