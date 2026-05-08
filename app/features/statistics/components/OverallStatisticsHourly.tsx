import { Button } from "@/app/components/bases/Button";
import SelectBox from "@/app/components/bases/SelectBox";
import CustomTable, { CustomTableColumnDef } from "@/app/components/commons/CustomTable";
import DatePicker2 from "@/app/components/commons/DatePicker2";
import { useAppDispatch, useAppSelector } from "@/app/hooks/common";
import { formatIntBalance, formatPercentage, shortenString } from "@/app/utils/format";
import dayjs from "dayjs";
import { sum } from "lodash";
import { useRouter } from "next/router";
import { useCallback, useEffect, useMemo } from "react";
import useLanguage from "../../admin/useLanguage";
import { IUserStatsHourly, IUserStatsHourlyDataRequest } from "../types";
import useStatistics from "../useStatistics";

const OverallStatisticsHourly = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const {
    userStatHourlyList,
    userStatsHourlyFilter,
    updateUserHourlyFilter,
    fetchUserStatsHourly,
  } = useStatistics();

  const { getLanguage } = useLanguage();
  const { languagesSupport } = useAppSelector((state) => state.menuManagement);
  const userStatHourlyListSort = useMemo(() => {
    if (userStatHourlyList?.length === 0) return [];
    return [...userStatHourlyList].sort((a, b) => b.hour - a.hour);
  }, [userStatHourlyList]);

  const handleSearch = useCallback(
    (params?: Partial<IUserStatsHourlyDataRequest>) => {
      fetchUserStatsHourly(params);
    },
    [fetchUserStatsHourly]
  );

  const handleChangeDate = useCallback(
    (date: { from?: string; to?: string }, isArrow?: boolean) => {
      updateUserHourlyFilter({ date: date.from });
      if (isArrow) {
        handleSearch({ date: date.from });
      }
    },
    [dispatch, handleSearch]
  );

  const STATS_COLUMNS: CustomTableColumnDef<IUserStatsHourly>[] = [
    {
      field: "hour",
      headerName: "Time",
      colSpan: 1,
      rowSpan: 2,
      lineRow: 1,
      bodyAlign: "center",
      isStickyHeader: true,
      render(rowItem) {
        return <>{`${rowItem.hour}~${rowItem.hour + 1}`}</>;
      },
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
      field: "date",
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
      field: "date",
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
      field: "date",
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
      field: "date",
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
      field: "date",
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
      field: "date",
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
      field: "date",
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
      field: "date",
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
      (data: IUserStatsHourly[]) => formatIntBalance(sum(data.map((i) => Number(i.viewCount)))), //Views
      (data: IUserStatsHourly[]) => formatIntBalance(sum(data.map((i) => i.loginCount))), //Login
      (data: IUserStatsHourly[]) =>
        formatIntBalance(sum(data.map((i) => Number(i.newRegistrations)))), //Sign-ups
      (data: IUserStatsHourly[]) => {
        const totalViews = sum(data.map((i) => Number(i.viewCount)));
        const totalRegistrations = sum(data.map((i) => Number(i.newRegistrations)));
        const rate = (Number(totalRegistrations) / (Number(totalViews) || 1)) * 100;
        return `${formatPercentage(rate)}%`;
      }, //Sign-up Rate
      (data: IUserStatsHourly[]) => formatIntBalance(sum(data.map((i) => i.deletedAccounts))), //Account Deletions
      (data: IUserStatsHourly[]) => formatIntBalance(sum(data.map((i) => i.adultVerifiedCount))), //Verified
      (data: IUserStatsHourly[]) => {
        const totalVerified = sum(data.map((i) => Number(i.adultVerifiedCount)));
        const totalRegister = sum(data.map((i) => Number(i.newRegistrations)));
        const rate = (Number(totalVerified) / (Number(totalRegister) || 1)) * 100;
        return `${formatPercentage(rate)}%`;
      }, //Verification Rate
      (data: IUserStatsHourly[]) =>
        formatIntBalance(sum(data.map((i) => i.firstPurchaseAttemptCount))), //Purchase Attempt
      (data: IUserStatsHourly[]) => formatIntBalance(sum(data.map((i) => i.firstPurchaseCount))), //Purchase
      (data: IUserStatsHourly[]) =>
        formatIntBalance(sum(data.map((i) => i.firstPurchaseAmount)), 0), //Amount
      (data: IUserStatsHourly[]) => {
        const totalPurchase = sum(data.map((i) => i.firstPurchaseCount));
        const totalRegister = sum(data.map((i) => i.newRegistrations));
        const rate = (Number(totalPurchase) / (Number(totalRegister) || 1)) * 100;
        return `${formatPercentage(rate)}%`;
      }, //Purchase Rate
      (data: IUserStatsHourly[]) => formatIntBalance(sum(data.map((i) => i.rePurchaseCount))), //Purchase
      (data: IUserStatsHourly[]) => formatIntBalance(sum(data.map((i) => i.rePurchaseAmount)), 0), //Amount
      (data: IUserStatsHourly[]) => {
        const totalPurchase = sum(data.map((i) => i.rePurchaseCount));
        const totalRegister = sum(data.map((i) => i.newRegistrations));
        const rate = (Number(totalPurchase) / (Number(totalRegister) || 1)) * 100;
        return `${formatPercentage(rate)}%`;
      }, //Purchase Rate
      (data: IUserStatsHourly[]) =>
        formatIntBalance(
          sum(data.map((i) => i.firstPurchaseCount)) + sum(data.map((i) => i.rePurchaseCount))
        ), //Purchase
      (data: IUserStatsHourly[]) =>
        formatIntBalance(
          sum(data.map((i) => i.firstPurchaseAmount)) + sum(data.map((i) => i.rePurchaseAmount)),
          0
        ), //Amount
      (data: IUserStatsHourly[]) => {
        const totalPurchase =
          sum(data.map((i) => i.firstPurchaseCount)) + sum(data.map((i) => i.rePurchaseCount));
        const totalRegister = sum(data.map((i) => i.newRegistrations));
        const rate = (Number(totalPurchase) / (Number(totalRegister) || 1)) * 100;
        return `${formatPercentage(rate)}%`;
      }, //Purchase Rate
      (data: IUserStatsHourly[]) => formatIntBalance(sum(data.map((i) => i.cancelledCount))), //Cancelled Count
      (data: IUserStatsHourly[]) => formatIntBalance(sum(data.map((i) => i.cancelledAmount)), 0), //Cancelled Amount
      (data: IUserStatsHourly[]) => formatIntBalance(sum(data.map((i) => i.refundCount))), //Refund Count
      (data: IUserStatsHourly[]) => formatIntBalance(sum(data.map((i) => i.refundAmount)), 0), //Refund Amount
    ];
  }, []);
  useEffect(() => {
    getLanguage();
  }, [getLanguage]);
  useEffect(() => {
    const currentDate = dayjs().format("YYYY-MM-DD");
    const dateFromQuery = (router.query.date as string) || currentDate;

    fetchUserStatsHourly({
      date: dateFromQuery,
    });
    updateUserHourlyFilter({ date: dateFromQuery });
  }, [router.query.date]);

  return (
    <>
      <div className="flex items-center">
        <SelectBox
          defaultValue={userStatsHourlyFilter.language}
          options={[
            { label: "All", value: "" },
            ...languagesSupport.map((item) => ({ label: item.name, value: item.code })),
          ]}
          onChange={(value) => updateUserHourlyFilter?.({ language: value.toString() })}
          customClassName="text-[14px] w-[200px] mr-4"
          placeholder="Language"
        />
        <div>Select Day</div>
        <DatePicker2
          hasFromTo={false}
          hasArrow={true}
          handleChangeDate={handleChangeDate}
          handleBlurDate={handleChangeDate}
          from={userStatsHourlyFilter.date}
          customClass={"justify-start"}
          arrowForDate={true}
        />
        <Button
          onClick={() => handleSearch()}
          className="btn-primary font-input px-3 py-[10px] rounded-lg"
        >
          Search
        </Button>
      </div>
      <div className="mt-3 h-[24px]">
        {/* {errorMsg && <div className="text-[#D72E33] text-[14px]">{errorMsg}</div>} */}
      </div>

      <div className="mt-5">
        <CustomTable
          classNameRoot="mt-5"
          columns={STATS_COLUMNS}
          rows={userStatHourlyListSort.map((i, index) => ({ ...i, id: `${index}-${i.hour}` }))}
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

export default OverallStatisticsHourly;
