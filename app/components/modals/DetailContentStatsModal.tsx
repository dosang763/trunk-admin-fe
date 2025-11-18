import { Button } from "../bases/Button";
import Modal from "../bases/Modal";
import CustomTable, { CustomTableColumnDef } from "@/app/components/commons/CustomTable";
import DatePicker2 from "../commons/DatePicker2";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import statisticsAPI from "@/app/features/statistics/statisticsAPI";
import { DATEPICKER_FROM, DATEPICKER_TO } from "@/app/constants/constant";
import dayjs from "dayjs";

export interface IDetailContentStatsModalProps {
  container: HTMLElement;
  propsState: {
    contentId: number;
    title: string;
  };
}

const DetailContentStatsModal = ({ container, propsState }: IDetailContentStatsModalProps) => {
  const [filters, setFilters] = useState({
    [DATEPICKER_FROM]: dayjs().startOf("month").format("YYYY-MM-DD"),
    [DATEPICKER_TO]: dayjs().format("YYYY-MM-DD"),
  });
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [contentTitle, setContentTitle] = useState<string>(propsState.title || "");
  const didInitialFetch = useRef<boolean>(false);

  const STATS_COLUMNS: CustomTableColumnDef<any>[] = useMemo(
    () => [
      { field: "episodeId", headerName: "Episode", bodyAlign: "right" },
      {
        field: "episodeTitle",
        headerName: "Episode Title",
        bodyAlign: "right",
        classNameCell: "w-[250px]",
      },
      { field: "author", headerName: "Author", bodyAlign: "right", classNameCell: "w-[250px]" },
      {
        field: "paymentType",
        headerName: "Free/Paid",
        bodyAlign: "right",
        classNameCell: "w-[100px]",
        render: (rowItem) => (
          <>{rowItem?.paymentType ? (rowItem.paymentType === "paid" ? "Paid" : "Free") : ""}</>
        ),
      },
      {
        field: "episodeViews",
        headerName: "Episode Views",
        bodyAlign: "right",
        classNameCell: "w-[120px]",
      },
      {
        field: "uniqueViewers",
        headerName: "Unique Viewers",
        bodyAlign: "right",
        classNameCell: "w-[120px]",
      },
      {
        field: "totalReadTime",
        headerName: "Total Read Time",
        bodyAlign: "right",
        classNameCell: "w-[150px]",
      },
      {
        field: "averageReadTime",
        headerName: "Average Read Time",
        bodyAlign: "right",
        classNameCell: "w-[150px]",
        render: (rowItem) => <>{rowItem?.averageReadTime} %</>,
      },
    ],
    []
  );

  // Drop normalizeRow: use API data directly

  const handleChangeDate = useCallback(
    (data: { from?: string; to?: string }) => {
      setFilters({
        [DATEPICKER_FROM]: data.from ?? filters[DATEPICKER_FROM],
        [DATEPICKER_TO]: data.to ?? filters[DATEPICKER_TO],
      });
    },
    [filters]
  );

  const handleSearch = useCallback(
    async (isInitial?: boolean) => {
      try {
        if (isInitial) {
          setLoading(true);
        }
        const res = await statisticsAPI.fetchEpisodeDetailAnalytics({
          contentId: propsState.contentId,
          startDate: filters[DATEPICKER_FROM],
          endDate: filters[DATEPICKER_TO],
        });
        const data = (res as any)?.data?.data;
        setContentTitle(data?.title ?? data?.contentTitle ?? propsState.title ?? "");
        const list = (data?.data ?? data?.episodes ?? []) as any[];
        setRows(list);
      } catch (err) {
        setRows([]);
      } finally {
        if (isInitial) {
          setLoading(false);
        }
      }
    },
    [propsState.contentId, propsState.title, filters[DATEPICKER_FROM], filters[DATEPICKER_TO]]
  );

  useEffect(() => {
    if (!didInitialFetch.current) {
      didInitialFetch.current = true;
      // Only show loading on initial open
      void handleSearch(true);
    }
  }, [handleSearch]);

  // Auto re-fetch when filters change, without showing loading
  useEffect(() => {
    if (didInitialFetch.current) {
      void handleSearch(false);
    }
  }, [filters, handleSearch]);

  return (
    <Modal container={container}>
      <div className="max-h-[690px] w-full overflow-auto scrollbar-thin flex flex-col h-max pb-7 px-9 mt-3">
        <div className="text-[28px] text-[#171717] leading-[40px] font-bold w-full">
          Detailed Contents Stats{" "}
          {contentTitle ? <span className="ml-2">[{contentTitle}]</span> : null}
        </div>
        <div className="flex items-center mt-6 gap-4">
          <div>Select Month</div>
          <DatePicker2
            hasFromTo={true}
            hasArrow={true}
            handleChangeDate={handleChangeDate}
            handleBlurDate={handleChangeDate}
            from={filters[DATEPICKER_FROM]}
            to={filters[DATEPICKER_TO]}
            customClass={"justify-start"}
            noValidateToCurrent={true}
            arrowForDate={filters[DATEPICKER_FROM] === filters[DATEPICKER_TO]}
          />
          <Button
            className="btn-primary font-input px-3 py-[10px] rounded-lg"
            onClick={() => handleSearch(false)}
          >
            Search
          </Button>
        </div>
        <div className="col-span-1 mt-6 text-base w-full">
          <CustomTable columns={STATS_COLUMNS} rows={rows} loading={loading} />
        </div>
      </div>
    </Modal>
  );
};

export default DetailContentStatsModal;
