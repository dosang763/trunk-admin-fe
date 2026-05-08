import axiosInstance from "@/app/features/configuration/AxiosSetup";
import { GenreInfo, IResponse } from "@/app/features/content/genre/genreType";
import { AxiosRequestConfig } from "axios";
import {
  DataDetailLettering,
  IResDataDetailLettering,
  IResLettering,
  LetteringQueryParams,
  TFormValuesEditLettering,
  TFormValuesUpload,
} from "./LetteringService.type";

export const LetteringService = {
  getListLettering: (params: LetteringQueryParams, config?: AxiosRequestConfig) => {
    return axiosInstance.get<IResLettering>(`${process.env.NEXT_PUBLIC_API_URL}/ai-lettering`, {
      params,
      ...config,
    });
  },

  deleteLetterings: (ids: number[], config?: AxiosRequestConfig) => {
    return axiosInstance.delete<boolean>(`${process.env.NEXT_PUBLIC_API_URL}/ai-lettering`, {
      data: {
        ids: ids,
      },
      ...config,
    });
  },

  getLetteringLanguage: (config?: AxiosRequestConfig) => {
    return axiosInstance.get<IResponse<GenreInfo[]>>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-lettering-language`,
      {
        ...config,
      }
    );
  },

  addLetteringLanguage: (
    body: {
      title: string;
    },
    config?: AxiosRequestConfig
  ) => {
    return axiosInstance.post<boolean>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-lettering-language`,
      body,
      {
        ...config,
      }
    );
  },
  deleteLetteringLanguage: (id: number, config?: AxiosRequestConfig) => {
    return axiosInstance.delete<boolean>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-lettering-language/${id}`,
      config
    );
  },

  updateLetteringLanguage: (body: { ids: number[] }, config?: AxiosRequestConfig) => {
    return axiosInstance.put<boolean>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-lettering-language`,
      body,
      {
        ...config,
      }
    );
  },

  getLetteringType: (config?: AxiosRequestConfig) => {
    return axiosInstance.get<IResponse<GenreInfo[]>>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-lettering-type`,
      {
        ...config,
      }
    );
  },

  addLetteringType: (
    body: {
      title: string;
    },
    config?: AxiosRequestConfig
  ) => {
    return axiosInstance.post<boolean>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-lettering-type`,
      body,
      {
        ...config,
      }
    );
  },

  deleteLetteringType: (id: number, config?: AxiosRequestConfig) => {
    return axiosInstance.delete<boolean>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-lettering-type/${id}`,
      config
    );
  },
  updateLetteringType: (body: { ids: number[] }, config?: AxiosRequestConfig) => {
    return axiosInstance.put<boolean>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-lettering-type`,
      body,
      {
        ...config,
      }
    );
  },

  getDetailUploadLettering: (config?: AxiosRequestConfig) => {
    return axiosInstance.get<boolean>(`${process.env.NEXT_PUBLIC_API_URL}/ai-lettering`, {
      ...config,
    });
  },
  postUploadLettering: (body: TFormValuesUpload, config?: AxiosRequestConfig) => {
    return axiosInstance.post<boolean>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-lettering/multiple`,
      body,
      {
        ...config,
      }
    );
  },
  getDetailLettering: (id: number, config?: AxiosRequestConfig) => {
    return axiosInstance.get<IResDataDetailLettering<DataDetailLettering>>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-lettering/${id}`,
      {
        ...config,
      }
    );
  },
  updateDetailLettering: (id: number, config?: AxiosRequestConfig) => {
    return axiosInstance.get<IResDataDetailLettering<DataDetailLettering>>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-lettering/${id}`,
      {
        ...config,
      }
    );
  },
  putUpdateDetailLettering: (
    id: number,
    body: TFormValuesEditLettering,
    config?: AxiosRequestConfig
  ) => {
    return axiosInstance.put<boolean>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-lettering/${id}`,
      body,
      {
        ...config,
      }
    );
  },
};
