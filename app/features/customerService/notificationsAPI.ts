import axios from "axios";
import { attachAbortController } from "../../classes/AbortSignal";
import { requestCreator, TRequest } from "../../classes/API";
import { TUserListOption } from "../user/userAPI";
import {
  INotificationDetail,
  TNotifications,
  TUserIndividual,
} from "./notifications/notificationsSlice";
import { IResponseData } from "@/app/shared/types/type";
import axiosInstance from "../configuration/AxiosSetup";

export type TNotificationsReturn = {
  data: TNotifications;
};

export type TNotificationsDetailReturn = IResponseData<INotificationDetail>;

export type TNotificationsParams = {
  page: number;
  take: number;
  status: string;
};

export type TNotificationsDetailsParams = {
  id: number;
};

export type TNotificationsBody = {
  name?: string;
  title: string;
  content: string;
  status: string;
};

export type TNotificationIndividualBody = {
  title: string;
  description: string;
  status: string;
  startTheActiveTime: string;
  endTheActiveTime: string;
  userIds: number[];
};

export type TNotificationsOptionsDetail = {
  id?: number;
  name?: string;
  title: string;
  content: string;
  status: string;
  from?: string;
  to?: string;
  userIds?: string[];
};

export type TDeleteNotificationBody = {
  ids: number[];
};

export type TBodyDeleteUserIdIndividual = {
  id: number;
  userIds: number[];
};

export type TUserListIdNotificationIndividual = {
  data: TUserIndividual[];
};

const _fetchNotifications: TRequest<TNotificationsReturn, TNotificationsParams> = requestCreator<
  TNotificationsReturn,
  TNotificationsParams
>((params: TNotificationsParams) => {
  return new Promise((resolve) => {
    resolve(
      axios.get(`${process.env.NEXT_PUBLIC_API_URL}/announce`, {
        params,
      })
    );
  });
});

const _fetchNotificationsDetail: TRequest<TNotificationsDetailReturn, TNotificationsDetailsParams> =
  requestCreator<TNotificationsDetailReturn, TNotificationsDetailsParams>(
    ({ id }: TNotificationsDetailsParams) => {
      return new Promise((resolve) => {
        resolve(
          axiosInstance.get(`${process.env.NEXT_PUBLIC_API_URL}/admin/notifications/system/${id}`)
        );
      });
    }
  );

const _updateNotificationDetail: TRequest<boolean, TNotificationsOptionsDetail> = requestCreator<
  boolean,
  TNotificationsOptionsDetail
>((body: TNotificationsOptionsDetail) => {
  const cloneBody = { ...body };
  if (cloneBody.id) {
    delete cloneBody.id;
  }
  return new Promise((resolve) => {
    resolve(axios.put(`${process.env.NEXT_PUBLIC_API_URL}/announce/${body.id}`, cloneBody));
  });
});

const _addNotification: TRequest<boolean, TNotificationsBody | TNotificationIndividualBody> =
  requestCreator<boolean, TNotificationsBody | TNotificationIndividualBody>(
    (body: TNotificationsBody | TNotificationIndividualBody) => {
      return new Promise((resolve) => {
        resolve(axios.post(`${process.env.NEXT_PUBLIC_API_URL}/announce`, body));
      });
    }
  );

const _deleteNotification: TRequest<boolean, TDeleteNotificationBody> = requestCreator<
  boolean,
  TDeleteNotificationBody
>((options: TDeleteNotificationBody) => {
  return new Promise((resolve) => {
    resolve(axios.post(`${process.env.NEXT_PUBLIC_API_URL}/announce/delete`, options));
  });
});

const _fetchUserListId: TRequest<TUserListIdNotificationIndividual, TUserListOption> =
  requestCreator<TUserListIdNotificationIndividual, TUserListOption>((params: TUserListOption) => {
    return new Promise((resolve) => {
      resolve(
        axios.get(`${process.env.NEXT_PUBLIC_API_URL}/user/users-ids`, {
          params,
        })
      );
    });
  });

const _deleteUserIdNotification: TRequest<unknown, TBodyDeleteUserIdIndividual> = requestCreator<
  unknown,
  TBodyDeleteUserIdIndividual
>((data) => {
  return new Promise((resolve) => {
    resolve(
      axios.delete(`${process.env.NEXT_PUBLIC_API_URL}/announce/individual-delete-user-ids`, {
        data,
      })
    );
  });
});

const fetchNotifications = attachAbortController<TNotificationsReturn, TNotificationsParams>(
  _fetchNotifications
);

const fetchUserListId = attachAbortController<TUserListIdNotificationIndividual, TUserListOption>(
  _fetchUserListId
);

const fetchNotificationsDetail = attachAbortController<
  TNotificationsDetailReturn,
  TNotificationsDetailsParams
>(_fetchNotificationsDetail);

const updateNotificationsDetail = attachAbortController<boolean, TNotificationsOptionsDetail>(
  _updateNotificationDetail
);

const addNotification = attachAbortController<
  boolean,
  TNotificationsBody | TNotificationIndividualBody
>(_addNotification);

const deleteNotification = attachAbortController<boolean, TDeleteNotificationBody>(
  _deleteNotification
);

const deleteUserIdNotification = attachAbortController<unknown, TBodyDeleteUserIdIndividual>(
  _deleteUserIdNotification
);

const notificationsAPI = {
  fetchNotifications,
  fetchNotificationsDetail,
  updateNotificationsDetail,
  deleteNotification,
  addNotification,
  fetchUserListId,
  deleteUserIdNotification,
};
export default notificationsAPI;
