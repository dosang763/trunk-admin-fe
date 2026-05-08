import moment from "moment";
import { useRouter } from "next/router";
import { useCallback, useEffect, useLayoutEffect } from "react";
import { DAILY, HOURLY, MONTHLY } from "../constants/constant";
import { TTypeAdminStatisticsHeader } from "../features/overallStatistics/overallStatisticSlice";
import { refOverallActions, refOverallAsyncActions } from "../features/refOverall/refOverallSlice";
import { useAppDispatch, useAppSelector } from "../hooks/common";
import SystemHeader from "./commons/PageHeader";
import RefOverallDaily from "./RefOverallDaily";
import RefOverallHourly from "./RefOverallHourly";
import RefOverallMonthly from "./RefOverallMonthly";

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

const AdminReferralOverallComponent = () => {
  const dispatch = useAppDispatch();
  const router = useRouter();

  const { currentRef, headerTab, filtersDaily, filtersHourly, filtersMonthly, isSearching } =
    useAppSelector((state) => state.refOverall);

  const handleClickChangeHeaderTab = useCallback(
    (tab: string) => {
      if (tab === headerTab) return;
      dispatch(
        refOverallActions.changeHeaderTab({
          tab: tab as TTypeAdminStatisticsHeader,
        })
      );
      dispatch(refOverallActions.handleChangeStateSearch(true));
      window.history.pushState({}, "", `/statistics/referral-stats?tab=${tab}`);
    },
    [dispatch, headerTab]
  );

  const handleGenerateDateObj = useCallback(
    (tab: TTypeAdminStatisticsHeader) => {
      switch (tab) {
        case DAILY:
          return {
            startDate: filtersDaily.from,
            endDate: filtersDaily.to,
            languageCode: filtersDaily.languageCode,
          };
        case HOURLY:
          return {
            startDate: filtersHourly.from,
            endDate: filtersHourly.to,
            languageCode: filtersHourly.languageCode,
          };

        case MONTHLY:
          return {
            startDate: moment(filtersMonthly.from.toString()).startOf("month").format("YYYY-MM"),
            endDate: moment(filtersMonthly.to.toString()).endOf("month").format("YYYY-MM"),
            languageCode: filtersMonthly.languageCode,
          };
      }
    },
    [filtersDaily.from, filtersDaily.to, filtersHourly.from, filtersMonthly.from, filtersMonthly.to]
  );

  const handleGetData = useCallback(
    (dateObject?: { startDate: string; endDate: string; languageCode?: string }) => {
      const dateObj = dateObject ? dateObject : handleGenerateDateObj(headerTab);
      const body = {
        ...dateObj,
        type: headerTab,
        languageCode: dateObj.languageCode,
        ...(currentRef && { absoluteSearch: currentRef }),
      };
      dispatch(refOverallAsyncActions.fetchRefOverallDetail(body));
    },
    [dispatch, handleGenerateDateObj, headerTab, currentRef]
  );

  useEffect(() => {
    if (isSearching) {
      handleGetData();
    }
  }, [headerTab, isSearching]);

  // Handle tab from URL query parameters
  useLayoutEffect(() => {
    if (!router.query.tab) {
      dispatch(
        refOverallActions.changeHeaderTab({
          tab: DAILY as TTypeAdminStatisticsHeader,
        })
      );
    }
    if (typeof router.query.tab === "string") {
      dispatch(
        refOverallActions.changeHeaderTab({
          tab: router.query.tab as TTypeAdminStatisticsHeader,
        })
      );
    }
  }, [router.query.tab, dispatch]);

  useEffect(() => {
    const { date, month, currentRef } = router.query;
    if (date) {
      dispatch(
        refOverallActions.handleChangeFilterHourly({
          from: date.toString(),
          to: date.toString(),
          languageCode: filtersDaily.languageCode,
        })
      );
      handleClickChangeHeaderTab(HOURLY);
      window.history.pushState(
        {},
        "",
        `/statistics/referral-stats?tab=${HOURLY}&date=${date}&currentRef=${currentRef}`
      );
      // Trigger search after setting filter and changing tab
      // dispatch(refOverallActions.handleChangeStateSearch(true));
      return;
    }

    if (month) {
      const objDate = {
        from: moment(month.toString()).startOf("month").format("YYYY-MM-DD"),
        to: moment(month.toString()).endOf("month").format("YYYY-MM-DD"),
      };
      dispatch(
        refOverallActions.handleChangeFilterDaily({
          from: objDate.from,
          to: objDate.to,
          languageCode: filtersDaily.languageCode,
        })
      );
      if (currentRef) {
        dispatch(refOverallActions.setRef(currentRef as string));
      }
      const dateObj = {
        startDate: objDate.from,
        endDate: objDate.to,
      };
      handleGetData(dateObj);
      return;
    }

    setTimeout(() => {
      if (!date && !month) {
        dispatch(refOverallActions.handleChangeStateSearch(true));
      }
    }, 50);
  }, [router.query, dispatch]);

  return (
    <div className="h-full pb-7">
      <SystemHeader
        tab={headerTab}
        onSetTab={handleClickChangeHeaderTab}
        tabOptions={tabOptions}
        pageTitle={
          <div className="flex gap-[10px]">
            Referral Stats <div className="text-[22px]">[{currentRef}]</div>
          </div>
        }
      />
      {headerTab === DAILY && (
        <div className="px-9 py-4">
          <RefOverallDaily />
        </div>
      )}
      {headerTab === HOURLY && (
        <div className="px-9 py-4">
          <RefOverallHourly />
        </div>
      )}
      {headerTab === MONTHLY && (
        <div className="px-9 py-4">
          <RefOverallMonthly />
        </div>
      )}
    </div>
  );
};

export default AdminReferralOverallComponent;
