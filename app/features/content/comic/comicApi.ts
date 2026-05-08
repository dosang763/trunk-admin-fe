import { TRequest, requestCreator } from "../../../classes/API";
import {
  ComicDetailResponse,
  ComicEditRequest,
  ComicParams,
  ComicUploadRequest,
  ComicUploadResponse,
  EpisodeDetailResponse,
  EpisodeParams,
  EpisodeRequest,
  TClassificationResponse,
  TComicResponse,
  TEpisodeEditRequest,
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
      }),
    );
  });
});

const _getComicDetail: TRequest<ComicDetailResponse, number> = requestCreator<
  ComicDetailResponse,
  number
>((comicId) => {
  return new Promise<ComicDetailResponse>((resolve) => {
    resolve(
      axiosInstance.get(`${process.env.NEXT_PUBLIC_API_URL}/content-management/content/${comicId}`),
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
      }),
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
        body,
      ),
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
        `${process.env.NEXT_PUBLIC_API_URL}/webtoon-comics/change-status/${comicId}`,
      ),
    );
  });
});

const _getEpisodes: TRequest<TEpisodeResponse, EpisodeParams> = requestCreator<
  TEpisodeResponse,
  EpisodeParams
>((params) => {
  const { id, page, limit } = params;
  return new Promise<TEpisodeResponse>((resolve) => {
    resolve(
      axiosInstance.get(
        `${process.env.NEXT_PUBLIC_API_URL}/content-management/episode-by-content-id`,
        {
          params: {
            contentId: id,
            page,
            limit,
          },
        },
      ),
    );
  });
});

const _getEpisodeDetail: TRequest<EpisodeDetailResponse, number> = requestCreator<
  EpisodeDetailResponse,
  number
>((id) => {
  return new Promise<EpisodeDetailResponse>((resolve) => {
    resolve(
      axiosInstance.get(`${process.env.NEXT_PUBLIC_API_URL}/content-management/episode/${id}`),
    );
  });
});

const _createEpisode: TRequest<ComicUploadResponse, EpisodeRequest> = requestCreator<
  ComicUploadResponse,
  EpisodeRequest
>((params) => {
  return new Promise((resolve) => {
    resolve(
      axiosInstance.post(
        `${process.env.NEXT_PUBLIC_API_URL}/content-management/create-episode`,
        params,
      ),
    );
  });
});

const _updateEpisode: TRequest<ComicUploadResponse, TEpisodeEditRequest> = requestCreator<
  ComicUploadResponse,
  TEpisodeEditRequest
>((params) => {
  const { id, body } = params;
  return new Promise((resolve) => {
    resolve(
      axiosInstance.put(
        `${process.env.NEXT_PUBLIC_API_URL}/content-management/update-episode/${id}`,
        body,
      ),
    );
  });
});

const _getNextEpisode: TRequest<TNextEpisode, number> = requestCreator<TNextEpisode, number>(
  (comicId) => {
    return new Promise<TNextEpisode>((resolve) => {
      resolve(
        axiosInstance.get(
          `${process.env.NEXT_PUBLIC_API_URL}/content-management/next-episode-number`,
          {
            params: {
              contentId: comicId,
            },
          },
        ),
      );
    });
  },
);

const _getClassificationList: TRequest<TClassificationResponse, unknown> = requestCreator<
  TClassificationResponse,
  unknown
>(() => {
  return new Promise((resolve) => {
    resolve(
      axiosInstance.get(`${process.env.NEXT_PUBLIC_API_URL}/admin/setting/content-classification`),
    );
  });
});

const _bulkUpdateAdultImageType: TRequest<ComicUploadResponse, { adultImageType: string }> =
  requestCreator<ComicUploadResponse, { adultImageType: string }>((params) => {
    return new Promise((resolve) => {
      resolve(
        axiosInstance.put(
          `${process.env.NEXT_PUBLIC_API_URL}/content-management/bulk-update-adult-image-type`,
          params,
        ),
      );
    });
  });

const getComics = attachAbortController<TComicResponse, ComicParams>(_getComics);
const getComicDetail = attachAbortController<ComicDetailResponse, number>(_getComicDetail);
const createComic = attachAbortController<ComicUploadResponse, ComicUploadRequest>(_createComic);
const updateComic = attachAbortController<ComicUploadResponse, ComicEditRequest>(_updateComic);
const changeStatusComic = attachAbortController<ComicUploadResponse, number>(_changeStatusComic);
const bulkUpdateAdultImageType = attachAbortController<
  ComicUploadResponse,
  { adultImageType: string }
>(_bulkUpdateAdultImageType);
const getEpisodes = attachAbortController<TEpisodeResponse, EpisodeParams>(_getEpisodes);
const getEpisodeDetail = attachAbortController<EpisodeDetailResponse, number>(_getEpisodeDetail);
const createEpisode = attachAbortController<ComicUploadResponse, EpisodeRequest>(_createEpisode);
const updateEpisode = attachAbortController<ComicUploadResponse, TEpisodeEditRequest>(
  _updateEpisode,
);

const getNextEpisode = attachAbortController<TNextEpisode, number>(_getNextEpisode);
const getClassificationList = attachAbortController<TClassificationResponse, unknown>(
  _getClassificationList,
);

const comicApi = {
  getComics,
  getComicDetail,
  createComic,
  updateComic,
  changeStatusComic,
  bulkUpdateAdultImageType,
  getEpisodes,
  getEpisodeDetail,
  createEpisode,
  updateEpisode,
  getNextEpisode,
  getClassificationList,
};

export default comicApi;
