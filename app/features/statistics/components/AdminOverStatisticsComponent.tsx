import { useCallback, useLayoutEffect } from "react";
import { DAILY, HOURLY, MONTHLY } from "../../../constants/constant";
import {
  adminOverallStatisticsActions,
  TTypeAdminStatisticsHeader,
} from "../../overallStatistics/overallStatisticSlice";
import { useAppDispatch, useAppSelector } from "../../../hooks/common";
import SystemHeader from "../../../components/commons/PageHeader";
import OverallStatisticsDaily from "./OverallStatisticsDaily";
import OverallStatisticsHourly from "./OverallStatisticsHourly";
import OverallStatisticsMonthly from "./OverallStatisticsMonthly";
import { useRouter } from "next/router";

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
  const { headerTab } = useAppSelector((state) => state.adminOverallStatistics);

  const handleClickChangeHeaderTab = useCallback(
    (tab: string) => {
      dispatch(
        adminOverallStatisticsActions.changeHeaderTab({
          tab: tab as TTypeAdminStatisticsHeader,
        })
      );
      dispatch(adminOverallStatisticsActions.handleChangeStateSearch(true));
      window.history.pushState({}, "", `/statistics/overall-stats?tab=${tab}`);
    },
    [dispatch]
  );

  useLayoutEffect(() => {
    if (typeof router.query.tab === "string") {
      dispatch(
        adminOverallStatisticsActions.changeHeaderTab({
          tab: router.query.tab as TTypeAdminStatisticsHeader,
        })
      );
    }
  }, [router.query.tab]);
  return (
    <div className="h-full pb-7">
      <SystemHeader
        tab={headerTab as string}
        onSetTab={handleClickChangeHeaderTab}
        tabOptions={tabOptions}
        pageTitle="Overall Stats"
      />
      {headerTab === DAILY && (
        <div className="px-9 py-4 pt-5">
          <OverallStatisticsDaily />
        </div>
      )}
      {headerTab === HOURLY && (
        <div className="px-9 py-4">
          <OverallStatisticsHourly />
        </div>
      )}
      {headerTab === MONTHLY && (
        <div className="px-9 py-4">
          <OverallStatisticsMonthly />
        </div>
      )}
    </div>
  );
};

export default AdminOverStatisticsComponent;
