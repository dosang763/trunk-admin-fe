import { TRequest, requestCreator } from "../../../classes/API";
import {
  ComicDetailResponse,
  ComicEditRequest,
  ComicParams,
  ComicUploadRequest,
  ComicUploadResponse,
  EpisodeDetailResponse,
  EpisodeParams,
  TComicResponse,
  TEpisodeEditRequest,
  TEpisodeRequest,
  TEpisodeResponse,
  TNextEpisode,
} from "./comicType";
import { attachAbortController } from "../../../classes/AbortSignal";
import axiosInstance from "../../configuration/AxiosSetup";

const _getComics: TRequest<TComicResponse, ComicParams> = requestCreator<
  TComicResponse,
  ComicParams
>((params) => {
  return new Promise<TComicResponse>((resolve) => {
    resolve(
      axiosInstance.get(`${process.env.NEXT_PUBLIC_API_URL}/content-management/contents`, {
        params,
      })
    );
  });
});

const _getComicDetail: TRequest<ComicDetailResponse, number> = requestCreator<
  ComicDetailResponse,
  number
>((comicId) => {
  return new Promise<ComicDetailResponse>((resolve) => {
    resolve(
      axiosInstance.get(`${process.env.NEXT_PUBLIC_API_URL}/content-management/content/${comicId}`)
    );
  });
});

const _createComic: TRequest<ComicUploadResponse, ComicUploadRequest> = requestCreator<
  ComicUploadResponse,
  ComicUploadRequest
>((params) => {
  return new Promise((resolve) => {
    resolve(
      axiosInstance.post(`${process.env.NEXT_PUBLIC_API_URL}/content-management/create-content`, {
        ...params,
      })
    );
  });
});

const _updateComic: TRequest<ComicUploadResponse, ComicEditRequest> = requestCreator<
  ComicUploadResponse,
  ComicEditRequest
>((params) => {
  const { id, body } = params;
  return new Promise((resolve) => {
    resolve(
      axiosInstance.put(
        `${process.env.NEXT_PUBLIC_API_URL}/content-management/update-content/${id}`,
        body
      )
    );
  });
});

const _changeStatusComic: TRequest<ComicUploadResponse, number> = requestCreator<
  ComicUploadResponse,
  number
>((comicId) => {
  return new Promise((resolve) => {
    resolve(
      axiosInstance.put(
        `${process.env.NEXT_PUBLIC_API_URL}/webtoon-comics/change-status/${comicId}`
      )
    );
  });
});

const _getEpisodes: TRequest<TEpisodeResponse, EpisodeParams> = requestCreator<
  TEpisodeResponse,
  EpisodeParams
>((params) => {
  const { webtoonComicsId, page, take } = params;
  return new Promise<TEpisodeResponse>((resolve) => {
    resolve(
      axiosInstance.get(`${process.env.NEXT_PUBLIC_API_URL}/webtoon-episodes/${webtoonComicsId}`, {
        params: {
          page,
          take,
        },
      })
    );
  });
});

const _getEpisodeDetail: TRequest<EpisodeDetailResponse, number> = requestCreator<
  EpisodeDetailResponse,
  number
>((episodeId) => {
  return new Promise<EpisodeDetailResponse>((resolve) => {
    resolve(
      axiosInstance.get(`${process.env.NEXT_PUBLIC_API_URL}/webtoon-episodes/detail/${episodeId}`)
    );
  });
});

const _createEpisode: TRequest<ComicUploadResponse, TEpisodeRequest> = requestCreator<
  ComicUploadResponse,
  TEpisodeRequest
>((params) => {
  const { webtoonComicsId, body } = params;
  return new Promise((resolve) => {
    resolve(
      axiosInstance.post(`${process.env.NEXT_PUBLIC_API_URL}/webtoon-episodes/${webtoonComicsId}`, {
        ...body,
      })
    );
  });
});

const _updateEpisode: TRequest<ComicUploadResponse, TEpisodeEditRequest> = requestCreator<
  ComicUploadResponse,
  TEpisodeEditRequest
>((params) => {
  const { id, body } = params;
  return new Promise((resolve) => {
    resolve(axiosInstance.put(`${process.env.NEXT_PUBLIC_API_URL}/webtoon-episodes/${id}`, body));
  });
});

const _changeStatusEpisode: TRequest<ComicUploadResponse, number> = requestCreator<
  ComicUploadResponse,
  number
>((episodeId) => {
  return new Promise((resolve) => {
    resolve(
      axiosInstance.put(
        `${process.env.NEXT_PUBLIC_API_URL}/webtoon-episodes/change-status/${episodeId}`
      )
    );
  });
});

const _getNextEpisode: TRequest<TNextEpisode, number> = requestCreator<TNextEpisode, number>(
  (comicId) => {
    return new Promise<TNextEpisode>((resolve) => {
      resolve(
        axiosInstance.get(
          `${process.env.NEXT_PUBLIC_API_URL}/webtoon-episodes/suggest-next-episodes-number/${comicId}`
        )
      );
    });
  }
);

const getComics = attachAbortController<TComicResponse, ComicParams>(_getComics);
const getComicDetail = attachAbortController<ComicDetailResponse, number>(_getComicDetail);
const createComic = attachAbortController<ComicUploadResponse, ComicUploadRequest>(_createComic);
const updateComic = attachAbortController<ComicUploadResponse, ComicEditRequest>(_updateComic);
const changeStatusComic = attachAbortController<ComicUploadResponse, number>(_changeStatusComic);
const getEpisodes = attachAbortController<TEpisodeResponse, EpisodeParams>(_getEpisodes);
const getEpisodeDetail = attachAbortController<EpisodeDetailResponse, number>(_getEpisodeDetail);
const createEpisode = attachAbortController<ComicUploadResponse, TEpisodeRequest>(_createEpisode);
const updateEpisode = attachAbortController<ComicUploadResponse, TEpisodeEditRequest>(
  _updateEpisode
);
const changeStatusEpisode = attachAbortController<ComicUploadResponse, number>(
  _changeStatusEpisode
);
const getNextEpisode = attachAbortController<TNextEpisode, number>(_getNextEpisode);

const comicApi = {
  getComics,
  getComicDetail,
  createComic,
  updateComic,
  changeStatusComic,
  getEpisodes,
  getEpisodeDetail,
  createEpisode,
  updateEpisode,
  changeStatusEpisode,
  getNextEpisode,
};

export default comicApi;
