import classNames from "classnames";
import moment from "moment";
import { INftTransOrSalesHistory } from "../features/user/userSlice";
import { useAppSelector } from "../hooks/common";
import { formatIntBalance } from "../utils/format";
import { Button } from "./bases/Button";
import Table, { IColumn } from "./commons/Table";
import { capitalizeFirstLetter } from "../utils/utils";

const DetailNFTTransHistory = () => {
  const { memberDetail, nftTransHistory } = useAppSelector((state) => state.user);

  const columnNFTTransOrSalesHistory: IColumn<INftTransOrSalesHistory>[] = [
    {
      title: "Date of Transaction",
      dataIndex: "createdAt",
      sortable: false,
      render: (text) => {
        return moment(String(text)).format("YYYY-MM-DD HH:mm:ss");
      },
    },
    {
      title: "Payment Method",
      dataIndex: "paymentMethod",
      sortable: false,
      render: (text) => {
        return <>{text}</>;
      },
    },
    {
      title: "Coins Spent",
      dataIndex: "coinsSpent",
      sortable: false,
      render: (text) => {
        return <>{formatIntBalance(Number(text), 2)}</>;
      },
    },
    {
      title: "Estimated Service Fee",
      dataIndex: "estFee",
      sortable: false,
      render: (text) => {
        return <>{formatIntBalance(Number(text), 2)}</>;
      },
    },
    {
      title: "Transaction Type",
      dataIndex: "nft",
      sortable: false,
      render: (text, item) => {
        if (!text) return "-";
        if (typeof text === "string" || typeof text === "number")
          return <>{capitalizeFirstLetter(text)}</>;
        return <>{capitalizeFirstLetter(String(item?.nft.type))}</>;
      },
    },
    {
      title: "#NFT",
      dataIndex: "nft",
      sortable: false,
      render: (text) => {
        if (!text) return;
        if (typeof text === "string" || typeof text === "number") return <>#{text}</>;
        return <>#{text.id}</>;
      },
    },
    {
      title: "Rarity",
      dataIndex: "rarity",
      sortable: false,
      render: (text) => {
        return <>{text ? text : "-"}</>;
      },
    },
    {
      title: "Level",
      dataIndex: "level",
      sortable: false,
      render: (text) => {
        return <>{text ? text : "-"}</>;
      },
    },
    {
      title: "Mint Count",
      dataIndex: "mintCount",
      sortable: false,
      render: (text) => {
        return <>{text ? text : "-"}</>;
      },
    },
    {
      title: "From",
      dataIndex: "from",
      sortable: false,
      render: (text) => {
        return (
          <div className={classNames({ "text-sky-600": text === memberDetail.email })}>
            <>{text}</>
          </div>
        );
      },
    },
    {
      title: "To",
      dataIndex: "to",
      sortable: false,
      render: (text) => {
        return (
          <div className={classNames({ "text-sky-600": text === memberDetail.email })}>
            <>{text}</>
          </div>
        );
      },
    },
    {
      title: "Status",
      dataIndex: "status",
      sortable: false,
      render: (text) => {
        return <>{text}</>;
      },
    },
  ];

  return (
    <div className="flex flex-col h-full pb-7 px-9 mt-3">
      <div className="flex text-[28px] leading-10 font-bold text-[#171717]/90 h-[80px] items-center">
        Admin {">"} User Management {">"} Member list {">"} Member Details
      </div>
      <div className="relative flex flex-col border-t">
        <div className="flex flex-col w-full gap-5 mt-3">
          <div className="flex flex-col w-full">
            <p className="flex flex-rows items-center font-bold text-[#171717]/90 w-full text-[17px] pl-[15px] gap-16">
              NFT Transaction History | Total Transactions: {nftTransHistory.total} / Purchases:{" "}
              {nftTransHistory.purchaseCount} / Sold: {nftTransHistory.soldCount}{" "}
              <span>
                <Button className="btn btn-primary btn-md">View+</Button>
              </span>
            </p>
            <div className="w-full mt-[5px]">
              <Table
                columns={columnNFTTransOrSalesHistory}
                data={nftTransHistory.data}
                isNeedMargin={false}
                showPagination={false}
                displayIndexNumber={false}
                customBodyTable="text-[15px] text-center"
                isDisplayHeaderCenter={true}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DetailNFTTransHistory;
