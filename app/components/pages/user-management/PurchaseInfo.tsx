import { getNameByCodeLanguage } from "@/app/constants/constant";
import useLanguage from "@/app/features/admin/useLanguage";
import { modalSliceActions } from "@/app/features/modal/modal";
import { IResponseQA, Payment } from "@/app/features/qaCustomerService/qaCustomerServiceAPI";
import { useAppDispatch, useAppSelector } from "@/app/hooks/common";
import { PAYMENT_STATUS } from "@/app/utils/enum";
import { formatIntBalance } from "@/app/utils/format";
import { formatDate } from "@/app/utils/formatDate";
import classNames from "classnames";
import { useEffect } from "react";
import GridTable, { IGridColumn } from "../../commons/GridTable";
import { TTabelName } from "./MemberDetailsComponent";

interface Props {
  handleClickView?: (key: keyof TTabelName) => void;
  handleOpenConfirmCancelOrRefundSubscription: (data: Payment) => void;
  memberDetail: IResponseQA;
}

const PurchaseInfo = ({
  handleClickView,
  handleOpenConfirmCancelOrRefundSubscription,
  memberDetail,
}: Props) => {
  const dispatch = useAppDispatch();
  const { getLanguage } = useLanguage();
  const { languagesSupport } = useAppSelector((state) => state.menuManagement);

  useEffect(() => {
    getLanguage();
  }, []);

  const payments = memberDetail?.payments || [];

  const isCancelledStatus = (status?: string) => status === PAYMENT_STATUS.CANCELLED;
  const isRefundedStatus = (status?: string) => status === PAYMENT_STATUS.REFUNDED;
  const isSuccessStatus = (status?: string) => status === PAYMENT_STATUS.SUCCESS;
  const isClickableStatus = (status?: string) =>
    isSuccessStatus(status) || isCancelledStatus(status) || isRefundedStatus(status);

  const getAdminAndReason = (item: Payment) => {
    const isCancelled = isCancelledStatus(item?.status);
    const nameAdmin = isCancelled
      ? item?.subscription?.cancellationAdmin?.username || "-"
      : item?.refundByAdmin?.username || item?.refundByAdmin?.username || "-";
    const textReason = isCancelled
      ? item?.subscription?.cancellationReason || "-"
      : item?.refundReason || item?.refundReason || "-";
    return { isCancelled, nameAdmin, textReason };
  };

  const onClickStatus = (item: Payment | undefined) => {
    if (!isClickableStatus(item?.status) || !item) return;
    if (isSuccessStatus(item?.status)) {
      handleOpenConfirmCancelOrRefundSubscription(item);
      return;
    }

    const hasAdminInfo =
      !!item?.subscription?.cancellationAdmin || !!item?.refundByAdmin || !!item?.refundByAdmin;
    if (!hasAdminInfo) return;

    const { isCancelled, nameAdmin, textReason } = getAdminAndReason(item);
    dispatch(
      modalSliceActions.addToQueue({
        type: "popup/announcement",
        title: `${isCancelled ? "Cancel" : "Refund"} Reason : ${nameAdmin}`,
        content: (
          <div
            className="flex text-[18px] text-left"
            dangerouslySetInnerHTML={{ __html: textReason }}
          />
        ),
        customClassnameContent: "!text-[18px]",
      })
    );
  };

  const columns: IGridColumn<Payment>[] = [
    {
      title: "Purchase Date",
      dataIndex: "createdAt",
      render(value) {
        if (!value) return "";
        return formatDate(value as string, "YYYY-MM-DD- HH:mm:ss");
      },
    },
    {
      title: "Purchase Type",
      dataIndex: "isFirstPurchase",
      render(value) {
        return <span className="capitalize">{value ? "First Purchase" : "Re-Purchase"}</span>;
      },
    },
    {
      title: "Purchase Product",
      dataIndex: "platform",

      render(value) {
        if (!value) return "";
        return <span className="capitalize">Subcription</span>;
      },
    },
    {
      title: "Payment Amount",
      dataIndex: "amount",
      render(_, rowItem) {
        return (
          <div>
            {rowItem?.currency} {rowItem?.amount}
          </div>
        );
      },
    },
    {
      title: "Payment Type",
      dataIndex: "method",
      render: (text, item) => {
        return <span className="capitalize">{item?.method}</span>;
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
      dataIndex: "ip",
      render: (text) => {
        return <>{text}</>;
      },
    },
    {
      title: "Transaction ID",
      dataIndex: "providerPaymentId",

      render: (text) => {
        return <>{text ? text : "-"}</>;
      },
    },
    {
      title: "Payment Status",
      dataIndex: "status",
      render(value, item) {
        if (!value) return "";
        return (
          <span
            className={classNames("capitalize text-black", {
              "cursor-pointer": isClickableStatus(item?.status),
              "!text-[#FF0000]": isCancelledStatus(item?.status),
              "!text-blue-500": isRefundedStatus(item?.status),
            })}
            onClick={() => onClickStatus(item)}
          >
            {item?.status}
          </span>
        );
      },
    },
  ];

  return (
    <div className="flex flex-col w-full">
      <div className="flex flex-row items-center justify-between">
        <div className="font-bold text-[#171717]/90 w-full text-[17px]">
          Purchase Info ㅣ Total Purchases : {memberDetail.totalPaymentPurchase} / Total Purchase
          Amount : {formatIntBalance(memberDetail.totalAmountKrwPurchase, 0)} 원
        </div>
        <div
          className="shrink-0 hover:underline hover:cursor-pointer hover:font-semibold"
          onClick={() => handleClickView?.("paymentHistory")}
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
