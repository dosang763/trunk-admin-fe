import { Button } from "@/app/components/bases/Button";
import SelectBox from "@/app/components/bases/SelectBox";
import CustomTable, { CustomTableColumnDef } from "@/app/components/commons/CustomTable";
import DatePicker2 from "@/app/components/commons/DatePicker2";
import { useAppSelector } from "@/app/hooks/common";
import { formatIntBalance } from "@/app/utils/format";
import { formatDate } from "@/app/utils/formatDate";
import { sum } from "@/app/utils/utils";
import classNames from "classnames";
import moment from "moment";
import { useCallback, useEffect, useState } from "react";
import useLanguage from "../../admin/useLanguage";
import { IUsageStats } from "../types";
import useStatistics from "../useStatistics";

const UsageStats = () => {
  const { usageStatList, usageStatsFilter, updateFilter, fetchUsageStatList } = useStatistics();
  const { getLanguage } = useLanguage();

  const { languagesSupport } = useAppSelector((state) => state.menuManagement);
  const [errorMsg] = useState<string>("");

  useEffect(() => {
    fetchUsageStatList();
  }, [usageStatsFilter]);

  const handleChangeDate = useCallback(
    (data: { from?: string; to?: string }) => {
      updateFilter({
        ...usageStatsFilter,
        from: data.from ?? usageStatsFilter.from,
        to: data.to ?? usageStatsFilter.to,
      });
    },
    [usageStatsFilter]
  );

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
      bodyAlign: "center",
      isStickyHeader: true,
      format(value) {
        return (
          <div className="whitespace-nowrap">
            {value ? (
              <>
                {formatDate(value as string, "YYYY.MM.DD")}{" "}
                <span
                  className={classNames(
                    "text-[#000]",
                    moment(value).format("ddd") === "Sat" && "!text-[#006dff]",
                    moment(value).format("ddd") === "Sun" && "!text-[#DC413A]"
                  )}
                >
                  ({moment(value).format("ddd")})
                </span>
              </>
            ) : (
              "-"
            )}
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
      field: "date",
      headerName: "Total",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 3,
      bodyAlign: "right",
      render(rowItem) {
        return sum(
          rowItem?.freeEpisodeViews?.adult || 0,
          rowItem?.freeEpisodeViews?.nonAdult || 0
        ).toString();
      },
    },
    {
      field: "freeEpisodeViews.adult",
      headerName: "Adult",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 3,
      bodyAlign: "right",
      render(rowItem) {
        return formatIntBalance(rowItem?.freeEpisodeViews?.adult || 0);
      },
    },
    {
      field: "freeEpisodeViews.nonAdult",
      headerName: "Non-Adult",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 3,
      bodyAlign: "right",
      render(rowItem) {
        return formatIntBalance(rowItem?.freeEpisodeViews?.nonAdult || 0);
      },
    },
    {
      field: "",
      headerName: "Paid Episodes Read",
      colSpan: 3,
      rowSpan: 1,
      lineRow: 2,
      bodyAlign: "right",
      render(rowItem) {
        return formatIntBalance(
          sum(rowItem?.paidEpisodeReads?.adult || 0, rowItem?.paidEpisodeReads?.nonAdult || 0)
        );
      },
    },
    {
      field: "date",
      headerName: "Total",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 3,
      bodyAlign: "right",
      render(rowItem) {
        return sum(
          rowItem?.paidEpisodeReads?.adult || 0,
          rowItem?.paidEpisodeReads?.nonAdult || 0
        ).toString();
      },
    },
    {
      field: "paidEpisodeReads.adult",
      headerName: "Adult",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 3,
      bodyAlign: "right",
      render(rowItem) {
        return formatIntBalance(rowItem?.paidEpisodeReads?.adult || 0);
      },
    },
    {
      field: "paidEpisodeReads.nonAdult",
      headerName: "Non-Adult",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 3,
      bodyAlign: "right",
      render(rowItem) {
        return formatIntBalance(rowItem?.paidEpisodeReads?.nonAdult || 0);
      },
    },
    {
      field: "",
      headerName: "Combined Episodes Read by Section",
      colSpan: 2,
      rowSpan: 1,
      lineRow: 2,
      bodyAlign: "right",
      render(rowItem) {
        return formatIntBalance(
          sum(rowItem?.combinedBySection?.adult || 0, rowItem?.combinedBySection?.nonAdult || 0)
        );
      },
    },
    {
      field: "combinedBySection.adult",
      headerName: "Adult",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 3,
      bodyAlign: "right",
      render(rowItem) {
        return formatIntBalance(rowItem?.combinedBySection?.adult || 0);
      },
    },
    {
      field: "combinedBySection.nonAdult",
      headerName: "Non-Adult",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 3,
      bodyAlign: "right",
      render(rowItem) {
        return formatIntBalance(rowItem?.combinedBySection?.nonAdult || 0);
      },
    },
    {
      field: "date",
      headerName: "Combined Total",
      colSpan: 1,
      rowSpan: 2,
      lineRow: 2,
      bodyAlign: "right",
      render(rowItem) {
        return formatIntBalance(
          sum(rowItem?.combinedBySection?.adult || 0, rowItem?.combinedBySection?.nonAdult || 0)
        );
      },
    },
  ];
  const renderTotal = useCallback(() => {
    return [
      () => <div>Total</div>,
      (data: IUsageStats[]) =>
        formatIntBalance(
          sum(
            ...data.map((i) => sum(i.freeEpisodeViews.adult || 0, i.freeEpisodeViews.nonAdult || 0))
          )
        ),
      (data: IUsageStats[]) => formatIntBalance(sum(...data.map((i) => i.freeEpisodeViews.adult))),
      (data: IUsageStats[]) =>
        formatIntBalance(sum(...data.map((i) => i.freeEpisodeViews.nonAdult))),
      (data: IUsageStats[]) =>
        formatIntBalance(
          sum(...data.map((i) => sum(i.paidEpisodeReads.adult, i.paidEpisodeReads.nonAdult)))
        ),
      (data: IUsageStats[]) => formatIntBalance(sum(...data.map((i) => i.paidEpisodeReads.adult))),
      (data: IUsageStats[]) =>
        formatIntBalance(sum(...data.map((i) => i.paidEpisodeReads.nonAdult))),
      (data: IUsageStats[]) =>
        formatIntBalance(sum(...data.map((i) => sum(i.combinedBySection.adult)))),
      (data: IUsageStats[]) =>
        formatIntBalance(sum(...data.map((i) => i.combinedBySection.nonAdult))),
      (data: IUsageStats[]) =>
        formatIntBalance(
          sum(...data.map((i) => sum(i.combinedBySection.adult, i.combinedBySection.nonAdult)))
        ),
    ];
  }, []);

  return (
    <>
      <div className="flex items-center">
        <SelectBox
          defaultValue={usageStatsFilter.language}
          options={[
            { label: "All", value: "all" },
            ...languagesSupport.map((item) => ({ label: item.name, value: item.code })),
          ]}
          onChange={(value) => updateFilter?.({ language: value.toString() })}
          customClassName="text-[14px] w-[200px]"
          placeholder="Language"
        />
        <div className="ml-5">Select Month</div>

        <DatePicker2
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
          rowEndDecoratorClassName="first:text-center text-right"
        />
      </div>
    </>
  );
};

export default UsageStats;
