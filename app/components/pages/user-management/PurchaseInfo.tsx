import GridTable, { IGridColumn } from "../../commons/GridTable";

type Item = {
  date: string;
  type: string;
  product: string;
  amount: string;
  payment_type: string;
  language: string;
  payment_ip: string;
  transaction_id: string;
  status: string;
};

const PurchaseInfo = () => {
  const columns: IGridColumn<Item>[] = [
    {
      title: "Purchase Date",
      dataIndex: "date",
      render: (text) => {
        return <>{text}</>;
      },
    },
    {
      title: "Purchase Type",
      dataIndex: "type",
      render: (text) => {
        return <>{text}</>;
      },
    },
    {
      title: "Purchase Product",
      dataIndex: "product",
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
      dataIndex: "payment_type",
      render: (text) => {
        return <>{text}</>;
      },
    },
    {
      title: "Language",
      dataIndex: "language",
      render: (text) => {
        return <>{text}</>;
      },
    },
    {
      title: "Payment IP",
      dataIndex: "payment_ip",
      render: (text) => {
        return <>{text}</>;
      },
    },
    {
      title: "Transaction ID",
      dataIndex: "transaction_id",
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

  const data: Item[] = [
    {
      date: "2025-06-02T10:00:22.000Z",
      type: "FLKZ",
      product: "Character",
      amount: "0.0000000000",
      payment_type: "FLKZ",
      language: "en",
      payment_ip: "127.0.0.1",
      transaction_id: "1234567890",
      status: "Success",
    },
  ];
  return (
    <div className="flex flex-col w-full">
      <div className="flex flex-row items-center justify-between">
        <div className="font-bold text-[#171717]/90 w-full text-[17px]">
          Purchase Info ㅣ Total Purchases : 3 / Total Purchase Amount : 42,000원
        </div>
        <div className="shrink-0 hover:underline hover:cursor-pointer hover:font-semibold">
          [View All]
        </div>
      </div>
      <div className="w-full text-[#171717]/50 mt-1.5">
        <GridTable columns={columns} data={data} />
      </div>
    </div>
  );
};

export default PurchaseInfo;
