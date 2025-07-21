import moment from "moment";
import { useCallback, useEffect, useState } from "react";
import useStatistics from "../useStatistics";
import CustomTable, { CustomTableColumnDef } from "@/app/components/commons/CustomTable";
import DatePicker from "@/app/components/commons/DatePicker";
import { Button } from "@/app/components/bases/Button";
import useLanguage from "../../admin/useLanguage";
import { convertDateNumber } from "@/app/utils/format";
import SearchFilterRanking from "./SearchFilterRanking";
import useModal from "../../modal/useModal";

const RankingStats = () => {
  const { usageStatsFilter, updateFilter } = useStatistics();
  const { languageManagementList, getLanguage } = useLanguage();
  const { openModal } = useModal();
  const [errorMsg] = useState<string>("");

  // const getDataBaseOnDate = useCallback(() => {
  //   const rangeOfDate =
  //     (moment(filtersDailyAfterSearch.to).valueOf() -
  //       moment(filtersDailyAfterSearch.from).valueOf()) /
  //     1000 /
  //     60 /
  //     60 /
  //     24;
  //   return rangeOfDate;
  // }, [filtersDailyAfterSearch.to, filtersDailyAfterSearch.from]);

  // const validateDateInput = useCallback(() => {
  //   const rangeOfDate = getDataBaseOnDate();
  //   return rangeOfDate < MAX_DATE;
  // }, [getDataBaseOnDate]);

  // const handleSearch = useCallback(() => {
  //   const validate = validateDateInput();
  //   setErrorMsg(validate ? "" : "Maximum filtered period: 90 days");
  //   if (validate) {
  //     dispatch(adminOverallStatisticsActions.handleChangeStateSearch(true));
  //   }
  // }, [validateDateInput, dispatch]);

  const handleChangeDate = useCallback(
    (value: string, key: string, isArrow?: boolean) => {
      updateFilter({
        [key]: value,
      });
      if (isArrow) {
        // handleSearch();
      }
    },
    [updateFilter]
  );

  const generateDateString = useCallback((previousDate: string) => {
    const maxDay = moment(previousDate.toString()).endOf("month").format("DD");
    const [year, month, day] = previousDate.split("-");
    const date = `${+month === 12 && +day === +maxDay ? +year + 1 : year}-${
      +day === +maxDay ? convertDateNumber(+month === 12 ? "01" : +month + 1) : month
    }-${+day === +maxDay ? "01" : convertDateNumber(+day + 1)}`;
    return moment(date).format("YYYY-MM-DD");
  }, []);

  const generateArrayDate = useCallback(() => {
    // const row = getDataBaseOnDate() + 1;
    // let previousDate = filtersDailyAfterSearch.from,
    //   date = "";
    // const newArr = Array(row)
    //   .fill(generateDefaultBodyRow())
    //   .map((ele, index) => {
    //     if (index !== 0) {
    //       date = generateDateString(previousDate);
    //       previousDate = date;
    //     }
    //     return {
    //       ...ele,
    //       Date: index === 0 ? filtersDailyAfterSearch.from : date,
    //     };
    //   });
    // return newArr.reverse();
  }, [generateDateString]);

  const handleSearch = () => {};
  useEffect(() => {
    getLanguage();
  }, []);

  const STATS_COLUMNS: CustomTableColumnDef<{ id: number }>[] = [
    {
      field: "id",
      headerName: "Rank",
      bodyAlign: "right",
    },
    {
      field: "id",
      headerName: "Title",
      bodyAlign: "right",
    },
    {
      field: "id",
      headerName: "Release Date",
      bodyAlign: "right",
    },
    {
      field: "id",
      headerName: "Type",
      bodyAlign: "right",
    },
    {
      field: "id",
      headerName: "Update Day",
      bodyAlign: "right",
    },
    {
      field: "id",
      headerName: "Episodes",
      bodyAlign: "right",
    },
    {
      field: "id",
      headerName: "Author",
      bodyAlign: "right",
    },
    {
      field: "id",
      headerName: "Series",
      bodyAlign: "right",
    },
    {
      field: "id",
      headerName: "Genre",
      bodyAlign: "right",
    },
    {
      field: "id",
      headerName: "Exclusivity",
      bodyAlign: "right",
    },
    {
      field: "id",
      headerName: "Free Episodes Read",
      bodyAlign: "right",
    },
    {
      field: "id",
      headerName: "Paid Episodes Read",
      bodyAlign: "right",
    },
    {
      field: "id",
      headerName: "Total Episodes Read",
      bodyAlign: "right",
    },
    {
      field: "id",
      headerName: "Details",
      bodyAlign: "right",
      render(rowItem) {
        return (
          <Button
            className="btn btn-md btn-primary"
            onClick={() =>
              openModal({
                type: "popup/detail-contents-stats",
                propsState: {
                  userId: rowItem.id,
                },
              })
            }
          >
            View
          </Button>
        );
      },
    },
  ];

  return (
    <>
      <div className="flex flex-col items-start gap-5">
        <div className="flex items-center">
          <div>Select Month</div>
          <DatePicker
            hasFromTo={true}
            hasArrow={true}
            // handleChangeDate={handleChangeDate}
            // handleBlurDate={handleChangeDate}
            from={usageStatsFilter.from}
            to={usageStatsFilter.to}
            customClass={"justify-start"}
            noValidateToCurrent={true}
            arrowForDate={usageStatsFilter.from === usageStatsFilter.to}
          />
          <Button
            onClick={handleSearch}
            className="btn-primary font-input px-3 py-[10px] rounded-lg ml-5"
          >
            Search
          </Button>
        </div>
        <SearchFilterRanking />
      </div>
      {errorMsg && (
        <div className="mt-3 h-[24px]">
          <div className="text-[#D72E33] text-[14px]">{errorMsg}</div>
        </div>
      )}

      <div className="mt-5">
        <div>Total : 4</div>
        <CustomTable columns={STATS_COLUMNS} rows={[{ id: 1 }, { id: 2 }]} />
      </div>
    </>
  );
};

export default RankingStats;
