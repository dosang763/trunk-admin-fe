import { AxiosRequestConfig } from "axios";
import axiosInstance from "../features/configuration/AxiosSetup";
import {
  CharactersGeneral,
  IReqChapter,
  IReqUpdateSummary,
  IResDetailChapter,
  IResListChapter,
  IResponseStoryChapter,
  IResSceneFrame,
  SceneFrame,
} from "./AIChapterRootService.type";
import { IReqStatus, IReqStoryList } from "./StoryService.type";

export const AIChapterRootService = {
  genChapter: (data: IReqChapter, config?: AxiosRequestConfig) => {
    return axiosInstance.post<IReqChapter>(
      process.env.NEXT_PUBLIC_API_URL + "/ai-webtoon-chapter-root",
      data,
      config
    );
  },
  getStoryboardById: (params?: IReqStoryList, config?: AxiosRequestConfig) => {
    return axiosInstance.get<IResponseStoryChapter>(
      process.env.NEXT_PUBLIC_API_URL + "/ai-webtoon-chapter-root",
      {
        ...config,
        params: params,
      }
    );
  },
  choiceStoryboard: (data: IReqStatus, config?: AxiosRequestConfig) => {
    return axiosInstance.put<IResListChapter>(
      process.env.NEXT_PUBLIC_API_URL + `/ai-webtoon-chapter-root/choice/${data.id}`,
      data,
      config
    );
  },
  getDetailStoryboard: (id: number, config?: AxiosRequestConfig) => {
    return axiosInstance.get<IResListChapter>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-chapter-root/${id}`,
      {
        ...config,
      }
    );
  },

  updateTitleStoryboard: (
    id: number,
    data: {
      title: string;
    },
    config?: AxiosRequestConfig
  ) => {
    return axiosInstance.put<boolean>(
      process.env.NEXT_PUBLIC_API_URL + `/ai-webtoon-chapter-root/${id}`,
      data,
      config
    );
  },
  getChapter: (id: number, config?: AxiosRequestConfig) => {
    return axiosInstance.get<IResDetailChapter[]>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-chapter?aiWebtoonChapterRootId=${id}`,
      {
        ...config,
      }
    );
  },
  updateSummary: (data: { data: IReqUpdateSummary[] }, config?: AxiosRequestConfig) => {
    return axiosInstance.put<boolean>(
      process.env.NEXT_PUBLIC_API_URL + "/ai-webtoon-chapter/update-summary",
      data,
      config
    );
  },

  generateSceneFrame: (
    aiWebtoonChapterRootId?: number,
    aiWebtoonChapterId?: number,
    config?: AxiosRequestConfig
  ) => {
    return axiosInstance.post<boolean>(
      process.env.NEXT_PUBLIC_API_URL + "/ai-webtoon-chapter-root/generate-scene-frame",
      { aiWebtoonChapterRootId, aiWebtoonChapterId },
      config
    );
  },

  getSceneFrame: (id: number, config?: AxiosRequestConfig) => {
    return axiosInstance.get<IResSceneFrame>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-chapter/${id}`,
      {
        ...config,
      }
    );
  },

  updateSceneFrame: (id: number, data: { data: SceneFrame[] }, config?: AxiosRequestConfig) => {
    return axiosInstance.put<boolean>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-chapter/update-scene-frame-by-chapter/${id}`,
      data,
      config
    );
  },

  chooseCharacter: (
    id: number,
    data: {
      data: CharactersGeneral[];
    },
    config?: AxiosRequestConfig
  ) => {
    return axiosInstance.put<boolean>(
      process.env.NEXT_PUBLIC_API_URL + `/ai-webtoon-chapter-root/choose-character/${id}`,
      data,
      config
    );
  },
};
