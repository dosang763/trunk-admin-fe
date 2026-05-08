import axiosInstance from "@/app/features/configuration/AxiosSetup";
import { IData } from "@/app/shared/types/type";
import { AxiosRequestConfig } from "axios";
import {
  IReqGenCollection,
  IReqPrepareCharacter,
  IReqSaveGeneratedPrepareCharacter,
  IResDataPrepareCharacter,
  IResDetailPrepareCharacter,
  IResListGeneratedPrepare,
  IResListRefinedPrepareCharacter,
  IResponseListPrepareCharacter,
  IResponseListPrepareCharacterAll,
  IResponseListSyntheticDataAll,
  IResPrepareCharacter,
  IResPrepareCharacterAllItem,
  IResSyntheticDataAllItem,
} from "../types/ListPrepareCharacterTypes";

export const AiCharacterService = {
  getListCharacterCreated: (params: IReqPrepareCharacter, config?: AxiosRequestConfig) => {
    return axiosInstance.get<IResponseListPrepareCharacter>(
      process.env.NEXT_PUBLIC_API_URL + "/ai-webtoon-prepare-character",
      {
        params: params,
        ...config,
      }
    );
  },

  getCharacterCreatedId: (id: number, config?: AxiosRequestConfig) => {
    return axiosInstance.get<IResDetailPrepareCharacter>(
      process.env.NEXT_PUBLIC_API_URL + `/ai-webtoon-prepare-character/${id}`,
      {
        ...config,
      }
    );
  },
  addPrepareCharacter: (data: IResPrepareCharacter, config?: AxiosRequestConfig) => {
    return axiosInstance.post<{ id: number }>(
      process.env.NEXT_PUBLIC_API_URL + "/ai-webtoon-prepare-character",
      data,
      config
    );
  },
  updateNote: (
    id: number,
    data: {
      note?: string;
      name?: string;
      gender?: string;
    },
    config?: AxiosRequestConfig
  ) => {
    return axiosInstance.put<boolean>(
      process.env.NEXT_PUBLIC_API_URL + `/ai-webtoon-prepare-character/${id}`,
      data,
      config
    );
  },
  // #region gen character
  genCollectionImages: (id: number, data: IReqGenCollection, config?: AxiosRequestConfig) => {
    return axiosInstance.post<IData<{ aiWebtoonPrepareCharacterGeneratedId: number }>>(
      process.env.NEXT_PUBLIC_API_URL +
        `/ai-webtoon-prepare-character/generate-collection-images/${id}`,
      data,
      config
    );
  },

  getPrepareCharacterGenerated: (id: number, config?: AxiosRequestConfig) => {
    return axiosInstance.get<IData<IResDataPrepareCharacter>>(
      process.env.NEXT_PUBLIC_API_URL + `/ai-webtoon-prepare-character-generated/${id}`,
      {
        ...config,
      }
    );
  },

  // #region generated character
  getListGeneratedPrepareCharacter: (prepareCharacterId: number, config?: AxiosRequestConfig) => {
    return axiosInstance.get<IResListGeneratedPrepare>(
      process.env.NEXT_PUBLIC_API_URL +
        `/ai-webtoon-prepare-character-generated/list-by-prepare-character/${prepareCharacterId}`,
      {
        ...config,
      }
    );
  },
  saveGeneratedPrepareCharacter: (
    id: number,
    data: IReqSaveGeneratedPrepareCharacter,
    config?: AxiosRequestConfig
  ) => {
    return axiosInstance.put<boolean>(
      process.env.NEXT_PUBLIC_API_URL + `/ai-webtoon-prepare-character-generated/${id}`,
      data,
      config
    );
  },
  saveDeleteGeneratedPrepareCharacter: (body: { ids: number[] }, config?: AxiosRequestConfig) => {
    return axiosInstance.delete<boolean>(
      process.env.NEXT_PUBLIC_API_URL + "/ai-webtoon-prepare-character-generated-image/bulk",
      { data: body, ...config }
    );
  },

  // #region cut character
  genCutImages: (id: number, collectionImage: string, config?: AxiosRequestConfig) => {
    return axiosInstance.post<{ message: string }>(
      process.env.NEXT_PUBLIC_API_URL +
        `/ai-webtoon-prepare-character-generated/generate-cut-images/${id}`,
      {
        collectionImage,
      },
      config
    );
  },
  genEditImages: (
    id: number,
    prams: { collectionImage: string; prompt: string },
    config?: AxiosRequestConfig
  ) => {
    return axiosInstance.post<{ message: string }>(
      process.env.NEXT_PUBLIC_API_URL +
        `/ai-webtoon-prepare-character-generated/generate-edit-images/${id}`,
      prams,
      config
    );
  },
  saveCutImages: (id: number, cutImages: string[], config?: AxiosRequestConfig) => {
    return axiosInstance.post<boolean>(
      process.env.NEXT_PUBLIC_API_URL +
        `/ai-webtoon-prepare-character-generated/save-cut-images/${id}`,
      {
        cutImages,
      },
      config
    );
  },

  // #region list refine
  getListRefinePrepareCharacter: (prepareCharacterId: number, config?: AxiosRequestConfig) => {
    return axiosInstance.get<IResListRefinedPrepareCharacter>(
      process.env.NEXT_PUBLIC_API_URL +
        `/ai-webtoon-prepare-character-refine/list-by-prepare-character/${prepareCharacterId}`,
      {
        ...config,
      }
    );
  },

  // #region delete character
  deleteCharacter: (id: number, config?: AxiosRequestConfig) => {
    return axiosInstance.delete<boolean>(
      process.env.NEXT_PUBLIC_API_URL + `/ai-webtoon-prepare-character/${id}`,
      config
    );
  },

  // #region get list prepare character

  getPrepareCharacterAll: (config?: AxiosRequestConfig) => {
    return axiosInstance.get<IResponseListPrepareCharacterAll<IResPrepareCharacterAllItem>>(
      process.env.NEXT_PUBLIC_API_URL + "/ai-webtoon-prepare-character/all",
      {
        ...config,
      }
    );
  },

  getSyntheticDataAll: (config?: AxiosRequestConfig) => {
    return axiosInstance.get<IResponseListSyntheticDataAll<IResSyntheticDataAllItem>>(
      process.env.NEXT_PUBLIC_API_URL + "/ai-webtoon-synthetic-data/all",
      {
        ...config,
      }
    );
  },
};
