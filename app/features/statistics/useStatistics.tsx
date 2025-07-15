import { useAppDispatch, useAppSelector } from "@/app/hooks/common";
import { useCallback } from "react";
import {
  IRankingStatsFilter,
  IUsageStatsFilter,
  statisticsActions,
  statisticsAsyncActions,
} from "./statisticsSlice";
import { CONTENT_STATS_TAB } from "@/app/utils/enum";
import { formatDate } from "@/app/utils/formatDate";

const useStatistics = () => {
  const dispatch = useAppDispatch();
  const statisticsState = useAppSelector((state) => state.statistics);
  const { usageStatsFilter, rankingStatsFilter } = statisticsState;

  const updateFilter = useCallback(
    (fieldData: Partial<IUsageStatsFilter>) => {
      dispatch(
        statisticsActions.setUsageStatsFilter({
          ...usageStatsFilter,
          ...fieldData,
        })
      );
    },
    [dispatch, usageStatsFilter]
  );
  const updateRankingFilter = useCallback(
    (fieldData: Partial<IRankingStatsFilter>) => {
      dispatch(
        statisticsActions.setRankingStatsFilter({
          ...rankingStatsFilter,
          ...fieldData,
        })
      );
    },
    [dispatch, usageStatsFilter]
  );
  const changeTab = useCallback(
    (tab: CONTENT_STATS_TAB) => {
      dispatch(statisticsActions.setTab(tab));
    },
    [dispatch]
  );
  const fetchUsageStatList = useCallback(() => {
    dispatch(
      statisticsAsyncActions.fetchUsageStats({
        startDate: formatDate(usageStatsFilter.from, "YYYY-MM-DD"),
        endDate: formatDate(usageStatsFilter.to, "YYYY-MM-DD"),
        language: usageStatsFilter.language > -1 ? usageStatsFilter.language.toString() : "all",
      })
    );
  }, [dispatch, usageStatsFilter]);

  return { ...statisticsState, updateFilter, updateRankingFilter, changeTab, fetchUsageStatList };
};

export default useStatistics;
