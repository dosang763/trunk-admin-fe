import { useAppDispatch, useAppSelector } from "@/app/hooks/common";
import { useCallback } from "react";
import {
  IRankingStatsFilter,
  IUsageStatsFilter,
  IUserStatsDailyFilter,
  IUserStatsHourlyFilter,
  IUserStatsMonthlyFilter,
  statisticsActions,
  statisticsAsyncActions,
} from "./statisticsSlice";
import { CONTENT_STATS_TAB } from "@/app/utils/enum";
import { formatDate } from "@/app/utils/formatDate";
import {
  IContentStatsRankingDataRequest,
  IUserStatsDailyDataRequest,
  IUserStatsHourlyDataRequest,
  IUserStatsMonthlyDataRequest,
} from "./types";

const useStatistics = () => {
  const dispatch = useAppDispatch();
  const statisticsState = useAppSelector((state) => state.statistics);
  const {
    usageStatsFilter,
    rankingStatsFilter,
    userStatsFilter,
    userStatsHourlyFilter,
    userStatsMonthlyFilter,
  } = statisticsState;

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
    [dispatch, rankingStatsFilter]
  );
  const updateUserDailyFilter = useCallback(
    (fieldData: Partial<IUserStatsDailyFilter>) => {
      dispatch(
        statisticsActions.setUserStatsFilter({
          ...userStatsFilter,
          ...fieldData,
        })
      );
    },
    [dispatch, userStatsFilter]
  );
  const updateUserHourlyFilter = useCallback(
    (fieldData: Partial<IUserStatsHourlyFilter>) => {
      dispatch(
        statisticsActions.setUserStatsHourlyFilter({
          ...userStatsHourlyFilter,
          ...fieldData,
        })
      );
    },
    [dispatch, userStatsHourlyFilter]
  );
  const updateUserMonthlyFilter = useCallback(
    (fieldData: Partial<IUserStatsMonthlyFilter>) => {
      dispatch(
        statisticsActions.setUserStatsMonthlyFilter({
          ...userStatsMonthlyFilter,
          ...fieldData,
        })
      );
    },
    [dispatch, userStatsMonthlyFilter]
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
  const fetchContentStatRankingList = useCallback(
    (params?: Partial<IContentStatsRankingDataRequest>) => {
      dispatch(
        statisticsAsyncActions.fetchContentRankingStats({
          startDate: formatDate(rankingStatsFilter.fromDate, "YYYY-MM-DD"),
          endDate: formatDate(rankingStatsFilter.toDate, "YYYY-MM-DD"),
          author: rankingStatsFilter.search,
          ...params,
        })
      );
    },
    [dispatch, rankingStatsFilter]
  );
  const fetchUserStatsDaily = useCallback(
    (params?: Partial<IUserStatsDailyDataRequest>) => {
      dispatch(
        statisticsAsyncActions.fetchUserStatsDaily({
          startDate: formatDate(userStatsFilter.from, "YYYY-MM-DD"),
          endDate: formatDate(userStatsFilter.to, "YYYY-MM-DD"),
          language: userStatsFilter.language > -1 ? userStatsFilter.language.toString() : "all",
          ...params,
        })
      );
    },
    [dispatch, userStatsFilter]
  );
  const fetchUserStatsHourly = useCallback(
    (params?: Partial<IUserStatsHourlyDataRequest>) => {
      dispatch(
        statisticsAsyncActions.fetchUserStatsHourly({
          date: formatDate(params?.date ?? userStatsHourlyFilter.date, "YYYY/MM/DD"),
          language: params?.language ?? userStatsHourlyFilter.language,
        })
      );
    },
    [dispatch, userStatsHourlyFilter]
  );
  const fetchUserStatsMonthly = useCallback(
    (params?: Partial<IUserStatsMonthlyDataRequest>) => {
      dispatch(
        statisticsAsyncActions.fetchUserStatsMonthly({
          startMonth: formatDate(userStatsMonthlyFilter.startMonth, "YYYY-MM"),
          endMonth: formatDate(userStatsMonthlyFilter.endMonth, "YYYY-MM"),
          ...params,
        })
      );
    },
    [dispatch, userStatsMonthlyFilter]
  );

  return {
    ...statisticsState,
    updateFilter,
    updateRankingFilter,
    updateUserDailyFilter,
    updateUserHourlyFilter,
    updateUserMonthlyFilter,
    changeTab,
    fetchUsageStatList,
    fetchContentStatRankingList,
    fetchUserStatsDaily,
    fetchUserStatsHourly,
    fetchUserStatsMonthly,
  };
};

export default useStatistics;
