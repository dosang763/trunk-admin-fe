import type { NextPage } from "next";
import AdminListComponent from "../../app/components/AdminList";
import DefaultLayout from "../../app/components/layouts/DefaultLayout";
import Protector from "../../app/components/layouts/Protector";
import { useRouter } from "next/router";
import { useAppSelector } from "../../app/hooks/common";
import { useEffect, useState } from "react";
import { findFirstRouteChild } from "../../app/utils/validate";
import NotAllowAccess from "../../app/components/NotAllowAccess";
import LoadingFullScreen from "../../app/components/LoadingFullScreen";

const AdminManagement: NextPage = () => {
  const router = useRouter();
  const { menuAllowAdminAccess } = useAppSelector((state) => state.menuManagement);
  const [bShowNotAllowAccessPage, setShowNotAllowAccessPage] = useState<boolean>(false);

  useEffect(() => {
    const routeChild = findFirstRouteChild("admin", menuAllowAdminAccess);
    if (!routeChild) {
      setShowNotAllowAccessPage(true);
      return;
    }
    setShowNotAllowAccessPage(false);
    if (routeChild === "/admin-management/admin-list") return;
    router.push(routeChild);
  }, [router, menuAllowAdminAccess]);

  return (
    <Protector>
      {(() => {
        if (menuAllowAdminAccess.length === 0) {
          return <LoadingFullScreen />;
        } else if (menuAllowAdminAccess.length > 0 && !bShowNotAllowAccessPage) {
          return (
            <DefaultLayout title="Admin Management" description="Admin Management">
              <AdminListComponent />
            </DefaultLayout>
          );
        } else if (menuAllowAdminAccess.length > 0 && bShowNotAllowAccessPage) {
          return <NotAllowAccess />;
        }
      })()}
    </Protector>
  );
};

export default AdminManagement;
