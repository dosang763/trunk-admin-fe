import { AxiosRequestConfig } from "axios";
import axiosInstance from "../features/configuration/AxiosSetup";
import {
  IReqStatus,
  IReqStoryList,
  IResGen,
  IResponseStoryList,
  IResStoryByUuid,
  IResStoryDetail,
  IResStoryItem,
  IResTranslate,
} from "./StoryService.type";

export const StoryService = {
  getList: (params?: IReqStoryList, config?: AxiosRequestConfig) => {
    return axiosInstance.get<IResponseStoryList>(
      process.env.NEXT_PUBLIC_API_URL + "/ai-webtoon-story",
      {
        params: params,
        ...config,
      }
    );
  },
  changeStatus: (data: IReqStatus, config?: AxiosRequestConfig) => {
    return axiosInstance.put<IResponseStoryList>(
      process.env.NEXT_PUBLIC_API_URL + `/ai-webtoon-story/change-status/${data.id}`,
      data,
      config
    );
  },

  getStoryDetail: (id: number, config?: AxiosRequestConfig) => {
    return axiosInstance.get<IResStoryDetail>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-story/${id}`,
      {
        ...config,
      }
    );
  },

  postStory: (
    files: FileList | undefined | null,
    body: { prompt: string; urls: string[] },
    config?: AxiosRequestConfig
  ) => {
    const a = new FormData();
    if (files) {
      for (let x = 0; x < files.length; x++) {
        a.append("files", files[x]);
      }
    }

    a.append("body", JSON.stringify(body));
    return axiosInstance.post<IResGen>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-story/generate`,
      a,
      {
        ...config,
      }
    );
  },
  getStoryByUuid: (uuid: string, config?: AxiosRequestConfig) => {
    return axiosInstance.get<IResStoryByUuid>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-story/full-story-by-uuid/${uuid}`,
      {
        ...config,
      }
    );
  },
  saveStory: (data: IResStoryItem, config?: AxiosRequestConfig) => {
    return axiosInstance.post<IResStoryItem>(
      process.env.NEXT_PUBLIC_API_URL + "/ai-webtoon-story-item",
      data,
      config
    );
  },
  translateStory: (
    fromLang: string,
    toLang: string,
    content: string,
    config?: AxiosRequestConfig
  ) => {
    return axiosInstance.post<IResTranslate>(
      process.env.NEXT_PUBLIC_API_URL + "/ai-service/translate",
      {
        fromLang: fromLang,
        toLang: toLang,
        content: content,
      },
      { ...config, timeout: 3 * 60_000 }
    );
  },

  updateStory: (id: number, data: IResStoryItem, config?: AxiosRequestConfig) => {
    return axiosInstance.put<IResStoryItem>(
      process.env.NEXT_PUBLIC_API_URL + `/ai-webtoon-story-item/${id}`,
      data,
      config
    );
  },

  titleStory: (
    data: {
      title: string;
    },
    config?: AxiosRequestConfig
  ) => {
    return axiosInstance.post<{ id: number }>(
      process.env.NEXT_PUBLIC_API_URL + "/ai-webtoon-story",
      data,
      config
    );
  },
  updateTitleStory: (
    id: number,
    data: {
      title: string;
    },
    config?: AxiosRequestConfig
  ) => {
    return axiosInstance.put<boolean>(
      process.env.NEXT_PUBLIC_API_URL + `/ai-webtoon-story/${id}`,
      data,
      config
    );
  },

  getStoryById: (params?: IReqStoryList, config?: AxiosRequestConfig) => {
    return axiosInstance.get<IResponseStoryList>(
      process.env.NEXT_PUBLIC_API_URL + "/ai-webtoon-story-item",
      {
        ...config,
        params: params,
      }
    );
  },

  choiceStory: (data: IReqStatus, config?: AxiosRequestConfig) => {
    return axiosInstance.put<IResponseStoryList>(
      process.env.NEXT_PUBLIC_API_URL + `/ai-webtoon-story-item/choice/${data.id}`,
      data,
      config
    );
  },
  getSubStoryById: (id: number, config?: AxiosRequestConfig) => {
    return axiosInstance.get<IResStoryDetail>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-story-item/${id}`,
      {
        ...config,
      }
    );
  },
};
