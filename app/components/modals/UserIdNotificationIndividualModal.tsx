import useNotifications from "@/app/features/customerService/notifications/useNotifications";
import classNames from "classnames";
import { useCallback, useEffect, useState } from "react";
import { listLoginSNS } from "../../constants/social";
import {
  adminNotificationsActions,
  adminNotificationsAsyncActions,
  TUserIndividual,
} from "../../features/customerService/notifications/notificationsSlice";
import { modalSliceActions } from "../../features/modal/modal";
import { toastMessageActions } from "../../features/toastMessage/toastMessageSlice";
import { useAppDispatch } from "../../hooks/common";
import { shortenString } from "../../utils/format";
import AppTextWithTooltip from "../bases/AppTextWithTooltip";
import { Button } from "../bases/Button";
import Modal from "../bases/Modal";
import SearchTerm from "../commons/SearchTerm";
import Table, { IColumn } from "../commons/Table";

export interface IUserIdNotificationIndividualModalProps {
  container: HTMLElement;
  propsState: {
    notificationId: number;
    listUserIdData?: TUserIndividual[];
  };
}

const UserIdNotificationIndividualModal = ({
  container,
  propsState,
}: IUserIdNotificationIndividualModalProps) => {
  const { notificationId, listUserIdData } = propsState;
  const dispatch = useAppDispatch();
  const {
    listUserIdIndividual,
    bDeletingUserId,
    userfilters,
    userListId,
    listUserIdRegistrationIndividual,
  } = useNotifications();
  const [isLoading, setIsLoading] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [filtersId, setFiltersId] = useState({
    page: 1,
    hasMore: true,
    searchBy: "",
  });
  const [listUserId, setListUserId] = useState<TUserIndividual[]>([]);

  const columnUserPartnerHistory: IColumn<TUserIndividual>[] = [
    {
      title: "ID",
      dataIndex: "email",
      render: (text, item) => {
        return (
          <div className="flex flex-row items-center gap-2">
            <div className="w-[27px] h-[27px]">
              {item?.social && (
                <div className={listLoginSNS.find((ele) => ele.type === item.social?.type)?.class}>
                  {listLoginSNS.find((ele) => ele.type === item.social?.type)?.icon}
                </div>
              )}
            </div>
            <AppTextWithTooltip
              text={(text as string) || (item?.social?.socialId as string)}
              tooltipPlacement="bottom"
              trigger="hover"
            >
              {shortenString(
                (text as string) || (item?.social?.socialId as string),
                text ? 20 : 18
              )}
            </AppTextWithTooltip>
          </div>
        );
      },
      customClassTd: "relative  z-1",
    },
  ];

  const handleDeleteUserId = useCallback(
    async (_: string, listCheckbox?: boolean[]) => {
      if (listCheckbox) {
        if (notificationId) {
          if (!isDeleting) {
            setIsDeleting(true);
            const id = listUserId.filter((_, index) => listCheckbox[index]).map((ele) => ele.id);
            const params = {
              ids: id,
            };
            await dispatch(adminNotificationsAsyncActions.deleteUserIdIndividual(params));
            dispatch(modalSliceActions.shiftFromQueue());
            dispatch(adminNotificationsActions.handleSetLoading(true));
            const { total, status, ...paramsNoti } = userfilters;
            await dispatch(
              adminNotificationsAsyncActions.fetchUserNotifications({ ...paramsNoti, status })
            );
            setIsDeleting(false);
          }
        } else {
          const userIds = listUserId.filter((_, index) => listCheckbox[index]).map((ele) => ele.id);
          const filterUserListId = userListId.filter(
            (ele) => userIds.findIndex((num) => num === ele) === -1
          );
          const filterListUserIdRegistrationIndividual = listUserIdRegistrationIndividual.filter(
            (ele) => userIds.findIndex((num) => num === ele.id) === -1
          );
          dispatch(adminNotificationsActions.handleChangeUserIds(filterUserListId));
          dispatch(
            adminNotificationsActions.handleChangeListUserIdRegistrationIndividual(
              filterListUserIdRegistrationIndividual
            )
          );
          dispatch(modalSliceActions.shiftFromQueue());
          dispatch(
            toastMessageActions.addToastMessage({
              title: "Delete successfully",
              type: "success",
            })
          );
        }
      }
    },
    [
      listUserId,
      notificationId,
      dispatch,
      userfilters,
      userListId,
      listUserIdRegistrationIndividual,
      isDeleting,
    ]
  );

  const handleGetData = useCallback(async () => {
    setIsLoading(true);
    await dispatch(
      adminNotificationsAsyncActions.fetchIndividualNotificationsDetail({
        id: notificationId,
      })
    );
    setIsLoading(false);
  }, [dispatch, notificationId]);

  const handleFiltersListId = useCallback(async () => {
    return {
      total: (notificationId ? listUserIdIndividual : listUserIdRegistrationIndividual).length,
      data: (notificationId ? listUserIdIndividual : listUserIdRegistrationIndividual)
        .filter((ele) => ele.email.includes(filtersId.searchBy))
        .map((item) => item.email),
    };
  }, [filtersId, listUserIdIndividual, listUserIdRegistrationIndividual, notificationId]);

  const handleSearch = useCallback(() => {
    const listFilter = notificationId
      ? [...listUserIdIndividual]
      : [...listUserIdRegistrationIndividual];

    const filterListUserId = !filtersId.searchBy
      ? [...listFilter]
      : listFilter.filter((ele) => ele.email.includes(filtersId.searchBy));
    setListUserId(filterListUserId);
  }, [filtersId, listUserIdIndividual, listUserIdRegistrationIndividual, notificationId]);

  useEffect(() => {
    if (notificationId && notificationId !== -1 && !listUserIdData) {
      handleGetData();
    }
  }, [dispatch, notificationId, listUserIdData]);

  useEffect(() => {
    if (listUserIdData && listUserIdData.length > 0) {
      setTimeout(() => {
        setListUserId(listUserIdData);
      }, 1);
    }
  }, [listUserIdData]);

  useEffect(() => {
    setListUserId([...listUserIdIndividual]);
  }, [listUserIdIndividual]);

  useEffect(() => {
    if (bDeletingUserId === "fulfilled") {
      dispatch(
        toastMessageActions.addToastMessage({
          title: "Delete successfully",
          type: "success",
        })
      );
    } else if (bDeletingUserId === "rejected") {
      dispatch(
        toastMessageActions.addToastMessage({
          title: "Delete unsuccessfully",
          description: "Invalid config",
          type: "danger",
        })
      );
    }
    dispatch(adminNotificationsActions.resetDeletingUserId());
  }, [dispatch, bDeletingUserId]);

  return (
    <Modal
      container={container}
      className="max-h-[690px] overflow-auto scrollbar-thin flex flex-col h-max pb-7 px-9 mt-3"
    >
      <div className="w-modal text-[28px] text-[#171717] leading-[40px] font-bold">User ID</div>
      <div className="flex gap-[20px] mt-[10px]">
        <SearchTerm
          handleChangeInput={(value) =>
            setFiltersId({
              ...filtersId,
              searchBy: value,
            })
          }
          callbackApi={handleFiltersListId}
          placeHolder="ID"
          defaultValue={filtersId.searchBy}
          handleEnterSearch={handleSearch}
        />
        <Button className="btn btn-primary btn-md" onClick={handleSearch}>
          Search
        </Button>
      </div>
      <div className="col-span-1 border-t mt-6 text-base w-full">
        <div className="text-black/50 my-[10px]">
          Total: <b className="text-[#171717]">{listUserId.length}</b>
        </div>
        <Table
          columns={columnUserPartnerHistory}
          data={listUserId}
          customBodyTable={classNames(
            "text-[15px] text-center",
            !isLoading &&
              listUserId.length > 0 &&
              "overflow-auto scrollbar-thin max-h-[324px] block"
          )}
          isDisplayHeaderCenter
          showPagination={false}
          displayCheckbox={true}
          displayIndexNumberWithoutFilter={true}
          displayIndexNumber={false}
          customClassForNoTh="text-center"
          isNeedMargin={false}
          listBtnCheckbox={["Delete"]}
          handleClickBtnCheckbox={handleDeleteUserId}
          getListCheckbox={true}
          customClassForTable={
            isLoading || !listUserId?.length ? "" : "table-scroll-body relative z-1  "
          }
          customClassForCheckboxTd="!px-4 !py-[19px]"
          customClassForListBtn="mt-5"
          loading={isLoading}
        />
      </div>
    </Modal>
  );
};

export default UserIdNotificationIndividualModal;
