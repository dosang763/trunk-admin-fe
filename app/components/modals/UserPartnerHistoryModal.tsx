import moment from "moment";
import {
  IUserPartnerHistoryList,
  detailBasicInfoActions,
  detailBasicInfoAsyncActions,
} from "../../features/detailBasicInfo/detailBasicInfoSlice";
import { useAppDispatch, useAppSelector } from "../../hooks/common";
import Modal from "../bases/Modal";
import Table, { IColumn } from "../commons/Table";
import { useCallback, useEffect } from "react";
import { capitalizeFirstLetter } from "../../utils/utils";
import { EEventPartnerSite } from "../../features/event/eventListSlice";

export interface IUserPartnerHistoryModalProps {
  container: HTMLElement;
  propsState: {
    userId: number;
  };
}

const UserPartnerHistoryModal = ({ container, propsState }: IUserPartnerHistoryModalProps) => {
  const { userId } = propsState;
  const dispatch = useAppDispatch();
  const { userPartnerHistoryList, userPartnerHistoryFilter } = useAppSelector(
    (state) => state.detailBasicInfo,
  );

  const columnUserPartnerHistory: IColumn<IUserPartnerHistoryList>[] = [
    {
      title: "Date",
      dataIndex: "createdAt",
      render: (text) => {
        return <>{text ? moment(String(text)).format("YYYY-MM-DD HH:mm:ss") : "-"}</>;
      },
    },
    {
      title: "User Partner ID",
      dataIndex: "userToomicsId",
      render: (text) => {
        return <>{text || "-"}</>;
      },
    },
    {
      title: "Partner",
      render: () => capitalizeFirstLetter(EEventPartnerSite.TOOMICS),
    },
  ];

  const handleChangePage = useCallback(
    (page: number) => {
      dispatch(
        detailBasicInfoActions.setFilterUserPartnerHistory({
          ...userPartnerHistoryFilter,
          page,
        }),
      );
    },
    [dispatch, userPartnerHistoryFilter],
  );

  const handleChangeItemPerPage = useCallback(
    (limit: number, page: number) => {
      dispatch(
        detailBasicInfoActions.setFilterUserPartnerHistory({
          ...userPartnerHistoryFilter,
          page,
          limit,
        }),
      );
    },
    [dispatch, userPartnerHistoryFilter],
  );

  useEffect(() => {
    dispatch(
      detailBasicInfoAsyncActions.fetchUserPartnerHistoryList({
        ...userPartnerHistoryFilter,
        userId: Number(userId),
      }),
    );
  }, [dispatch, userId, userPartnerHistoryFilter.page, userPartnerHistoryFilter.limit]);

  return (
    <Modal
      container={container}
      className="max-h-[690px] overflow-auto scrollbar-thin flex flex-col h-max pb-7 px-9 mt-3"
    >
      <div className="w-modal text-[28px] text-[#171717] leading-[40px] font-bold">History</div>
      <div className="col-span-1 border-t mt-6 text-base w-full">
        <Table
          columns={columnUserPartnerHistory}
          data={userPartnerHistoryList}
          displayIndexNumber
          customBodyTable="text-[15px] text-center"
          isDisplayHeaderCenter
          handleChangePage={handleChangePage}
          handleChangeItemPerPage={handleChangeItemPerPage}
          filter={{ ...userPartnerHistoryFilter, size: userPartnerHistoryFilter.limit }}
        />
      </div>
    </Modal>
  );
};

export default UserPartnerHistoryModal;
