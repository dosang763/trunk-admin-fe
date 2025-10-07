import { Button } from "@/app/components/bases/Button";
import CustomTable, { CustomTableColumnDef } from "@/app/components/commons/CustomTable";
import DatePicker2 from "@/app/components/commons/DatePicker2";
import { sum } from "@/app/utils/utils";
import { useCallback, useEffect } from "react";
import { IUserStatsMonthly, IUserStatsMonthlyDataRequest } from "../types";
import useStatistics from "../useStatistics";
import { formatIntBalance, shortenString } from "@/app/utils/format";

const OverallStatisticsMonthly = () => {
  const {
    userStatMonthlyList,
    userStatsMonthlyFilter,
    fetchUserStatsMonthly,
    updateUserMonthlyFilter,
  } = useStatistics();
  const handleSearch = useCallback(
    (params?: Partial<IUserStatsMonthlyDataRequest>) => {
      fetchUserStatsMonthly(params);
    },
    [fetchUserStatsMonthly]
  );

  const handleChangeDate = useCallback(
    (date: { from?: string; to?: string }, isArrow?: boolean) => {
      updateUserMonthlyFilter({ startMonth: date.from, endMonth: date.to });
      if (isArrow) {
        handleSearch({ startMonth: date.from, endMonth: date.to });
      }
    },
    [updateUserMonthlyFilter]
  );

  const STATS_COLUMNS: CustomTableColumnDef<IUserStatsMonthly>[] = [
    {
      field: "month",
      headerName: "Time",
      colSpan: 1,
      rowSpan: 2,
      lineRow: 1,
      bodyAlign: "right",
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
      field: "activeUsers",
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
        return <>{formatIntBalance(value)}</>;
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
        return <>{formatIntBalance(value)}</>;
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
        return <>{formatIntBalance(value)}</>;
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
  ];
  const renderTotal = useCallback(() => {
    return [
      () => <div>Total</div>,
      (data: IUserStatsMonthly[]) => formatIntBalance(sum(...data.map((i) => sum(i.viewCount)))),
      (data: IUserStatsMonthly[]) => formatIntBalance(sum(...data.map((i) => i.activeUsers))),
      (data: IUserStatsMonthly[]) => formatIntBalance(sum(...data.map((i) => i.loginCount))),
      (data: IUserStatsMonthly[]) => formatIntBalance(sum(...data.map((i) => i.newRegistrations))),
      (data: IUserStatsMonthly[]) => {
        const totalViews = sum(...data.map((i) => i.viewCount));
        const totalRegistrations = sum(...data.map((i) => Number(i.newRegistrations)));
        return `${shortenString(
          ((Number(totalRegistrations) / (Number(totalViews) || 1)) * 100).toFixed(2).toString(),
          10,
          true
        )}%`;
      }, //Sign-up Rate
      (data: IUserStatsMonthly[]) => formatIntBalance(sum(...data.map((i) => i.deletedAccounts))),
      (data: IUserStatsMonthly[]) =>
        formatIntBalance(sum(...data.map((i) => i.adultVerifiedCount))),
      (data: IUserStatsMonthly[]) => {
        const totalVerified = sum(...data.map((i) => i.adultVerifiedCount));
        const totalRegister = sum(...data.map((i) => i.newRegistrations));
        return `${shortenString(
          ((Number(totalVerified) / (Number(totalRegister) || 1)) * 100).toFixed(2).toString(),
          10,
          true
        )}%`;
      }, //Verification Rate
      (data: IUserStatsMonthly[]) =>
        formatIntBalance(sum(...data.map((i) => i.firstPurchaseAttemptCount))),
      (data: IUserStatsMonthly[]) =>
        formatIntBalance(sum(...data.map((i) => i.firstPurchaseCount))),
      (data: IUserStatsMonthly[]) =>
        formatIntBalance(sum(...data.map((i) => i.firstPurchaseAmount))),
      (data: IUserStatsMonthly[]) => {
        const totalPurchase = sum(...data.map((i) => i.firstPurchaseCount));
        const totalRegister = sum(...data.map((i) => i.newRegistrations));
        return `${shortenString(
          ((+totalPurchase / (+totalRegister || 1)) * 100).toFixed(2).toString(),
          10,
          true
        )}%`;
      }, //Purchase Rate
      (data: IUserStatsMonthly[]) => formatIntBalance(sum(...data.map((i) => i.rePurchaseCount))),
      (data: IUserStatsMonthly[]) => formatIntBalance(sum(...data.map((i) => i.rePurchaseAmount))),
      (data: IUserStatsMonthly[]) => {
        const totalPurchase = sum(...data.map((i) => i.rePurchaseCount));
        const totalRegister = sum(...data.map((i) => i.newRegistrations));
        return `${shortenString(
          ((+totalPurchase / (+totalRegister || 1)) * 100).toFixed(2).toString(),
          10,
          true
        )}%`;
      }, //Purchase Rate
      (data: IUserStatsMonthly[]) => formatIntBalance(sum(...data.map((i) => i.rePurchaseCount))),
      (data: IUserStatsMonthly[]) => formatIntBalance(sum(...data.map((i) => i.rePurchaseAmount))),
      (data: IUserStatsMonthly[]) => {
        const totalPurchase = sum(...data.map((i) => i.rePurchaseCount));
        const totalRegister = sum(...data.map((i) => i.newRegistrations));
        return `${shortenString(
          ((+totalPurchase / (+totalRegister || 1)) * 100).toFixed(2).toString(),
          10,
          true
        )}%`;
      }, //Purchase Rate
    ];
  }, []);

  useEffect(() => {
    fetchUserStatsMonthly();
  }, []);

  return (
    <>
      <div className="flex items-center">
        <div>Select Month</div>
        <DatePicker2
          hasFromTo={true}
          hasArrow={true}
          handleChangeDate={handleChangeDate as any}
          handleBlurDate={handleChangeDate as any}
          from={userStatsMonthlyFilter.startMonth}
          to={userStatsMonthlyFilter.endMonth}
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
        />
      </div>
    </>
  );
};

export default OverallStatisticsMonthly;
