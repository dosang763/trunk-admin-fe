import moment from "moment";
import { useRouter } from "next/router";
import { useCallback, useEffect } from "react";
import { DAILY, HOURLY, MONTHLY } from "../constants/constant";
import {
  adminOverallStatisticsActions,
  adminOverallStatisticsAsyncActions,
  TTypeAdminStatisticsHeader,
} from "../features/overallStatistics/overallStatisticSlice";
import { useAppDispatch, useAppSelector } from "../hooks/common";
import SystemHeader from "./commons/PageHeader";
import OverallStatisticsDaily from "./OverallStatisticsDaily";
import OverallStatisticsHourly from "./OverallStatisticsHourly";
import OverallStatisticsMonthly from "./OverallStatisticsMonthly";

const tabOptions = [
  {
    label: "Daily",
    value: DAILY,
  },
  {
    label: "Hourly",
    value: HOURLY,
  },
  {
    label: "Monthly",
    value: MONTHLY,
  },
];

const AdminOverStatisticsComponent = () => {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { headerTab, filtersDaily, filtersHourly, filtersMonthly, isSearching } = useAppSelector(
    (state) => state.adminOverallStatistics,
  );

  const handleClickChangeHeaderTab = useCallback(
    (tab: string) => {
      if (tab === headerTab) return;
      dispatch(
        adminOverallStatisticsActions.changeHeaderTab({
          tab: tab as TTypeAdminStatisticsHeader,
        }),
      );
      dispatch(adminOverallStatisticsActions.handleChangeStateSearch(true));
    },
    [dispatch, headerTab],
  );

  const convertToUTC = useCallback((time: string) => {
    return moment.utc(moment(time).utc()).format("YYYY-MM-DD");
  }, []);

  const handleGenerateDateObj = useCallback(
    (tab: TTypeAdminStatisticsHeader) => {
      switch (tab) {
        case DAILY:
          return {
            startDate: filtersDaily.from,
            endDate: filtersDaily.to,
          };
        case HOURLY:
          return {
            startDate: filtersHourly.from,
            endDate: filtersHourly.from,
          };

        case MONTHLY:
          return {
            startDate: moment(filtersMonthly.from.toString()).startOf("month").format("YYYY-MM-DD"),
            endDate: moment(filtersMonthly.to.toString()).endOf("month").format("YYYY-MM-DD"),
          };
      }
    },
    [
      filtersDaily.from,
      filtersDaily.to,
      filtersHourly.from,
      filtersMonthly.from,
      filtersMonthly.to,
    ],
  );

  const handleGetData = useCallback(
    (dateObject?: { startDate: string; endDate: string }) => {
      const dateObj = dateObject ? dateObject : handleGenerateDateObj(headerTab);
      const body = {
        ...dateObj,
        type: headerTab,
      };
      dispatch(adminOverallStatisticsAsyncActions.fetchOverallStatistics(body));
    },
    [dispatch, handleGenerateDateObj, headerTab],
  );

  useEffect(() => {
    if (isSearching) {
      handleGetData();
    }
  }, [headerTab, isSearching]);

  useEffect(() => {
    const { date, month } = router.query;
    if (date) {
      dispatch(
        adminOverallStatisticsActions.handleChangeFilterHourly({
          from: date.toString(),
        }),
      );
      handleClickChangeHeaderTab(HOURLY);
      return;
    }

    if (month) {
      const objDate = {
        from: moment(month.toString()).startOf("month").format("YYYY-MM-DD"),
        to: moment(month.toString()).endOf("month").format("YYYY-MM-DD"),
      };
      dispatch(adminOverallStatisticsActions.handleChangeFilterDaily({ ...objDate }));
      const dateObj = {
        startDate: objDate.from,
        endDate: objDate.to,
      };
      handleGetData(dateObj);
      return;
    }

    setTimeout(() => {
      if (!date && !month) {
        dispatch(adminOverallStatisticsActions.handleChangeStateSearch(true));
      }
    }, 50);
  }, [router.query, dispatch]);

  return (
    <div className="h-full pb-7">
      <SystemHeader
        tab={headerTab}
        onSetTab={handleClickChangeHeaderTab}
        tabOptions={tabOptions}
        pageTitle="Overall Stats"
      />
      {headerTab === DAILY && (
        <div className="px-9 py-4">
          <OverallStatisticsDaily />
        </div>
      )}
      {headerTab === HOURLY && (
        <div className="px-9 py-4">
          {" "}
          <OverallStatisticsHourly />
        </div>
      )}
      {headerTab === MONTHLY && (
        <div className="px-9 py-4">
          {" "}
          <OverallStatisticsMonthly />
        </div>
      )}
    </div>
  );
};

export default AdminOverStatisticsComponent;
