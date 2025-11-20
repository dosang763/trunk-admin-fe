import { Button } from "../bases/Button";
import Modal from "../bases/Modal";
import CustomTable, { CustomTableColumnDef } from "@/app/components/commons/CustomTable";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import statisticsAPI from "@/app/features/statistics/statisticsAPI";
import { DATEPICKER_FROM, DATEPICKER_TO } from "@/app/constants/constant";
import DatePicker from "../commons/DatePicker";
import moment from "moment";
import { IEpisodeDetailAnalyticRow } from "@/app/features/statistics/types";
import { formatSmartNumber } from "@/app/utils/FormatNumber";

export interface IDetailContentStatsModalProps {
  container: HTMLElement;
  propsState: {
    contentId: number;
    title: string;
  };
}

const DetailContentStatsModal = ({ container, propsState }: IDetailContentStatsModalProps) => {
  const [filters, setFilters] = useState({
    [DATEPICKER_FROM]: moment().format("YYYY-MM-DD"),
    [DATEPICKER_TO]: moment().format("YYYY-MM-DD"),
  });

  const [rows, setRows] = useState<IEpisodeDetailAnalyticRow[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [contentTitle, setContentTitle] = useState<string>(propsState.title || "");
  const didInitialFetch = useRef<boolean>(false);

  const STATS_COLUMNS: CustomTableColumnDef<IEpisodeDetailAnalyticRow>[] = useMemo(
    () => [
      { field: "episodeId", headerName: "Episode", bodyAlign: "right" },
      {
        field: "episodeTitle",
        headerName: "Episode Title",
        bodyAlign: "center",
        classNameCell: "w-[250px]",
      },
      {
        field: "author",
        headerName: "Author",
        bodyAlign: "center",
        classNameCell: "w-[250px]",
      },
      {
        field: "paymentType",
        headerName: "Free/Paid",
        bodyAlign: "right",
        classNameCell: "w-[100px]",
        render: (rowItem) => <div className="capitalize">{rowItem?.paymentType}</div>,
      },
      {
        field: "episodeViews",
        headerName: "Episodes Read (Free)",
        bodyAlign: "right",
        classNameCell: "w-[130px]",
        render: (rowItem) => <>{rowItem?.paymentType === "free" ? rowItem?.episodeViews : "0"}</>,
      },
      {
        field: "uniqueViewers",
        headerName: "Episodes Read (Paid)",
        bodyAlign: "right",
        classNameCell: "w-[130px]",
        render: (rowItem) => <>{rowItem?.paymentType === "paid" ? rowItem?.episodeViews : "0"}</>,
      },
      {
        field: "totalReadTime",
        headerName: "Episodes Read (Free+Paid)",
        bodyAlign: "right",
        classNameCell: "w-[160px]",
        render: (rowItem) => <>{rowItem?.episodeViews}</>,
      },
      {
        field: "averageReadTime",
        headerName: "Reading Rentention Rate",
        bodyAlign: "right",
        classNameCell: "w-[150px]",
        render: (rowItem) => <>{formatSmartNumber(rowItem?.averageReadTime)} %</>,
      },
    ],
    []
  );

  const convertKeyToChange = useCallback((key: string) => {
    switch (key) {
      case DATEPICKER_FROM:
        return DATEPICKER_FROM;
      case DATEPICKER_TO:
        return DATEPICKER_TO;
      default:
        return key;
    }
  }, []);

  const handleChangeFilter = useCallback(
    (value: string, keyToChange: string, isArrow?: boolean) => {
      // Map DatePicker keys to ranking filter keys
      const key = convertKeyToChange(keyToChange);
      setFilters((prev) => ({
        ...prev,
        [key]: value,
      }));
    },
    [setFilters]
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
        const data = res?.data?.data;
        const resolvedTitle = data?.title ?? data?.contentTitle ?? propsState.title ?? "";
        setContentTitle(resolvedTitle);
        const list = (data?.episodes || []) as IEpisodeDetailAnalyticRow[];
        const computed = list.map((item, index) => {
          const currentTotal = (item?.episodeViews || 0) + (item?.uniqueViewers || 0);
          const prev = index > 0 ? list[index - 1] : undefined;
          const prevTotal = (prev?.episodeViews || 0) + (prev?.uniqueViewers || 0);
          const retention = prevTotal > 0 ? (currentTotal / prevTotal) * 100 : 0;
          return {
            ...item,
            averageReadTime: retention,
          } as IEpisodeDetailAnalyticRow;
        });
        setRows(computed);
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
          <DatePicker
            hasFromTo={true}
            hasArrow={true}
            handleChangeDate={handleChangeFilter}
            handleBlurDate={handleChangeFilter}
            from={filters[DATEPICKER_FROM]}
            to={filters[DATEPICKER_TO]}
            customClass={"justify-start"}
            noValidateToCurrent={true}
            hadBothMonthAndDate={false}
            arrowForDate={true}
          />
          <Button
            className="btn-primary font-input px-3 py-[10px] rounded-lg"
            onClick={() => handleSearch(false)}
          >
            Search
          </Button>
        </div>
        <div className="col-span-1 mt-6 text-base w-full">
          <CustomTable
            columns={STATS_COLUMNS}
            rows={rows.map((item) => ({ ...item, id: item.episodeId }))}
            loading={loading}
          />
        </div>
      </div>
    </Modal>
  );
};

export default DetailContentStatsModal;
