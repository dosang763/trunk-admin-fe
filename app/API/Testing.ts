import { AxiosRequestConfig } from "axios";
import axiosInstance from "../features/configuration/AxiosSetup";
import { Character, IResCharacterList } from "./CharacterService.type";
import {
  EAiWebtoonCharacterType,
  IReqSaveTesting,
  IReqTesting,
  IResSamplePrompt,
  IResTested,
} from "./Testing.type";

export const TestingService = {
  saveTesting: (data: IReqSaveTesting, config?: AxiosRequestConfig) => {
    return axiosInstance.post<boolean>(
      process.env.NEXT_PUBLIC_API_URL + "/ai-webtoon-character/save-testing",
      data,
      config
    );
  },
  genTesting: (data: IReqTesting, config?: AxiosRequestConfig) => {
    return axiosInstance.post<{ uuid: string }>(
      process.env.NEXT_PUBLIC_API_URL + "/ai-webtoon-character/testing",
      data,
      config
    );
  },
  receiveTesting: (data: { uuid: string }, config?: AxiosRequestConfig) => {
    return axiosInstance.get<string[] | null>(
      process.env.NEXT_PUBLIC_API_URL + `/ai-webtoon-character/images-testing-by-uuid/${data.uuid}`,
      {
        ...config,
      }
    );
  },
  characterTested: (
    data: {
      page: number;
      limit: number;
      type: EAiWebtoonCharacterType;
    },
    config?: AxiosRequestConfig
  ) => {
    return axiosInstance.get<{ data: IResTested[] }>(
      process.env.NEXT_PUBLIC_API_URL + "/ai-webtoon-character/character-tested",
      {
        params: data,
        ...config,
      }
    );
  },

  getSamplePromptsByCharacter: (id: number, countResult: number, config?: AxiosRequestConfig) => {
    return axiosInstance.get<IResSamplePrompt[]>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-character/get-sample-prompts-by-character/${id}?countResult=${countResult}`,
      {
        ...config,
      }
    );
  },

  allCharacterTrained: (config?: AxiosRequestConfig) => {
    return axiosInstance.get<Character[]>(
      process.env.NEXT_PUBLIC_API_URL + "/ai-webtoon-character/all-have-been-trained",
      {
        ...config,
      }
    );
  },

  allCharacterTrainedByType: (type: EAiWebtoonCharacterType, config?: AxiosRequestConfig) => {
    return axiosInstance.get<IResCharacterList>(
      process.env.NEXT_PUBLIC_API_URL +
        `/ai-webtoon-character/all-have-been-trained-by-type?type=${type}`,
      {
        ...config,
      }
    );
  },
};
