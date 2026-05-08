import {
  AiWebtoonSyntheticDataType,
  EAiWebtoonPrepareCharacterGeneratedImageType,
} from "@/app/constants/enumBE";
import axiosInstance from "@/app/features/configuration/AxiosSetup";
import { AxiosRequestConfig } from "axios";
import {
  IDataResultImage,
  IReqSyntheticData,
  IResDetailStoryById,
  IResListListSyntheticData,
  IResponseListSyntheticData,
  IResResultImage,
  ISyntheticDataImagesItem,
  resCreateStory,
} from "../types/SyntheticDataTypes";

export const SyntheticDataPageService = {
  getStories: (params: IReqSyntheticData, config?: AxiosRequestConfig) => {
    return axiosInstance.get<IResponseListSyntheticData<IResListListSyntheticData>>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-synthetic-data`,
      { params, ...config }
    );
  },
  getDetailStoryById: (id: number, config?: AxiosRequestConfig) => {
    return axiosInstance.get<IResDetailStoryById>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-synthetic-data/${id}`,
      { ...config }
    );
  },
  createStory: (name: string, config?: AxiosRequestConfig) => {
    return axiosInstance.post<resCreateStory>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-synthetic-data`,
      { name, ...config }
    );
  },

  uploadImagesTrainingStory: (
    id: number,
    body: {
      images: string[];
      type: AiWebtoonSyntheticDataType;
    },
    config?: AxiosRequestConfig
  ) => {
    return axiosInstance.put<unknown>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-synthetic-data/add-images/${id}`,
      { ...body, ...config }
    );
  },

  deleteStory: (syntheticDataImageId: number, config?: AxiosRequestConfig) => {
    return axiosInstance.delete<boolean>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-synthetic-data/image/${syntheticDataImageId}`,
      { ...config }
    );
  },

  generateImages: (
    id: number,
    data: {
      data: ISyntheticDataImagesItem[];
      type: AiWebtoonSyntheticDataType;
      characterId?: number;
    },
    config?: AxiosRequestConfig
  ) => {
    return axiosInstance.post<boolean>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-synthetic-data/generate-images/${id}`,
      { ...data, ...config }
    );
  },

  getSyntheticDataResultImages: (
    data: {
      page: number;
      limit: number;
      type: AiWebtoonSyntheticDataType;
      syntheticDataId?: number;
    },
    config?: AxiosRequestConfig
  ) => {
    return axiosInstance.get<IResResultImage<IDataResultImage>>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-synthetic-data/result-images`,
      { params: data, ...config }
    );
  },
  getSyntheticDataGeneratedImages: (
    data: {
      page: number;
      limit: number;
      type: EAiWebtoonPrepareCharacterGeneratedImageType;
      aiWebtoonPrepareCharacterId: number;
    },
    config?: AxiosRequestConfig
  ) => {
    return axiosInstance.get<IResResultImage<IDataResultImage>>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-prepare-character-generated-image`,
      { params: data, ...config }
    );
  },

  selectResultActiveImage: (resultImageId: number) => {
    return axiosInstance.put<unknown>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-synthetic-data/select-result-active-image/${resultImageId}`
    );
  },
};
