import moment from "moment";
import { useCallback, useEffect } from "react";
import {
  detailBasicInfoActions,
  detailBasicInfoAsyncActions,
  IWalletHistoryList,
} from "../../features/detailBasicInfo/detailBasicInfoSlice";
import { useAppDispatch, useAppSelector } from "../../hooks/common";
import { shortenAddress } from "../../utils/format";
import { capitalizeFirstLetter } from "../../utils/utils";
import Modal from "../bases/Modal";
import Table, { IColumn } from "../commons/Table";

export interface IWalletHistoryModalProps {
  container: HTMLElement;
  userId?: number;
}

const WalletHistoryModal = ({ container, userId }: IWalletHistoryModalProps) => {
  const { walletHistoryList, walletHistoryFilter } = useAppSelector(
    (state) => state.detailBasicInfo
  );
  const dispatch = useAppDispatch();

  const columnLoginHistory: IColumn<IWalletHistoryList>[] = [
    {
      title: "Date",
      dataIndex: "createdAt",
      render: (text) => {
        return <>{text ? moment(String(text)).format("YYYY-MM-DD HH:mm:ss") : "-"}</>;
      },
    },
    {
      title: "Wallet Address",
      dataIndex: "address",
      render: (text) => {
        return <>{shortenAddress(String(text))}</>;
      },
    },
    {
      title: "Wallet Type",
      dataIndex: "walletType",
      render: (text) => {
        return <>{capitalizeFirstLetter(String(text))}</>;
      },
    },
  ];

  const handleChangePage = useCallback(
    (page: number) => {
      dispatch(detailBasicInfoActions.setFilterWalletHistory({ ...walletHistoryFilter, page }));
    },
    [dispatch, walletHistoryFilter]
  );

  const handleChangeItemPerPage = useCallback(
    (size: number, page: number) => {
      dispatch(
        detailBasicInfoActions.setFilterWalletHistory({
          ...walletHistoryFilter,
          page,
          limit: size,
        })
      );
    },
    [dispatch, walletHistoryFilter]
  );

  useEffect(() => {
    dispatch(
      detailBasicInfoAsyncActions.fetchWalletHistoryList({
        ...walletHistoryFilter,
        userId: Number(userId),
      })
    );
  }, [dispatch, userId, walletHistoryFilter.page, walletHistoryFilter.limit]);

  return (
    <Modal
      className="max-h-[690px] overflow-auto scrollbar-thin flex flex-col h-max pb-7 px-9 mt-3"
      container={container}
    >
      <div className="w-modal text-[21px] text-center text-[#171717] leading-[40px] font-bold mb-3">
        Wallet History
      </div>
      <div className="mt-9 text-base w-full">
        <Table
          columns={columnLoginHistory}
          data={walletHistoryList}
          displayIndexNumber={true}
          customBodyTable="text-[15px] text-center"
          isDisplayHeaderCenter={true}
          handleChangePage={handleChangePage}
          filter={{ ...walletHistoryFilter, size: walletHistoryFilter.limit }}
          handleChangeItemPerPage={handleChangeItemPerPage}
        />
      </div>
    </Modal>
  );
};

export default WalletHistoryModal;
