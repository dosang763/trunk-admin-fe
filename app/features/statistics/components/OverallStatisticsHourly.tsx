import { useCallback, useEffect } from "react";
import { useAppDispatch } from "@/app/hooks/common";
import { Button } from "@/app/components/bases/Button";
import DatePicker from "@/app/components/commons/DatePicker";
import CustomTable, { CustomTableColumnDef } from "@/app/components/commons/CustomTable";
import { IUserStatsHourly, IUserStatsHourlyDataRequest } from "../types";
import useStatistics from "../useStatistics";
import { sum } from "@/app/utils/utils";
import SelectBox from "@/app/components/bases/SelectBox";
import useLanguage from "../../admin/useLanguage";

const OverallStatisticsHourly = () => {
  const dispatch = useAppDispatch();
  const {
    userStatHourlyList,
    userStatsHourlyFilter,
    updateUserHourlyFilter,
    fetchUserStatsHourly,
  } = useStatistics();
  const { languageManagementList, getLanguage } = useLanguage();

  console.log(userStatHourlyList);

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
      field: "date",
      headerName: "Sign-ups",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 2,
      bodyAlign: "right",
      render() {
        return <>0</>;
      },
    },
    {
      field: "date",
      headerName: "Sign-up Rate",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 2,
      bodyAlign: "right",
      render() {
        return <>0.00%</>;
      },
    },
    {
      field: "deletedAccounts",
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
      field: "adultVerifiedCount",
      headerName: "Verified",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 2,
      bodyAlign: "right",
    },
    {
      field: "adultVerifiedCount",
      headerName: "Verification Rate",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 2,
      bodyAlign: "right",
      render() {
        return <>0</>;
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
    },
    {
      field: "firtPurchaseCount",
      headerName: "Purchase",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 2,
      bodyAlign: "right",
    },
    {
      field: "firstPurchaseAmount",
      headerName: "Amount",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 2,
      bodyAlign: "right",
    },
    {
      field: "firstPurchaseAmount",
      headerName: "Purchase Rate",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 2,
      bodyAlign: "right",
      render() {
        return <>0.00%</>;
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
    },
    {
      field: "rePurchaseAmount",
      headerName: "Amount",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 2,
      bodyAlign: "right",
    },
    {
      field: "rePurchaseAmount",
      headerName: "Purchase Rate",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 2,
      bodyAlign: "right",
      render() {
        return <>0</>;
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
      render() {
        return <>0</>;
      },
    },
    {
      field: "date",
      headerName: "Amount",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 2,
      bodyAlign: "right",
      render() {
        return <>0</>;
      },
    },
    {
      field: "date",
      headerName: "Purchase Rate",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 2,
      bodyAlign: "right",
      render() {
        return <>0.00%</>;
      },
    },
  ];
  const renderTotal = useCallback(() => {
    return [
      () => <div>Total</div>,
      (data: IUserStatsHourly[]) => sum(...data.map((i) => sum(0))),
      (data: IUserStatsHourly[]) => sum(...data.map((i) => sum(i.loginCount))),
      (data: IUserStatsHourly[]) => sum(...data.map((i) => 0)),
      (data: IUserStatsHourly[]) => sum(...data.map((i) => 0)),
      (data: IUserStatsHourly[]) => sum(...data.map((i) => i.deletedAccounts)),
      (data: IUserStatsHourly[]) => sum(...data.map((i) => sum(i.adultVerifiedCount))),
      (data: IUserStatsHourly[]) => sum(...data.map((i) => sum(0))),
      (data: IUserStatsHourly[]) => sum(...data.map((i) => sum(i.firstPurchaseAttemptCount))),
      (data: IUserStatsHourly[]) => sum(...data.map((i) => sum(i.firtPurchaseCount))),
      (data: IUserStatsHourly[]) => sum(...data.map((i) => sum(i.firstPurchaseAmount))),
      (data: IUserStatsHourly[]) => sum(...data.map((i) => sum(0))),
      (data: IUserStatsHourly[]) => sum(...data.map((i) => sum(i.rePurchaseCount))),
      (data: IUserStatsHourly[]) => sum(...data.map((i) => sum(i.rePurchaseAmount))),
      (data: IUserStatsHourly[]) => sum(...data.map((i) => sum(i.rePurchaseAttemptCount))),
      (data: IUserStatsHourly[]) => sum(...data.map((i) => sum(0))),
      (data: IUserStatsHourly[]) => sum(...data.map((i) => sum(0))),
      (data: IUserStatsHourly[]) => sum(...data.map((i) => sum(0))),
      (data: IUserStatsHourly[]) => sum(...data.map((i) => sum(0))),
    ];
  }, []);
  useEffect(() => {
    getLanguage();
  }, [getLanguage]);

  return (
    <>
      <div className="flex items-center">
        <SelectBox
          defaultValue={userStatsHourlyFilter.language}
          options={[{ value: "All", id: "" }, ...languageManagementList].map((i) => ({
            label: i.value,
            value: i.id,
          }))}
          onChange={(value) => updateUserHourlyFilter?.({ language: value })}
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
