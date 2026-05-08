import { NextPage } from "next";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import AdminOverStatisticsComponent from "../../app/features/statistics/components/AdminOverStatisticsComponent";
import DefaultLayout from "../../app/components/layouts/DefaultLayout";
import Protector from "../../app/components/layouts/Protector";
import { useAppSelector } from "../../app/hooks/common";
import { findFirstRouteChild } from "../../app/utils/validate";
import NotAllowAccess from "../../app/components/NotAllowAccess";
import LoadingFullScreen from "../../app/components/LoadingFullScreen";

const Statistics: NextPage = () => {
  const router = useRouter();
  const { menuAllowAdminAccess } = useAppSelector((state) => state.menuManagement);
  const [bShowNotAllowAccessPage, setShowNotAllowAccessPage] = useState<boolean>(false);

  useEffect(() => {
    const routeChild = findFirstRouteChild("stats", menuAllowAdminAccess);
    if (!routeChild) {
      setShowNotAllowAccessPage(true);
      return;
    }
    setShowNotAllowAccessPage(false);
    if (routeChild === "/statistics/overall-stats") return;
    router.push(routeChild);
  }, [router, menuAllowAdminAccess]);

  return (
    <Protector>
      {(() => {
        if (menuAllowAdminAccess.length === 0) {
          return <LoadingFullScreen />;
        } else if (menuAllowAdminAccess.length > 0 && !bShowNotAllowAccessPage) {
          return (
            <DefaultLayout title="Statistics" description="Statistics">
              <AdminOverStatisticsComponent />
            </DefaultLayout>
          );
        } else if (menuAllowAdminAccess.length > 0 && bShowNotAllowAccessPage) {
          return <NotAllowAccess />;
        }
      })()}
    </Protector>
  );
};

export default Statistics;
