import axios from "axios";
import { TRequest, requestCreator } from "../../../classes/API";
import { attachAbortController } from "../../../classes/AbortSignal";
import {
  GenreContentRequest,
  GenreCreateRequest,
  GenresCreateResponse,
  GenresDeleteResponse,
  GenresOrderRequest,
  GenresUpdateResponse,
  TGenreContentResponse,
  GetGenresRequest,
  TGenreResponse,
} from "./genreType";
import axiosInstance from "../../configuration/AxiosSetup";

const _getGenres: TRequest<TGenreResponse, GetGenresRequest> = requestCreator<
  TGenreResponse,
  GetGenresRequest
>((params) => {
  return new Promise<TGenreResponse>((resolve) => {
    resolve(
      axiosInstance.get(`${process.env.NEXT_PUBLIC_API_URL}/content-management/genres`, { params })
    );
  });
});

const _createGenre: TRequest<GenresCreateResponse, GenreCreateRequest> = requestCreator<
  GenresCreateResponse,
  GenreCreateRequest
>((params) => {
  return new Promise((resolve) => {
    resolve(
      axiosInstance.post(
        `${process.env.NEXT_PUBLIC_API_URL}/content-management/create-genre`,
        params
      )
    );
  });
});

const _updateGenres: TRequest<GenresUpdateResponse, GenresOrderRequest> = requestCreator<
  GenresUpdateResponse,
  GenresOrderRequest
>((params) => {
  const { ids } = params;
  return new Promise((resolve) => {
    resolve(axios.put(`${process.env.NEXT_PUBLIC_API_URL}/webtoon-genres`, { ids }));
  });
});

const _deleteGenre: TRequest<GenresDeleteResponse, string> = requestCreator<
  GenresDeleteResponse,
  string
>((id) => {
  return new Promise((resolve) => {
    resolve(
      axiosInstance.delete(`${process.env.NEXT_PUBLIC_API_URL}/content-management/delete-genre`, {
        data: { id },
      })
    );
  });
});

const _getGenreContent: TRequest<TGenreContentResponse, GenreContentRequest> = requestCreator<
  TGenreContentResponse,
  GenreContentRequest
>((params) => {
  return new Promise<TGenreContentResponse>((resolve) => {
    resolve(
      axiosInstance.get(`${process.env.NEXT_PUBLIC_API_URL}/content-management/genre-content`, {
        params,
      })
    );
  });
});

const getGenres = attachAbortController<TGenreResponse, GetGenresRequest>(_getGenres);
const createGenre = attachAbortController<GenresCreateResponse, GenreCreateRequest>(_createGenre);
const updateGenres = attachAbortController<GenresUpdateResponse, GenresOrderRequest>(_updateGenres);
const deleteGenres = attachAbortController<GenresDeleteResponse, string>(_deleteGenre);
const getGenreContent = attachAbortController<TGenreContentResponse, GenreContentRequest>(
  _getGenreContent
);

const genreApi = {
  getGenres,
  createGenre,
  updateGenres,
  deleteGenres,
  getGenreContent,
};

export default genreApi;
