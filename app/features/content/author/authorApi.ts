import axios from "axios";
import { TRequest, requestCreator } from "../../../classes/API";
import { attachAbortController } from "../../../classes/AbortSignal";
import {
  AuthorDetailResponse,
  AuthorNameCheckResponse,
  AuthorParams,
  AuthorRegistrationRequest,
  AuthorRegistrationResponse,
  AuthorUpdateRequest,
  TAuthorAllResponse,
  TAuthorEditLogsResponse,
  TAuthorResponse,
} from "./authorType";

const _getAuthors: TRequest<TAuthorResponse, AuthorParams> = requestCreator<
  TAuthorResponse,
  AuthorParams
>((params) => {
  return new Promise<TAuthorResponse>((resolve) => {
    resolve(
      axios.get(`${process.env.NEXT_PUBLIC_API_URL}/webtoon-authors`, {
        params,
      }),
    );
  });
});

const _getAllAuthors: TRequest<TAuthorAllResponse, unknown> = requestCreator<
  TAuthorAllResponse,
  unknown
>((params) => {
  return new Promise<TAuthorAllResponse>((resolve) => {
    resolve(
      axios.get(`${process.env.NEXT_PUBLIC_API_URL}/webtoon-authors/list-all-authors`, {
        params,
      }),
    );
  });
});

const _getAuthorEditLogs: TRequest<TAuthorEditLogsResponse, number> = requestCreator<
  TAuthorEditLogsResponse,
  number
>((authorId) => {
  return new Promise<TAuthorEditLogsResponse>((resolve) => {
    resolve(
      axios.get(`${process.env.NEXT_PUBLIC_API_URL}/webtoon-authors/author-edit-logs/${authorId}`),
    );
  });
});

const _getAuthorDetail: TRequest<AuthorDetailResponse, number> = requestCreator<
  AuthorDetailResponse,
  number
>((authorId) => {
  return new Promise<AuthorDetailResponse>((resolve) => {
    resolve(axios.get(`${process.env.NEXT_PUBLIC_API_URL}/webtoon-authors/${authorId}`));
  });
});

const _createAuthor: TRequest<AuthorRegistrationResponse, AuthorRegistrationRequest> =
  requestCreator<AuthorRegistrationResponse, AuthorRegistrationRequest>((params) => {
    return new Promise((resolve) => {
      resolve(axios.post(`${process.env.NEXT_PUBLIC_API_URL}/webtoon-authors`, { ...params }));
    });
  });

const _updateAuthor: TRequest<AuthorRegistrationResponse, AuthorUpdateRequest> = requestCreator<
  AuthorRegistrationResponse,
  AuthorUpdateRequest
>((params) => {
  const { name, userId, address, memo } = params;
  return new Promise((resolve) => {
    resolve(
      axios.put(`${process.env.NEXT_PUBLIC_API_URL}/webtoon-authors/${params.id}`, {
        name,
        userId,
        address,
        memo,
      }),
    );
  });
});

const _checkAuthorNameDidExist: TRequest<AuthorNameCheckResponse, string> = requestCreator<
  AuthorNameCheckResponse,
  string
>((name) => {
  return new Promise<AuthorNameCheckResponse>((resolve) => {
    resolve(axios.get(`${process.env.NEXT_PUBLIC_API_URL}/webtoon-authors/search-by-name/${name}`));
  });
});

const getAuthors = attachAbortController<TAuthorResponse, AuthorParams>(_getAuthors);
const getAllAuthors = attachAbortController<TAuthorAllResponse>(_getAllAuthors);

const getAuthorEditLogs = attachAbortController<TAuthorEditLogsResponse, number>(
  _getAuthorEditLogs,
);

const getAuthorDetail = attachAbortController<AuthorDetailResponse, number>(_getAuthorDetail);
const createAuthor = attachAbortController<AuthorRegistrationResponse, AuthorRegistrationRequest>(
  _createAuthor,
);
const updateAuthor = attachAbortController<AuthorRegistrationResponse, AuthorUpdateRequest>(
  _updateAuthor,
);
const checkAuthorNameDidExist = attachAbortController<AuthorNameCheckResponse, string>(
  _checkAuthorNameDidExist,
);

const authorApi = {
  getAuthors,
  getAllAuthors,
  getAuthorEditLogs,
  getAuthorDetail,
  createAuthor,
  updateAuthor,
  checkAuthorNameDidExist,
};

export default authorApi;
