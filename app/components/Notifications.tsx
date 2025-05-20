import classNames from "classnames";
import moment from "moment";
import { useRouter } from "next/router";
import { useCallback, useEffect, useMemo } from "react";
import { NOTIFICATION_TYPE } from "../constants/constant";
import {
  adminNotificationsActions,
  adminNotificationsAsyncActions,
  TDataListNotifications,
} from "../features/customerService/notificationsSlice";
import { modalSliceActions } from "../features/modal/modal";
import { toastMessageActions } from "../features/toastMessage/toastMessageSlice";
import { useAppDispatch, useAppSelector } from "../hooks/common";
import SelectBox from "./bases/SelectBox";
import SystemHeader from "./commons/PageHeader";
import Table, { IColumn } from "./commons/Table";

const tabOptions = [
  {
    label: "Notifications (All)",
    value: NOTIFICATION_TYPE.ALL,
  },
  {
    label: "Notifications (Individual)",
    value: NOTIFICATION_TYPE.INDIVIDUAL,
  },
];

const NotificationsComponent = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { filters, listNotifications, bDeleting, loading, currentType } = useAppSelector(
    (state) => state.adminNotifications,
  );

  const typeOptions = useMemo(
    () => [
      {
        label: "All",
        value: "all",
      },
      {
        label: "Active",
        value: "active",
      },
      {
        label: "Inactive",
        value: "inactive",
      },
    ],
    [],
  );

  const handleChangeFilters = useCallback(
    (value: string | number, key: string) => {
      dispatch(
        adminNotificationsActions.handleChangeFilter({
          [key]: value,
        }),
      );
    },
    [dispatch],
  );

  const handleDeleteNotification = useCallback(
    (listCheckbox: boolean[]) => {
      const body = {
        ids: listNotifications.filter((_, index) => listCheckbox[index]).map((ele) => ele.id),
      };
      dispatch(adminNotificationsAsyncActions.deleteNotification(body));
    },
    [dispatch, listNotifications],
  );

  const handleBtnNotifications = useCallback(
    (key: string, listCheckbox?: boolean[]) => {
      switch (key) {
        case "Register":
          router.push(
            `/customer-service/notifications/${
              filters.type === NOTIFICATION_TYPE.ALL ? "" : "individual-"
            }registration`,
          );
          break;

        case "Delete":
          if (listCheckbox && listCheckbox.length > 0) {
            dispatch(
              modalSliceActions.addToQueue({
                type: "popup/confirm",
                confirmText: "Delete",
                onActionHandler: () => handleDeleteNotification(listCheckbox),
                content: "Are you sure you want to delete this record?",
                customClassnameContent: "font-bold text-[#171717]",
              }),
            );
          }
          break;
      }
    },
    [router, dispatch, handleDeleteNotification, filters.type],
  );

  const handleChangeType = useCallback(
    (value: string | number) => {
      handleChangeFilters(value, "status");
      handleChangeFilters(1, "page");
    },
    [handleChangeFilters],
  );

  const handleShowPopupIndividual = useCallback(
    (id: number | string | undefined) => {
      if (id) {
        dispatch(
          modalSliceActions.addToQueue({
            type: "popup/user-id-individual",
            propsState: {
              notificationId: id,
            },
          }),
        );
      }
    },
    [dispatch],
  );

  const columns: IColumn<TDataListNotifications>[] = useMemo(
    () =>
      filters.type === NOTIFICATION_TYPE.ALL
        ? [
            {
              title: "Title",
              dataIndex: "title",
              sortable: false,
              customClassTd: "text-center",
              customHeaderTable: "min-w-[300px]",
              customWrapper: "flex justify-center",

              render: (text, item) => {
                return (
                  <div
                    className="cursor-pointer text-ellipsis overflow-hidden whitespace-nowrap max-w-[25vw]"
                    title={item?.title}
                    onClick={() => {
                      router.push(`/customer-service/notifications/details?id=${item?.id}`);
                    }}
                  >
                    {item?.title}
                  </div>
                );
              },
            },
            {
              title: "Handler",
              dataIndex: "admin",
              sortable: false,
              customClassTd: "text-center",
              render: (_, item) => {
                return <div>{item?.admin?.username}</div>;
              },
            },
            {
              title: "Submission Date",
              dataIndex: "createdAt",
              sortable: false,
              customClassTd: "text-center",
              render: (text) => {
                return moment(String(text)).format("YYYY-MM-DD HH:mm:ss");
              },
            },

            {
              title: "Views",
              dataIndex: "views",
              sortable: false,
              customClassTd: "text-center",
              render: (text, item) => {
                return <>{text}</>;
              },
            },
            {
              title: "",
              renderHeader: () => {
                return (
                  <div className="w-fit mx-auto text-black">
                    <SelectBox
                      onChange={(value) => handleChangeType(value)}
                      defaultValue={filters.status}
                      options={typeOptions}
                    />
                  </div>
                );
              },
              dataIndex: "createdAt",
              sortable: false,
              customClassTd: "text-center",
              render: (_, item) => {
                return (
                  <div
                    className={classNames(
                      "btn btn-primary cursor-auto font-input w-[92px] px-3 h-fit py-[10px] rounded-lg capitalize mx-auto",
                      item?.status === "inactive" ? "bg-sky-600 hover:bg-[#57a0f2]" : "",
                    )}
                  >
                    {item?.status}
                  </div>
                );
              },
            },
          ]
        : [
            {
              title: "Title",
              dataIndex: "title",
              sortable: false,
              customClassTd: "text-center",
              customHeaderTable: "min-w-[300px]",
              customWrapper: "flex justify-center",

              render: (text, item) => {
                return (
                  <div
                    className="cursor-pointer text-ellipsis overflow-hidden whitespace-nowrap max-w-[25vw]"
                    title={item?.title}
                    onClick={() => {
                      router.push(
                        `/customer-service/notifications/details?id=${item?.id}&type=${filters.type}`,
                      );
                    }}
                  >
                    {item?.title}
                  </div>
                );
              },
            },
            {
              title: "Handler",
              dataIndex: "admin",
              sortable: false,
              customClassTd: "text-center",
              render: (_, item) => {
                return <div>{item?.admin?.username}</div>;
              },
            },
            {
              title: "Exposed Date",
              dataIndex: "startTheActiveTime",
              sortable: false,
              customClassTd: "text-center",
              render: (text) => {
                return moment(String(text)).utc().format("YYYY-MM-DD HH:mm:ss");
              },
            },
            {
              title: "End Date",
              dataIndex: "endTheActiveTime",
              sortable: false,
              customClassTd: "text-center",
              render: (text) => {
                return moment(String(text)).utc().format("YYYY-MM-DD HH:mm:ss");
              },
            },
            {
              title: "User Number",
              dataIndex: "userIds",
              sortable: false,
              customClassTd: "text-center",
              render: (text, item) => {
                return (
                  <div
                    className="cursor-pointer"
                    onClick={() => handleShowPopupIndividual(item?.id)}
                  >
                    {item?.userIds?.length}
                  </div>
                );
              },
            },
            {
              title: "Views",
              dataIndex: "views",
              sortable: false,
              customClassTd: "text-center",
              render: (text, item) => {
                return <>{text}</>;
              },
            },
            {
              title: "",
              renderHeader: () => {
                return (
                  <div className="w-fit mx-auto text-black">
                    <SelectBox
                      onChange={(value) => handleChangeType(value)}
                      defaultValue={filters.status}
                      options={typeOptions}
                    />
                  </div>
                );
              },
              dataIndex: "createdAt",
              sortable: false,
              customClassTd: "text-center",
              render: (_, item) => {
                return (
                  <div
                    className={classNames(
                      "btn btn-primary cursor-auto font-input w-[92px] px-3 h-fit py-[10px] rounded-lg capitalize mx-auto",
                      item?.status === "inactive" ? "bg-sky-600 hover:bg-[#57a0f2]" : "",
                    )}
                  >
                    {item?.status}
                  </div>
                );
              },
            },
          ],
    [filters, handleChangeType, router, typeOptions, handleShowPopupIndividual],
  );

  const handleGetData = useCallback(async () => {
    const params = { ...filters };
    delete params.total;
    await dispatch(adminNotificationsAsyncActions.fetchNotifications(params));
  }, [dispatch, filters]);

  useEffect(() => {
    if (bDeleting === "fulfilled") {
      dispatch(
        toastMessageActions.addToastMessage({
          title: "Delete successfully",
          type: "success",
        }),
      );
    } else if (bDeleting === "rejected") {
      dispatch(
        toastMessageActions.addToastMessage({
          title: "Delete unsuccessfully",
          description: "Invalid config",
          type: "danger",
        }),
      );
    }
    dispatch(
      adminNotificationsActions.handleChangeFilter({
        page: 1,
      }),
    );
    dispatch(adminNotificationsActions.resetDeleting());
  }, [bDeleting, dispatch]);

  const handleClickChangeHeaderTab = useCallback(
    (tab: string) => {
      if (tab === filters.type) return;
      dispatch(adminNotificationsActions.resetFilter());
      dispatch(adminNotificationsActions.handleChangeFilter({ type: tab }));
    },
    [dispatch, filters.type],
  );

  const handleClearData = useCallback(() => {
    dispatch(adminNotificationsActions.resetState(currentType));
  }, [dispatch, currentType]);

  useEffect(() => {
    dispatch(adminNotificationsActions.handleSetLoading(true));
    handleGetData();
  }, [filters.status, filters.page, filters.take, filters.type, dispatch, bDeleting]);

  useEffect(() => {
    return () => {
      handleClearData();
    };
  }, [dispatch]);

  useEffect(() => {
    if (router.query.type) {
      dispatch(adminNotificationsActions.handleChangeFilter({ type: router.query.type as string }));
    }
  }, [router.query, dispatch]);

  return (
    <div className="h-full pb-7">
      <div className="grid grid-cols-none grid-rows-[80px_35px_1fr] h-full pb-7 px-9 mt-3">
        <div className="text-[28px] leading-10 font-bold text-[#171717]/90 self-center border-b pb-3">
          Admin {">"} Customer Service {">"} Notifications
        </div>
        <SystemHeader
          tab={filters.type}
          onSetTab={handleClickChangeHeaderTab}
          tabOptions={tabOptions}
          removePageTitle={true}
          pageTitle=""
          additionalClass="!mt-0"
        />
        <div>
          <div className="flex flex-row items-center justify-between mb-4">
            <h3 className="font-bold text-[#171717]/90 w-full text-[18px] underline mt-[20px]">
              Notification List
            </h3>
          </div>
          <div className="col-span-1 border-t">
            <Table
              columns={columns}
              data={listNotifications}
              textNoDataSearch="No data found for this search"
              handleChangePage={(value) => handleChangeFilters(value, "page")}
              filter={{ ...filters, size: filters.take }}
              handleChangeItemPerPage={(value) => handleChangeFilters(value, "take")}
              isDisplayHeaderCenter={true}
              isBorderForNo={false}
              isRevertIndexNumber={true}
              displayCheckbox={true}
              listBtnCheckbox={
                filters.type === NOTIFICATION_TYPE.ALL ? ["Register", "Delete"] : ["Delete"]
              }
              handleClickBtnCheckbox={handleBtnNotifications}
              getListCheckbox={true}
              loading={loading}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotificationsComponent;
