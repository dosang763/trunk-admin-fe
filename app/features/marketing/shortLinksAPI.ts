import { attachAbortController } from "../../classes/AbortSignal";
import { requestCreator, TRequest } from "../../classes/API";
import axiosInstance from "../configuration/AxiosSetup";
import { IResponseData } from "@/app/shared/types/type";

export type TShortLinkItem = {
  data: any;
  id: number;
  shortUrl: string;
  destinationUrl: string;
  createdAt: string;
};

export type TShortLinksListRequest = {
  page?: number;
  limit?: number;
  search?: string;
};

export type TShortLinksList = {
  data: TShortLinkItem[];
  total: number;
  totalPages: number;
  page: number;
  limit: number;
};

export type TShortLinksListReturn = IResponseData<TShortLinksList>;

export type TCreateShortLinkRequest = {
  destinationUrl: string;
};

export type TCreateShortLinkReturn = {
  data: TShortLinkItem;
};

const _getShortLinks: TRequest<TShortLinksListReturn, TShortLinksListRequest> = requestCreator<
  TShortLinksListReturn,
  TShortLinksListRequest
>((params) => {
  return new Promise((resolve) => {
    resolve(
      axiosInstance.get(`${process.env.NEXT_PUBLIC_API_URL}/admin/short-links`, {
        params,
      })
    );
  });
});

const _createShortLink: TRequest<TCreateShortLinkReturn, TCreateShortLinkRequest> = requestCreator<
  TCreateShortLinkReturn,
  TCreateShortLinkRequest
>(({ destinationUrl }) => {
  return new Promise((resolve) => {
    resolve(
      axiosInstance.post(`${process.env.NEXT_PUBLIC_API_URL}/admin/short-links`, {
        destinationUrl,
      })
    );
  });
});

const _deleteShortLink: TRequest<{}, { id: number }> = requestCreator<{}, { id: number }>(
  ({ id }) => {
    return new Promise((resolve) => {
      resolve(axiosInstance.delete(`${process.env.NEXT_PUBLIC_API_URL}/admin/short-links/${id}`));
    });
  }
);

const getShortLinks = attachAbortController<TShortLinksListReturn, TShortLinksListRequest>(
  _getShortLinks
);
const createShortLink = attachAbortController<TCreateShortLinkReturn, TCreateShortLinkRequest>(
  _createShortLink
);
const deleteShortLink = attachAbortController<{}, { id: number }>(_deleteShortLink);

const shortLinksAPI = {
  getShortLinks,
  createShortLink,
  deleteShortLink,
};

export default shortLinksAPI;
