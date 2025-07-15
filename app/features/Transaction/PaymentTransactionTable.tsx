import { Button } from "@/app/components/bases/Button";
import Table, { IColumn } from "@/app/components/commons/Table";
import { ISubscriptionManagementState } from "./types";
import useTransaction from "./useTransaction";

const PaymentTransactionTable = () => {
  const {
    loading,
    paymentHistoryFilter: { total },
  } = useTransaction();

  const columns: IColumn<ISubscriptionManagementState>[] = [
    {
      title: "No",
      dataIndex: "id",
    },
    {
      title: "Purchase Type",
      dataIndex: "id",
    },
    {
      title: "Product Type",
      dataIndex: "description",
    },
    {
      title: "REF",
      dataIndex: "description",
    },
    {
      title: "Payment ID",
      dataIndex: "description",
    },
    {
      title: "Payment Amount",
      dataIndex: "description",
    },
    {
      title: "Sign-up Date",
      dataIndex: "description",
    },
    {
      title: "Purchase Date",
      dataIndex: "description",
    },
    {
      title: "Platform",
      dataIndex: "description",
    },
    {
      title: "Payment Type",
      dataIndex: "description",
    },
    {
      title: "Language",
      dataIndex: "description",
    },
    {
      title: "Payment IP",
      dataIndex: "description",
    },
    {
      title: "Transaction ID",
      dataIndex: "description",
    },
    {
      title: "Payment Status",
      dataIndex: "description",
    },
    {
      title: "Details",
      render: (_text, item) => {
        return <Button className="btn btn-md btn-primary">View</Button>;
      },
    },
  ];

  return (
    <div className="">
      <div>Total : 0 / {total}원</div>
      <Table
        columns={columns}
        data={[]}
        customDisplayData="flex flex-row items-center justify-start"
        customClassForWrapper="mt-2.5"
        loading={loading}
        showPagination={false}
        isNeedMargin={false}
      />
    </div>
  );
};

export default PaymentTransactionTable;
