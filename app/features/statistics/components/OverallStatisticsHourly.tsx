import { useCallback } from "react";
import { useAppDispatch } from "@/app/hooks/common";
import { Button } from "@/app/components/bases/Button";
import DatePicker from "@/app/components/commons/DatePicker";
import CustomTable, { CustomTableColumnDef } from "@/app/components/commons/CustomTable";
import { IUserStatsHourly, IUserStatsHourlyDataRequest } from "../types";
import useStatistics from "../useStatistics";
import { sum } from "@/app/utils/utils";

const OverallStatisticsHourly = () => {
  const dispatch = useAppDispatch();
  const {
    userStatHourlyList,
    userStatsHourlyFilter,
    updateUserHourlyFilter,
    fetchUserStatsHourly,
  } = useStatistics();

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
      (data: IUserStatsHourly[]) => sum(...data.map((i) => sum(i.totalViews))),
      () => <></>,
      (data: IUserStatsHourly[]) => sum(...data.map((i) => i.signup)),
      (data: IUserStatsHourly[]) => sum(...data.map((i) => i.signupRate)),
      (data: IUserStatsHourly[]) => sum(...data.map((i) => i.deleteAccount)),
    ];
  }, []);

  return (
    <>
      <div className="flex items-center">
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
        {/* <CustomTable
          listHeader={listHeader}
          listBody={listBody}
          isStickyHeader={true}
          customClass="max-h-[70vh] !border-t-[1px] !border-l-[1px] !border-[#1717171a]"
          customClassTable="!border-separate !border-spacing-0 !border-0"
          hoverLineTable={true}
        /> */}
        <CustomTable
          classNameRoot="mt-5"
          columns={STATS_COLUMNS}
          rows={userStatHourlyList.map((i, index) => ({ ...i, id: `${index}-${i.hour}` }))}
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
