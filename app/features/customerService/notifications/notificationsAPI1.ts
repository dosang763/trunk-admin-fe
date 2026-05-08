import { TPlayerResponse, TUserListOption } from "@/app/features/user/userAPI";
import { IResponseData } from "@/app/shared/types/type";
import { STATUS } from "@/app/utils/enum";
import { attachAbortController } from "../../../classes/AbortSignal";
import { requestCreator, TRequest } from "../../../classes/API";
import axiosInstance from "../../configuration/AxiosSetup";
import {
  INotificationDetail,
  TNotifications,
  TUserIndividual,
  TUserNotifications,
} from "./notificationsSlice";

export type TNotificationsReturn = IResponseData<TNotifications>;
export type TUserNotificationsReturn = IResponseData<TUserNotifications>;

export type TNotificationsDetailReturn = IResponseData<INotificationDetail>;

export type TNotificationsParams = {
  page: number;
  limit: number;
  status: STATUS | "";
  notificationType: string;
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
  description: string;
  status: string;
  from?: string;
  to?: string;
  userIds?: string[];
};

export type TDeleteSystemNotificationBody = {
  ids: number[];
};
export type TDeleteUserNotificationBody = {
  ids: number[];
};

export type TBodyDeleteUserIdIndividual = {
  id: number;
  userIds: number[];
};

export type TUserListIdNotificationIndividual = {
  data: TUserIndividual[];
};

const _fetchSystemNotifications: TRequest<TNotificationsReturn, TNotificationsParams> =
  requestCreator<TNotificationsReturn, TNotificationsParams>((params: TNotificationsParams) => {
    return new Promise((resolve) => {
      resolve(
        axiosInstance.get(`${process.env.NEXT_PUBLIC_API_URL}/admin/notifications`, {
          params,
        })
      );
    });
  });
const _fetchUserNotifications: TRequest<TUserNotificationsReturn, TNotificationsParams> =
  requestCreator<TUserNotificationsReturn, TNotificationsParams>((params: TNotificationsParams) => {
    return new Promise((resolve) => {
      resolve(
        axiosInstance.get(`${process.env.NEXT_PUBLIC_API_URL}/admin/notifications`, {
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

const _fetchIndividualNotificationsDetail: TRequest<
  TNotificationsDetailReturn,
  TNotificationsDetailsParams
> = requestCreator<TNotificationsDetailReturn, TNotificationsDetailsParams>(
  ({ id }: TNotificationsDetailsParams) => {
    return new Promise((resolve) => {
      resolve(axiosInstance.get(`${process.env.NEXT_PUBLIC_API_URL}/admin/notifications/${id}`));
    });
  }
);

// const _updateNotificationDetail: TRequest<boolean, TNotificationsOptionsDetail> = requestCreator<
//   boolean,
//   TNotificationsOptionsDetail
// >((body: TNotificationsOptionsDetail) => {
//   const cloneBody = { ...body };
//   if (cloneBody.id) {
//     delete cloneBody.id;
//   }
//   return new Promise((resolve) => {
//     resolve(axiosInstance.put(`${process.env.NEXT_PUBLIC_API_URL}/announce/${body.id}`, cloneBody));
//   });
// });

const _addSystemNotifications: TRequest<boolean, TNotificationsBody> = requestCreator<
  boolean,
  TNotificationsBody
>((body: TNotificationsBody) => {
  return new Promise((resolve) => {
    resolve(axiosInstance.post(`${process.env.NEXT_PUBLIC_API_URL}/admin/notifications`, body));
  });
});
const _addUserNotifications: TRequest<boolean, TNotificationIndividualBody> = requestCreator<
  boolean,
  TNotificationIndividualBody
>((body: TNotificationIndividualBody) => {
  return new Promise((resolve) => {
    resolve(axiosInstance.post(`${process.env.NEXT_PUBLIC_API_URL}/admin/notifications`, body));
  });
});

const _deleteSystemNotification: TRequest<boolean, TDeleteSystemNotificationBody> = requestCreator<
  boolean,
  TDeleteSystemNotificationBody
>((options: TDeleteSystemNotificationBody) => {
  return new Promise((resolve) => {
    resolve(
      axiosInstance.delete(`${process.env.NEXT_PUBLIC_API_URL}/admin/notifications`, {
        data: options,
      })
    );
  });
});
const _deleteUserNotification: TRequest<boolean, TDeleteUserNotificationBody> = requestCreator<
  boolean,
  TDeleteUserNotificationBody
>((options: TDeleteUserNotificationBody) => {
  return new Promise((resolve) => {
    resolve(
      axiosInstance.delete(`${process.env.NEXT_PUBLIC_API_URL}/admin/notifications`, {
        data: options,
      })
    );
  });
});

const _fetchUserListId: TRequest<TPlayerResponse, Partial<TUserListOption>> = requestCreator<
  TPlayerResponse,
  Partial<TUserListOption>
>((params) => {
  return new Promise((resolve) => {
    resolve(
      axiosInstance.get(`${process.env.NEXT_PUBLIC_API_URL}/user-management`, {
        params,
      })
    );
  });
});

// const _deleteUserIdNotification: TRequest<unknown, TBodyDeleteUserIdIndividual> = requestCreator<
//   unknown,
//   TBodyDeleteUserIdIndividual
// >((data) => {
//   return new Promise((resolve) => {
//     resolve(
//       axiosInstance.delete(`${process.env.NEXT_PUBLIC_API_URL}/announce/individual-delete-user-ids`, {
//         data,
//       })
//     );
//   });
// });

const fetchSystemNotifications = attachAbortController<TNotificationsReturn, TNotificationsParams>(
  _fetchSystemNotifications
);
const fetchUserNotifications = attachAbortController<
  TUserNotificationsReturn,
  TNotificationsParams
>(_fetchUserNotifications);

const fetchUserListId = attachAbortController<TPlayerResponse, Partial<TUserListOption>>(
  _fetchUserListId
);

const fetchNotificationsDetail = attachAbortController<
  TNotificationsDetailReturn,
  TNotificationsDetailsParams
>(_fetchNotificationsDetail);

const fetchIndividualNotificationsDetail = attachAbortController<
  TNotificationsDetailReturn,
  TNotificationsDetailsParams
>(_fetchIndividualNotificationsDetail);

// const updateNotificationsDetail = attachAbortController<boolean, TNotificationsOptionsDetail>(
//   _updateNotificationDetail
// );

const addSystemNotifications = attachAbortController<boolean, TNotificationsBody>(
  _addSystemNotifications
);
const addUserNotifications = attachAbortController<boolean, TNotificationIndividualBody>(
  _addUserNotifications
);

const deleteSystemNotification = attachAbortController<boolean, TDeleteSystemNotificationBody>(
  _deleteSystemNotification
);
const deleteUserNotification = attachAbortController<boolean, TDeleteUserNotificationBody>(
  _deleteUserNotification
);

// const deleteUserIdNotification = attachAbortController<unknown, TBodyDeleteUserIdIndividual>(
//   _deleteUserIdNotification
// );

const notificationsAPI1 = {
  fetchSystemNotifications,
  fetchUserNotifications,
  fetchNotificationsDetail,
  fetchIndividualNotificationsDetail,
  // updateNotificationsDetail,
  deleteSystemNotification,
  deleteUserNotification,
  addSystemNotifications,
  addUserNotifications,
  fetchUserListId,
  // deleteUserIdNotification,
};
export default notificationsAPI1;
