import moment from "moment";
import { SupportTicket } from "../../features/qaCustomerService/qaCustomerServiceAPI";
import { useAppSelector } from "../../hooks/common";
import Modal from "../bases/Modal";
import Table, { IColumn } from "../commons/Table";

export interface IListResponseQAModalProps {
  container: HTMLElement;
  qaId?: number;
}

const ListResponseQAModal = ({ container, qaId }: IListResponseQAModalProps) => {
  const { memberDetail } = useAppSelector((state) => state.user);

  const columnListResponseQA: IColumn<SupportTicket>[] = [
    {
      title: "Response Date",
      dataIndex: "createdAt",
      render: (text) => {
        return <>{text ? moment(String(text)).format("YYYY-MM-DD HH:mm:ss") : "-"}</>;
      },
    },
    {
      title: "Response",
      dataIndex: "description",
      render: (text) => {
        return <>{String(text || "-")}</>;
      },
    },
  ];

  // const handleChangePage = useCallback(
  //   (page: number) => {
  //     dispatch(userActions.setListResponseQAFilter({ ...listResponseQA, page }));
  //   },
  //   [dispatch, listResponseQA]
  // );

  // const handleChangeItemPerPage = useCallback(
  //   (size: number, page: number) => {
  //     dispatch(userActions.setListResponseQAFilter({ ...listResponseQA, page, size }));
  //   },
  //   [dispatch, listResponseQA]
  // );

  // useEffect(() => {
  //   dispatch(
  //     userAsyncActions.getListResponseQA({
  //       page: listResponseQA.page,
  //       limit: listResponseQA.size,
  //       id: Number(userId),
  //     })
  //   );
  // }, [dispatch, userId, listResponseQA.page, listResponseQA.size]);

  return (
    <Modal className="max-h-[500px] max-w-[960px]" container={container}>
      <div className="w-modal text-[21px] text-center text-[#171717] leading-[40px] font-bold mb-3">
        List Response Date
      </div>
      <div className="mt-9 text-base w-full">
        {qaId &&
          Array.isArray(memberDetail?.supportTickets) &&
          memberDetail?.supportTickets.length > 0 && (
            <Table
              columns={columnListResponseQA}
              data={memberDetail?.supportTickets.filter((item) => item.id === qaId) || []}
              displayIndexNumber={true}
              customBodyTable="text-[15px] text-center"
              isDisplayHeaderCenter={true}
              showPagination={false}
              // handleChangePage={handleChangePage}
              // filter={{ ...listResponseQA }}
              // handleChangeItemPerPage={handleChangeItemPerPage}
            />
          )}
      </div>
    </Modal>
  );
};

export default ListResponseQAModal;
