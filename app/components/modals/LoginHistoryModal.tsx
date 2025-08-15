import moment from "moment";
import { useCallback, useEffect } from "react";
import { DESKTOP, IPAD, MOBILE, PC, SMART_PHONE, TABLET } from "../../constants/constant";
import {
  detailBasicInfoActions,
  detailBasicInfoAsyncActions,
  ILoginHistoryList,
} from "../../features/detailBasicInfo/detailBasicInfoSlice";
import { useAppDispatch, useAppSelector } from "../../hooks/common";
import { capitalizeFirstLetter } from "../../utils/utils";
import Modal from "../bases/Modal";
import Table, { IColumn } from "../commons/Table";

export interface ILoginHistoryModalProps {
  container: HTMLElement;
  userId?: number;
}

const LoginHistoryModal = ({ container, userId }: ILoginHistoryModalProps) => {
  const { loginHistoryList, loginHistoryFilter } = useAppSelector((state) => state.detailBasicInfo);
  const dispatch = useAppDispatch();

  const columnLoginHistory: IColumn<ILoginHistoryList>[] = [
    {
      title: "Date",
      dataIndex: "createdAt",
      render: (text) => {
        return <>{text ? moment(String(text)).format("YYYY-MM-DD HH:mm:ss") : "-"}</>;
      },
    },
    {
      title: "Login IP",
      dataIndex: "ip",
      render: (text) => {
        return <>{text || "-"}</>;
      },
    },
    {
      title: "Access Device",
      dataIndex: "device",
      render: (text) => {
        switch (text) {
          case DESKTOP:
            return <>{capitalizeFirstLetter(String(PC)) || "-"}</>;
          case SMART_PHONE:
            return <>{capitalizeFirstLetter(String(MOBILE)) || "-"}</>;
          case TABLET:
            return <>{capitalizeFirstLetter(String(IPAD)) || "-"}</>;
          default:
            return "-";
        }
      },
    },
  ];

  const handleChangePage = useCallback(
    (page: number) => {
      dispatch(detailBasicInfoActions.setFilterLoginHistory({ ...loginHistoryFilter, page }));
    },
    [dispatch, loginHistoryFilter],
  );

  const handleChangeItemPerPage = useCallback(
    (size: number, page: number) => {
      dispatch(
        detailBasicInfoActions.setFilterLoginHistory({
          ...loginHistoryFilter,
          page,
          limit: size,
        }),
      );
    },
    [dispatch, loginHistoryFilter],
  );

  useEffect(() => {
    dispatch(
      detailBasicInfoAsyncActions.fetchLoginHistoryList({
        ...loginHistoryFilter,
        userId: Number(userId),
      }),
    );
  }, [dispatch, userId, loginHistoryFilter.page, loginHistoryFilter.limit]);

  return (
    <Modal
      className="max-h-[690px] overflow-auto scrollbar-thin flex flex-col h-max pb-7 px-9 mt-3"
      container={container}
    >
      <div className="w-modal text-[28px] text-[#171717] leading-[40px] font-bold">
        Login History
      </div>
      <div className="col-span-1 border-t mt-6 text-base w-full">
        <Table
          columns={columnLoginHistory}
          data={loginHistoryList}
          displayIndexNumber={true}
          customBodyTable="text-[15px] text-center"
          isDisplayHeaderCenter={true}
          handleChangePage={handleChangePage}
          filter={{ ...loginHistoryFilter, size: loginHistoryFilter.limit }}
          handleChangeItemPerPage={handleChangeItemPerPage}
        />
      </div>
    </Modal>
  );
};

export default LoginHistoryModal;
