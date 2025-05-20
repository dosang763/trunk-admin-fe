import axios from "axios";
import { TRequest, requestCreator } from "../../../classes/API";
import { attachAbortController } from "../../../classes/AbortSignal";
import {
  GenreCreateRequest,
  GenresCreateResponse,
  GenresDeleteResponse,
  GenresOrderRequest,
  GenresUpdateResponse,
  TGenreResponse,
} from "./genreType";

const _getGenres: TRequest<TGenreResponse, unknown> = requestCreator<TGenreResponse, unknown>(
  () => {
    return new Promise<TGenreResponse>((resolve) => {
      resolve(axios.get(`${process.env.NEXT_PUBLIC_API_URL}/webtoon-genres`));
    });
  },
);

const _createGenre: TRequest<GenresCreateResponse, GenreCreateRequest> = requestCreator<
  GenresCreateResponse,
  GenreCreateRequest
>((params) => {
  const { title } = params;
  return new Promise((resolve) => {
    resolve(axios.post(`${process.env.NEXT_PUBLIC_API_URL}/webtoon-genres`, { title }));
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

const _deleteGenre: TRequest<GenresDeleteResponse, number> = requestCreator<
  GenresDeleteResponse,
  number
>((id) => {
  return new Promise((resolve) => {
    resolve(axios.delete(`${process.env.NEXT_PUBLIC_API_URL}/webtoon-genres/${id}`));
  });
});

const getGenres = attachAbortController<TGenreResponse, unknown>(_getGenres);
const createGenre = attachAbortController<GenresCreateResponse, GenreCreateRequest>(_createGenre);
const updateGenres = attachAbortController<GenresUpdateResponse, GenresOrderRequest>(_updateGenres);
const deleteGenres = attachAbortController<GenresDeleteResponse, number>(_deleteGenre);

const genreApi = {
  getGenres,
  createGenre,
  updateGenres,
  deleteGenres,
};

export default genreApi;
