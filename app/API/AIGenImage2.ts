import axios, { AxiosRequestConfig } from "axios";
import {
  IReqStoryList2,
  IResChapter2,
  IResImage2,
  IResListImage2,
  IResStoryUsedByCharacter,
  UploadFileFrom,
} from "./AIGenImage2.type";
import { CharactersGeneral } from "./AIChapterRootService.type";

export const AiImage2Service = {
  getListStoryImage: (params?: IReqStoryList2, config?: AxiosRequestConfig) => {
    return axios.get<IResImage2>(process.env.NEXT_PUBLIC_API_URL + "/ai-webtoon-story2", {
      params: params,
      ...config,
    });
  },
  titleNewStory: (
    data: {
      title: string;
    },
    config?: AxiosRequestConfig
  ) => {
    return axios.post<{ id: number }>(
      process.env.NEXT_PUBLIC_API_URL + "/ai-webtoon-story2",
      data,
      config
    );
  },

  changeTitleStory: (
    id: number,
    data: {
      title: string;
    },
    config?: AxiosRequestConfig
  ) => {
    return axios.put<boolean>(
      process.env.NEXT_PUBLIC_API_URL + `/ai-webtoon-story2/${id}`,
      data,
      config
    );
  },

  getStoryById: (
    id: number,

    config?: AxiosRequestConfig
  ) => {
    return axios.get<IResListImage2>(`${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-story2/${id}`, {
      ...config,
    });
  },

  getChapter: (
    id: number,
    params?: {
      search?: string;
      fromTime?: string;
      toTime?: string;
      searchBy?: string;
      searchByTime?: string;
    },
    config?: AxiosRequestConfig
  ) => {
    return axios.get<IResChapter2[]>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-chapter2?aiWebtoonStory2Id=${id}`,
      { params: params, ...config }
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
      process.env.NEXT_PUBLIC_API_URL + `/ai-webtoon-story2/${id}`,
      data,
      config
    );
  },

  updateStatus: (id: number, config?: AxiosRequestConfig) => {
    return axios.put<boolean>(
      process.env.NEXT_PUBLIC_API_URL + `/ai-webtoon-story2/update-hidden/${id}`,
      config
    );
  },

  addChapter: (
    id: number,
    data: {
      title: string;
      chapter: number;
    },
    config?: AxiosRequestConfig
  ) => {
    return axios.post<boolean>(
      process.env.NEXT_PUBLIC_API_URL + `/ai-webtoon-story2/create-chapter/${id}`,
      data,
      config
    );
  },

  deleteChapter: (id: number, config?: AxiosRequestConfig) => {
    return axios.delete<boolean>(`${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-chapter2/${id}`, {
      ...config,
    });
  },

  addCharacter: (
    id: number,
    data: {
      character: string;
      gender: string;
    },
    config?: AxiosRequestConfig
  ) => {
    return axios.put<boolean>(
      process.env.NEXT_PUBLIC_API_URL + `/ai-webtoon-story2/add-character/${id}`,
      data,
      config
    );
  },

  changeChapterName: (
    id: number,
    data: {
      title: string;
    },
    config?: AxiosRequestConfig
  ) => {
    return axios.put<boolean>(
      process.env.NEXT_PUBLIC_API_URL + `/ai-webtoon-chapter2/${id}`,
      data,
      config
    );
  },

  chooseCharacter2: (
    id: number,
    data: {
      data: CharactersGeneral[];
    },
    config?: AxiosRequestConfig
  ) => {
    return axios.put<boolean>(
      process.env.NEXT_PUBLIC_API_URL + `/ai-webtoon-story2/choose-character/${id}`,
      data,
      config
    );
  },

  uploadFileChapter: (
    id: number,
    data: {
      file: string;
      chapter: number;
      from: UploadFileFrom;
    },
    config?: AxiosRequestConfig
  ) => {
    return axios.post<boolean>(
      process.env.NEXT_PUBLIC_API_URL + `/ai-webtoon-story2/upload-chapter/${id}`,
      data,
      config
    );
  },

  removeCharacter: (id: number, body: { characterUuid: string }, config?: AxiosRequestConfig) => {
    return axios.put<boolean>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-story2/remove-character/${id}`,
      body,
      config
    );
  },

  updateEffects: (id: number, body: { effects: string[] }, config?: AxiosRequestConfig) => {
    return axios.put<boolean>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-story2/update-effects/${id}`,
      body,
      config
    );
  },

  updateFont: (id: number, data: { fontFamily: string; fontStyle: string; fontSize: number }) => {
    return axios.put<boolean>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-story2/update-font-config/${id}`,
      data
    );
  },

  getStoryUsedByCharacter: (id: number, config?: AxiosRequestConfig) => {
    return axios.get<IResStoryUsedByCharacter[]>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-story2/stories-used-by-character/${id}`,
      {
        ...config,
      }
    );
  },
};
