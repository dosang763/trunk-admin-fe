import { AxiosRequestConfig } from "axios";

import { FontSettings } from "../components/ListChapById3";
import axiosInstance from "../features/configuration/AxiosSetup";
import { IData } from "../shared/types/type";
import { CharactersGeneral3, IBorderConfig } from "./AIChapterService3.type";
import {
  IReqStoryList3,
  IResAIWebtoonStoryId,
  IResChapter3,
  IResImage3,
  IResListImage3,
  IResStoryById,
  IResStoryUsedByCharacter,
} from "./AIGenImage3.type";

export const AiImage3Service = {
  getListStoryImage3: (params?: IReqStoryList3, config?: AxiosRequestConfig) => {
    return axiosInstance.get<IResImage3<IResListImage3>>(
      process.env.NEXT_PUBLIC_API_URL + "/ai-webtoon-story",
      {
        params: params,
        ...config,
      }
    );
  },
  titleNewStory3: (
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

  changeTitleStory3: (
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

  getStoryById3: (id: number, config?: AxiosRequestConfig) => {
    return axiosInstance.get<IResStoryById>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-story/${id}`,
      {
        ...config,
      }
    );
  },

  getChapter3: (
    id: number,
    params?: {
      search?: string;
      fromTime?: string;
      toTime?: string;
      searchBy?: string;
      searchByTime?: string;
      sortBy?: string;
      direction?: "ASC" | "DESC";
    },
    config?: AxiosRequestConfig
  ) => {
    return axiosInstance.get<IResAIWebtoonStoryId<IResChapter3>>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-chapter?aiWebtoonStoryId=${id}`,
      { params: params, ...config }
    );
  },

  updateTitleStory3: (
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

  updateStatus3: (id: number, config?: AxiosRequestConfig) => {
    return axiosInstance.put<boolean>(
      process.env.NEXT_PUBLIC_API_URL + `/ai-webtoon-story/update-hidden/${id}`,
      config
    );
  },

  addChapter3: (
    id: number,
    data: {
      title: string;
      chapter: number;
    },
    config?: AxiosRequestConfig
  ) => {
    return axiosInstance.post<boolean>(
      process.env.NEXT_PUBLIC_API_URL + `/ai-webtoon-story/create-chapter/${id}`,
      data,
      config
    );
  },

  deleteChapter3: (id: number, config?: AxiosRequestConfig) => {
    return axiosInstance.delete<boolean>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-chapter/${id}`,
      {
        ...config,
      }
    );
  },

  addCharacter3: (
    id: number,
    data: {
      character: string;
      gender: string;
    },
    config?: AxiosRequestConfig
  ) => {
    return axiosInstance.put<boolean>(
      process.env.NEXT_PUBLIC_API_URL + `/ai-webtoon-story/add-character/${id}`,
      data,
      config
    );
  },

  changeChapterName3: (
    id: number,
    data: {
      title: string;
    },
    config?: AxiosRequestConfig
  ) => {
    return axiosInstance.put<boolean>(
      process.env.NEXT_PUBLIC_API_URL + `/ai-webtoon-chapter/${id}`,
      data,
      config
    );
  },

  chooseCharacter3: (
    id: number,
    data: {
      data: CharactersGeneral3[];
    },
    config?: AxiosRequestConfig
  ) => {
    return axiosInstance.put<boolean>(
      process.env.NEXT_PUBLIC_API_URL + `/ai-webtoon-story/choose-character/${id}`,
      data,
      config
    );
  },

  removeCharacter3: (id: number, body: { characterUuid: string }, config?: AxiosRequestConfig) => {
    return axiosInstance.put<boolean>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-story/remove-character/${id}`,
      body,
      config
    );
  },

  updateEffects3: (id: number, body: { effects: string[] }, config?: AxiosRequestConfig) => {
    return axiosInstance.put<boolean>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-story/update-effects/${id}`,
      body,
      config
    );
  },

  updateFont3: (id: number, data: FontSettings) => {
    return axiosInstance.put<boolean>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-story/update-font-config/${id}`,
      data
    );
  },

  updateBorderConfig: (id: number, data: IBorderConfig) => {
    return axiosInstance.put<boolean>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-story/update-border-config/${id}`,
      data
    );
  },

  getStoryUsedByCharacter3: (id: number, config?: AxiosRequestConfig) => {
    return axiosInstance.get<IData<IResStoryUsedByCharacter[]>>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-story/stories-used-by-character/${id}`,
      {
        ...config,
      }
    );
  },

  deleteStoryImage3: (id: number, config?: AxiosRequestConfig) => {
    return axiosInstance.delete<boolean>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-story/${id}`,
      {
        ...config,
      }
    );
  },
  addAILetterings: (
    id: number,
    body: { aiLetteringIds: number[] },
    config?: AxiosRequestConfig
  ) => {
    return axiosInstance.post<boolean>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-story/add-ai-letterings/${id}`,
      body,
      config
    );
  },
  removeAILetterings: (
    id: number,
    data: { aiLetteringIds: number[] },
    config?: AxiosRequestConfig
  ) => {
    return axiosInstance.delete<boolean>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-story/remove-ai-letterings/${id}`,
      {
        data,
        ...config,
      }
    );
  },
  uploadFileChapter3: (
    id: number,
    data: { file: string; from: string },
    config?: AxiosRequestConfig
  ) => {
    return axiosInstance.post<boolean>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-chapter/upload-file-google-drive-by-chapter/${id}`,
      data,
      {
        ...config,
      }
    );
  },
};
