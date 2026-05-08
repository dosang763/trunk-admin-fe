import React, { useEffect } from "react";
import type { NextPage } from "next";
import DefaultLayout from "../../app/components/layouts/DefaultLayout";
import StasticSection from "../../app/components/StatisticSection";
import TopPlayerSection from "../../app/components/TopPlayerSection";
import DefaultHeader from "../../app/components/commons/DefaultHeader";
import Protector from "../../app/components/layouts/Protector";
import { useAppDispatch } from "../../app/hooks/common";
import { userActions } from "../../app/features/user/userSlice";
import moment from "moment";

const PlatformOverview: NextPage = () => {
  const dispatch = useAppDispatch();

  useEffect(() => {
    return () => {
      dispatch(
        userActions.setStatisticFilter({
          from: moment().format("YYYY-MM-DD"),
          to: moment().format("YYYY-MM-DD"),
        }),
      );
      dispatch(
        userActions.setUserFilter({
          from: moment().format("YYYY-MM-DD"),
          to: moment().format("YYYY-MM-DD"),
          sortBy: "RTEarned",
          direction: "DESC",
          page: 1,
          size: 10,
        }),
      );
    };
  }, [dispatch]);

  return (
    <Protector>
      <DefaultLayout title="Platform Overview" description="Platform Overview">
        <DefaultHeader title="Platform Overview" />
        <div className="mx-8">
          <StasticSection />
          <TopPlayerSection />
        </div>
      </DefaultLayout>
    </Protector>
  );
};

export default PlatformOverview;
