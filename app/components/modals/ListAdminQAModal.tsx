import moment from "moment";
import { useCallback, useEffect } from "react";
import { SupportTicket } from "../../features/qaCustomerService/qaCustomerServiceAPI";
import { userActions, userAsyncActions } from "../../features/user/userSlice";
import { useAppDispatch, useAppSelector } from "../../hooks/common";
import Modal from "../bases/Modal";
import Table, { IColumn } from "../commons/Table";

export interface IListResponseQAModalProps {
  container: HTMLElement;
  qaId?: number;
  userId?: number;
}

const ListAdminQAModal = ({ container, qaId, userId }: IListResponseQAModalProps) => {
  const { listResponseQA } = useAppSelector((state) => state.user);
  const dispatch = useAppDispatch();

  const columnListResponseQA: IColumn<SupportTicket>[] = [
    {
      title: "Response Date",
      dataIndex: "responseCheckTime",
      render: (text) => {
        return <>{text ? moment(String(text)).format("YYYY-MM-DD HH:mm:ss") : "-"}</>;
      },
    },
    {
      title: "Handler",
      dataIndex: "assignedAdmin",
      render: (text, item) => {
        return <>{item?.assignedAdmin?.username || "-"}</>;
      },
    },
  ];

  const handleChangePage = useCallback(
    (page: number) => {
      dispatch(userActions.setListResponseQAFilter({ ...listResponseQA, page }));
    },
    [dispatch, listResponseQA]
  );

  const handleChangeItemPerPage = useCallback(
    (size: number, page: number) => {
      dispatch(userActions.setListResponseQAFilter({ ...listResponseQA, page, size }));
    },
    [dispatch, listResponseQA]
  );

  useEffect(() => {
    dispatch(
      userAsyncActions.getListResponseQA({
        page: listResponseQA.page,
        limit: listResponseQA.size,
        id: Number(userId),
      })
    );
  }, [dispatch, userId, listResponseQA.page, listResponseQA.size]);

  return (
    <Modal className="max-h-[500px]" container={container}>
      <div className="w-modal text-[21px] text-center text-[#171717] leading-[40px] font-bold mb-3">
        List Admin Handler
      </div>
      <div className="mt-9 text-base w-full">
        {qaId && listResponseQA.data[qaId - 1] && (
          <Table
            columns={columnListResponseQA}
            data={listResponseQA.data[qaId - 1].supportTickets || []}
            displayIndexNumber={true}
            customBodyTable="text-[15px] text-center"
            isDisplayHeaderCenter={true}
            handleChangePage={handleChangePage}
            filter={{ ...listResponseQA }}
            handleChangeItemPerPage={handleChangeItemPerPage}
          />
        )}
      </div>
    </Modal>
  );
};

export default ListAdminQAModal;
