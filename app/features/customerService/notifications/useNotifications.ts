import { useAppDispatch, useAppSelector } from "@/app/hooks/common";
import { useCallback } from "react";
import {
  adminNotificationsActions,
  adminNotificationsAsyncActions,
  TCurrentType,
  TNotificationsFilter,
} from "./notificationsSlice";
import { TNotificationIndividualBody, TNotificationsBody } from "./notificationsAPI1";
import { removeEmptyElementFromObj } from "@/app/utils/utils";
import { TYPE_NOTIFICATION } from "@/app/utils/enum";

const useNotifications = () => {
  const dispatch = useAppDispatch();
  const notificationState = useAppSelector((state) => state.adminNotifications);
  const { systemfilters, userfilters, listNotifications, listUserNotifications, currentType } =
    notificationState;

  const setIsLoading = useCallback(
    (value: boolean) => {
      dispatch(adminNotificationsActions.handleSetLoading(value));
    },
    [dispatch]
  );
  const fetchNotifications = useCallback(
    async (params?: Partial<TNotificationsFilter>) => {
      setIsLoading(true);
      const paramsObj = removeEmptyElementFromObj({
        page: params?.page ?? systemfilters.page,
        limit: params?.limit ?? systemfilters.limit,
        status: params?.status ?? systemfilters.status,
        notificationType: params?.notificationType ?? systemfilters.notificationType,
      });
      await dispatch(adminNotificationsAsyncActions.fetchSystemNotifications(paramsObj));
      setIsLoading(false);
    },
    [dispatch, systemfilters]
  );
  const fetchUserNotifications = useCallback(
    async (params?: Partial<TNotificationsFilter>) => {
      setIsLoading(true);
      const paramsObj = removeEmptyElementFromObj({
        page: params?.page ?? userfilters.page,
        limit: params?.limit ?? userfilters.limit,
        status: params?.status ?? userfilters.status,
        notificationType: params?.notificationType ?? userfilters.notificationType,
      });
      await dispatch(adminNotificationsAsyncActions.fetchUserNotifications(paramsObj));
      setIsLoading(false);
    },
    [dispatch, userfilters]
  );
  const updateFilters = useCallback(
    (data: Partial<TNotificationsFilter>) => {
      dispatch(
        adminNotificationsActions.handleChangeFilter({
          limit: data.limit ?? systemfilters.limit,
          page: data.page ?? systemfilters.page,
          status: data.status ?? systemfilters.status,
          total: data.total ?? systemfilters.total,
          notificationType: data.notificationType ?? systemfilters.notificationType,
        })
      );
    },
    [dispatch, systemfilters]
  );
  const updateUserFilters = useCallback(
    (data: Partial<TNotificationsFilter>) => {
      dispatch(
        adminNotificationsActions.handleChangeUserFilter({
          limit: data.limit ?? userfilters.limit,
          page: data.page ?? userfilters.page,
          status: data.status ?? userfilters.status,
          total: data.total ?? userfilters.total,
          notificationType: data.notificationType ?? userfilters.notificationType,
        })
      );
    },
    [dispatch, userfilters]
  );
  const onDeleteNotification = useCallback(
    (listCheckbox: boolean[], type: TYPE_NOTIFICATION) => {
      const body = {
        ids: listNotifications.filter((_, index) => listCheckbox[index]).map((ele) => ele.id),
      };
      if (type === TYPE_NOTIFICATION.SYSTEM) {
        dispatch(adminNotificationsAsyncActions.deleteSystemNotification(body));
      } else {
        dispatch(adminNotificationsAsyncActions.deleteUserNotification(body));
      }
    },
    [dispatch, listNotifications]
  );
  const onDeleteUserNotification = useCallback(
    (listCheckbox: boolean[]) => {
      const body = {
        ids: listUserNotifications.filter((_, index) => listCheckbox[index]).map((ele) => ele.id),
      };
      dispatch(adminNotificationsAsyncActions.deleteUserNotification(body));
    },
    [dispatch, listUserNotifications, userfilters, fetchUserNotifications]
  );
  const onAddSystemNotification = useCallback(
    (body: TNotificationsBody) => {
      dispatch(adminNotificationsAsyncActions.addSystemNotifications(body));
    },
    [dispatch]
  );
  const onAddUserNotification = useCallback(
    (body: TNotificationIndividualBody) => {
      dispatch(adminNotificationsAsyncActions.addUserNotifications(body));
    },
    [dispatch]
  );
  const onChangeHeaderTab = useCallback(
    (tab: TCurrentType) => {
      if (tab === currentType) return;
      // dispatch(adminNotificationsActions.resetFilter());
      dispatch(adminNotificationsActions.setCurrentType(tab));
    },
    [dispatch, currentType]
  );
  const fetchSystemNotificationsDetail = useCallback(
    (id: number) => {
      setIsLoading(true);
      dispatch(adminNotificationsAsyncActions.fetchNotificationsDetail({ id }))
        .unwrap()
        .finally(() => setIsLoading(false));
    },
    [dispatch]
  );
  const fetchIndividualNotificationsDetail = useCallback(
    (id: number) => {
      setIsLoading(true);
      dispatch(adminNotificationsAsyncActions.fetchIndividualNotificationsDetail({ id }))
        .unwrap()
        .finally(() => setIsLoading(false));
    },
    [dispatch]
  );
  const resetNoficationDetail = useCallback(() => {
    dispatch(adminNotificationsActions.resetNotificationsDetail());
  }, [dispatch]);

  return {
    ...notificationState,
    fetchNotifications,
    fetchUserNotifications,
    updateFilters,
    updateUserFilters,
    onDeleteNotification,
    onDeleteUserNotification,
    onChangeHeaderTab,
    onAddSystemNotification,
    onAddUserNotification,
    fetchSystemNotificationsDetail,
    fetchIndividualNotificationsDetail,
    resetNoficationDetail,
  };
};

export default useNotifications;
