import { useAppSelector } from "@/app/hooks/common";
import GridTable, { IGridColumn } from "../../commons/GridTable";
import { Payment } from "@/app/features/qaCustomerService/qaCustomerServiceAPI";
import { TTabelName } from "./MemberDetailsComponent";

interface Props {
  handleClickView?: (key: keyof TTabelName) => void;
}

const PurchaseInfo = ({ handleClickView }: Props) => {
  const { memberDetail } = useAppSelector((state) => state.user);

  // Calculate totals dynamically
  const payments = memberDetail?.payments || [];
  const totalPurchases = payments.length;
  const totalAmount = payments.reduce((sum, payment) => {
    const amount = parseFloat(payment.amount) || 0;
    return sum + amount;
  }, 0);

  const columns: IGridColumn<Payment>[] = [
    {
      title: "Purchase Date",
      dataIndex: "createdAt",
      render: (text) => {
        return <>{text}</>;
      },
    },
    {
      title: "Purchase Type",
      dataIndex: "method",
      render: (text) => {
        return <>{text}</>;
      },
    },
    {
      title: "Purchase Product",
      dataIndex: "platform",
      render: (text) => {
        return <>{text}</>;
      },
    },
    {
      title: "Payment Amount",
      dataIndex: "amount",
      render: (text) => {
        return <>{text}</>;
      },
    },
    {
      title: "Payment Type",
      dataIndex: "method",
      render: (text) => {
        return <>{text}</>;
      },
    },
    {
      title: "Language",
      dataIndex: "languageId",
      render: (text) => {
        return <>{text}</>;
      },
    },
    {
      title: "Payment IP",
      dataIndex: "ip",
      render: (text) => {
        return <>{text}</>;
      },
    },
    {
      title: "Transaction ID",
      dataIndex: "providerTransactionId",
      render: (text) => {
        return <>{text}</>;
      },
    },
    {
      title: "Payment Status",
      dataIndex: "status",
      render: (text) => {
        return <>{text}</>;
      },
    },
  ];

  return (
    <div className="flex flex-col w-full">
      <div className="flex flex-row items-center justify-between">
        <div className="font-bold text-[#171717]/90 w-full text-[17px]">
          Purchase Info ㅣ Total Purchases : {totalPurchases} / Total Purchase Amount :{" "}
          {totalAmount.toLocaleString()}
        </div>
        <div
          className="shrink-0 hover:underline hover:cursor-pointer hover:font-semibold"
          // onClick={() => handleClickView?.("paymentHistory")}
        >
          [View All]
        </div>
      </div>
      <div className="w-full text-[#171717]/50 mt-1.5">
        <GridTable columns={columns} data={payments} />
      </div>
    </div>
  );
};

export default PurchaseInfo;
