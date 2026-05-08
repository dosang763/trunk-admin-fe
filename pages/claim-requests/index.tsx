import React, { useEffect, useState } from "react";
import ClaimRequestsComponent from "../../app/components/ClaimRequestsComponent";
import DefaultLayout from "../../app/components/layouts/DefaultLayout";
import Protector from "../../app/components/layouts/Protector";
import { DEFAULT_PAGE_LIMIT } from "../../app/constants/constant";
import { claimRequestsActions } from "../../app/features/claim/claimSlice";
import { useAppDispatch, useAppSelector } from "../../app/hooks/common";
import { findFirstTab } from "../../app/utils/validate";
import NotAllowAccess from "../../app/components/NotAllowAccess";
import LoadingFullScreen from "../../app/components/LoadingFullScreen";

const ClaimRequestPage = () => {
  const dispatch = useAppDispatch();
  const { menuAllowAdminAccess } = useAppSelector((state) => state.menuManagement);
  const [bShowNotAllowAccessPage, setShowNotAllowAccessPage] = useState<boolean>(false);

  useEffect(() => {
    dispatch(
      claimRequestsActions.handleChangeFilter({
        email: "",
        page: 1,
        status: "0",
        limit: DEFAULT_PAGE_LIMIT,
      }),
    );
    const firstTab = findFirstTab("claim", menuAllowAdminAccess);
    if (!firstTab) {
      setShowNotAllowAccessPage(true);
      return;
    }
    setShowNotAllowAccessPage(false);
    dispatch(
      claimRequestsActions.changeHeaderTab({
        tab: firstTab,
      }),
    );
  }, [dispatch, menuAllowAdminAccess]);

  return (
    <Protector>
      {(() => {
        if (menuAllowAdminAccess.length === 0) {
          return <LoadingFullScreen />;
        } else if (menuAllowAdminAccess.length > 0 && !bShowNotAllowAccessPage) {
          return (
            <DefaultLayout title="Claim Requests" description="Claim Requests">
              <ClaimRequestsComponent />
            </DefaultLayout>
          );
        } else if (menuAllowAdminAccess.length > 0 && bShowNotAllowAccessPage) {
          return <NotAllowAccess />;
        }
      })()}
    </Protector>
  );
};

export default ClaimRequestPage;
