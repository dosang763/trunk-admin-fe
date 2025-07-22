import { useEffect, useState } from "react";
import useStatistics from "../useStatistics";
import CustomTable, { CustomTableColumnDef } from "@/app/components/commons/CustomTable";
import { Button } from "@/app/components/bases/Button";
import useLanguage from "../../admin/useLanguage";
import SearchFilterRanking from "./SearchFilterRanking";
import useModal from "../../modal/useModal";
import { IContentStatsRanking } from "../types";
import { comicsType, seriesOption } from "../helper";

const RankingStats = () => {
  const { contentStatRankingList, fetchContentStatRankingList } = useStatistics();
  const { getLanguage } = useLanguage();
  const { openModal } = useModal();
  const [errorMsg] = useState<string>("");
  const total = contentStatRankingList?.length || 0;

  useEffect(() => {
    getLanguage();
  }, []);
  useEffect(() => {
    fetchContentStatRankingList();
  }, []);

  const STATS_COLUMNS: CustomTableColumnDef<IContentStatsRanking>[] = [
    {
      field: "title",
      headerName: "Rank",
      bodyAlign: "right",
      render() {
        return <></>;
      },
    },
    {
      field: "title",
      headerName: "Title",
      bodyAlign: "right",
    },
    {
      field: "title",
      headerName: "Release Date",
      bodyAlign: "right",
      render() {
        return <></>;
      },
    },
    {
      field: "type",
      headerName: "Type",
      bodyAlign: "right",
      render(rowItem) {
        return <>{comicsType.find((i) => i.value === rowItem.type)?.label}</>;
      },
    },
    {
      field: "title",
      headerName: "Day",
      bodyAlign: "right",
      render() {
        return <></>;
      },
    },
    {
      field: "episodes",
      headerName: "Episodes",
      bodyAlign: "right",
    },
    {
      field: "author",
      headerName: "Author",
      bodyAlign: "right",
    },
    {
      field: "series",
      headerName: "Series",
      bodyAlign: "right",
      render(rowItem) {
        return <>{seriesOption.find((i) => i.value === rowItem.series)?.label}</>;
      },
    },
    {
      field: "genre",
      headerName: "Genre",
      bodyAlign: "right",
    },
    {
      field: "title",
      headerName: "Exclusivity",
      bodyAlign: "right",
      render() {
        return <></>;
      },
    },
    {
      field: "freeEpisodeRead",
      headerName: "Free Episodes Read",
      bodyAlign: "right",
    },
    {
      field: "paidEpisodeRead",
      headerName: "Paid Episodes Read",
      bodyAlign: "right",
    },
    {
      field: "totalEpisodeRead",
      headerName: "Total Episodes Read",
      bodyAlign: "right",
    },
    {
      field: "title",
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
                  contentId: rowItem.contentId,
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
      <SearchFilterRanking />
      {errorMsg && (
        <div className="mt-3 h-[24px]">
          <div className="text-[#D72E33] text-[14px]">{errorMsg}</div>
        </div>
      )}

      <div className="mt-5">
        <div>Total : {total}</div>
        <CustomTable
          columns={STATS_COLUMNS}
          rows={contentStatRankingList.map((i, index) => ({ ...i, id: `${index}-${i.contentId}` }))}
        />
      </div>
    </>
  );
};

export default RankingStats;
