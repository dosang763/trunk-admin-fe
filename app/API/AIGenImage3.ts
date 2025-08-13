import axios, { AxiosRequestConfig } from "axios";

import { IResStoryUsedByCharacter } from "./AIGenImage2.type";
import { FontSettings } from "../components/ListChapById3";
import { IReqStoryList3, IResChapter3, IResImage3, IResListImage3 } from "./AIGenImage3.type";
import { CharactersGeneral3, IBorderConfig } from "./AIChapterService3.type";

export const AiImage3Service = {
  getListStoryImage3: (params?: IReqStoryList3, config?: AxiosRequestConfig) => {
    return axios.get<IResImage3>(process.env.NEXT_PUBLIC_API_URL + "/ai-webtoon-story3", {
      params: params,
      ...config,
    });
  },
  titleNewStory3: (
    data: {
      title: string;
    },
    config?: AxiosRequestConfig
  ) => {
    return axios.post<{ id: number }>(
      process.env.NEXT_PUBLIC_API_URL + "/ai-webtoon-story3",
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
    return axios.put<boolean>(
      process.env.NEXT_PUBLIC_API_URL + `/ai-webtoon-story3/${id}`,
      data,
      config
    );
  },

  getStoryById3: (
    id: number,

    config?: AxiosRequestConfig
  ) => {
    return axios.get<IResListImage3>(`${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-story3/${id}`, {
      ...config,
    });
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
    return axios.get<IResChapter3[]>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-chapter3?aiWebtoonStory3Id=${id}`,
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
    return axios.put<boolean>(
      process.env.NEXT_PUBLIC_API_URL + `/ai-webtoon-story3/${id}`,
      data,
      config
    );
  },

  updateStatus3: (id: number, config?: AxiosRequestConfig) => {
    return axios.put<boolean>(
      process.env.NEXT_PUBLIC_API_URL + `/ai-webtoon-story3/update-hidden/${id}`,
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
    return axios.post<boolean>(
      process.env.NEXT_PUBLIC_API_URL + `/ai-webtoon-story3/create-chapter/${id}`,
      data,
      config
    );
  },

  deleteChapter3: (id: number, config?: AxiosRequestConfig) => {
    return axios.delete<boolean>(`${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-chapter3/${id}`, {
      ...config,
    });
  },

  addCharacter3: (
    id: number,
    data: {
      character: string;
      gender: string;
    },
    config?: AxiosRequestConfig
  ) => {
    return axios.put<boolean>(
      process.env.NEXT_PUBLIC_API_URL + `/ai-webtoon-story3/add-character/${id}`,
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
    return axios.put<boolean>(
      process.env.NEXT_PUBLIC_API_URL + `/ai-webtoon-chapter3/${id}`,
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
    return axios.put<boolean>(
      process.env.NEXT_PUBLIC_API_URL + `/ai-webtoon-story3/choose-character/${id}`,
      data,
      config
    );
  },

  removeCharacter3: (id: number, body: { characterUuid: string }, config?: AxiosRequestConfig) => {
    return axios.put<boolean>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-story3/remove-character/${id}`,
      body,
      config
    );
  },

  updateEffects3: (id: number, body: { effects: string[] }, config?: AxiosRequestConfig) => {
    return axios.put<boolean>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-story3/update-effects/${id}`,
      body,
      config
    );
  },

  updateFont3: (id: number, data: FontSettings) => {
    return axios.put<boolean>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-story3/update-font-config/${id}`,
      data
    );
  },

  updateBorderConfig: (id: number, data: IBorderConfig) => {
    return axios.put<boolean>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-story3/update-border-config/${id}`,
      data
    );
  },

  getStoryUsedByCharacter3: (id: number, config?: AxiosRequestConfig) => {
    return axios.get<IResStoryUsedByCharacter[]>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-story3/stories-used-by-character/${id}`,
      {
        ...config,
      }
    );
  },

  deleteStoryImage3: (id: number, config?: AxiosRequestConfig) => {
    return axios.delete<boolean>(`${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-story3/${id}`, {
      ...config,
    });
  },
  addAILetterings: (
    id: number,
    body: { aiLetteringIds: number[] },
    config?: AxiosRequestConfig
  ) => {
    return axios.post<boolean>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-story3/add-ai-letterings/${id}`,
      body,
      config
    );
  },
  removeAILetterings: (
    id: number,
    data: { aiLetteringIds: number[] },
    config?: AxiosRequestConfig
  ) => {
    return axios.delete<boolean>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-story3/remove-ai-letterings/${id}`,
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
    return axios.post<boolean>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-chapter3/upload-file-google-drive-by-chapter/${id}`,
      data,
      {
        ...config,
      }
    );
  },
};
