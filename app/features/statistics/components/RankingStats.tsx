import { useEffect, useState } from "react";
import useStatistics from "../useStatistics";
import CustomTable, { CustomTableColumnDef } from "@/app/components/commons/CustomTable";
import { Button } from "@/app/components/bases/Button";
import useLanguage from "../../admin/useLanguage";
import SearchFilterRanking from "./SearchFilterRanking";
import useModal from "../../modal/useModal";
import { IContentStatsRanking } from "../types";
import { comicsType, seriesOption } from "../helper";
import { formatDate } from "@/app/utils/formatDate";
import { EXCLUSIVENESS } from "@/app/utils/enum";
import { formatIntBalance } from "@/app/utils/format";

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
      field: "rank",
      headerName: "Rank",
      bodyAlign: "center",
    },
    {
      field: "title",
      headerName: "Title",
      bodyAlign: "center",
      render(rowItem) {
        return <>{rowItem?.title || ""}</>;
      },
    },

    {
      field: "releaseDate",
      headerName: "Release Date",
      bodyAlign: "center",
      render(rowItem) {
        return <>{formatDate(rowItem?.releaseDate || "")}</>;
      },
    },
    {
      field: "type",
      headerName: "Type",
      bodyAlign: "center",
      render(rowItem) {
        return <>{comicsType.find((i) => i.value === rowItem?.type || "")?.label}</>;
      },
    },
    {
      field: "days",
      headerName: "Day",
      bodyAlign: "center",
      render(rowItem) {
        return <>{rowItem?.days?.join(", ") || ""}</>;
      },
    },
    {
      field: "episodes",
      headerName: "Episodes",
      bodyAlign: "center",
      render(rowItem) {
        return <>{formatIntBalance(rowItem?.episodes || 0)}</>;
      },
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
        return <>{seriesOption.find((i) => i.value === rowItem?.series || "")?.label}</>;
      },
    },
    {
      field: "genres",
      headerName: "Genre",
      bodyAlign: "center",
      render(rowItem) {
        return <>{rowItem?.genres?.map((i) => i.name).join(", ") || ""}</>;
      },
    },
    {
      field: "exclusiveness",
      headerName: "Exclusivity",
      bodyAlign: "center",
      render(rowItem) {
        return (
          <>
            {rowItem.exclusiveness === EXCLUSIVENESS.EXCLUSIVE
              ? "Exclusive"
              : rowItem.exclusiveness === EXCLUSIVENESS.SOLD_OUT
              ? "Sold out"
              : "Non-exclusive"}
          </>
        );
      },
    },
    {
      field: "freeEpisodeRead",
      headerName: "Free Episodes Read",
      bodyAlign: "center",
      render(rowItem) {
        return <>{formatIntBalance(rowItem?.freeEpisodeRead || 0)}</>;
      },
    },
    {
      field: "paidEpisodeRead",
      headerName: "Paid Episodes Read",
      bodyAlign: "center",
      render(rowItem) {
        return <>{formatIntBalance(rowItem?.paidEpisodeRead || 0)}</>;
      },
    },
    {
      field: "totalEpisodeRead",
      headerName: "Total Episodes Read",
      bodyAlign: "center",
      render(rowItem) {
        const freeCount = Number(rowItem.freeEpisodeRead ?? 0);
        const paidCount = Number(rowItem.paidEpisodeRead ?? 0);
        return <>{formatIntBalance(freeCount + paidCount)}</>;
      },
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
