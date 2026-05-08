import classNames from "classnames";
import moment from "moment";
import React, { BaseHTMLAttributes, useCallback, useEffect, useState } from "react";
import { DEFAULT_PAGE_LIMIT } from "../../constants/constant";
import { ACTIVITY_SUBTYPE } from "../../features/activityTracking/userTrackingSlice";
import { TStaminaHpHistory } from "../../features/user/userAPI";
import { userActions, userAsyncActions } from "../../features/user/userSlice";
import { useAppDispatch, useAppSelector } from "../../hooks/common";
import Modal from "../bases/Modal";
import Table, { IColumn } from "../commons/Table";

export interface IStaminaHpHistoryProps extends BaseHTMLAttributes<HTMLDivElement> {
  container: HTMLElement;
  onCloseHandler?: () => void;
}

const StaminaHpHistory = ({
  container,
  onCloseHandler,
}: IStaminaHpHistoryProps): React.ReactElement => {
  const { staminaHpHistoryFilters, listStaminaHpHistory } = useAppSelector((state) => state.user);
  const dispatch = useAppDispatch();
  const [isLoading, setIsLoading] = useState(true);

  const handleGetData = useCallback(async () => {
    const params = {
      ...staminaHpHistoryFilters,
    };
    delete params.total;
    await dispatch(userAsyncActions.getStaminaHpHistory(params));
    setIsLoading(false);
  }, [dispatch, staminaHpHistoryFilters]);

  const convertActionTitle = useCallback((subType: string, item?: TStaminaHpHistory) => {
    switch (subType) {
      case ACTIVITY_SUBTYPE.REFILL_STAMINA:
        return "Stamina Refill Purchase";
      case ACTIVITY_SUBTYPE.REFILL_HP:
        return "HP Refill Purchase";
      case ACTIVITY_SUBTYPE.AUTO_REFILL_STAMINA:
        return "Auto Refill Stamina";
      case ACTIVITY_SUBTYPE.ADMIN_REQUEST_DEDUCT_STAMINA:
        return `Admin(${item?.admin?.username}) Decay Stamina`;
      case ACTIVITY_SUBTYPE.ADMIN_REQUEST_DEDUCT_HP:
        return `Admin(${item?.admin?.username}) Decay HP`;
      case ACTIVITY_SUBTYPE.ADMIN_REQUEST_PAYMENT_STAMINA:
        return `Admin(${item?.admin?.username}) Refill Stamina`;
      case ACTIVITY_SUBTYPE.ADMIN_REQUEST_PAYMENT_HP:
        return `Admin(${item?.admin?.username}) Refill HP`;
      default:
        return "";
    }
  }, []);

  const handleRenderAction = useCallback(
    (item: TStaminaHpHistory | undefined) => {
      if (item && item.subType === ACTIVITY_SUBTYPE.READ_TO_EARN) {
        return item.describe?.comics;
      }
      return convertActionTitle(item?.subType || "", item);
    },
    [convertActionTitle],
  );

  const handleRenderAmount = useCallback(
    (item: TStaminaHpHistory | undefined) => {
      if (item && item.note) {
        const noteConvert = JSON.parse(item.note || "{}");

        return item.subType === ACTIVITY_SUBTYPE.READ_TO_EARN
          ? staminaHpHistoryFilters.type === "hp"
            ? Math.round(noteConvert.amountHp * 100) / 100
            : Math.round(noteConvert.amountStamina * 100) / 100
          : noteConvert.amount
            ? Math.round(noteConvert.amount * 100) / 100
            : "-";
      }
      return "-";
    },
    [staminaHpHistoryFilters.type],
  );

  const handleRenderStaminaHp = useCallback(
    (item: TStaminaHpHistory | undefined) => {
      let result = "";
      if (item) {
        const noteParsed = JSON.parse(item.note || "{}");
        result = staminaHpHistoryFilters.type === "hp" ? noteParsed.hp : noteParsed.stamina;
      }
      return result !== undefined ? `${Math.round(Number(result) * 100) / 100}%` : "-";
    },
    [staminaHpHistoryFilters.type],
  );

  const handleChangePage = useCallback(
    (page: number) => {
      dispatch(
        userActions.setStaminaHpHistoryFilter({
          page,
        }),
      );
    },
    [dispatch],
  );

  const handleChangeItemPerPage = useCallback(
    (size: number, page: number) => {
      dispatch(
        userActions.setStaminaHpHistoryFilter({
          page,
          limit: size,
        }),
      );
    },
    [dispatch],
  );

  const columnNFTTransOrSalesHistory: IColumn<TStaminaHpHistory>[] = [
    {
      title: "Date",
      dataIndex: "createdAt",
      sortable: false,
      render: (text) => {
        if (!text) return "-";
        return moment(String(text)).format("YYYY-MM-DD HH:mm:ss");
      },
    },
    {
      title: "Action",
      dataIndex: "subType",
      sortable: false,
      render: (text, item) => {
        return <>{handleRenderAction(item)}</>;
      },
    },
    {
      title: "Asset",
      dataIndex: "asset",
      sortable: false,
      render: (text, item) => {
        return (
          <div className="text-center">
            {item?.subType === ACTIVITY_SUBTYPE.READ_TO_EARN
              ? `Character #${text?.toString()}`
              : "-"}
          </div>
        );
      },
    },
    {
      title: "Amount",
      dataIndex: "RTEarning",
      sortable: false,
      render: (text, item) => {
        return <div className="text-center">{handleRenderAmount(item)}</div>;
      },
    },
    {
      title: staminaHpHistoryFilters.type === "hp" ? "HP" : "Stamina",
      dataIndex: "asset",
      sortable: false,
      render: (text, item) => {
        return <div className="text-center">{handleRenderStaminaHp(item)}</div>;
      },
    },
    {
      title: "Classification",
      dataIndex: "subType",
      sortable: false,
      render: (text) => {
        if (!text) return "-";
        return (
          <div
            className={classNames(
              "text-center",
              text === ACTIVITY_SUBTYPE.READ_TO_EARN ||
                text === ACTIVITY_SUBTYPE.ADMIN_REQUEST_DEDUCT_STAMINA ||
                text === ACTIVITY_SUBTYPE.ADMIN_REQUEST_DEDUCT_HP
                ? "text-[#0284C7]"
                : "text-[#DC413A]",
            )}
          >
            {text === ACTIVITY_SUBTYPE.READ_TO_EARN ||
              text === ACTIVITY_SUBTYPE.ADMIN_REQUEST_DEDUCT_STAMINA ||
              text === ACTIVITY_SUBTYPE.ADMIN_REQUEST_DEDUCT_HP
              ? "Decay"
              : "Refill"}
          </div>
        );
      },
    },
  ];

  useEffect(() => {
    handleGetData();
  }, [dispatch, staminaHpHistoryFilters]);

  useEffect(() => {
    userActions.setStaminaHpHistoryFilter({
      page: 1,
      limit: DEFAULT_PAGE_LIMIT,
    });
  }, []);

  return (
    <Modal onCloseHandler={onCloseHandler} className="max-w-[100%]" container={container}>
      <div className="w-modal text-[28px] text-[#171717] leading-[40px] font-bold">
        {staminaHpHistoryFilters.type === "hp" ? "HP" : "Stamina"} History
      </div>
      <div className="col-span-1 border-t mt-6 text-base w-full">
        <Table
          columns={columnNFTTransOrSalesHistory}
          data={listStaminaHpHistory}
          showPagination={true}
          filter={{ ...staminaHpHistoryFilters, size: staminaHpHistoryFilters.limit }}
          customBodyTable="text-[15px]"
          customClassForWrapper="max-h-[475px] overflow-y-auto overscroll-contain min-w-[740px] scrollbar-thin"
          loading={isLoading}
          handleChangePage={handleChangePage}
          handleChangeItemPerPage={handleChangeItemPerPage}
          isDisplayHeaderCenter
          customDisplayData="flex flex-row items-center justify-center"
        />
      </div>
    </Modal>
  );
};

export default StaminaHpHistory;
