import { AxiosRequestConfig } from "axios";
import { IComicsDisplay } from "../shared/types/comics";
import {
  IComicsDisplayResponse,
  IReqPutDisplay,
  IReqPutGenre,
  IResGetDisplayWithGenres,
  IResGetDisplayWithPopular,
  UpdateGenreContentParams,
} from "./WebtoonComicsService.types";
import axiosInstance from "../features/configuration/AxiosSetup";
import { DISPLAY_TYPE } from "../utils/enum";

export const WebtoonComicsService = {
  getDisplayMainBanner: (config?: AxiosRequestConfig, adult?: boolean) => {
    return axiosInstance.get<IComicsDisplayResponse>(
      process.env.NEXT_PUBLIC_API_URL + "/display-management/get-display",
      {
        ...config,
        params: {
          type: adult ? DISPLAY_TYPE.MAIN_BANNER_ADULT : DISPLAY_TYPE.MAIN_BANNER_NONE_ADULT,
          ...config?.params,
        },
      }
    );
  },
  getDisplayMenuBanner: (config?: AxiosRequestConfig) => {
    return axiosInstance.get<IComicsDisplay[]>(
      process.env.NEXT_PUBLIC_API_URL + "/display-management/get-display",
      {
        ...config,
      }
    );
  },
  getDisplayWithGenres: (config?: AxiosRequestConfig) => {
    return axiosInstance.get<IResGetDisplayWithGenres>(
      process.env.NEXT_PUBLIC_API_URL + "/display-management/get-display",
      {
        ...config,
        params: {
          type: DISPLAY_TYPE.GENRE_DISPLAY,
          ...config?.params,
        },
      }
    );
  },
  getDisplayPopular: (config?: AxiosRequestConfig) => {
    return axiosInstance.get<IResGetDisplayWithPopular>(
      process.env.NEXT_PUBLIC_API_URL + "/display-management/get-display",
      {
        ...config,
        params: {
          type: DISPLAY_TYPE.POPULAR_DISPLAY,
          ...config?.params,
        },
      }
    );
  },
  getDisplayToomicsPartner: (config?: AxiosRequestConfig) => {
    return axiosInstance.get<IComicsDisplay[]>(
      process.env.NEXT_PUBLIC_API_URL + "/webtoon-comics/display-toomics-partner",
      {
        ...config,
      }
    );
  },
  putDisplay: (data: IReqPutDisplay, config?: AxiosRequestConfig) => {
    return axiosInstance.post<boolean>(
      process.env.NEXT_PUBLIC_API_URL + "/display-management/create-display",
      data,
      config
    );
  },
  putGenre: (data: IReqPutGenre, config?: AxiosRequestConfig) => {
    return axiosInstance.post<boolean>(
      process.env.NEXT_PUBLIC_API_URL + "/content-management/create-genre",
      data,
      config
    );
  },
  deleteGenreSection: (id: number, config?: AxiosRequestConfig) => {
    return axiosInstance.delete<boolean>(
      process.env.NEXT_PUBLIC_API_URL + "/content-management/delete-genre",
      {
        data: { id },
        ...config,
      }
    );
  },
  updateGenreContents: (params: UpdateGenreContentParams, config?: AxiosRequestConfig) => {
    return axiosInstance.post<boolean>(
      process.env.NEXT_PUBLIC_API_URL + "/content-management/add-content-to-genre-v2",
      params,
      config
    );
  },
};
