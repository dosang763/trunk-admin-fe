import { Button } from "@/app/components/bases/Button";
import SelectBox from "@/app/components/bases/SelectBox";
import CustomTable, { CustomTableColumnDef } from "@/app/components/commons/CustomTable";
import DatePicker from "@/app/components/commons/DatePicker";
import { useAppDispatch } from "@/app/hooks/common";
import { formatIntBalance, shortenString } from "@/app/utils/format";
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

  const { languageManagementList, getLanguage } = useLanguage();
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
    (value: string | { from?: string; to?: string }, key?: string, isArrow?: boolean) => {
      // Handle both old format (object) and new format (string, key, isArrow)
      let dateValue: string;
      let isArrowClick: boolean;

      if (typeof value === "string") {
        // New format from DatePicker: (value, key, isArrow)
        dateValue = value;
        isArrowClick = isArrow || false;
      } else {
        // Old format: (date, isArrow)
        dateValue = value.from || "";
        isArrowClick = isArrow || false;
      }

      updateUserHourlyFilter({ date: dateValue });
      if (isArrowClick) {
        handleSearch({ date: dateValue });
      }
    },
    [updateUserHourlyFilter, handleSearch]
  );

  const STATS_COLUMNS: CustomTableColumnDef<IUserStatsHourly>[] = [
    {
      field: "hour",
      headerName: "Time",
      colSpan: 1,
      rowSpan: 2,
      lineRow: 1,
      bodyAlign: "right",
      isStickyHeader: true,
      render(rowItem) {
        return <>{`${rowItem.hour}~${rowItem.hour + 1}`}</>;
      },
    },
    {
      field: "date",
      headerName: "Views",
      colSpan: 1,
      rowSpan: 2,
      lineRow: 1,
      bodyAlign: "right",
      render() {
        return <>0</>;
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
        const value = ((+rowItem.newRegistrations / 1) * 100).toFixed(2);
        return <>{shortenString((+value).toFixed(2).toString(), 10, true)}%</>;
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
        const value = (+rowItem.adultVerifiedCount / (+rowItem.newRegistrations || 1)) * 100;
        return <>{shortenString((+value).toFixed(2).toString(), 10, true)}%</>;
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
      field: "firtPurchaseCount",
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
      field: "firstPurchaseAmount",
      headerName: "Purchase Rate",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 2,
      bodyAlign: "right",
      render(rowItem) {
        const value = (+rowItem.firtPurchaseCount / (+rowItem.newRegistrations || 1)) * 100;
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
      field: "date",
      headerName: "Purchase",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 2,
      bodyAlign: "right",
      render(rowItem) {
        const value = +rowItem.firtPurchaseCount + +rowItem.rePurchaseCount;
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
        return <>{formatIntBalance(value)}</>;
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
        const totalPurchase = +rowItem.firtPurchaseCount + +rowItem.rePurchaseCount;
        const value = (totalPurchase / (+rowItem.newRegistrations || 1)) * 100;
        return <>{shortenString((+value).toFixed(2).toString(), 10, true)}%</>;
      },
    },
  ];
  const renderTotal = useCallback(() => {
    return [
      () => <div>Total</div>,
      (data: IUserStatsHourly[]) => sum(data.map((i) => 0)), //Views
      (data: IUserStatsHourly[]) => sum(data.map((i) => i.loginCount)), //Login
      (data: IUserStatsHourly[]) => sum(data.map((i) => 0)), //Sign-ups
      (data: IUserStatsHourly[]) => {
        const totalRegister = sum(data.map((i) => i.newRegistrations));
        const totalViewers = 0 || 1;
        return `${shortenString(
          ((totalRegister / totalViewers) * 100).toFixed(2).toString(),
          10,
          true
        )}%`;
      }, //Sign-up Rate
      (data: IUserStatsHourly[]) => sum(data.map((i) => i.deletedAccounts)), //Account Deletions
      (data: IUserStatsHourly[]) => sum(data.map((i) => i.adultVerifiedCount)), //Verified
      (data: IUserStatsHourly[]) => {
        const totalVerified = sum(data.map((i) => i.adultVerifiedCount));
        const totalRegister = sum(data.map((i) => i.newRegistrations));
        return `${shortenString(
          ((totalVerified / (totalRegister || 1)) * 100).toFixed(2).toString(),
          10,
          true
        )}%`;
      }, //Verification Rate
      (data: IUserStatsHourly[]) => sum(data.map((i) => i.firstPurchaseAttemptCount)), //Purchase Attempt
      (data: IUserStatsHourly[]) => sum(data.map((i) => i.firtPurchaseCount)), //Purchase
      (data: IUserStatsHourly[]) => sum(data.map((i) => i.firstPurchaseAmount)), //Amount
      (data: IUserStatsHourly[]) => {
        const totalPurchase = sum(data.map((i) => i.firtPurchaseCount));
        const totalRegister = sum(data.map((i) => i.newRegistrations));
        return `${shortenString(
          ((totalPurchase / (totalRegister || 1)) * 100).toFixed(2).toString(),
          10,
          true
        )}%`;
      }, //Purchase Rate
      (data: IUserStatsHourly[]) => sum(data.map((i) => i.rePurchaseCount)), //Purchase
      (data: IUserStatsHourly[]) => sum(data.map((i) => i.rePurchaseAmount)), //Amount
      (data: IUserStatsHourly[]) => {
        const totalPurchase = sum(data.map((i) => i.rePurchaseCount));
        const totalRegister = sum(data.map((i) => i.newRegistrations));
        return `${shortenString(
          ((totalPurchase / (totalRegister || 1)) * 100).toFixed(2).toString(),
          10,
          true
        )}%`;
      }, //Purchase Rate
      (data: IUserStatsHourly[]) =>
        sum(data.map((i) => i.firtPurchaseCount)) + sum(data.map((i) => i.rePurchaseCount)), //Purchase
      (data: IUserStatsHourly[]) =>
        sum(data.map((i) => i.firstPurchaseAmount)) + sum(data.map((i) => i.rePurchaseAmount)), //Amount
      (data: IUserStatsHourly[]) => {
        const totalPurchase =
          sum(data.map((i) => i.firtPurchaseCount)) + sum(data.map((i) => i.rePurchaseCount));
        const totalRegister = sum(data.map((i) => i.newRegistrations));
        return `${shortenString(
          ((totalPurchase / (totalRegister || 1)) * 100).toFixed(2).toString(),
          10,
          true
        )}%`;
      }, //Purchase Rate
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
          options={[{ language: "All", value: "" }, ...languageManagementList].map((i) => ({
            label: i.language,
            value: i.value,
          }))}
          onChange={(value) => updateUserHourlyFilter?.({ language: value.toString() })}
          customClassName="text-[14px] w-[200px] mr-4"
          placeholder="Language"
        />
        <div>Select Day</div>
        <DatePicker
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
        />
      </div>
    </>
  );
};

export default OverallStatisticsHourly;
