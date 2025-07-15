import { useCallback, useEffect, useState } from "react";
import useStatistics from "./useStatistics";
import CustomTable, { CustomTableColumnDef } from "@/app/components/commons/CustomTable";
import DatePicker from "@/app/components/commons/DatePicker";
import { Button } from "@/app/components/bases/Button";
import SelectBox from "@/app/components/bases/SelectBox";
import useLanguage from "../admin/useLanguage";
import { IUsageStats } from "./types";
import { BigNumber } from "bignumber.js";
import { formatDate } from "@/app/utils/formatDate";

const UsageStats = () => {
  const { usageStatList, usageStatsFilter, updateFilter, fetchUsageStatList } = useStatistics();
  const { languageManagementList, getLanguage } = useLanguage();
  const [errorMsg] = useState<string>("");

  useEffect(() => {
    fetchUsageStatList();
  }, []);

  const handleChangeDate = useCallback(
    (value: string, key: string) => {
      updateFilter({
        [key]: value,
      });
    },
    [updateFilter]
  );

  const sum = (...args: (number | string)[]) => {
    return args.reduce((a, b) => new BigNumber(a).plus(new BigNumber(b)).toNumber(), 0);
  };
  const handleSearch = () => {
    fetchUsageStatList();
  };
  useEffect(() => {
    getLanguage();
  }, []);

  const STATS_COLUMNS: CustomTableColumnDef<IUsageStats>[] = [
    {
      field: "date",
      headerName: "Date",
      colSpan: 1,
      rowSpan: 3,
      lineRow: 1,
      bodyAlign: "right",
      format(value) {
        return (
          <div className="whitespace-nowrap">
            {value ? formatDate(value as string, "YYYY.MM.DD (ddd)") : "-"}
          </div>
        );
      },
    },
    {
      field: "",
      headerName: "Episodes Read",
      colSpan: 9,
      rowSpan: 1,
      lineRow: 1,
      bodyAlign: "right",
    },
    {
      field: "",
      headerName: "Free Episodes Read",
      colSpan: 3,
      rowSpan: 1,
      lineRow: 2,
      bodyAlign: "right",
    },
    {
      field: "totalReads",
      headerName: "Total",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 3,
      bodyAlign: "right",
      render(rowItem) {
        return sum(rowItem.freeEpisodesRead.adult, rowItem.freeEpisodesRead.nonAdult).toString();
      },
    },
    {
      field: "freeEpisodesRead.adult",
      headerName: "Adult",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 3,
      bodyAlign: "right",
    },
    {
      field: "freeEpisodesRead.nonAdult",
      headerName: "Non-Adult",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 3,
      bodyAlign: "right",
    },
    {
      field: "",
      headerName: "Paid Episodes Read",
      colSpan: 3,
      rowSpan: 1,
      lineRow: 2,
      bodyAlign: "right",
    },
    {
      field: "date",
      headerName: "Total",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 3,
      bodyAlign: "right",
      render(rowItem) {
        return sum(rowItem.paidEpisodesRead.adult, rowItem.paidEpisodesRead.nonAdult).toString();
      },
    },
    {
      field: "paidEpisodesRead.adult",
      headerName: "Adult",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 3,
      bodyAlign: "right",
    },
    {
      field: "paidEpisodesRead.nonAdult",
      headerName: "Non-Adult",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 3,
      bodyAlign: "right",
    },
    {
      field: "",
      headerName: "Combined Episodes Read by Section",
      colSpan: 2,
      rowSpan: 1,
      lineRow: 2,
      bodyAlign: "right",
    },
    {
      field: "combinedBySection.adult",
      headerName: "Adult",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 3,
      bodyAlign: "right",
    },
    {
      field: "combinedBySection.nonAdult",
      headerName: "Non-Adult",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 3,
      bodyAlign: "right",
    },
    {
      field: "date",
      headerName: "Combined Total",
      colSpan: 1,
      rowSpan: 2,
      lineRow: 2,
      bodyAlign: "right",
      render(rowItem) {
        return sum(rowItem.combinedBySection.adult, rowItem.combinedBySection.nonAdult).toString();
      },
    },
  ];
  const renderTotal = useCallback(() => {
    return [
      () => <div>Total</div>,
      (data: IUsageStats[]) =>
        sum(...data.map((i) => sum(i.freeEpisodesRead.adult, i.freeEpisodesRead.nonAdult))),
      (data: IUsageStats[]) => sum(...data.map((i) => i.freeEpisodesRead.adult)),
      (data: IUsageStats[]) => sum(...data.map((i) => i.freeEpisodesRead.nonAdult)),
      (data: IUsageStats[]) =>
        sum(...data.map((i) => sum(i.paidEpisodesRead.adult, i.paidEpisodesRead.nonAdult))),
      (data: IUsageStats[]) => sum(...data.map((i) => i.paidEpisodesRead.adult)),
      (data: IUsageStats[]) => sum(...data.map((i) => i.paidEpisodesRead.nonAdult)),
      (data: IUsageStats[]) =>
        sum(...data.map((i) => sum(i.combinedBySection.adult, i.combinedBySection.nonAdult))),
      (data: IUsageStats[]) => sum(...data.map((i) => i.combinedBySection.adult)),
      (data: IUsageStats[]) => sum(...data.map((i) => i.combinedBySection.nonAdult)),
    ];
  }, []);

  return (
    <>
      <div className="flex items-center">
        <SelectBox
          defaultValue={usageStatsFilter.language}
          options={[{ value: "All", id: -1 }, ...languageManagementList].map((i) => ({
            label: i.value,
            value: i.id,
          }))}
          onChange={(value) => updateFilter?.({ language: value as number })}
          customClassName="text-[14px] w-[200px]"
          placeholder="Language"
        />
        <div className="ml-5">Select Month</div>
        <DatePicker
          hasFromTo={true}
          hasArrow={true}
          handleChangeDate={handleChangeDate}
          handleBlurDate={handleChangeDate}
          from={usageStatsFilter.from}
          to={usageStatsFilter.to}
          customClass={"justify-start"}
          noValidateToCurrent={true}
          arrowForDate={usageStatsFilter.from === usageStatsFilter.to}
        />
        <Button onClick={handleSearch} className="btn-primary font-input px-3 py-[10px] rounded-lg">
          Search
        </Button>
      </div>
      {errorMsg && (
        <div className="mt-3 h-[24px]">
          <div className="text-[#D72E33] text-[14px]">{errorMsg}</div>
        </div>
      )}

      <div className="mt-5">
        <CustomTable
          columns={STATS_COLUMNS}
          rows={usageStatList.map((i, index) => ({ ...i, id: index }))}
          rowEndDecorator={renderTotal()}
          hoverLineTable
        />
      </div>
    </>
  );
};

export default UsageStats;
