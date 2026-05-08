import { Button } from "@/app/components/bases/Button";
import Table, { IColumn } from "@/app/components/commons/Table";
import AppTextWithTooltip from "@/app/components/bases/AppTextWithTooltip";
import { getNameByCodeLanguage } from "@/app/constants/constant";
import { useAppSelector } from "@/app/hooks/common";
import { formatDate } from "@/app/utils/formatDate";
import Link from "next/link";
import { IPaymentHistoryFilterParams } from "./transactionSlice";
import { IPaymentData } from "./types";
import { formatIntBalance } from "@/app/utils/format";
import { PAYMENT_STATUS } from "@/app/utils/enum";
import classNames from "classnames";
import { listLoginSNS } from "@/app/constants/social";

interface PaymentTransactionTableProps {
  loading: boolean;
  paymentHistoryList: IPaymentData[];
  total: number;
  totalAmountKrw: number;
  onHandleChangePage: (page: number) => void;
  onHandleChangePerPage: (params: number, currentPage: number) => void;
  paymentHistoryFilter: IPaymentHistoryFilterParams;
}

const PaymentTransactionTable = ({
  loading,
  paymentHistoryList,
  total,
  totalAmountKrw,
  onHandleChangePage,
  onHandleChangePerPage,
  paymentHistoryFilter,
}: PaymentTransactionTableProps) => {
  const { page, limit, total: totalFilter, totalPage } = paymentHistoryFilter;
  const { languagesSupport } = useAppSelector((state) => state.menuManagement);

  const columns: IColumn<IPaymentData>[] = [
    {
      title: "No",
      dataIndex: "no",
    },
    {
      title: "Purchase Type",
      dataIndex: "purchaseType",
      render(value) {
        if (!value) return "";
        return <span className="capitalize">{value as string}</span>;
      },
    },
    {
      title: "Product Type",
      dataIndex: "productType",
      render(value) {
        if (!value) return "";
        return <span className="capitalize">{value as string}</span>;
      },
    },
    {
      title: "REF",
      dataIndex: "ref",
      render(text, item) {
        if (!item?.ref) return "-";
        return <div>{item?.ref}</div>;
      },
    },
    {
      title: "Payment ID",
      dataIndex: "paymentId",
      width: "150px",
      render(_, rowItem) {
        return (
          <div className="flex flex-row items-center gap-2">
            <div
              className={classNames(
                "flex-shrink-0",
                listLoginSNS.find((ele) => ele.type === rowItem?.user?.signUpMethod)?.class
              )}
            >
              {listLoginSNS.find((ele) => ele.type === rowItem?.user?.signUpMethod)?.icon}
            </div>
            <AppTextWithTooltip text={rowItem?.paymentId}>{rowItem?.paymentId}</AppTextWithTooltip>
          </div>
        );
      },
    },
    {
      title: "Payment Amount",
      dataIndex: "paymentAmount",
      render(_, rowItem) {
        return (
          <div>
            {rowItem?.currency} {rowItem?.paymentAmount}
          </div>
        );
      },
    },
    {
      title: "Sign-up Date",
      dataIndex: "signUpDate",
      render(value) {
        if (!value) return "";
        return formatDate(value as string, "YYYY-MM-DD- HH:mm:ss");
      },
    },
    {
      title: "Payment Attempt Date",
      dataIndex: "createdAt",
      render(value, rowItem) {
        if (
          !value ||
          rowItem?.paymentStatus === PAYMENT_STATUS.CANCELLED ||
          (rowItem?.paymentStatus === PAYMENT_STATUS.REFUNDED &&
            rowItem?.purchaseType.toLowerCase() === "Re-Purchase".toLowerCase()) ||
          (rowItem?.paymentStatus === PAYMENT_STATUS.SUCCESS &&
            rowItem?.purchaseType.toLowerCase() === "Re-Purchase".toLowerCase())
        )
          return "-";
        return <>{formatDate(value as string, "YYYY-MM-DD- HH:mm:ss")}</>;
      },
    },
    {
      title: "Purchase Date",
      dataIndex: "purchaseDate",
      render(value, item) {
        if (!value || item?.paymentStatus === PAYMENT_STATUS.CANCELLED) return "-";
        return formatDate(value as string, "YYYY-MM-DD- HH:mm:ss");
      },
    },
    {
      title: "Next Billing Date",
      dataIndex: "endSubscriptionPeriod",
      render(value, item) {
        if (
          !value ||
          item?.paymentStatus === PAYMENT_STATUS.PENDING ||
          item?.paymentStatus === PAYMENT_STATUS.ABANDONED ||
          item?.paymentStatus === PAYMENT_STATUS.CANCELLED ||
          item?.paymentStatus === PAYMENT_STATUS.REFUNDED
        )
          return "-";
        return <>{formatDate(value as string, "YYYY-MM-DD- HH:mm:ss")}</>;
      },
    },
    {
      title: "Refund Date",
      dataIndex: "refundedAt",
      render(value, item) {
        if (
          !value ||
          item?.paymentStatus === PAYMENT_STATUS.PENDING ||
          item?.paymentStatus === PAYMENT_STATUS.ABANDONED ||
          item?.paymentStatus === PAYMENT_STATUS.CANCELLED
        )
          return "-";
        return <>{formatDate(value as string, "YYYY-MM-DD- HH:mm:ss")}</>;
      },
    },
    {
      title: "Platform",
      dataIndex: "platform",
    },
    {
      title: "Payment Type",
      dataIndex: "paymentType",
      render(value) {
        if (!value) return "";
        return <span className="capitalize">{value as string}</span>;
      },
    },
    {
      title: "Language",
      dataIndex: "language",

      render(value) {
        if (!value) return "";
        return (
          <span className="capitalize">
            {getNameByCodeLanguage(languagesSupport, value.toString())}
          </span>
        );
      },
    },
    {
      title: "Payment IP",
      dataIndex: "paymentIp",
    },
    {
      title: "Transaction ID",
      dataIndex: "transactionId",
      render(value) {
        if (!value) return "-";
        return <span>{value as string}</span>;
      },
    },
    {
      title: "Payment Status",
      dataIndex: "paymentStatus",

      render(value) {
        if (!value) return "";
        const renderStatus = (status: string) => {
          return (
            <span
              className={classNames("capitalize text-black", {
                "!text-[#FF0000]": status === PAYMENT_STATUS.CANCELLED,
                "!text-blue-500": status === PAYMENT_STATUS.REFUNDED,
              })}
            >
              {status === PAYMENT_STATUS.PENDING || status === PAYMENT_STATUS.ABANDONED
                ? "Payment Attempt"
                : status}
            </span>
          );
        };
        return renderStatus(value as string);
      },
    },
    {
      title: "Details",
      render: (_text, item) => {
        if (item?.paymentId && item?.userId) {
          return (
            <Link
              href={{
                pathname: "/user-management/member-list/member-details",
                query: { email: item?.paymentId, id: item.userId },
              }}
              passHref
            >
              <Button className="btn btn-md btn-primary">View</Button>
            </Link>
          );
        }
        return <Button className="btn btn-md btn-primary">View</Button>;
      },
    },
  ];

  return (
    <div className="">
      <div>
        Total : {formatIntBalance(total)} / {formatIntBalance(totalAmountKrw, 0)}원
      </div>
      <Table
        columns={columns}
        data={paymentHistoryList}
        customDisplayData="flex flex-row items-center justify-start"
        customClassForWrapper="mt-2.5"
        loading={loading}
        showPagination
        isNeedMargin={false}
        displayIndexNumber={false}
        hideGoPageInput
        filter={{
          page,
          size: limit,
          total: totalFilter,
          totalPage,
        }}
        handleChangePage={onHandleChangePage}
        handleChangeItemPerPage={onHandleChangePerPage}
        customClassForListBtn={"mt-5"}
        hoveredRow={null}
        selectedRow={null}
      />
    </div>
  );
};

export default PaymentTransactionTable;
