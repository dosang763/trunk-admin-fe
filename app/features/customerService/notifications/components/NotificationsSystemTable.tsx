import classNames from "classnames";
import moment from "moment";
import { useRouter } from "next/router";
import { useCallback, useEffect } from "react";
import { NOTIFICATION_TYPE } from "../../../../constants/constant";
import { adminNotificationsActions, TDataListNotifications } from "../notificationsSlice";
import { modalSliceActions } from "../../../modal/modal";
import { toastMessageActions } from "../../../toastMessage/toastMessageSlice";
import { useAppDispatch } from "../../../../hooks/common";
import SelectBox from "../../../../components/bases/SelectBox";
import Table, { IColumn } from "../../../../components/commons/Table";
import useNotifications from "../useNotifications";
import { typeOptions } from "../helper";
import { STATUS, TYPE_NOTIFICATION } from "@/app/utils/enum";

const NotificationsSystemTable = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const {
    systemfilters,
    listNotifications,
    bSystemDeleting,
    loading,
    currentType,
    fetchNotifications,
    updateFilters,
    onDeleteNotification,
  } = useNotifications();

  const handleBtnNotifications = useCallback(
    (key: string, listCheckbox?: boolean[]) => {
      switch (key) {
        case "Register":
          // Reset state before navigating to registration
          dispatch(adminNotificationsActions.resetBodyDetail());
          dispatch(adminNotificationsActions.resetNotificationsDetail());
          router.push(
            `/customer-service/notifications/${
              currentType === NOTIFICATION_TYPE.ALL ? "" : "individual-"
            }registration`
          );
          break;

        case "Delete":
          if (listCheckbox && listCheckbox.length > 0) {
            dispatch(
              modalSliceActions.addToQueue({
                type: "popup/confirm",
                confirmText: "Delete",
                onActionHandler: () => onDeleteNotification(listCheckbox, TYPE_NOTIFICATION.SYSTEM),
                content: "Are you sure you want to delete this record?",
                customClassnameContent: "font-bold text-[#171717]",
              })
            );
          }
          break;
      }
    },
    [router, dispatch, onDeleteNotification, currentType]
  );

  const handleChangeType = useCallback(
    (value: string | number) => {
      updateFilters({ status: value as STATUS, page: 1 });
      fetchNotifications({
        status: value as STATUS,
        page: 1,
        notificationType: TYPE_NOTIFICATION.SYSTEM,
      });
    },
    [updateFilters, fetchNotifications]
  );

  const columnsSystem: IColumn<TDataListNotifications>[] = [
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
            className="cursor-pointer text-ellipsis overflow-hidden whitespace-nowrap max-w-[25vw] text-sky-600"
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
        return <div>{item?.name}</div>;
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
      dataIndex: "viewCount",
      sortable: false,
      customClassTd: "text-center",
      render: (text, _item) => {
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
              defaultValue={systemfilters.status}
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
              item?.status === "inactive" ? "bg-sky-600 hover:bg-[#57a0f2]" : ""
            )}
          >
            {item?.status}
          </div>
        );
      },
    },
  ];

  useEffect(() => {
    if (bSystemDeleting === "fulfilled") {
      dispatch(
        toastMessageActions.addToastMessage({
          title: "Delete successfully",
          type: "success",
        })
      );
      fetchNotifications({
        status: systemfilters.status,
        page: systemfilters.page,
        notificationType: TYPE_NOTIFICATION.SYSTEM,
      });
    } else if (bSystemDeleting === "rejected") {
      dispatch(
        toastMessageActions.addToastMessage({
          title: "Delete unsuccessfully",
          description: "Invalid config",
          type: "danger",
        })
      );
    }
    updateFilters({ page: 1 });
    dispatch(adminNotificationsActions.resetDeleting());
  }, [bSystemDeleting, dispatch]);

  useEffect(() => {
    fetchNotifications({
      notificationType: TYPE_NOTIFICATION.SYSTEM,
    });

    return () => {
      dispatch(adminNotificationsActions.resetNotificationsDetail());
    };
  }, [dispatch]);

  // useEffect(() => {
  //   return () => {
  //     handleClearData();
  //   };
  // }, [dispatch]);

  // useEffect(() => {
  //   if (router.query.type) {
  //     dispatch(adminNotificationsActions.handleChangeFilter({ type: router.query.type as string }));
  //   }
  // }, [router.query, dispatch]);

  const handleChangeItemPerPage = useCallback(
    (value: number) => {
      localStorage.setItem("notificationsSystemPageSize", value.toString());
      updateFilters({ limit: value, page: 1 });
      fetchNotifications({
        limit: value,
        page: 1,
        notificationType: TYPE_NOTIFICATION.SYSTEM,
      });
    },
    [updateFilters, fetchNotifications]
  );

  const handleChangePage = useCallback(
    (value: number) => {
      updateFilters({ page: value });
      fetchNotifications({
        page: value,
        notificationType: TYPE_NOTIFICATION.SYSTEM,
      });
    },
    [updateFilters, fetchNotifications]
  );

  useEffect(() => {
    const savedSize = localStorage.getItem("notificationsSystemPageSize");
    if (savedSize) {
      updateFilters({ limit: Number(savedSize) });
      fetchNotifications({
        limit: Number(savedSize),
        page: 1,
        notificationType: TYPE_NOTIFICATION.SYSTEM,
      });
    }
  }, []);

  return (
    <div className="col-span-1 border-t">
      <Table
        columns={columnsSystem}
        data={listNotifications}
        textNoDataSearch="No data found for this search"
        handleChangePage={(value) => {
          handleChangePage(value);
        }}
        filter={{ ...systemfilters, size: systemfilters.limit }}
        handleChangeItemPerPage={(value) => {
          handleChangeItemPerPage(value);
        }}
        isDisplayHeaderCenter={true}
        isBorderForNo={false}
        isRevertIndexNumber={true}
        displayCheckbox={true}
        listBtnCheckbox={["Register", "Delete"]}
        handleClickBtnCheckbox={handleBtnNotifications}
        getListCheckbox={true}
        loading={loading}
      />
    </div>
  );
};

export default NotificationsSystemTable;
