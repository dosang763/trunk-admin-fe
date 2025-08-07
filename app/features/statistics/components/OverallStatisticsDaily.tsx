import SelectBox from "@/app/components/bases/SelectBox";
import classNames from "classnames";
import { sum } from "lodash";
import moment from "moment";
import Link from "next/link";
import { useCallback, useEffect } from "react";
import { Button } from "../../../components/bases/Button";
import CustomTable, { CustomTableColumnDef } from "../../../components/commons/CustomTable";
import DatePicker from "../../../components/commons/DatePicker";
import useLanguage from "../../admin/useLanguage";
import { IUserStats, IUserStatsDailyDataRequest } from "../types";
import useStatistics from "../useStatistics";

const OverallStatisticsDaily = () => {
  const { languageManagementList, getLanguage } = useLanguage();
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
      field: "totalViews",
      headerName: "Views",
      colSpan: 1,
      rowSpan: 2,
      lineRow: 1,
      bodyAlign: "right",
    },
    {
      field: "totalViews",
      headerName: "DAU",
      colSpan: 1,
      rowSpan: 2,
      lineRow: 1,
      bodyAlign: "right",
    },
    {
      field: "date",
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
      field: "date",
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
      field: "date",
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
      field: "date",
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
      field: "date",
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
      field: "date",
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
      field: "date",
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
      field: "date",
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
      field: "date",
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
      field: "date",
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
      field: "date",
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
      field: "date",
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
      field: "date",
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
      (data: IUserStats[]) => sum(data.map((i) => i.totalViews)),
      (data: IUserStats[]) => sum(data.map((i) => i.userActive)),
      () => <></>,
      (data: IUserStats[]) => sum(data.map((i) => i.signup)),
      (data: IUserStats[]) => sum(data.map((i) => i.signupRate)),
      (data: IUserStats[]) => sum(data.map((i) => i.deleteAccount)),
    ];
  }, []);
  return (
    <>
      <div className="flex items-center">
        <SelectBox
          defaultValue={userStatsFilter.language}
          options={[{ value: "All", id: -1 }, ...languageManagementList].map((i) => ({
            label: i.value,
            value: i.id,
          }))}
          onChange={(value) => updateUserDailyFilter?.({ language: value as number })}
          customClassName="text-[14px] w-[200px] mr-4"
          placeholder="Language"
        />
        <div>Select Month</div>
        <DatePicker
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
