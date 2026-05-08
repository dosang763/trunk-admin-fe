import { GenreInfo } from "@/app/features/content/genre/genreType";
import { IMeta } from "@/app/shared/types/type";

export interface LetteringQueryParams {
  page: number;
  limit: number;
  name?: string;
  classification?: string;
  aiLetteringLanguageId?: number;
  aiLetteringTypeId?: number;
  startTime?: string;
  endTime?: string;
  aiWebtoonStoryId?: number;
}
export type IResponseLetteringLanguageList = {
  data: GenreInfo[];
  total: number;
  totalPage: number;
  page: number;
  size: number;
};
export type LetteringUploadDetailItem = {
  id: number;
  name: string;
  classification: string;
  extension: string;
  url: string;
  thumbnailUrl: string;
  aiLetteringLanguageId: number;
  aiLetteringTypeId: number;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  aiLetteringLanguage: number | null;
  aiLetteringType: number | null;
};
export type TFormValuesUpload = {
  aiLetteringTypeId: number | string;
  classification: string;
  aiLetteringLanguageId: number | string;
  data: {
    name: string;
    extension: string;
    url: string;
    thumbnailUrl: string;
  }[];
};
export interface AiLetteringLanguage {
  id: number;
  title: string;
  priority: number;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export interface AiLetteringType {
  id: number;
  title: string;
  priority: number;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export interface LetteringItem {
  id: number;
  name: string;
  classification: string;
  extension: string;
  url: string;
  thumbnailUrl: string;
  aiLetteringLanguageId: number;
  aiLetteringTypeId: number;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  aiLetteringLanguage: AiLetteringLanguage;
  aiLetteringType: AiLetteringType;
}
export interface IResLettering {
  data: {
    data: LetteringItem[];
    page: number;
    size: number;
    totalPage: number;
    total: number;
  };
}

export interface IResDataDetailLettering<DataDetailLettering> extends IMeta {
  data: DataDetailLettering;
}

export interface DataDetailLettering {
  id: number;
  name: string;
  classification: string;
  extension: string;
  url: string;
  thumbnailUrl: string;
  aiLetteringLanguageId: number | string;
  aiLetteringTypeId: number | string;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  aiLetteringLanguage: AiLetteringLanguage;
  aiLetteringType: AiLetteringType;
}

export type TFormValuesEditLettering = {
  name: string;
  classification: string;
  extension: string;
  url: string;
  thumbnailUrl: string;
  aiLetteringLanguageId: number | string;
  aiLetteringTypeId: number | string;
};
