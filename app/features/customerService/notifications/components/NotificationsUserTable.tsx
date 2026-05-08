import { STATUS, TYPE_NOTIFICATION } from "@/app/utils/enum";
import { formatDateByTimestamp } from "@/app/utils/formatDate";
import classNames from "classnames";
import { useRouter } from "next/router";
import { useCallback, useEffect } from "react";
import SelectBox from "../../../../components/bases/SelectBox";
import Table, { IColumn } from "../../../../components/commons/Table";
import { useAppDispatch } from "../../../../hooks/common";
import { modalSliceActions } from "../../../modal/modal";
import { toastMessageActions } from "../../../toastMessage/toastMessageSlice";
import { typeOptions } from "../helper";
import { adminNotificationsActions, TDataListNotifications } from "../notificationsSlice";
import useNotifications from "../useNotifications";

const NotificationsUserTable = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const {
    systemfilters,
    listNotifications,
    bUserDeleting,
    loading,
    currentType,
    fetchNotifications,
    updateFilters,
    onDeleteNotification,
  } = useNotifications();

  const handleBtnNotifications = useCallback(
    (key: string, listCheckbox?: boolean[]) => {
      switch (key) {
        case "Delete":
          if (listCheckbox && listCheckbox.length > 0) {
            dispatch(
              modalSliceActions.addToQueue({
                type: "popup/confirm",
                confirmText: "Delete",
                onActionHandler: () => onDeleteNotification(listCheckbox, TYPE_NOTIFICATION.USER),
                content: "Are you sure you want to delete this record?",
                customClassnameContent: "font-bold text-[#171717]",
              })
            );
          }
          break;
        case "Submit":
          if (listCheckbox && listCheckbox.length > 0) {
            // Reset state before navigating to registration
            dispatch(adminNotificationsActions.resetBodyDetail());
            dispatch(adminNotificationsActions.resetNotificationsDetail());
            // Redirect to register individual page with selected notification IDs
            const selectedIds = listCheckbox.join(",");
            router.push("/customer-service/notifications/individual-registration");
          }
          break;
      }
    },
    [router, dispatch, onDeleteNotification, currentType]
  );

  const handleChangeType = useCallback(
    (value: string | number) => {
      updateFilters({
        status: value as STATUS,
        page: 1,
        notificationType: TYPE_NOTIFICATION.USER,
      });
      fetchNotifications({
        status: value as STATUS,
        page: 1,
        notificationType: TYPE_NOTIFICATION.USER,
      });
    },
    [updateFilters, fetchNotifications]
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
          })
        );
      }
    },
    [dispatch]
  );

  const columnsUser: IColumn<TDataListNotifications>[] = [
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
              router.push(
                `/customer-service/notifications/details?id=${item?.id}&type=${currentType}`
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
        return <div>{item?.name}</div>;
      },
    },
    {
      title: "Exposed Date",
      dataIndex: "startTime",
      sortable: false,
      customClassTd: "text-center",
      render: (text) => {
        if (!text) return "";
        return formatDateByTimestamp(Number(text), "YYYY-MM-DD HH:mm:ss");
      },
    },

    {
      title: "User Number",
      dataIndex: "id",
      sortable: false,
      customClassTd: "text-center",
      render: (text, item) => {
        return (
          <div className="cursor-pointer" onClick={() => handleShowPopupIndividual(item?.id)}>
            {item?.recipientCount}
          </div>
        );
      },
    },
    {
      title: "Views",
      dataIndex: "viewCount",
      sortable: false,
      customClassTd: "text-center",
      render: (text, _item) => {
        return <div>{Number(text)}</div>;
      },
    },
    {
      title: "",
      dataIndex: "createdAt",
      sortable: false,
      customClassTd: "text-center",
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
    if (bUserDeleting === "fulfilled") {
      dispatch(
        toastMessageActions.addToastMessage({
          title: "Delete successfully",
          type: "success",
        })
      );
      // Fetch the list again after successful deletion
      fetchNotifications({
        status: systemfilters.status,
        page: systemfilters.page,
        notificationType: TYPE_NOTIFICATION.USER,
      });
    } else if (bUserDeleting === "rejected") {
      dispatch(
        toastMessageActions.addToastMessage({
          title: "Delete unsuccessfully",
          description: "Invalid config",
          type: "danger",
        })
      );
    }
    dispatch(
      adminNotificationsActions.handleChangeUserFilter({
        page: 1,
      })
    );
    dispatch(adminNotificationsActions.resetDeleting());
  }, [bUserDeleting, dispatch, fetchNotifications, systemfilters.status, systemfilters.page]);

  useEffect(() => {
    fetchNotifications({
      notificationType: TYPE_NOTIFICATION.USER,
    });

    return () => {
      dispatch(adminNotificationsActions.resetNotificationsDetail());
    };
  }, [dispatch]);

  const handleChangePage = useCallback(
    (value: number) => {
      updateFilters({ page: value });
      fetchNotifications({
        page: value,
        notificationType: TYPE_NOTIFICATION.USER,
      });
    },
    [updateFilters, fetchNotifications]
  );

  const handleChangeItemPerPage = useCallback(
    (value: number) => {
      localStorage.setItem("notificationsUserPageSize", value.toString());
      updateFilters({ limit: value, page: 1 });
      fetchNotifications({
        limit: value,
        page: 1,
        notificationType: TYPE_NOTIFICATION.USER,
      });
    },
    [updateFilters, fetchNotifications]
  );

  useEffect(() => {
    const savedSize = localStorage.getItem("notificationsUserPageSize");
    if (savedSize) {
      updateFilters({ limit: Number(savedSize) });
      fetchNotifications({
        limit: Number(savedSize),
        page: 1,
        notificationType: TYPE_NOTIFICATION.USER,
      });
    }
  }, []);
  return (
    <div className="col-span-1 border-t">
      <Table
        columns={columnsUser}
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
        listBtnCheckbox={["Submit", "Delete"]}
        handleClickBtnCheckbox={handleBtnNotifications}
        getListCheckbox={true}
        loading={loading}
      />
    </div>
  );
};

export default NotificationsUserTable;
