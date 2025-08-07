import { useAppDispatch, useAppSelector } from "@/app/hooks/common";
import { useCallback } from "react";
import {
  adminNotificationsActions,
  adminNotificationsAsyncActions,
  TCurrentType,
  TNotificationsFilter,
} from "./notificationsSlice";
import { TNotificationsBody } from "./notificationsAPI1";
import { removeEmptyElementFromObj } from "@/app/utils/utils";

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
  const fetchSystemNotifications = useCallback(
    async (params?: Partial<TNotificationsFilter>) => {
      setIsLoading(true);
      const paramsObj = removeEmptyElementFromObj({
        page: params?.page ?? systemfilters.page,
        limit: params?.limit ?? systemfilters.limit,
        status: params?.status ?? systemfilters.status,
      });
      await dispatch(adminNotificationsAsyncActions.fetchSystemNotifications(paramsObj));
      setIsLoading(false);
    },
    [dispatch, systemfilters]
  );
  const fetchUserNotifications = useCallback(async () => {
    setIsLoading(true);
    const params = removeEmptyElementFromObj({
      page: userfilters.page,
      limit: userfilters.limit,
      status: userfilters.status,
    });
    await dispatch(adminNotificationsAsyncActions.fetchUserNotifications(params));
    setIsLoading(false);
  }, [dispatch, userfilters]);
  const updateSystemFilters = useCallback(
    (data: Partial<TNotificationsFilter>) => {
      dispatch(
        adminNotificationsActions.handleChangeFilter({
          limit: data.limit ?? systemfilters.limit,
          page: data.page ?? systemfilters.page,
          status: data.status ?? systemfilters.status,
          total: data.total ?? systemfilters.total,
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
        })
      );
    },
    [dispatch, userfilters]
  );
  const onDeleteNotification = useCallback(
    (listCheckbox: boolean[]) => {
      const body = {
        ids: listNotifications.filter((_, index) => listCheckbox[index]).map((ele) => ele.id),
      };
      dispatch(adminNotificationsAsyncActions.deleteSystemNotification(body));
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
    [dispatch, listUserNotifications]
  );
  const onAddSystemNotification = useCallback(
    (body: TNotificationsBody) => {
      dispatch(adminNotificationsAsyncActions.addSystemNotifications(body));
    },
    [dispatch]
  );
  const onAddUserNotification = useCallback(
    (body: TNotificationsBody) => {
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
    fetchSystemNotifications,
    fetchUserNotifications,
    updateSystemFilters,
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
