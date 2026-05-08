import SelectBox from "@/app/components/bases/SelectBox";
import DatePicker2 from "@/app/components/commons/DatePicker2";
import { HOURLY } from "@/app/constants/constant";
import { useAppDispatch, useAppSelector } from "@/app/hooks/common";
import { formatIntBalance, formatPercentage, shortenString } from "@/app/utils/format";
import classNames from "classnames";
import { sum } from "lodash";
import moment from "moment";
import Link from "next/link";
import { useCallback, useEffect } from "react";
import { Button } from "../../../components/bases/Button";
import CustomTable, { CustomTableColumnDef } from "../../../components/commons/CustomTable";
import useLanguage from "../../admin/useLanguage";
import { IUserStats, IUserStatsDailyDataRequest } from "../types";
import useStatistics from "../useStatistics";
import { statisticsActions } from "../statisticsSlice";

const OverallStatisticsDaily = () => {
  const { getLanguage } = useLanguage();
  const dispatch = useAppDispatch();
  const { languagesSupport } = useAppSelector((state) => state.menuManagement);
  const { userStatList, userStatsFilter, fetchUserStatsDaily, updateUserDailyFilter } =
    useStatistics();
  const handleSearch = useCallback(
    (params?: Partial<IUserStatsDailyDataRequest>) => {
      fetchUserStatsDaily(params);
    },
    [fetchUserStatsDaily]
  );

  const handleChangeDate = useCallback(
    (data: { from?: string; to?: string }, isArrow?: boolean) => {
      updateUserDailyFilter(data);
      if (isArrow) {
        handleSearch({
          startDate: data.from,
          endDate: data.to,
        });
      }
    },
    [updateUserDailyFilter]
  );

  useEffect(() => {
    getLanguage();
  }, [getLanguage]);

  useEffect(() => {
    fetchUserStatsDaily();
  }, []);

  useEffect(() => {
    return () => {
      dispatch(statisticsActions.resetState());
    };
  }, [dispatch]);

  const STATS_COLUMNS: CustomTableColumnDef<IUserStats>[] = [
    {
      field: "date",
      headerName: "Date",
      colSpan: 1,
      rowSpan: 2,
      lineRow: 1,
      bodyAlign: "center",
      isStickyHeader: true,
      classNameCell: "!min-w-[162px] ",
      render: (rowItem) => {
        if (!rowItem.date) return "";
        return (
          <div className="flex items-center gap-2 justify-center">
            <div>{moment(rowItem.date).format("YYYY.MM.DD")}</div>
            <Link
              href={{
                pathname: "/statistics/overall-stats",
                query: {
                  tab: HOURLY,
                  date: moment(rowItem.date).format("YYYY-MM-DD"),
                },
              }}
            >
              <a
                className={classNames(
                  "text-[#000]",
                  moment(rowItem.date).format("ddd") === "Sat" && "!text-[#006dff]",
                  moment(rowItem.date).format("ddd") === "Sun" && "!text-[#DC413A]"
                )}
                target="_blank"
              >
                ({moment(rowItem.date).format("ddd")})
              </a>
            </Link>
          </div>
        );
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
      field: "activeUsers",
      headerName: "DAU",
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
      field: "date",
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
      field: "date",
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
      field: "date",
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
      (data: IUserStats[]) => formatIntBalance(sum(data.map((i) => Number(i.viewCount)))),
      // (data: IUserStats[]) => formatIntBalance(sum(data.map((i) => i.activeUsers))),
      () => "-",
      (data: IUserStats[]) => formatIntBalance(sum(data.map((i) => i.loginCount))),
      (data: IUserStats[]) => formatIntBalance(sum(data.map((i) => i.newRegistrations))),
      (data: IUserStats[]) => {
        const totalViews = sum(data.map((i) => Number(i.viewCount)));
        const totalRegistrations = sum(data.map((i) => Number(i.newRegistrations)));
        const rate = (Number(totalRegistrations) / (Number(totalViews) || 1)) * 100;
        return `${formatPercentage(rate)}%`;
      }, //Sign-up Rate
      (data: IUserStats[]) => formatIntBalance(sum(data.map((i) => i.deletedAccounts))), //Account Deletions
      (data: IUserStats[]) => formatIntBalance(sum(data.map((i) => i.adultVerifiedCount))), //Verified
      (data: IUserStats[]) => {
        const totalVerified = sum(data.map((i) => Number(i.adultVerifiedCount)));
        const totalRegister = sum(data.map((i) => Number(i.newRegistrations)));
        const rate = (Number(totalVerified) / (Number(totalRegister) || 1)) * 100;
        return `${formatPercentage(rate)}%`;
      }, //Verification Rate
      (data: IUserStats[]) => formatIntBalance(sum(data.map((i) => i.firstPurchaseAttemptCount))), //Purchase Attempt
      (data: IUserStats[]) => formatIntBalance(sum(data.map((i) => i.firstPurchaseCount))), //Purchase
      (data: IUserStats[]) => formatIntBalance(sum(data.map((i) => i.firstPurchaseAmount)), 0), //Amount
      (data: IUserStats[]) => {
        const totalPurchase = sum(data.map((i) => i.firstPurchaseCount));
        const totalRegister = sum(data.map((i) => i.newRegistrations));
        const rate = (Number(totalPurchase) / (Number(totalRegister) || 1)) * 100;
        return `${formatPercentage(rate)}%`;
      }, //Purchase Rate
      (data: IUserStats[]) => formatIntBalance(sum(data.map((i) => i.rePurchaseCount))), //Purchase
      (data: IUserStats[]) => formatIntBalance(sum(data.map((i) => i.rePurchaseAmount)), 0), //Amount
      (data: IUserStats[]) => {
        const totalPurchase = sum(data.map((i) => i.rePurchaseCount));
        const totalRegister = sum(data.map((i) => i.newRegistrations));
        const rate = (Number(totalPurchase) / (Number(totalRegister) || 1)) * 100;
        return `${formatPercentage(rate)}%`;
      }, //Purchase Rate
      (data: IUserStats[]) =>
        formatIntBalance(
          sum(data.map((i) => i.firstPurchaseCount)) + sum(data.map((i) => i.rePurchaseCount))
        ), //Purchase
      (data: IUserStats[]) =>
        formatIntBalance(
          sum(data.map((i) => i.firstPurchaseAmount)) + sum(data.map((i) => i.rePurchaseAmount)),
          0
        ), //Amount
      (data: IUserStats[]) => {
        const totalPurchase =
          sum(data.map((i) => i.firstPurchaseCount)) + sum(data.map((i) => i.rePurchaseCount));
        const totalRegister = sum(data.map((i) => i.newRegistrations));
        const rate = (Number(totalPurchase) / (Number(totalRegister) || 1)) * 100;
        return `${formatPercentage(rate)}%`;
      }, //Purchase Rate
      (data: IUserStats[]) => formatIntBalance(sum(data.map((i) => i.cancelledCount))), //Cancelled Count
      (data: IUserStats[]) => formatIntBalance(sum(data.map((i) => i.cancelledAmount)), 0), //Cancelled Amount
      (data: IUserStats[]) => formatIntBalance(sum(data.map((i) => i.refundCount))), //Refund Count
      (data: IUserStats[]) => formatIntBalance(sum(data.map((i) => i.refundAmount)), 0), //Refund Amount
    ];
  }, []);

  return (
    <>
      <div className="flex items-center">
        <SelectBox
          defaultValue={userStatsFilter.language}
          options={[
            { label: "All", value: "" },
            ...languagesSupport.map((item) => ({ label: item.name, value: item.code })),
          ]}
          onChange={(value) => updateUserDailyFilter?.({ language: value.toString() })}
          customClassName="text-[14px] w-[200px] mr-4"
          placeholder="Language"
        />
        <div>Select Month</div>
        <DatePicker2
          hasFromTo={true}
          hasArrow={true}
          handleChangeDate={handleChangeDate}
          handleBlurDate={handleChangeDate}
          from={userStatsFilter.from}
          to={userStatsFilter.to}
          customClass={"justify-start"}
          noValidateToCurrent={true}
          arrowForDate={userStatsFilter.from === userStatsFilter.to}
        />
        <Button
          onClick={() => handleSearch()}
          className="btn-primary font-input px-3 py-[10px] rounded-lg"
        >
          Search
        </Button>
      </div>
      {/* {errorMsg && (
        <div className="mt-3 h-[24px]">
          <div className="text-[#D72E33] text-[14px]">{errorMsg}</div>
        </div>
      )} */}

      <CustomTable
        classNameRoot="mt-5"
        columns={STATS_COLUMNS}
        rows={userStatList.map((i, index) => ({ ...i, id: `${index}-${i.date}` }))}
        customClass="max-h-[70vh] !border-t-[1px] !border-l-[1px] !border-[#1717171a]"
        customClassTable="!border-separate !border-spacing-0 !border-0"
        hoverLineTable={true}
        rowEndDecorator={renderTotal()}
        rowEndDecoratorClassName="first:text-center text-right"
      />
      {/* <CustomTable
          listHeader={listHeader}
          listBody={listBody}
          isStickyHeader={true}
          customClass="max-h-[70vh] !border-t-[1px] !border-l-[1px] !border-[#1717171a]"
          customClassTable="!border-separate !border-spacing-0 !border-0"
          hoverLineTable={true}
        /> */}
    </>
  );
};

export default OverallStatisticsDaily;
