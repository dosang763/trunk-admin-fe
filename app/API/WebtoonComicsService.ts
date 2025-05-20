import axios, { AxiosRequestConfig } from "axios";
import { IComicsDisplay } from "../shared/types/comics";
import {
  IReqPutDisplay,
  IReqPutDisplayWithGenres,
  IResGetDisplayWithGenres,
} from "./WebtoonComicsService.types";

export const WebtoonComicsService = {
  getDisplayMenuBanner: (config?: AxiosRequestConfig) => {
    return axios.get<IComicsDisplay[]>(
      process.env.NEXT_PUBLIC_API_URL + "/webtoon-comics/display-menu-banner",
      {
        ...config,
      },
    );
  },
  getDisplayWithGenres: (config?: AxiosRequestConfig) => {
    return axios.get<IResGetDisplayWithGenres[]>(
      process.env.NEXT_PUBLIC_API_URL + "/webtoon-comics/display-with-genres",
      {
        ...config,
      },
    );
  },
  getDisplayPopular: (config?: AxiosRequestConfig) => {
    return axios.get<IComicsDisplay[]>(
      process.env.NEXT_PUBLIC_API_URL + "/webtoon-comics/display-popular",
      {
        ...config,
      },
    );
  },
  getDisplayToomicsPartner: (config?: AxiosRequestConfig) => {
    return axios.get<IComicsDisplay[]>(
      process.env.NEXT_PUBLIC_API_URL + "/webtoon-comics/display-toomics-partner",
      {
        ...config,
      },
    );
  },
  putDisplay: (data: IReqPutDisplay, config?: AxiosRequestConfig) => {
    return axios.put<boolean>(
      process.env.NEXT_PUBLIC_API_URL + "/webtoon-comics/display",
      data,
      config,
    );
  },
  putDisplayWithGenres: (data: IReqPutDisplayWithGenres, config?: AxiosRequestConfig) => {
    return axios.put<boolean>(
      process.env.NEXT_PUBLIC_API_URL + "/webtoon-comics/display-with-genres",
      data,
      config,
    );
  },
};
