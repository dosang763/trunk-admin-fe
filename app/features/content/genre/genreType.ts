import { IMeta } from "@/app/shared/types/type";

export interface IResponse<T> extends IMeta {
  data: T;
}

import { IResponseData } from "@/app/shared/types/type";

export interface IResponse<T> extends IMeta {
  data: T;
}

export interface GenreInfo {
  id: number;
  title: string;
  priority: number;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  isDefault?: boolean;
  name: string;
  lightColor?: string | null;
  darkColor?: string | null;
}

export interface ContentSaction {
  id: number;
  title: string;
  description: string;
  imagePc: string;
  imageMobile: string;
  author: string;
  isAdult: boolean;
  viewCount: number;
  likeCount: number;
  contentGenreOrder: number;
}

export type DataSactionItem = {
  id: number;
  name: string;
  adultName: string;
  type: "display" | string; // if you only have "display" you can narrow the union
  order: number;
  contentCount: number;
  contents: ContentSaction[];
};

export type TGenreResponse = IResponseData<GenreInfo[]>;
export type TGenreContentResponse = IResponseData<DataSactionItem[]>;

export type GetGenresRequest = {
  type?: string;
};

export type GenreCreateRequest = {
  name: string;
  type?: string;
  order?: number;
  lightColor?: string;
  darkColor?: string;
};

export type GenresCreateResponse = {
  status: number;
  data: boolean;
};

export type GenresOrderRequest = {
  ids: number[];
};

export type GenresUpdateResponse = {
  status: number;
  data: boolean;
};

export type GenresDeleteResponse = {
  status: number;
  data: boolean;
};

export type GenreUpdateRequest = {
  id: number;
  name: string;
  type: string;
  order: number;
  lightColor: string;
  darkColor: string;
};

export type GenreUpdateResponse = {
  status: number;
  data: boolean;
};

export type GenreContentRequest = {
  limit?: number;
  type: string;
  genreIds?: number[];
  genreId?: number;
};
