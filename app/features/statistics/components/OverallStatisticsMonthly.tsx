import { Button } from "@/app/components/bases/Button";
import CustomTable, { CustomTableColumnDef } from "@/app/components/commons/CustomTable";
import DatePicker2 from "@/app/components/commons/DatePicker2";
import { formatIntBalance, formatPercentage, shortenString } from "@/app/utils/format";
import { sum } from "@/app/utils/utils";
import { useCallback, useEffect } from "react";
import { IUserStatsMonthly, IUserStatsMonthlyDataRequest } from "../types";
import useStatistics from "../useStatistics";
import { formatDate } from "@/app/utils/formatDate";
import { useAppDispatch } from "@/app/hooks/common";
import { statisticsActions } from "../statisticsSlice";

const OverallStatisticsMonthly = () => {
  const {
    userStatMonthlyList,
    userStatsMonthlyFilter,
    fetchUserStatsMonthly,
    updateUserMonthlyFilter,
  } = useStatistics();
  const dispatch = useAppDispatch();
  const handleSearch = useCallback(
    (params?: Partial<IUserStatsMonthlyDataRequest>) => {
      fetchUserStatsMonthly(params);
    },
    [fetchUserStatsMonthly],
  );

  const handleChangeDate = useCallback(
    (date: { from?: string; to?: string }, isArrow?: boolean) => {
      const from = formatDate(date.from || userStatsMonthlyFilter.startMonth, "YYYY/MM");
      const to = formatDate(date.to || userStatsMonthlyFilter.endMonth, "YYYY/MM");
      updateUserMonthlyFilter({ startMonth: from, endMonth: to });
      if (isArrow) {
        handleSearch({ startMonth: from, endMonth: to });
      }
    },
    [updateUserMonthlyFilter, userStatsMonthlyFilter, handleSearch],
  );

  const STATS_COLUMNS: CustomTableColumnDef<IUserStatsMonthly>[] = [
    {
      field: "month",
      headerName: "Time",
      colSpan: 1,
      rowSpan: 2,
      lineRow: 1,
      bodyAlign: "center",
      isStickyHeader: true,
    },
    {
      field: "viewCount",
      headerName: "Views",
      colSpan: 1,
      rowSpan: 2,
      lineRow: 1,
      bodyAlign: "right",
      format(value) {
        return <>{formatIntBalance(value)}</>;
      },
    },
    {
      field: "monthlyActiveUsers",
      headerName: "MAU",
      colSpan: 1,
      rowSpan: 2,
      lineRow: 1,
      bodyAlign: "right",
      format(value) {
        return <>{formatIntBalance(value)}</>;
      },
    },
    {
      field: "loginCount",
      headerName: "Login",
      colSpan: 1,
      rowSpan: 2,
      lineRow: 1,
      bodyAlign: "right",
      format(value) {
        return <>{formatIntBalance(value)}</>;
      },
    },
    {
      field: "",
      headerName: "Sign-ups",
      colSpan: 2,
      rowSpan: 1,
      lineRow: 1,
      bodyAlign: "right",
    },
    {
      field: "newRegistrations",
      headerName: "Sign-ups",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 2,
      bodyAlign: "right",
      format(value) {
        return <>{formatIntBalance(value)}</>;
      },
    },
    {
      field: "month",
      headerName: "Sign-up Rate",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 2,
      bodyAlign: "right",
      render(rowItem) {
        const viewCount = Number(rowItem.viewCount) || 0;
        const newRegistrations = Number(rowItem.newRegistrations) || 0;
        const rate =
          viewCount > 0 ? `${((newRegistrations / viewCount) * 100).toFixed(2)}%` : "0.00%";
        return <div>{rate}</div>;
      },
    },
    {
      field: "deletedAccounts",
      headerName: "Account Deletions",
      colSpan: 1,
      rowSpan: 2,
      lineRow: 1,
      bodyAlign: "right",
      format(value) {
        return <>{formatIntBalance(value)}</>;
      },
    },
    {
      field: "",
      headerName: "Adult Verification",
      colSpan: 2,
      rowSpan: 1,
      lineRow: 1,
      bodyAlign: "right",
    },
    {
      field: "adultVerifiedCount",
      headerName: "Verified",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 2,
      bodyAlign: "right",
      format(value) {
        return <>{formatIntBalance(value)}</>;
      },
    },
    {
      field: "adultVerifiedCount",
      headerName: "Verification Rate",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 2,
      bodyAlign: "right",
      render(rowItem) {
        const newRegistrations = +rowItem.newRegistrations || 0;
        const adultVerifiedCount = +rowItem.adultVerifiedCount || 0;
        const value = newRegistrations > 0 ? (adultVerifiedCount / newRegistrations) * 100 : 0;
        return <>{value > 0 ? shortenString(value.toFixed(2).toString(), 10, true) : "0.00"}%</>;
      },
    },
    {
      field: "",
      headerName: "First Purchase",
      colSpan: 4,
      rowSpan: 1,
      lineRow: 1,
      bodyAlign: "right",
    },
    {
      field: "firstPurchaseAttemptCount",
      headerName: "Purchase Attempt",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 2,
      bodyAlign: "right",
      format(value) {
        return <>{formatIntBalance(value)}</>;
      },
    },
    {
      field: "firstPurchaseCount",
      headerName: "Purchase",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 2,
      bodyAlign: "right",
      format(value) {
        return <>{formatIntBalance(value)}</>;
      },
    },
    {
      field: "firstPurchaseAmount",
      headerName: "Amount",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 2,
      bodyAlign: "right",
      format(value) {
        return <>{formatIntBalance(value, 0)}</>;
      },
    },
    {
      field: "firstPurchaseCount",
      headerName: "Purchase Rate",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 2,
      bodyAlign: "right",
      render(rowItem) {
        const value = (+rowItem.firstPurchaseCount / (+rowItem.newRegistrations || 1)) * 100;
        return <>{shortenString((+value).toFixed(2).toString(), 10, true)}%</>;
      },
    },
    {
      field: "",
      headerName: "Re-Purchase",
      colSpan: 3,
      rowSpan: 1,
      lineRow: 1,
      bodyAlign: "right",
    },
    {
      field: "rePurchaseCount",
      headerName: "Purchase",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 2,
      bodyAlign: "right",
      format(value) {
        return <>{formatIntBalance(value)}</>;
      },
    },
    {
      field: "rePurchaseAmount",
      headerName: "Purchase",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 2,
      bodyAlign: "right",
      format(value) {
        return <>{formatIntBalance(value, 0)}</>;
      },
    },
    {
      field: "rePurchaseAmount",
      headerName: "Purchase Rate",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 2,
      bodyAlign: "right",
      render(rowItem) {
        const value = (+rowItem.rePurchaseCount / (+rowItem.newRegistrations || 1)) * 100;
        return <>{shortenString((+value).toFixed(2).toString(), 10, true)}%</>;
      },
    },
    {
      field: "",
      headerName: "Total Purchase",
      colSpan: 3,
      rowSpan: 1,
      lineRow: 1,
      bodyAlign: "right",
    },
    {
      field: "",
      headerName: "Cancelled",
      colSpan: 2,
      rowSpan: 1,
      lineRow: 1,
      bodyAlign: "right",
    },
    {
      field: "",
      headerName: "Refund",
      colSpan: 2,
      rowSpan: 1,
      lineRow: 1,
      bodyAlign: "right",
    },
    {
      field: "month",
      headerName: "Purchase",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 2,
      bodyAlign: "right",
      render(rowItem) {
        const value = +rowItem.firstPurchaseCount + +rowItem.rePurchaseCount;
        return <>{formatIntBalance(value)}</>;
      },
    },
    {
      field: "month",
      headerName: "Amount",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 2,
      bodyAlign: "right",
      render(rowItem) {
        const value = +rowItem.firstPurchaseAmount + +rowItem.rePurchaseAmount;
        return <>{formatIntBalance(value, 0)}</>;
      },
    },
    {
      field: "month",
      headerName: "Purchase Rate",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 2,
      bodyAlign: "right",
      render(rowItem) {
        const totalPurchase = +rowItem.firstPurchaseCount + +rowItem.rePurchaseCount;
        const value = (totalPurchase / (+rowItem.newRegistrations || 1)) * 100;
        return <>{shortenString((+value).toFixed(2).toString(), 10, true)}%</>;
      },
    },
    {
      field: "month",
      headerName: "Count",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 2,
      bodyAlign: "right",
      render(rowItem) {
        const value = rowItem.cancelledCount;
        return <>{formatIntBalance(value)}</>;
      },
    },
    {
      field: "month",
      headerName: "Amount",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 2,
      bodyAlign: "right",
      render(rowItem) {
        const value = rowItem.cancelledAmount;
        return <>{formatIntBalance(value, 0)}</>;
      },
    },
    {
      field: "month",
      headerName: "Count",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 2,
      bodyAlign: "right",
      render(rowItem) {
        const value = rowItem.refundCount;
        return <>{formatIntBalance(value)}</>;
      },
    },
    {
      field: "month",
      headerName: "Amount",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 2,
      bodyAlign: "right",
      render(rowItem) {
        const value = rowItem.refundAmount;
        return <>{formatIntBalance(value, 0)}</>;
      },
    },
  ];
  const renderTotal = useCallback(() => {
    return [
      () => <div>Total</div>,
      (data: IUserStatsMonthly[]) => formatIntBalance(sum(...data.map((i) => sum(i.viewCount)))),
      // (data: IUserStatsMonthly[]) =>
      //   formatIntBalance(sum(...data.map((i) => i.monthlyActiveUsers))),
      () => "-",
      (data: IUserStatsMonthly[]) => formatIntBalance(sum(...data.map((i) => i.loginCount))),
      (data: IUserStatsMonthly[]) => formatIntBalance(sum(...data.map((i) => i.newRegistrations))),
      (data: IUserStatsMonthly[]) => {
        const totalViews = sum(...data.map((i) => i.viewCount));
        const totalRegistrations = sum(...data.map((i) => Number(i.newRegistrations)));
        const rate = (Number(totalRegistrations) / (Number(totalViews) || 1)) * 100;
        return `${formatPercentage(rate)}%`;
      }, //Sign-up Rate
      (data: IUserStatsMonthly[]) => formatIntBalance(sum(...data.map((i) => i.deletedAccounts))),
      (data: IUserStatsMonthly[]) =>
        formatIntBalance(sum(...data.map((i) => i.adultVerifiedCount))),
      (data: IUserStatsMonthly[]) => {
        const totalVerified = sum(...data.map((i) => i.adultVerifiedCount));
        const totalRegister = sum(...data.map((i) => i.newRegistrations));
        const rate = (Number(totalVerified) / (Number(totalRegister) || 1)) * 100;
        return `${formatPercentage(rate)}%`;
      }, //Verification Rate
      (data: IUserStatsMonthly[]) =>
        formatIntBalance(sum(...data.map((i) => i.firstPurchaseAttemptCount))),
      (data: IUserStatsMonthly[]) =>
        formatIntBalance(sum(...data.map((i) => i.firstPurchaseCount))),
      (data: IUserStatsMonthly[]) =>
        formatIntBalance(sum(...data.map((i) => i.firstPurchaseAmount)), 0),
      (data: IUserStatsMonthly[]) => {
        const totalPurchase = sum(...data.map((i) => i.firstPurchaseCount));
        const totalRegister = sum(...data.map((i) => i.newRegistrations));
        const rate = (Number(totalPurchase) / (Number(totalRegister) || 1)) * 100;
        return `${formatPercentage(rate)}%`;
      }, //Purchase Rate
      (data: IUserStatsMonthly[]) => formatIntBalance(sum(...data.map((i) => i.rePurchaseCount))),
      (data: IUserStatsMonthly[]) =>
        formatIntBalance(sum(...data.map((i) => i.rePurchaseAmount)), 0),
      (data: IUserStatsMonthly[]) => {
        const totalPurchase = sum(...data.map((i) => i.rePurchaseCount));
        const totalRegister = sum(...data.map((i) => i.newRegistrations));
        const rate = (Number(totalPurchase) / (Number(totalRegister) || 1)) * 100;
        return `${formatPercentage(rate)}%`;
      }, //Purchase Rate
      (data: IUserStatsMonthly[]) => formatIntBalance(sum(...data.map((i) => i.rePurchaseCount))),
      (data: IUserStatsMonthly[]) =>
        formatIntBalance(sum(...data.map((i) => i.rePurchaseAmount)), 0),
      (data: IUserStatsMonthly[]) => {
        const totalPurchase = sum(...data.map((i) => i.rePurchaseCount));
        const totalRegister = sum(...data.map((i) => i.newRegistrations));
        const rate = (Number(totalPurchase) / (Number(totalRegister) || 1)) * 100;
        return `${formatPercentage(rate)}%`;
      }, //Purchase Rate
      (data: IUserStatsMonthly[]) => formatIntBalance(sum(...data.map((i) => i.cancelledCount))), //Cancelled Count
      (data: IUserStatsMonthly[]) =>
        formatIntBalance(sum(...data.map((i) => i.cancelledAmount)), 0), //Cancelled Amount
      (data: IUserStatsMonthly[]) => formatIntBalance(sum(...data.map((i) => i.refundCount))), //Refund Count
      (data: IUserStatsMonthly[]) => formatIntBalance(sum(...data.map((i) => i.refundAmount)), 0), //Refund Amount
    ];
  }, []);

  useEffect(() => {
    fetchUserStatsMonthly();
  }, []);

  useEffect(() => {
    return () => {
      dispatch(statisticsActions.resetState());
    };
  }, [dispatch]);

  return (
    <>
      <div className="flex items-center">
        <div>Select Month</div>
        <DatePicker2
          hasFromTo={true}
          hasArrow={true}
          handleChangeDate={handleChangeDate as any}
          handleBlurDate={handleChangeDate as any}
          from={formatDate(userStatsMonthlyFilter.startMonth, "YYYY-MM")}
          to={formatDate(userStatsMonthlyFilter.endMonth, "YYYY-MM")}
          customClass={"justify-start"}
          onlyMonth={true}
          noValidateToCurrent={true}
        />
        <Button
          onClick={() => handleSearch()}
          className="btn-primary font-input px-3 py-[10px] rounded-lg"
        >
          Search
        </Button>
      </div>
      {/* <div className="mt-3 h-[24px]">
        {errorMsg && <div className="text-[#D72E33] text-[14px]">{errorMsg}</div>}
      </div> */}

      <div className="mt-5">
        <CustomTable
          classNameRoot="mt-5"
          columns={STATS_COLUMNS}
          rows={userStatMonthlyList.map((i, index) => ({ ...i, id: `${index}-${i.month}` }))}
          rowEndDecorator={renderTotal()}
          hoverLineTable
          customClass="max-h-[70vh] !border-t-[1px] !border-l-[1px] !border-[#1717171a]"
          customClassTable="!border-separate !border-spacing-0 !border-0"
          rowEndDecoratorClassName="first:text-center text-right"
        />
      </div>
    </>
  );
};

export default OverallStatisticsMonthly;
