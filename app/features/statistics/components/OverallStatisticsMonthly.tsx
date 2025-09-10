import { Button } from "@/app/components/bases/Button";
import CustomTable, { CustomTableColumnDef } from "@/app/components/commons/CustomTable";
import DatePicker2 from "@/app/components/commons/DatePicker2";
import { sum } from "@/app/utils/utils";
import { useCallback, useEffect } from "react";
import { IUserStatsMonthly, IUserStatsMonthlyDataRequest } from "../types";
import useStatistics from "../useStatistics";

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
      field: "totalViews",
      headerName: "Views",
      colSpan: 1,
      rowSpan: 2,
      lineRow: 1,
      bodyAlign: "right",
    },
    {
      field: "month",
      headerName: "MAU",
      colSpan: 1,
      rowSpan: 2,
      lineRow: 1,
      bodyAlign: "right",
      render() {
        return <></>;
      },
    },
    {
      field: "totalViews",
      headerName: "Login",
      colSpan: 1,
      rowSpan: 2,
      lineRow: 1,
      bodyAlign: "right",
      render() {
        return <></>;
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
      field: "signup",
      headerName: "Sign-ups",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 2,
      bodyAlign: "right",
    },
    {
      field: "signupRate",
      headerName: "Sign-up Rate",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 2,
      bodyAlign: "right",
    },
    {
      field: "deleteAccount",
      headerName: "Account Deletions",
      colSpan: 1,
      rowSpan: 2,
      lineRow: 1,
      bodyAlign: "right",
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
      field: "totalViews",
      headerName: "Verified",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 2,
      bodyAlign: "right",
      render() {
        return <></>;
      },
    },
    {
      field: "totalViews",
      headerName: "Verification Rate",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 2,
      bodyAlign: "right",
      render() {
        return <></>;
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
      field: "totalViews",
      headerName: "Purchase Attempt",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 2,
      bodyAlign: "right",
      render() {
        return <></>;
      },
    },
    {
      field: "totalViews",
      headerName: "Purchase",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 2,
      bodyAlign: "right",
      render() {
        return <></>;
      },
    },
    {
      field: "totalViews",
      headerName: "Amount",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 2,
      bodyAlign: "right",
      render() {
        return <></>;
      },
    },
    {
      field: "totalViews",
      headerName: "Purchase Rate",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 2,
      bodyAlign: "right",
      render() {
        return <></>;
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
      field: "totalViews",
      headerName: "Purchase",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 2,
      bodyAlign: "right",
      render() {
        return <></>;
      },
    },
    {
      field: "totalViews",
      headerName: "Amount",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 2,
      bodyAlign: "right",
      render() {
        return <></>;
      },
    },
    {
      field: "totalViews",
      headerName: "Purchase Rate",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 2,
      bodyAlign: "right",
      render() {
        return <></>;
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
      field: "totalViews",
      headerName: "Purchase",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 2,
      bodyAlign: "right",
      render() {
        return <></>;
      },
    },
    {
      field: "totalViews",
      headerName: "Amount",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 2,
      bodyAlign: "right",
      render() {
        return <></>;
      },
    },
    {
      field: "totalViews",
      headerName: "Purchase Rate",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 2,
      bodyAlign: "right",
      render() {
        return <></>;
      },
    },
  ];
  const renderTotal = useCallback(() => {
    return [
      () => <div>Total</div>,
      (data: IUserStatsMonthly[]) => sum(...data.map((i) => sum(i.totalViews))),
      () => <></>,
      () => <></>,
      (data: IUserStatsMonthly[]) => sum(...data.map((i) => i.signup)),
      (data: IUserStatsMonthly[]) => sum(...data.map((i) => i.signupRate)),
      (data: IUserStatsMonthly[]) => sum(...data.map((i) => i.deleteAccount)),
    ];
  }, []);

  useEffect(() => {
    fetchUserStatsMonthly();
  }, []);

  console.log(userStatMonthlyList);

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
