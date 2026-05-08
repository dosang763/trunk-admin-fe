import { attachAbortController } from "../../classes/AbortSignal";
import { requestCreator, TRequest } from "../../classes/API";
import axiosInstance from "../configuration/AxiosSetup";

export type TEventData = {
  id?: number;
  name: string;
  type: string;
  status: string;
  startDate: string;
  endDate: string;
  paymentMethod: string;
  token: string;
  amount: string;
  limitType: string;
  limitAmount: string;
  partnerSite: string;
  contentsCode: string;
  missionEpisode: number;
  link: string;
  eventDetail: string;
  imageUrl: string;
  thumbnailUrl: string;
  createdAt: string;
  updatedAt: string;
};

export type TEventListResponse = {
  data: {
    page: number;
    size: number;
    total: number;
    totalPage: number;
    data: TEventData[];
  };
};

export type TEventListRequest = {
  page: number;
  limit: number;
  name?: string;
  type?: "content";
  status?: "upcoming" | "ongoing" | "ended";
  paymentMethod?: "automatic_join" | "automatic_end" | "manual";
};

export type TEventUserListRequest = {
  id?: number;
  page: number;
  limit: number;
  email?: string;
  fromTime?: string;
  toTime?: string;
};

export type TEventDetailListRequest = {
  id?: number;
  page: number;
  limit: number;
  email?: string;
  fromTime?: string;
  toTime?: string;
};

const _getEventList: TRequest<TEventListResponse, TEventListRequest> = requestCreator<
  TEventListResponse,
  TEventListRequest
>((options) => {
  const payload: any = { ...options };
  delete payload.total;
  delete payload.totalPage;
  return new Promise((resolve) => {
    resolve(
      axiosInstance.get(`${process.env.NEXT_PUBLIC_API_URL}/event`, {
        params: { ...payload },
      })
    );
  });
});

const _getEventById: TRequest<{}, { id: any }> = requestCreator<{}, { id: any }>(({ id }) => {
  return new Promise((resolve) => {
    resolve(axiosInstance.get(`${process.env.NEXT_PUBLIC_API_URL}/event/${id}`));
  });
});

const _createEvent: TRequest<{}, TEventData> = requestCreator<{}, TEventData>((options) => {
  return new Promise((resolve) => {
    resolve(axiosInstance.post(`${process.env.NEXT_PUBLIC_API_URL}/event`, options));
  });
});

const _updateEvent: TRequest<{}, TEventData> = requestCreator<{}, TEventData>((options) => {
  const optionWithoutId = { ...options };
  delete optionWithoutId.id;
  return new Promise((resolve) => {
    resolve(
      axiosInstance.put(`${process.env.NEXT_PUBLIC_API_URL}/event/${options.id}`, optionWithoutId)
    );
  });
});

const _deleteEvent: TRequest<{}, { id: any }> = requestCreator<{}, { id: any }>(({ id }) => {
  return new Promise((resolve) => {
    resolve(axiosInstance.delete(`${process.env.NEXT_PUBLIC_API_URL}/event/${id}`));
  });
});

const _getEventUserList: TRequest<{}, TEventUserListRequest> = requestCreator<
  {},
  TEventUserListRequest
>((options) => {
  const payload: any = { ...options };
  delete payload.id;
  delete payload.total;
  delete payload.totalPage;

  return new Promise((resolve) => {
    resolve(
      axiosInstance.get(`${process.env.NEXT_PUBLIC_API_URL}/event/user-list/${options.id}`, {
        params: { ...payload },
      })
    );
  });
});

const _getEventDetailList: TRequest<{}, TEventDetailListRequest> = requestCreator<
  {},
  TEventDetailListRequest
>((options) => {
  const payload: any = { ...options };
  delete payload.id;
  delete payload.total;
  delete payload.totalPage;

  return new Promise((resolve) => {
    resolve(
      axiosInstance.get(`${process.env.NEXT_PUBLIC_API_URL}/event/describe-list/${options.id}`, {
        params: { ...payload },
      })
    );
  });
});

const getEventList = attachAbortController<TEventListResponse, TEventListRequest>(_getEventList);
const getEventById = attachAbortController<{}, { id: any }>(_getEventById);
const createEvent = attachAbortController<{}, TEventData>(_createEvent);
const updateEvent = attachAbortController<{}, TEventData>(_updateEvent);
const deleteEvent = attachAbortController<{}, { id: any }>(_deleteEvent);
const getEventUserList = attachAbortController<{}, TEventUserListRequest>(_getEventUserList);
const getEventDetailList = attachAbortController<{}, TEventDetailListRequest>(_getEventDetailList);

const eventAPI = {
  getEventList,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
  getEventUserList,
  getEventDetailList,
};

export default eventAPI;
