import CustomTable, { CustomTableColumnDef } from "@/app/components/commons/CustomTable";
import { END_DATE, START_DATE } from "@/app/constants/constant";
import statisticsAPI from "@/app/features/statistics/statisticsAPI";
import dayjs from "dayjs";
import moment from "moment";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Button } from "../bases/Button";
import Modal from "../bases/Modal";
import DatePicker2 from "../commons/DatePicker2";

export interface IDetailContentStatsModalProps {
  container: HTMLElement;
  propsState: {
    contentId: number;
    title: string;
  };
}

const DetailContentStatsModal = ({ container, propsState }: IDetailContentStatsModalProps) => {
  const [filters, setFilters] = useState({
    [START_DATE]: dayjs().startOf("month").format("YYYY-MM-DD"),
    [END_DATE]: moment().format("YYYY-MM-DD"),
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
        render: (rowItem) => (
          <>{rowItem?.paymentType ? (rowItem.paymentType === "paid" ? "Paid" : "Free") : ""}</>
        ),
      },
      {
        field: "episodeViews",
        headerName: "Episodes Read (Free)",
        bodyAlign: "right",
        classNameCell: "w-[130px]",
      },
      {
        field: "uniqueViewers",
        headerName: "Episodes Read (Paid)",
        bodyAlign: "right",
        classNameCell: "w-[130px]",
      },
      {
        field: "totalReadTime",
        headerName: "Episodes Read (Free+Paid)",
        bodyAlign: "right",
        classNameCell: "w-[160px]",
      },
      {
        field: "averageReadTime",
        headerName: "Reading Rentention Rate",
        bodyAlign: "right",
        classNameCell: "w-[150px]",
        render: (rowItem) => <>{rowItem?.averageReadTime} %</>,
      },
    ],
    []
  );

  const handleChangeFilter = useCallback(
    (data: { from?: string; to?: string }, isArrow?: boolean) => {
      setFilters({
        [START_DATE]: data.from || dayjs().startOf("month").format("YYYY-MM-DD"),
        [END_DATE]: data.to || moment().format("YYYY-MM-DD"),
      });
    },
    []
  );

  const handleSearch = useCallback(
    async (isInitial?: boolean) => {
      try {
        if (isInitial) {
          setLoading(true);
        }
        const res = await statisticsAPI.fetchEpisodeDetailAnalytics({
          contentId: propsState.contentId,
          startDate: filters[START_DATE],
          endDate: filters[END_DATE],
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
    [propsState.contentId, propsState.title, filters[START_DATE], filters[END_DATE]]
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
            handleChangeDate={handleChangeFilter}
            handleBlurDate={handleChangeFilter}
            from={filters[START_DATE]}
            to={filters[END_DATE]}
            customClass={"justify-start"}
            noValidateToCurrent={true}
            hadBothMonthAndDate={true}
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
          <CustomTable columns={STATS_COLUMNS} rows={rows} loading={loading} />
        </div>
      </div>
    </Modal>
  );
};

export default DetailContentStatsModal;
