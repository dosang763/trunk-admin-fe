import { IResponseData } from "@/app/shared/types/type";
import { attachAbortController } from "../../classes/AbortSignal";
import { requestCreator, TRequest } from "../../classes/API";
import axiosInstance from "../configuration/AxiosSetup";
import { TUserListOption } from "../user/userAPI";
import {
  INotificationDetail,
  TNotifications,
  TUserIndividual,
} from "./notifications/notificationsSlice";

export type TNotificationsReturn = {
  data: TNotifications;
};

export type TNotificationsDetailReturn = IResponseData<INotificationDetail>;

export type TNotificationsParams = {
  page: number;
  limit: number;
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
  notificationType: string;
};

export type TNotificationIndividualBody = {
  title: string;
  description: string;
  status: string;
  startTheActiveTime: string;
  endTheActiveTime: string;
  userIds: number[];
  notificationType: string;
  content: string;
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
  notificationType: string;
};

export type TDeleteNotificationBody = {
  ids: number[];
};

export type TBodyDeleteUserIdIndividual = {
  ids: number[];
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
      axiosInstance.get(`${process.env.NEXT_PUBLIC_API_URL}/announce`, {
        params,
      })
    );
  });
});

const _fetchNotificationsDetail: TRequest<TNotificationsDetailReturn, TNotificationsDetailsParams> =
  requestCreator<TNotificationsDetailReturn, TNotificationsDetailsParams>(
    ({ id }: TNotificationsDetailsParams) => {
      return new Promise((resolve) => {
        resolve(axiosInstance.get(`${process.env.NEXT_PUBLIC_API_URL}/admin/notifications/${id}`));
      });
    }
  );

const _updateNotificationDetailUser: TRequest<boolean, TNotificationsOptionsDetail> =
  requestCreator<boolean, TNotificationsOptionsDetail>((body: TNotificationsOptionsDetail) => {
    const cloneBody = { ...body };
    if (cloneBody.id) {
      delete cloneBody.id;
    }
    return new Promise((resolve) => {
      resolve(
        axiosInstance.put(
          `${process.env.NEXT_PUBLIC_API_URL}/admin/notifications/${body.id}`,
          cloneBody
        )
      );
    });
  });
const _updateNotificationDetail: TRequest<boolean, TNotificationsOptionsDetail> = requestCreator<
  boolean,
  TNotificationsOptionsDetail
>((body: TNotificationsOptionsDetail) => {
  const cloneBody = { ...body };
  if (cloneBody.id) {
    delete cloneBody.id;
  }
  return new Promise((resolve) => {
    resolve(
      axiosInstance.put(
        `${process.env.NEXT_PUBLIC_API_URL}/admin/notifications/${body.id}`,
        cloneBody
      )
    );
  });
});

const _addNotification: TRequest<boolean, TNotificationsBody | TNotificationIndividualBody> =
  requestCreator<boolean, TNotificationsBody | TNotificationIndividualBody>(
    (body: TNotificationsBody | TNotificationIndividualBody) => {
      return new Promise((resolve) => {
        resolve(axiosInstance.post(`${process.env.NEXT_PUBLIC_API_URL}/announce`, body));
      });
    }
  );

const _deleteNotification: TRequest<boolean, TDeleteNotificationBody> = requestCreator<
  boolean,
  TDeleteNotificationBody
>((options: TDeleteNotificationBody) => {
  return new Promise((resolve) => {
    resolve(axiosInstance.post(`${process.env.NEXT_PUBLIC_API_URL}/announce/delete`, options));
  });
});

const _fetchUserListId: TRequest<TUserListIdNotificationIndividual, TUserListOption> =
  requestCreator<TUserListIdNotificationIndividual, TUserListOption>((params: TUserListOption) => {
    return new Promise((resolve) => {
      resolve(
        axiosInstance.get(`${process.env.NEXT_PUBLIC_API_URL}/user/users-ids`, {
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
      axiosInstance.delete(`${process.env.NEXT_PUBLIC_API_URL}/admin/notifications`, {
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

const updateNotificationsDetailUser = attachAbortController<boolean, TNotificationsOptionsDetail>(
  _updateNotificationDetailUser
);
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
  updateNotificationsDetailUser,
  deleteNotification,
  addNotification,
  fetchUserListId,
  deleteUserIdNotification,
};
export default notificationsAPI;
