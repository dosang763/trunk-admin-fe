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
      bodyAlign: "center",
      render() {
        return <></>;
      },
    },
    {
      field: "title",
      headerName: "Title",
      bodyAlign: "center",
    },
    {
      field: "title",
      headerName: "Release Date",
      bodyAlign: "center",
      render() {
        return <></>;
      },
    },
    {
      field: "type",
      headerName: "Type",
      bodyAlign: "center",
      render(rowItem) {
        return <>{comicsType.find((i) => i.value === rowItem.type)?.label}</>;
      },
    },
    {
      field: "title",
      headerName: "Day",
      bodyAlign: "center",
      render() {
        return <></>;
      },
    },
    {
      field: "episodes",
      headerName: "Episodes",
      bodyAlign: "center",
    },
    {
      field: "author",
      headerName: "Author",
      bodyAlign: "center",
    },
    {
      field: "series",
      headerName: "Series",
      bodyAlign: "center",
      render(rowItem) {
        return <>{seriesOption.find((i) => i.value === rowItem.series)?.label}</>;
      },
    },
    {
      field: "genre",
      headerName: "Genre",
      bodyAlign: "center",
    },
    {
      field: "title",
      headerName: "Exclusivity",
      bodyAlign: "center",
      render() {
        return <></>;
      },
    },
    {
      field: "freeEpisodeRead",
      headerName: "Free Episodes Read",
      bodyAlign: "center",
    },
    {
      field: "paidEpisodeRead",
      headerName: "Paid Episodes Read",
      bodyAlign: "center",
    },
    {
      field: "totalEpisodeRead",
      headerName: "Total Episodes Read",
      bodyAlign: "center",
    },
    {
      field: "title",
      headerName: "Details",
      bodyAlign: "center",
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
