import { IResponseData } from "@/app/shared/types/type";

export interface GenreInfo {
  createdAt: string;
  deletedAt: null;
  id: number;
  name: string;
  updatedAt: string;
}

export type TGenreResponse = IResponseData<GenreInfo[]>;

export type GenreCreateRequest = {
  name: string;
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
