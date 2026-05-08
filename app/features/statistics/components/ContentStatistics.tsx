import SystemHeader from "@/app/components/commons/PageHeader";
import useStatistics from "../useStatistics";
import { CONTENT_STATS_TAB } from "@/app/utils/enum";
import UsageStats from "./UsageStats";
import RankingStats from "./RankingStats";
import { useLayoutEffect } from "react";

const tabOptions: { label: string; value: CONTENT_STATS_TAB }[] = [
  {
    label: "Content Usage Stats",
    value: CONTENT_STATS_TAB.CONTENT_USAGE_STATS,
  },
  {
    label: "Contents Ranking",
    value: CONTENT_STATS_TAB.CONTENT_RANKING,
  },
];

const ContentStatistics = () => {
  const { tab, changeTab, resetStatisticsState } = useStatistics();
  useLayoutEffect(() => {
    return () => {
      resetStatisticsState();
    };
  }, [resetStatisticsState]);
  return (
    <div className="h-full pb-7">
      <SystemHeader
        tab={tab}
        onSetTab={(tab) => changeTab(tab as CONTENT_STATS_TAB)}
        tabOptions={tabOptions}
        pageTitle="Contents Stats"
      />
      <div className="px-9 py-4">
        {tab === CONTENT_STATS_TAB.CONTENT_USAGE_STATS && <UsageStats />}
        {tab === CONTENT_STATS_TAB.CONTENT_RANKING && <RankingStats />}
      </div>
    </div>
  );
};

export default ContentStatistics;
