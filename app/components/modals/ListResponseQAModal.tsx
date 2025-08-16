import moment from "moment";
import { useCallback, useEffect } from "react";
import { IResponseQA } from "../../features/qaCustomerService/qaCustomerServiceAPI";
import { userActions, userAsyncActions } from "../../features/user/userSlice";
import { useAppDispatch, useAppSelector } from "../../hooks/common";
import Modal from "../bases/Modal";
import Table, { IColumn } from "../commons/Table";

export interface IListResponseQAModalProps {
  container: HTMLElement;
  qaId?: number;
  userId?: number;
}

const ListResponseQAModal = ({ container, qaId, userId }: IListResponseQAModalProps) => {
  const { listResponseQA } = useAppSelector((state) => state.user);
  const dispatch = useAppDispatch();

  const columnListResponseQA: IColumn<IResponseQA>[] = [
    {
      title: "Response Date",
      dataIndex: "createdAt",
      render: (text) => {
        return <>{text ? moment(String(text)).format("YYYY-MM-DD HH:mm:ss") : "-"}</>;
      },
    },
    {
      title: "Response",
      dataIndex: "response",
      render: (text) => {
        return <>{text}</>;
      },
    },
  ];

  const handleChangePage = useCallback(
    (page: number) => {
      dispatch(userActions.setListResponseQAFilter({ ...listResponseQA, page }));
    },
    [dispatch, listResponseQA],
  );

  const handleChangeItemPerPage = useCallback(
    (size: number, page: number) => {
      dispatch(userActions.setListResponseQAFilter({ ...listResponseQA, page, size }));
    },
    [dispatch, listResponseQA],
  );

  useEffect(() => {
    dispatch(
      userAsyncActions.getListResponseQA({
        page: listResponseQA.page,
        limit: listResponseQA.size,
        id: Number(userId),
      }),
    );
  }, [dispatch, userId, listResponseQA.page, listResponseQA.size]);

  return (
    <Modal className="max-h-[500px] max-w-[960px]" container={container}>
      <div className="w-modal text-[21px] text-center text-[#171717] leading-[40px] font-bold mb-3">
        List Response Date
      </div>
      <div className="mt-9 text-base w-full">
        {qaId && listResponseQA.data.length && (
          <Table
            columns={columnListResponseQA}
            data={listResponseQA.data.find((item) => item.id === qaId)?.res || []}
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

export default ListResponseQAModal;
