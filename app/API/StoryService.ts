import axios, { AxiosRequestConfig } from "axios";
import {
  IReqStatus,
  IReqStoryList,
  IResGen,
  IResStoryDetail,
  IResponseStoryList,
  IResStoryItem,
  IResStoryByUuid,
  IResTranslate,
} from "./StoryService.type";

export const StoryService = {
  getList: (params?: IReqStoryList, config?: AxiosRequestConfig) => {
    return axios.get<IResponseStoryList>(process.env.NEXT_PUBLIC_API_URL + "/ai-webtoon-story", {
      params: params,
      ...config,
    });
  },
  changeStatus: (data: IReqStatus, config?: AxiosRequestConfig) => {
    return axios.put<IResponseStoryList>(
      process.env.NEXT_PUBLIC_API_URL + `/ai-webtoon-story/change-status/${data.id}`,
      data,
      config
    );
  },

  getStoryDetail: (id: number, config?: AxiosRequestConfig) => {
    return axios.get<IResStoryDetail>(`${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-story/${id}`, {
      ...config,
    });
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
    return axios.post<IResGen>(`${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-story/generate`, a, {
      ...config,
    });
  },
  getStoryByUuid: (uuid: string, config?: AxiosRequestConfig) => {
    return axios.get<IResStoryByUuid>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-story/full-story-by-uuid/${uuid}`,
      {
        ...config,
      }
    );
  },
  saveStory: (data: IResStoryItem, config?: AxiosRequestConfig) => {
    return axios.post<IResStoryItem>(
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
    return axios.post<IResTranslate>(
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
    return axios.put<IResStoryItem>(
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
    return axios.post<{ id: number }>(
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
    return axios.put<boolean>(
      process.env.NEXT_PUBLIC_API_URL + `/ai-webtoon-story/${id}`,
      data,
      config
    );
  },

  getStoryById: (params?: IReqStoryList, config?: AxiosRequestConfig) => {
    return axios.get<IResponseStoryList>(
      process.env.NEXT_PUBLIC_API_URL + "/ai-webtoon-story-item",
      {
        ...config,
        params: params,
      }
    );
  },

  choiceStory: (data: IReqStatus, config?: AxiosRequestConfig) => {
    return axios.put<IResponseStoryList>(
      process.env.NEXT_PUBLIC_API_URL + `/ai-webtoon-story-item/choice/${data.id}`,
      data,
      config
    );
  },
  getSubStoryById: (id: number, config?: AxiosRequestConfig) => {
    return axios.get<IResStoryDetail>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-story-item/${id}`,
      {
        ...config,
      }
    );
  },
};
