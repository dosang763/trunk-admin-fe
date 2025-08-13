import { IMeta } from "@/app/shared/types/type";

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
}

export type TGenreResponse = {
  data: GenreInfo[];
};

export type GenreCreateRequest = {
  title: string;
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
