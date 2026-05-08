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
import axiosInstance from "../../configuration/AxiosSetup";

const _getAuthors: TRequest<TAuthorResponse, AuthorParams> = requestCreator<
  TAuthorResponse,
  AuthorParams
>((params) => {
  return new Promise<TAuthorResponse>((resolve) => {
    resolve(
      axiosInstance.get(`${process.env.NEXT_PUBLIC_API_URL}/content-management/authors-filter`, {
        params,
      })
    );
  });
});

const _getAllAuthors: TRequest<TAuthorAllResponse, unknown> = requestCreator<
  TAuthorAllResponse,
  unknown
>((params) => {
  return new Promise<TAuthorAllResponse>((resolve) => {
    resolve(
      axiosInstance.get(`${process.env.NEXT_PUBLIC_API_URL}/content-management/authors`, {
        params,
      })
    );
  });
});

const _getAuthorEditLogs: TRequest<TAuthorEditLogsResponse, number> = requestCreator<
  TAuthorEditLogsResponse,
  number
>((authorId) => {
  return new Promise<TAuthorEditLogsResponse>((resolve) => {
    resolve(
      axiosInstance.get(
        `${process.env.NEXT_PUBLIC_API_URL}/webtoon-authors/author-edit-logs/${authorId}`
      )
    );
  });
});

const _getAuthorDetail: TRequest<AuthorDetailResponse, number> = requestCreator<
  AuthorDetailResponse,
  number
>((authorId) => {
  return new Promise<AuthorDetailResponse>((resolve) => {
    resolve(
      axiosInstance.get(`${process.env.NEXT_PUBLIC_API_URL}/content-management/author/${authorId}`)
    );
  });
});

const _createAuthor: TRequest<AuthorRegistrationResponse, AuthorRegistrationRequest> =
  requestCreator<AuthorRegistrationResponse, AuthorRegistrationRequest>((params) => {
    return new Promise((resolve) => {
      resolve(
        axiosInstance.post(
          `${process.env.NEXT_PUBLIC_API_URL}/content-management/create-author`,
          params
        )
      );
    });
  });

const _updateAuthor: TRequest<AuthorRegistrationResponse, AuthorUpdateRequest> = requestCreator<
  AuthorRegistrationResponse,
  AuthorUpdateRequest
>((params) => {
  const { id, ...rest } = params;
  return new Promise((resolve) => {
    resolve(
      axiosInstance.put(
        `${process.env.NEXT_PUBLIC_API_URL}/content-management/update-author/${id}`,
        rest
      )
    );
  });
});

const _checkAuthorNameDidExist: TRequest<AuthorNameCheckResponse, string> = requestCreator<
  AuthorNameCheckResponse,
  string
>((name) => {
  return new Promise<AuthorNameCheckResponse>((resolve) => {
    resolve(
      axiosInstance.post(
        `${process.env.NEXT_PUBLIC_API_URL}/content-management/check-author-exist`,
        { name }
      )
    );
  });
});

const getAuthors = attachAbortController<TAuthorResponse, AuthorParams>(_getAuthors);
const getAllAuthors = attachAbortController<TAuthorAllResponse>(_getAllAuthors);

const getAuthorEditLogs = attachAbortController<TAuthorEditLogsResponse, number>(
  _getAuthorEditLogs
);

const getAuthorDetail = attachAbortController<AuthorDetailResponse, number>(_getAuthorDetail);
const createAuthor = attachAbortController<AuthorRegistrationResponse, AuthorRegistrationRequest>(
  _createAuthor
);
const updateAuthor = attachAbortController<AuthorRegistrationResponse, AuthorUpdateRequest>(
  _updateAuthor
);
const checkAuthorNameDidExist = attachAbortController<AuthorNameCheckResponse, string>(
  _checkAuthorNameDidExist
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
