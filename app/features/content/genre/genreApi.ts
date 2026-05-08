import { TRequest, requestCreator } from "../../../classes/API";
import { attachAbortController } from "../../../classes/AbortSignal";
import axiosInstance from "../../configuration/AxiosSetup";
import {
  GenreContentRequest,
  GenreCreateRequest,
  GenresCreateResponse,
  GenresDeleteResponse,
  GenresOrderRequest,
  GenresUpdateResponse,
  GenreUpdateRequest,
  GenreUpdateResponse,
  GetGenresRequest,
  TGenreContentResponse,
  TGenreResponse,
} from "./genreType";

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
    resolve(axiosInstance.put(`${process.env.NEXT_PUBLIC_API_URL}/webtoon-genres`, { ids }));
  });
});

const _deleteGenre: TRequest<GenresDeleteResponse, number> = requestCreator<
  GenresDeleteResponse,
  number
>((id) => {
  return new Promise((resolve) => {
    resolve(
      axiosInstance.delete(`${process.env.NEXT_PUBLIC_API_URL}/content-management/delete-genre`, {
        data: { id },
      })
    );
  });
});

const _updateGenre: TRequest<GenreUpdateResponse, GenreUpdateRequest> = requestCreator<
  GenreUpdateResponse,
  GenreUpdateRequest
>((params) => {
  const { id, ...data } = params;
  return new Promise((resolve) => {
    resolve(
      axiosInstance.put(
        `${process.env.NEXT_PUBLIC_API_URL}/content-management/update-genre/${id}`,
        data
      )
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
const updateGenre = attachAbortController<GenreUpdateResponse, GenreUpdateRequest>(_updateGenre);
const deleteGenres = attachAbortController<GenresDeleteResponse, number>(_deleteGenre);
const getGenreContent = attachAbortController<TGenreContentResponse, GenreContentRequest>(
  _getGenreContent
);

const genreApi = {
  getGenres,
  createGenre,
  updateGenres,
  updateGenre,
  deleteGenres,
  getGenreContent,
};

export default genreApi;
