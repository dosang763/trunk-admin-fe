import React, { useEffect, useState } from "react";
import DefaultLayout from "../../app/components/layouts/DefaultLayout";
import Protector from "../../app/components/layouts/Protector";
import EventListComponent from "../../app/components/EventListComponent";
import { eventListActions } from "../../app/features/event/eventListSlice";
import { useAppDispatch, useAppSelector } from "../../app/hooks/common";
import { useRouter } from "next/router";
import { findFirstRouteChild } from "../../app/utils/validate";
import NotAllowAccess from "../../app/components/NotAllowAccess";
import LoadingFullScreen from "../../app/components/LoadingFullScreen";

const Event = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { menuAllowAdminAccess } = useAppSelector((state) => state.menuManagement);
  const [bShowNotAllowAccessPage, setShowNotAllowAccessPage] = useState<boolean>(false);

  useEffect(() => {
    dispatch(eventListActions.resetState());
  }, [dispatch]);

  useEffect(() => {
    const routeChild = findFirstRouteChild("event", menuAllowAdminAccess);
    if (!routeChild) {
      setShowNotAllowAccessPage(true);
      return;
    }
    setShowNotAllowAccessPage(false);
  }, [router, menuAllowAdminAccess]);

  return (
    <Protector>
      {(() => {
        if (menuAllowAdminAccess.length === 0) {
          return <LoadingFullScreen />;
        } else if (menuAllowAdminAccess.length > 0 && !bShowNotAllowAccessPage) {
          return (
            <DefaultLayout title="Event" description="Event">
              <EventListComponent />
            </DefaultLayout>
          );
        } else if (menuAllowAdminAccess.length > 0 && bShowNotAllowAccessPage) {
          return <NotAllowAccess />;
        }
      })()}
    </Protector>
  );
};

export default Event;
