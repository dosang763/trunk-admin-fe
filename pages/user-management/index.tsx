import type { NextPage } from "next";
import MemberListComponent from "../../app/components/pages/user-management/MemberListComponent";
import DefaultLayout from "../../app/components/layouts/DefaultLayout";
import Protector from "../../app/components/layouts/Protector";
import { useAppDispatch, useAppSelector } from "../../app/hooks/common";
import { useEffect, useState } from "react";
import { userActions } from "../../app/features/user/userSlice";
import { useRouter } from "next/router";
import { findFirstRouteChild } from "../../app/utils/validate";
import NotAllowAccess from "../../app/components/NotAllowAccess";
import LoadingFullScreen from "../../app/components/LoadingFullScreen";

const UserManagement: NextPage = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { menuAllowAdminAccess } = useAppSelector((state) => state.menuManagement);
  const [bShowNotAllowAccessPage, setShowNotAllowAccessPage] = useState<boolean>(false);

  useEffect(() => {
    dispatch(userActions.resetMemberListFilter());
  }, [dispatch]);

  useEffect(() => {
    const routeChild = findFirstRouteChild("user", menuAllowAdminAccess);
    if (!routeChild) {
      setShowNotAllowAccessPage(true);
      return;
    }
    setShowNotAllowAccessPage(false);
    if (routeChild === "/user-management/member-list") return;
    router.push(routeChild);
  }, [router, menuAllowAdminAccess]);

  return (
    <Protector>
      {(() => {
        if (menuAllowAdminAccess.length === 0) {
          return <LoadingFullScreen />;
        } else if (menuAllowAdminAccess.length > 0 && !bShowNotAllowAccessPage) {
          return (
            <DefaultLayout title="User Management" description="User Management">
              <MemberListComponent />
            </DefaultLayout>
          );
        } else if (menuAllowAdminAccess.length > 0 && bShowNotAllowAccessPage) {
          return <NotAllowAccess />;
        }
      })()}
    </Protector>
  );
};

export default UserManagement;
